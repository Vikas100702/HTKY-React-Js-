import { useEffect, useCallback } from "react";
import {
  X,
  AlertCircle,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
  UserPlus,
  Building2,
  User,
} from "lucide-react";
import { PhoneInputField } from "../ui/PhoneInputField";
import { useRegisterController } from "../../hooks/queries/Auth/useRegisterController";
import { useModalStore } from "../../store/useModalStore";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";
import logo from "../../assets/logo.png";

const InlinePhoneOtpSection = ({
  phoneValue,
  otpCode,
  onOtpCodeChange,
  isOtpSent,
  isSendingOtp,
  isVerifyingOtp,
  isPhoneVerified,
  otpTimerSeconds,
  formattedOtpTimer,
  otpError,
  onSendOtp,
  onVerifyOtp,
  onResetOtp,
  disabled,
}) => {
  const hasMinDigits = String(phoneValue || "").replace(/\D/g, "").length >= 6;
  const primaryColor = APP_COLORS?.primary || "#900000";

  if (isPhoneVerified) {
    return (
      <div className="mt-2.5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/90 px-3.5 py-2.5 text-xs text-emerald-800">
        <span className="flex items-center gap-2 font-bold">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Phone Number Verified</span>
        </span>
        <button
          type="button"
          onClick={onResetOtp}
          disabled={disabled}
          className="font-extrabold hover:underline disabled:opacity-50 cursor-pointer"
          style={{ color: primaryColor }}
        >
          Change
        </button>
      </div>
    );
  }

  return (
    <div className="mt-2.5 space-y-2.5">
      {!isOtpSent ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-[#FEF3C7]/45 px-3.5 py-2.5">
          <span className="text-[11px] font-medium text-stone-700">
            OTP verification is required to register.
          </span>
          <button
            type="button"
            onClick={onSendOtp}
            disabled={disabled || isSendingOtp || !hasMinDigits}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-xs transition-all hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 cursor-pointer"
            style={{ backgroundColor: primaryColor }}
          >
            {isSendingOtp ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              "Send OTP"
            )}
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-300/80 bg-[#FEF3C7]/55 p-3.5 space-y-2.5 animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otpCode}
              onChange={(e) =>
                onOtpCodeChange(e.target.value.replace(/\D/g, ""))
              }
              placeholder="Enter 6-digit OTP"
              disabled={disabled || isVerifyingOtp}
              aria-label="Enter 6-digit phone verification OTP"
              className="flex-1 rounded-xl border border-amber-900/20 bg-white px-3 py-2 text-center text-sm tracking-[0.28em] font-extrabold text-stone-900 placeholder:text-stone-400 placeholder:tracking-normal placeholder:font-normal focus:border-[#900000] focus:outline-none focus:ring-2 focus:ring-[#900000]/20 disabled:bg-stone-100"
            />
            <button
              type="button"
              onClick={onVerifyOtp}
              disabled={
                disabled ||
                isVerifyingOtp ||
                String(otpCode || "").trim().length !== 6
              }
              className="inline-flex items-center justify-center rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0 cursor-pointer"
            >
              {isVerifyingOtp ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Verify"
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-700 pt-0.5">
            {otpTimerSeconds > 0 ? (
              <span>
                Resend OTP in{" "}
                <strong className="font-extrabold text-stone-900">
                  {formattedOtpTimer}
                </strong>{" "}
                Seconds
              </span>
            ) : (
              <button
                type="button"
                onClick={onSendOtp}
                disabled={disabled || isSendingOtp}
                className="inline-flex items-center gap-1 font-extrabold hover:underline disabled:opacity-50 cursor-pointer"
                style={{ color: primaryColor }}
              >
                <RefreshCw
                  className={`w-3 h-3 ${isSendingOtp ? "animate-spin" : ""}`}
                />
                <span>Resend OTP</span>
              </button>
            )}

            <button
              type="button"
              onClick={onResetOtp}
              disabled={disabled || isVerifyingOtp}
              className="font-semibold text-stone-600 hover:text-stone-900 underline disabled:opacity-50 cursor-pointer"
            >
              Change Number
            </button>
          </div>
        </div>
      )}

      {otpError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50/90 px-3 py-2 text-xs text-red-700"
        >
          <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          <p className="font-semibold leading-snug">{otpError}</p>
        </div>
      )}
    </div>
  );
};

