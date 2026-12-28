/**
 * @file hsky/src/components/auth/ParentLoginModal.jsx
 * @description Pure presentational modal for HSKY Parent Login.
 * Delegates all API, OTP, and Firebase reCAPTCHA logic to `useParentLoginController`.
 * Completely decoupled from Event Registration so it can be reused anywhere.
 */

import { useEffect } from "react";
import { AlertCircle, ArrowLeft, Loader2, Mail, Phone, X } from "lucide-react";
import { APP_COLORS } from "@/constants/appColors";
import { APP_FONTS } from "@/constants/appTheme";
import { useParentLoginController } from "@/hooks/queries/Auth/useParentLoginController";
import logo from "@/assets/logo.png";

const INPUT_CLASS =
  "w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#900000] focus:outline-none focus:ring-2 focus:ring-[#900000]/15 transition-colors disabled:bg-stone-100";

const ParentLoginModalContent = ({
  onClose,
  onSuccess,
  onRegisterClick,
  initialEmail = "",
  initialMethod = "email",
  autoSendOtp = false,
}) => {
  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  const {
    authMethod,
    stage,
    email,
    setEmail,
    phone,
    setPhone,
    countryCode,
    setCountryCode,
    otpCode,
    setOtpCode,
    isLoading,
    statusMessage,
    showRegisterPrompt,
    recaptchaContainerId,
    handleMethodSwitch,
    handleContinue,
    handleVerifyOtp,
    resetFlow,
  } = useParentLoginController({
    onSuccess,
    onClose,
    initialEmail,
    initialMethod,
    autoSendOtp,
  });

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (stage === "otp") {
      handleVerifyOtp();
    } else if (stage === "input") {
      handleContinue();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hsky-parent-login-title"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4"
      style={{ fontFamily: APP_FONTS?.body }}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-md rounded-xl border border-stone-300 bg-white overflow-hidden shadow-2xl">
        {/* Top Heritage Maroon & Gold Accent Line */}
        <div
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
          }}
          aria-hidden="true"
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-stone-200 bg-[#FAF8F5]">
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt="Hindu School of Kentucky Logo"
              className="w-11 h-11 rounded-full object-contain border border-stone-200 bg-white p-0.5 shrink-0"
            />
            <div>
              <h2
                id="hsky-parent-login-title"
                className="text-xl font-bold leading-tight"
                style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
              >
                Parent Login
              </h2>
              <p className="text-xs text-stone-600 mt-0.5">
                Sign in with your registered email or phone number
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="w-8 h-8 rounded-full border border-stone-300 bg-white text-stone-600 hover:text-stone-900 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Email / Phone Switcher */}
          {stage === "input" && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-stone-100 border border-stone-200">
              {[
                { id: "email", label: "Email", Icon: Mail },
                { id: "phone", label: "Phone", Icon: Phone },
              ].map(({ id, label, Icon }) => {
                const isActive = authMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleMethodSwitch(id)}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? "bg-white text-stone-900 shadow-xs"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Status Message */}
          {statusMessage?.text && (
            <div
              role={statusMessage.type === "error" ? "alert" : "status"}
              className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                statusMessage.type === "error"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {statusMessage.type === "error" && (
                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Stage: Email Input */}
          {stage === "input" && authMethod === "email" && (
            <div>
              <label
                htmlFor="parent-login-email"
                className="block text-xs font-semibold text-stone-700 mb-1"
              >
                Email Address <span className="text-red-600">*</span>
              </label>
              <input
                id="parent-login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter registered email"
                className={INPUT_CLASS}
                autoFocus
              />
            </div>
          )}

          {/* Stage: Phone Input */}
          {stage === "input" && authMethod === "phone" && (
            <div>
              <label
                htmlFor="parent-login-phone"
                className="block text-xs font-semibold text-stone-700 mb-1"
              >
                Phone Number <span className="text-red-600">*</span>
              </label>
              <div className="flex rounded-lg border border-stone-300 bg-white overflow-hidden focus-within:border-[#900000] focus-within:ring-2 focus-within:ring-[#900000]/15">
                <select
                  aria-label="Country code"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="px-2.5 bg-stone-50 border-r border-stone-200 text-xs font-semibold text-stone-700 focus:outline-none"
                >
                  <option value="+1">+1</option>
                  <option value="+91">+91</option>
                </select>
                <input
                  id="parent-login-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/[^\d\s()-]/g, ""))
                  }
                  placeholder="Enter 10-digit phone number"
                  className="w-full px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
                  autoFocus
                />
              </div>
            </div>
          )}

          {/* Stage: Visible reCAPTCHA (Phone Auth) */}
          {stage === "captcha" && (
            <div className="space-y-3 py-2">
              <p className="text-xs text-stone-600 text-center">
                Please complete the security check below to receive your SMS
                OTP.
              </p>
              <div
                id={recaptchaContainerId}
                className="flex justify-center min-h-[78px]"
              />
              <button
                type="button"
                onClick={resetFlow}
                className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Change phone number</span>
              </button>
            </div>
          )}

          {/* Stage: OTP Verification */}
          {stage === "otp" && (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="parent-login-otp"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Enter 6-Digit OTP <span className="text-red-600">*</span>
                </label>
                <input
                  id="parent-login-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) =>
                    setOtpCode(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="••••••"
                  className={`${INPUT_CLASS} tracking-[0.35em] text-center font-semibold`}
                  autoFocus
                />
              </div>
              <button
                type="button"
                onClick={resetFlow}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  Change {authMethod === "email" ? "email" : "phone number"}
                </span>
              </button>
            </div>
          )}

          {/* Primary Action Button */}
          {stage !== "captcha" && (
            <button
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer transition-opacity"
              style={{ backgroundColor: primaryColor }}
            >
              {isLoading && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              <span>{stage === "otp" ? "Verify & Login" : "Send OTP"}</span>
            </button>
          )}

          {/* Static Register Placeholder */}
          <div className="pt-3 border-t border-stone-200 text-center">
            <p className="text-xs text-stone-600">
              {showRegisterPrompt
                ? "No account found with these details. "
                : "New to Hindu School of Kentucky? "}
              <button
                type="button"
                onClick={() => onRegisterClick?.()}
                className="font-bold hover:underline cursor-pointer"
                style={{ color: primaryColor }}
              >
                Register here
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

/**
 * Standalone HSKY Parent Login Modal wrapper.
 * Remounts cleanly whenever opened so state is always fresh.
 */
export const ParentLoginModal = ({
  isOpen,
  onClose,
  onSuccess,
  onRegisterClick,
  initialEmail = "",
  initialMethod = "email",
  autoSendOtp = false,
}) => {
  if (!isOpen) return null;

  return (
    <ParentLoginModalContent
      onClose={onClose}
      onSuccess={onSuccess}
      onRegisterClick={onRegisterClick}
      initialEmail={initialEmail}
      initialMethod={initialMethod}
      autoSendOtp={autoSendOtp}
    />
  );
};

export default ParentLoginModal;
