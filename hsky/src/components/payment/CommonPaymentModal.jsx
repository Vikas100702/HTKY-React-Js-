/**
 * @file hsky/src/components/payment/CommonPaymentModal.jsx
 * @description Reusable PCI-compliant MPI (BridgePay) Payment Modal for HSKY.
 * Plug-and-play across Events, Class Registration, and future payment modules.
 *
 * Responsibilities:
 * 1. Resolves gateway status & preloads BridgePay `tokenPay.js` via `useHskyPaymentGateway`.
 * 2. Mounts hosted `#hsky-card` iframe, validates 5-digit US ZIP & optional reCAPTCHA v2.
 * 3. Tokenizes card with single-flight callback guard + 20s timeout safety net.
 * 4. Charges via `useCommonPayment().processMpiPayment` (TEST or LIVE).
 * 5. Fires `onPaymentSuccess({ batchNo, transactionId, paymentSource, cartCreDate, cartCreTime, rawResponse })`
 *    so the caller can execute its own final API (e.g., `api/school/registerStudentClass`).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  X,
} from "lucide-react";
import { APP_COLORS } from "@/constants/appColors";
import { APP_FONTS } from "@/constants/appTheme";
import { ENV_CONFIG } from "@shared/config/envConfig";
import { useAuthStore } from "@/store/useAuthStore";
import {
  useCommonPayment,
  useHskyPaymentGateway,
} from "@/hooks/queries/Payment/useCommonPayment";
import {
  extractPaymentResult,
  getFormattedCartTimestamp,
  resolveParentAuth,
} from "@/utils/Payment/paymentUtils";

const BRIDGEPAY_HOSTED_STYLES = `
  #hsky-card {
    background: #ffffff;
    min-height: 140px;
    padding: 12px 14px;
    border-radius: 10px;
    border: 1px solid #d6d3d1;
    box-sizing: border-box;
    width: 100%;
  }
  .input-style { color: #1c1917; font-size: 14px; }
  .input-hint { color: #78716c; border-color: #d6d3d1; }
  .form-wrapper { width: 100%; }
  .input-wrapper { width: 100%; }
  .sub-wrapper { width: 48%; }
  .valid-class { color: #15803d; }
  .invalid-class { color: #b91c1c; }
`;

const TOKENIZATION_TIMEOUT_MS = 20000;

/**
 * Reusable MPI / BridgePay card payment modal.
 */