const fieldClasses =
  "w-full rounded-xl border border-amber-900/15 bg-white px-3.5 py-2.5 text-sm font-medium text-stone-800 placeholder:text-stone-400 focus:border-[#900000]/60 focus:outline-none focus:ring-2 focus:ring-[#900000]/20 transition-all disabled:bg-stone-100 disabled:opacity-70";

const RegisterModalContent = ({ onClose, logoUrl, redirectTo = "" }) => {
  const {
    registrationType,
    handleRegistrationTypeChange,
    addCompany,
    handleAddCompanyToggle,
    email,
    setEmail,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    phone,
    setPhone,
    setCountryCode,
    companyEmail,
    setCompanyEmail,
    companyFirstName,
    setCompanyFirstName,
    companyLastName,
    setCompanyLastName,
    companyPhone,
    setCompanyPhone,
    setCompanyCountryCode,
    otpCode,
    setOtpCode,
    isOtpSent,
    isSendingOtp,
    isVerifyingOtp,
    isPhoneVerified,
    otpTimerSeconds,
    formattedOtpTimer,
    otpError,
    handleSendRegistrationOtp,
    handleVerifyRegistrationOtp,
    resetOtpState,
    handleRegisterSubmit,
    isLoading,
    error,
    successMessage,
    companyEmailError,
  } = useRegisterController({ redirectTo });

  const openModal = useModalStore((state) => state.openModal);

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  const handleClose = useCallback(() => {
    if (isLoading) return;
    onClose?.();
  }, [isLoading, onClose]);

  const handleSwitchToSignIn = (e) => {
    e.preventDefault();
    if (isLoading) return;
    handleClose();
    openModal("SIGN_IN", {
      logoUrl,
      redirectTo,
      ...(redirectTo === "/checkout" ? { requireOtp: false } : {}),
    });
  };

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isLoading) {
        handleClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLoading, handleClose]);

  const isIndividual = registrationType === "INDIVIDUAL";
  const isCompany = registrationType === "COMPANY";
  const lockVerifiedPhoneInput = isPhoneVerified || isOtpSent;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/65 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-modal-title"
      style={{ fontFamily: APP_FONTS?.body }}
    >
      <div
        className="fixed inset-0 cursor-pointer"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[500px] my-6 overflow-hidden rounded-2xl border border-amber-200/90 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_24px_60px_-15px_rgba(41,0,0,0.45)] animate-in zoom-in-95 duration-200">
        {/* Top Heritage Maroon & Saffron Gold Accent Spine */}
        <div
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
          }}
        />

        {/* Close Button */}
        <button
          onClick={handleClose}
          type="button"
          disabled={isLoading}
          className="absolute top-4 right-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-amber-200/80 bg-white/90 text-stone-500 transition-all hover:border-[#900000]/30 hover:bg-red-50 hover:text-[#900000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-50 cursor-pointer"
          aria-label="Close register dialog"
        >
          <X className="w-4 h-4 stroke-[2.25]" />
        </button>

        <div className="px-6 py-7 sm:px-8 sm:py-8 flex flex-col items-center max-h-[86vh] overflow-y-auto">
          {/* Circular Framed Temple Crest */}
          <div className="mb-3 flex h-18 w-18 sm:h-20 sm:w-20 items-center justify-center rounded-full border border-amber-300/80 bg-white p-1.5 shadow-sm ring-4 ring-[#FEF3C7]/60">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt="Hindu Temple of Kentucky Logo"
                className="h-full w-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <img
                src={logo}
                alt="Hindu Temple of Kentucky Logo"
                className="h-full w-full object-contain shrink-0"
              />
            )}
          </div>

          {/* Devotee Registration Pill */}
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-[#FEF3C7]/85 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.16em]"
            style={{ color: primaryColor }}
          >
            <UserPlus className="w-3 h-3" aria-hidden="true" />
            <span>New Devotee Registration</span>
          </span>

          <h2
            id="register-modal-title"
            className="mt-2 text-2xl font-extrabold tracking-tight"
            style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
          >
            Create Your Account
          </h2>

          <p className="mt-1 text-center text-xs text-stone-500">
            Register to manage puja bookings, donations, and tax receipts.
          </p>

          <div
            className="mt-3 mb-5 h-1 w-16 rounded-full"
            style={{ backgroundColor: secondaryColor }}
          />

          {error && (
            <div
              role="alert"
              className="w-full flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/90 p-3 text-red-700 mb-4"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <p className="text-xs font-semibold leading-snug">{error}</p>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="w-full flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/90 p-3 text-emerald-800 mb-4"
            >
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <p className="text-xs font-semibold leading-snug">
                {successMessage}
              </p>
            </div>
          )}

          <form
            className="w-full flex flex-col"
            onSubmit={handleRegisterSubmit}
          >
            {/* Segmented Registration Type Selector */}
            <div className="mb-5">
              <span className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-2">
                Registration Type *
              </span>
              <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-amber-200/80 bg-[#FAF5ED] p-1.5">
                <label
                  className={`flex items-center justify-center gap-2 rounded-lg py-2.5 px-3 text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                    isIndividual
                      ? "bg-[#900000] text-white shadow-xs"
                      : "text-stone-700 hover:bg-white/70"
                  }`}
                >
                  <input
                    type="radio"
                    name="registrationType"
                    checked={isIndividual}
                    disabled={isLoading}
                    onChange={() => handleRegistrationTypeChange("INDIVIDUAL")}
                    className="sr-only"
                  />
                  <User className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Individual</span>
                </label>

                <label
                  className={`flex items-center justify-center gap-2 rounded-lg py-2.5 px-3 text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                    isCompany
                      ? "bg-[#900000] text-white shadow-xs"
                      : "text-stone-700 hover:bg-white/70"
                  }`}
                >
                  <input
                    type="radio"
                    name="registrationType"
                    checked={isCompany}
                    disabled={isLoading}
                    onChange={() => handleRegistrationTypeChange("COMPANY")}
                    className="sr-only"
                  />
                  <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Company</span>
                </label>
              </div>
            </div>

            {isIndividual && (
              <div className="space-y-4 animate-in fade-in duration-200">
                <div>
                  <label
                    htmlFor="reg-individual-email"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="reg-individual-email"
                    type="email"
                    value={email}
                    disabled={isLoading}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="devotee@example.com"
                    className={fieldClasses}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="reg-individual-first-name"
                      className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5"
                    >
                      First Name *
                    </label>
                    <input
                      id="reg-individual-first-name"
                      type="text"
                      value={firstName}
                      disabled={isLoading}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Enter first name"
                      className={fieldClasses}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-individual-last-name"
                      className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5"
                    >
                      Last Name *
                    </label>
                    <input
                      id="reg-individual-last-name"
                      type="text"
                      value={lastName}
                      disabled={isLoading}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Enter last name"
                      className={fieldClasses}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5">
                    Phone Number *
                  </label>
                  <div
                    className={
                      lockVerifiedPhoneInput
                        ? "pointer-events-none opacity-75"
                        : ""
                    }
                  >
                    <PhoneInputField
                      name="phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      onCountryChange={(code) => setCountryCode(code)}
                    />
                  </div>

                  {/* Inline OTP Verification for INDIVIDUAL Phone Number */}
                  <InlinePhoneOtpSection
                    phoneValue={phone}
                    otpCode={otpCode}
                    onOtpCodeChange={setOtpCode}
                    isOtpSent={isOtpSent}
                    isSendingOtp={isSendingOtp}
                    isVerifyingOtp={isVerifyingOtp}
                    isPhoneVerified={isPhoneVerified}
                    otpTimerSeconds={otpTimerSeconds}
                    formattedOtpTimer={formattedOtpTimer}
                    otpError={otpError}
                    onSendOtp={handleSendRegistrationOtp}
                    onVerifyOtp={handleVerifyRegistrationOtp}
                    onResetOtp={resetOtpState}
                    disabled={isLoading}
                  />
                </div>

                <div className="pt-1">
                  <label className="inline-flex items-center gap-2.5 rounded-xl border border-amber-200/80 bg-[#FFFDF9] px-3.5 py-2.5 cursor-pointer text-xs sm:text-sm font-bold text-stone-800 hover:bg-[#FEF3C7]/40 transition-colors">
                    <input
                      type="checkbox"
                      checked={addCompany}
                      disabled={isLoading}
                      onChange={(e) => handleAddCompanyToggle(e.target.checked)}
                      className="w-4 h-4 accent-[#900000] rounded focus:ring-[#900000]"
                    />
                    <span>Add Company Details (Optional)</span>
                  </label>
                </div>
              </div>
            )}

            {(isCompany || (isIndividual && addCompany)) && (
              <div className="space-y-4 mt-4 pt-4 border-t border-amber-200/80 animate-in fade-in duration-200">
                <div>
                  <label
                    htmlFor="reg-company-email"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5"
                  >
                    Company Email{isCompany ? " *" : ""}
                  </label>
                  <input
                    id="reg-company-email"
                    type="email"
                    value={companyEmail}
                    disabled={isLoading}
                    onChange={(e) => setCompanyEmail(e.target.value)}
                    placeholder="company@example.com"
                    className={fieldClasses}
                  />
                  {companyEmailError && (
                    <p className="text-xs text-amber-700 mt-1.5 font-semibold">
                      {companyEmailError}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="reg-company-first-name"
                      className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5"
                    >
                      Company First Name{isCompany ? " *" : ""}
                    </label>
                    <input
                      id="reg-company-first-name"
                      type="text"
                      value={companyFirstName}
                      disabled={isLoading}
                      onChange={(e) => setCompanyFirstName(e.target.value)}
                      placeholder="Company first name"
                      className={fieldClasses}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-company-last-name"
                      className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5"
                    >
                      Company Last Name{isCompany ? " *" : ""}
                    </label>
                    <input
                      id="reg-company-last-name"
                      type="text"
                      value={companyLastName}
                      disabled={isLoading}
                      onChange={(e) => setCompanyLastName(e.target.value)}
                      placeholder="Company last name"
                      className={fieldClasses}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5">
                    Company Phone Number{isCompany ? " *" : ""}
                  </label>
                  <div
                    className={
                      isCompany && lockVerifiedPhoneInput
                        ? "pointer-events-none opacity-75"
                        : ""
                    }
                  >
                    <PhoneInputField
                      name="companyPhone"
                      value={companyPhone}
                      onChange={(e) => setCompanyPhone(e.target.value)}
                      onCountryChange={(code) => setCompanyCountryCode(code)}
                    />
                  </div>

                  {/* Inline OTP Verification for COMPANY Phone Number */}
                  {isCompany && (
                    <InlinePhoneOtpSection
                      phoneValue={companyPhone}
                      otpCode={otpCode}
                      onOtpCodeChange={setOtpCode}
                      isOtpSent={isOtpSent}
                      isSendingOtp={isSendingOtp}
                      isVerifyingOtp={isVerifyingOtp}
                      isPhoneVerified={isPhoneVerified}
                      otpTimerSeconds={otpTimerSeconds}
                      formattedOtpTimer={formattedOtpTimer}
                      otpError={otpError}
                      onSendOtp={handleSendRegistrationOtp}
                      onVerifyOtp={handleVerifyRegistrationOtp}
                      onResetOtp={resetOtpState}
                      disabled={isLoading}
                    />
                  )}
                </div>
              </div>
            )}

            {/* Invisible Firebase reCAPTCHA mount point */}
            <div id="register-recaptcha-container" />

            <div className="mt-6 flex flex-col items-center">
              <button
                type="submit"
                disabled={isLoading || !isPhoneVerified}
                title={
                  !isPhoneVerified
                    ? "Please verify your phone number via OTP first"
                    : "Complete registration"
                }
                className="flex w-full h-11 items-center justify-center rounded-xl px-6 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Create Devotee Account"
                )}
              </button>

              <div className="w-full mt-5 pt-4 border-t border-amber-200/60 text-center">
                <p className="text-xs sm:text-[13px] font-medium text-stone-600">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={handleSwitchToSignIn}
                    className="font-extrabold hover:underline transition-all ml-1 cursor-pointer"
                    style={{ color: primaryColor }}
                  >
                    Sign In
                  </button>
                </p>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export const RegisterModal = ({
  isOpen,
  onClose,
  logoUrl,
  redirectTo = "",
}) => {
  if (!isOpen) return null;
  return (
    <RegisterModalContent
      onClose={onClose}
      logoUrl={logoUrl}
      redirectTo={redirectTo}
    />
  );
};  