export const CommonPaymentModal = ({
  isOpen,
  onClose,
  amount = 0,
  invoiceNumber = "",
  title = "Secure Card Payment",
  subtitle = "",
  forceTestMode = true,
  requireCaptcha = false,
  onPaymentSuccess,
}) => {
  const authUser = useAuthStore((state) => state.user);
  const authUserId = useAuthStore((state) => state.userId);
  const { memberName } = resolveParentAuth(authUser, authUserId);

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  const {
    isSettingsLoading,
    isScriptReady,
    isPaymentEnabled,
    gatewayMode,
    downReason,
    tokenizationKey,
    gatewayError,
  } = useHskyPaymentGateway({ forceTestMode });

  const { processMpiPayment, isProcessing } = useCommonPayment();

  const [cardholderName, setCardholderName] = useState(memberName || "");
  const [zipcode, setZipcode] = useState("");
  const [isCardMounted, setIsCardMounted] = useState(false);
  const [isTokenizing, setIsTokenizing] = useState(false);
  const [modalError, setModalError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaError, setCaptchaError] = useState("");

  const tokenpayInstanceRef = useRef(null);
  const isModalActiveRef = useRef(false);
  const activeSubmissionIdRef = useRef(0);
  const tokenizationTimeoutRef = useRef(null);
  const recaptchaContainerRef = useRef(null);
  const recaptchaWidgetIdRef = useRef(null);
  const latestContextRef = useRef({});

  const isBusy = isTokenizing || isProcessing;
  const recaptchaSiteKey = ENV_CONFIG.VITE_RECAPTCHA_SITE_KEY;

  useEffect(() => {
    latestContextRef.current = {
      amount,
      invoiceNumber,
      cardholderName,
      zipcode,
      gatewayMode,
      requireCaptcha,
    };
  });

  const clearTokenizationTimeout = useCallback(() => {
    if (tokenizationTimeoutRef.current) {
      clearTimeout(tokenizationTimeoutRef.current);
      tokenizationTimeoutRef.current = null;
    }
  }, []);

  const resetCaptchaWidget = useCallback(() => {
    setCaptchaToken("");
    if (
      recaptchaWidgetIdRef.current !== null &&
      window.grecaptcha &&
      typeof window.grecaptcha.reset === "function"
    ) {
      try {
        window.grecaptcha.reset(recaptchaWidgetIdRef.current);
      } catch {
        // Ignore reset error on unmounted widget
      }
    }
  }, []);

  const handleSafeClose = useCallback(() => {
    isModalActiveRef.current = false;
    activeSubmissionIdRef.current += 1;
    clearTokenizationTimeout();
    setIsTokenizing(false);
    setModalError("");
    setFieldErrors({});
    setCaptchaToken("");
    setCaptchaError("");
    onClose?.();
  }, [onClose, clearTokenizationTimeout]);

  // 1. Track active modal lifecycle ONLY on open/close (NOT on isBusy!)
  useEffect(() => {
    if (!isOpen) {
      isModalActiveRef.current = false;
      activeSubmissionIdRef.current += 1;
      clearTokenizationTimeout();
      return undefined;
    }

    isModalActiveRef.current = true;

    return () => {
      isModalActiveRef.current = false;
      activeSubmissionIdRef.current += 1;
      clearTokenizationTimeout();
    };
  }, [isOpen, clearTokenizationTimeout]);

  // 2. Escape key dismissal (safe to depend on isBusy)
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isBusy) {
        handleSafeClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isBusy, handleSafeClose]);

  // Optional Google reCAPTCHA v2 widget
  useEffect(() => {
    if (!isOpen || !requireCaptcha || !isPaymentEnabled || !recaptchaSiteKey) {
      return undefined;
    }

    let isCancelled = false;

    const renderWidget = () => {
      if (
        isCancelled ||
        !recaptchaContainerRef.current ||
        !window.grecaptcha ||
        typeof window.grecaptcha.render !== "function"
      ) {
        return;
      }
      if (recaptchaWidgetIdRef.current !== null) return;

      try {
        recaptchaContainerRef.current.innerHTML = "";
        recaptchaWidgetIdRef.current = window.grecaptcha.render(
          recaptchaContainerRef.current,
          {
            sitekey: recaptchaSiteKey,
            callback: (token) => {
              if (!isCancelled) {
                setCaptchaToken(token || "");
                setCaptchaError("");
              }
            },
            "expired-callback": () => {
              if (!isCancelled) setCaptchaToken("");
            },
            "error-callback": () => {
              if (!isCancelled) {
                setCaptchaToken("");
                setCaptchaError("reCAPTCHA error. Please try again.");
              }
            },
          },
        );
      } catch {
        // Ignore duplicate render errors
      }
    };

    if (window.grecaptcha?.render) {
      renderWidget();
    } else {
      const existingScript = document.querySelector(
        'script[src*="google.com/recaptcha/api.js"]',
      );
      if (!existingScript) {
        const script = document.createElement("script");
        script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = () => {
          if (window.grecaptcha?.ready) {
            window.grecaptcha.ready(renderWidget);
          } else {
            renderWidget();
          }
        };
        document.body.appendChild(script);
      }
    }

    return () => {
      isCancelled = true;
      recaptchaWidgetIdRef.current = null;
    };
  }, [isOpen, requireCaptcha, isPaymentEnabled, recaptchaSiteKey]);

  // Mount BridgePay TokenPay hosted iframe
  useEffect(() => {
    if (!isOpen || !isPaymentEnabled || !isScriptReady) {
      return undefined;
    }

    let isCancelled = false;

    const mountTimer = setTimeout(() => {
      if (isCancelled) return;
      const container = document.getElementById("hsky-card");
      if (!container) return;

      container.innerHTML = "";

      if (typeof window.TokenPay === "function") {
        try {
          const tp = window.TokenPay(tokenizationKey);
          tp.initialize({
            dataElement: "#hsky-card",
            errorElement: "#hsky-card-error",
            amountElement: "#hsky-payment-amount",
            useStyles: false,
            useACH: false,
            disableZip: true,
            disableCvv: false,
          });
          tokenpayInstanceRef.current = tp;
          if (!isCancelled) {
            setIsCardMounted(true);
            setModalError("");
          }
        } catch {
          if (!isCancelled) {
            setModalError(
              "Failed to initialize secure card fields. Please close and try again.",
            );
          }
        }
      }
    }, 150);

    return () => {
      isCancelled = true;
      clearTimeout(mountTimer);
      tokenpayInstanceRef.current = null;
      const container = document.getElementById("hsky-card");
      if (container) container.innerHTML = "";
      setIsCardMounted(false);
    };
  }, [isOpen, isPaymentEnabled, isScriptReady, tokenizationKey]);

  const validateFields = () => {
    const errs = {};
    if (!cardholderName.trim()) {
      errs.name = "Cardholder name is required.";
    }
    if (!zipcode.trim()) {
      errs.zipcode = "ZIP Code is required.";
    } else if (!/^\d{5}$/.test(zipcode.trim())) {
      errs.zipcode = "Enter a valid 5-digit US ZIP code (e.g., 40241).";
    }
    if (requireCaptcha && !captchaToken) {
      setCaptchaError("Please verify that you are not a robot.");
      errs.captcha = "Captcha required.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isBusy) return;

    setModalError("");
    if (!validateFields()) return;

    if (
      !tokenpayInstanceRef.current ||
      typeof tokenpayInstanceRef.current.createToken !== "function"
    ) {
      setModalError("Secure card form is still loading. Please wait.");
      return;
    }

    const currentSubmissionId = activeSubmissionIdRef.current + 1;
    activeSubmissionIdRef.current = currentSubmissionId;
    let hasCallbackHandled = false;

    setIsTokenizing(true);

    clearTokenizationTimeout();
    tokenizationTimeoutRef.current = setTimeout(() => {
      if (
        !hasCallbackHandled &&
        isModalActiveRef.current &&
        activeSubmissionIdRef.current === currentSubmissionId
      ) {
        hasCallbackHandled = true;
        setIsTokenizing(false);
        setModalError(
          "Card authorization timed out. Please check your connection and try again.",
        );
      }
    }, TOKENIZATION_TIMEOUT_MS);

    tokenpayInstanceRef.current.createToken(
      async (result) => {
        clearTokenizationTimeout();
        if (
          !isModalActiveRef.current ||
          activeSubmissionIdRef.current !== currentSubmissionId ||
          hasCallbackHandled
        ) {
          return;
        }
        hasCallbackHandled = true;
        setIsTokenizing(false);

        if (result?.status !== "auth_success" || !result?.token) {
          setModalError(
            "Invalid card credentials. Please verify your card details.",
          );
          return;
        }

        const ctx = latestContextRef.current;

        try {
          const chargeResponse = await processMpiPayment({
            token: result.token,
            totalAmount: ctx.amount,
            name: ctx.cardholderName.trim(),
            zipcode: ctx.zipcode.trim(),
            invoiceNum: ctx.invoiceNumber || String(Date.now()),
            isTest: ctx.gatewayMode === "TEST",
          });

          if (
            !isModalActiveRef.current ||
            activeSubmissionIdRef.current !== currentSubmissionId
          ) {
            return;
          }

          const gatewayData = chargeResponse?.data?.responseCode
            ? chargeResponse.data
            : chargeResponse || {};
          const responseCode = String(gatewayData?.responseCode || "").trim();

          if (responseCode === "00000") {
            const refNum =
              gatewayData?.ReferenceNumber || gatewayData?.TransactionID || "";
            const cardType = gatewayData?.cardType || "CARD";
            const maskedNum = gatewayData?.maskedAccountNumber || "";
            const formattedTxId = [
              "Payment completed",
              refNum,
              cardType,
              maskedNum,
            ]
              .filter(Boolean)
              .join("~");

            const extracted = extractPaymentResult(chargeResponse);
            const { cartCreDate, cartCreTime } = getFormattedCartTimestamp();

            onPaymentSuccess?.({
              batchNo: extracted.batchNo || refNum,
              transactionId: formattedTxId || extracted.transactionId,
              paymentSource: "MPI_CARD_NOT_PRESENT",
              cartCreDate,
              cartCreTime,
              rawResponse: chargeResponse,
            });
          } else {
            const failReason =
              gatewayData?.responseMessage ||
              chargeResponse?.message ||
              "Payment card authorization failed.";
            setModalError(failReason);
            if (ctx.requireCaptcha) resetCaptchaWidget();
          }
        } catch (err) {
          if (
            !isModalActiveRef.current ||
            activeSubmissionIdRef.current !== currentSubmissionId
          ) {
            return;
          }
          setModalError(
            err?.message || "Payment gateway communication failure.",
          );
          if (ctx.requireCaptcha) resetCaptchaWidget();
        }
      },
      (errorResult) => {
        clearTokenizationTimeout();
        if (
          !isModalActiveRef.current ||
          activeSubmissionIdRef.current !== currentSubmissionId ||
          hasCallbackHandled
        ) {
          return;
        }
        hasCallbackHandled = true;
        setIsTokenizing(false);
        setModalError(errorResult?.message || "Card tokenization declined.");
      },
    );
  };

  if (!isOpen) return null;

  const isFormDisabled =
    isSettingsLoading || !isScriptReady || !isCardMounted || isBusy;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-stone-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hsky-payment-modal-title"
      style={{ fontFamily: APP_FONTS?.body }}
      onClick={() => !isBusy && handleSafeClose()}
    >
      <style>{BRIDGEPAY_HOSTED_STYLES}</style>

      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-stone-300 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div
          className="h-1.5 w-full shrink-0"
          style={{
            background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
          }}
          aria-hidden="true"
        />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-stone-200 bg-[#FAF8F5]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center shrink-0"
              style={{ color: primaryColor }}
            >
              <CreditCard className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="hsky-payment-modal-title"
                className="text-base sm:text-lg font-bold truncate"
                style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
              >
                {title}
              </h2>
              <p className="text-[11px] text-stone-500 truncate">
                {subtitle || "BridgePay / MPI"}{" "}
                {gatewayMode === "TEST" ? "• Sandbox Test Mode" : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSafeClose}
            disabled={isBusy}
            aria-label="Close payment modal"
            className="w-8 h-8 rounded-full border border-stone-300 bg-white text-stone-500 hover:text-stone-900 flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
              Amount To Pay
            </span>
            <span
              className="text-xl font-extrabold tabular-nums"
              style={{ color: primaryColor }}
            >
              $ {Number(amount || 0).toFixed(2)}
            </span>
          </div>

          {!isSettingsLoading && !isPaymentEnabled && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2 text-xs"
            >
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Payment Service Temporarily Unavailable</span>
              </div>
              <p className="text-amber-800">{downReason}</p>
            </div>
          )}

          {(modalError || gatewayError) && isPaymentEnabled && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
            >
              {modalError || gatewayError}
            </div>
          )}

          <input
            type="hidden"
            id="hsky-payment-amount"
            value={Number(amount || 0).toFixed(2)}
            readOnly
          />

          {isPaymentEnabled && (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-600 block">
                  Card Details
                </span>
                <div className="relative">
                  <div id="hsky-card" />
                  {(!isScriptReady || !isCardMounted) && (
                    <div className="absolute inset-0 bg-white/95 rounded-[10px] flex items-center justify-center gap-2 text-xs text-stone-500">
                      <Loader2
                        className="w-4 h-4 animate-spin"
                        style={{ color: primaryColor }}
                      />
                      <span>Loading secure card fields...</span>
                    </div>
                  )}
                </div>
                <div
                  id="hsky-card-error"
                  className="text-[11px] text-red-600 font-semibold min-h-[16px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="hsky-card-zip"
                    className="block text-xs font-bold text-stone-700 mb-1"
                  >
                    Billing ZIP Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="hsky-card-zip"
                    type="text"
                    maxLength={5}
                    value={zipcode}
                    onChange={(e) =>
                      setZipcode(e.target.value.replace(/\D/g, "").slice(0, 5))
                    }
                    placeholder="e.g., 40241"
                    disabled={isBusy}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:border-[#900000]"
                  />
                  {fieldErrors.zipcode && (
                    <span className="text-[10px] text-red-600 font-semibold mt-1 block">
                      {fieldErrors.zipcode}
                    </span>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="hsky-card-name"
                    className="block text-xs font-bold text-stone-700 mb-1"
                  >
                    Card Holder Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="hsky-card-name"
                    type="text"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    placeholder="Full Name"
                    disabled={isBusy}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:border-[#900000]"
                  />
                  {fieldErrors.name && (
                    <span className="text-[10px] text-red-600 font-semibold mt-1 block">
                      {fieldErrors.name}
                    </span>
                  )}
                </div>
              </div>

              {requireCaptcha && (
                <div className="pt-1">
                  <div
                    ref={recaptchaContainerRef}
                    className="flex justify-center"
                  />
                  {captchaError && (
                    <p className="text-[11px] text-red-600 font-semibold text-center mt-1">
                      {captchaError}
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={isFormDisabled}
                className="w-full py-3 rounded-lg text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                {isBusy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>
                      {isTokenizing
                        ? "Authorizing Card..."
                        : "Processing Payment..."}
                    </span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Pay $ {Number(amount || 0).toFixed(2)}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-stone-200 bg-[#FAF8F5] flex items-center justify-between text-[11px] text-stone-500">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Secure Encrypted Payment
          </span>
          <span>HSKY Portal</span>
        </div>
      </div>
    </div>
  );
};

export default CommonPaymentModal;
