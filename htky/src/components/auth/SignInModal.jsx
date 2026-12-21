// import { useEffect, useState, useRef, useCallback } from "react";
// import {
//   X,
//   AlertCircle,
//   Info,
//   Loader2,
//   ArrowLeft,
//   RefreshCw,
//   Mail,
//   Phone,
//   ShieldCheck,
//   Sparkles,
// } from "lucide-react";
// import { PhoneInputField } from "../ui/PhoneInputField";
// import { useSignInController } from "../../hooks/queries/Auth/useSignInController";
// import { useModalStore } from "../../store/useModalStore";
// import { APP_COLORS } from "../../constants/appColors";
// import { APP_FONTS } from "../../constants/appTheme";
// import logo from "../../assets/logo.png";

// const SignInModalContent = ({
//   onClose,
//   logoUrl,
//   requireOtp = true,
//   redirectTo = "",
// }) => {
//   const [phone, setPhone] = useState("");
//   const [email, setEmail] = useState("");
//   const [countryCode, setCountryCode] = useState("+1");
//   const [otpCode, setOtpCode] = useState("");

//   const [activeField, setActiveField] = useState(null);

//   const emailInputRef = useRef(null);
//   const phoneContainerRef = useRef(null);
//   const otpInputRef = useRef(null);

//   const isEmailDead = activeField === "phone";
//   const isPhoneDead = activeField === "email";

//   const openModal = useModalStore((state) => state.openModal);

//   const primaryColor = APP_COLORS?.primary || "#900000";
//   const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

//   const {
//     handleSignInSequence,
//     handleSendEmailOtp,
//     handleVerifyEmailOtp,
//     handleVerifyPhoneOtp,
//     resetOtpFlow,
//     otpChannel,
//     isOtpSent,
//     otpTarget,
//     isLoading,
//     isSendingOtp,
//     isVerifyingOtp,
//     error,
//     registrationMsg,
//   } = useSignInController({ requireOtp, redirectTo });

//   const handleClose = useCallback(() => {
//     if (isLoading) return;
//     onClose?.();
//   }, [isLoading, onClose]);

//   const handleSwitchToRegister = (e) => {
//     e.preventDefault();
//     if (isLoading) return;
//     handleClose();
//     openModal("REGISTER", { logoUrl, redirectTo });
//   };

//   useEffect(() => {
//     if (isOtpSent) {
//       const timer = setTimeout(() => {
//         otpInputRef.current?.focus();
//       }, 50);
//       return () => clearTimeout(timer);
//     }
//   }, [isOtpSent]);

//   useEffect(() => {
//     const originalOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";

//     const handleKeyDown = (e) => {
//       if (e.key === "Escape" && !isLoading) {
//         handleClose();
//       }
//     };

//     window.addEventListener("keydown", handleKeyDown);

//     return () => {
//       document.body.style.overflow = originalOverflow;
//       window.removeEventListener("keydown", handleKeyDown);
//     };
//   }, [isLoading, handleClose]);

//   const handleEmailChange = (e) => {
//     const val = e.target.value;
//     setEmail(val);
//     if (val.trim().length > 0) {
//       setActiveField("email");
//     } else {
//       setActiveField(null);
//     }
//   };

//   const handlePhoneChange = (e) => {
//     const val = e.target.value;
//     setPhone(val);
//     if (val && String(val).trim().length > 0) {
//       setActiveField("phone");
//     } else {
//       setActiveField(null);
//     }
//   };

//   const handleEmailTap = () => {
//     if (!isEmailDead) return;
//     setPhone("");
//     setActiveField("email");
//     setTimeout(() => {
//       emailInputRef.current?.focus();
//     }, 0);
//   };

//   const handlePhoneTap = () => {
//     if (!isPhoneDead) return;
//     setEmail("");
//     setActiveField("phone");
//     setTimeout(() => {
//       const input = phoneContainerRef.current?.querySelector("input");
//       input?.focus();
//     }, 0);
//   };

//   const handleFormSubmit = async (e) => {
//     e.preventDefault();
//     if (isLoading) return;

//     if (isOtpSent) {
//       if (otpChannel === "email") {
//         await handleVerifyEmailOtp(otpCode, otpTarget || email);
//       } else if (otpChannel === "phone") {
//         await handleVerifyPhoneOtp(otpCode);
//       }
//       return;
//     }

//     await handleSignInSequence({
//       email: isEmailDead ? "" : email.trim(),
//       phone: isPhoneDead ? "" : phone,
//       countryCode: countryCode,
//       code: otpCode,
//     });
//   };

//   const handleResendOtp = async () => {
//     if (isLoading || !otpTarget) return;
//     setOtpCode("");
//     if (otpChannel === "email") {
//       await handleSendEmailOtp(otpTarget);
//     }
//   };

//   const handleChangeTarget = () => {
//     if (isLoading) return;
//     setOtpCode("");
//     resetOtpFlow?.();
//   };

//   return (
//     <div
//       className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/65 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200"
//       role="dialog"
//       aria-modal="true"
//       aria-labelledby="signin-modal-title"
//       style={{ fontFamily: APP_FONTS?.body }}
//     >
//       <div
//         className="fixed inset-0 cursor-pointer"
//         onClick={handleClose}
//         aria-hidden="true"
//       />

//       <div className="relative z-10 w-full max-w-[430px] overflow-hidden rounded-2xl border border-amber-200/90 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_24px_60px_-15px_rgba(41,0,0,0.45)] animate-in zoom-in-95 duration-200">
//         {/* Top Heritage Maroon & Saffron Gold Accent Spine */}
//         <div
//           className="h-1.5 w-full"
//           style={{
//             background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
//           }}
//         />

//         {/* Close Button */}
//         <button
//           onClick={handleClose}
//           type="button"
//           disabled={isLoading}
//           className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border border-amber-200/80 bg-white/90 text-stone-500 transition-all hover:border-[#900000]/30 hover:bg-red-50 hover:text-[#900000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-50 cursor-pointer"
//           aria-label="Close sign in dialog"
//         >
//           <X className="w-4 h-4 stroke-[2.25]" />
//         </button>

//         <div className="px-6 py-7 sm:px-8 sm:py-8 flex flex-col items-center">
//           {/* Circular Framed Temple Crest */}
//           <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full border border-amber-300/80 bg-white p-1.5 shadow-sm ring-4 ring-[#FEF3C7]/60">
//             {logoUrl ? (
//               <img
//                 src={logoUrl}
//                 alt="Hindu Temple of Kentucky Logo"
//                 className="h-full w-full object-contain"
//                 onError={(e) => {
//                   e.currentTarget.style.display = "none";
//                 }}
//               />
//             ) : (
//               <img
//                 src={logo}
//                 alt="Hindu Temple of Kentucky Logo"
//                 className="h-full w-full object-contain shrink-0"
//               />
//             )}
//           </div>

//           {/* Devotee Portal Pill */}
//           <span
//             className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-[#FEF3C7]/85 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.16em]"
//             style={{ color: primaryColor }}
//           >
//             <Sparkles className="w-3 h-3" aria-hidden="true" />
//             <span>Devotee Portal</span>
//           </span>

//           <h2
//             id="signin-modal-title"
//             className="mt-2 text-2xl font-extrabold tracking-tight"
//             style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
//           >
//             {isOtpSent ? "Verify Security Code" : "Welcome Back"}
//           </h2>

//           <p className="mt-1 text-center text-xs text-stone-500">
//             {isOtpSent
//               ? "Enter the 6-digit verification code sent to your account."
//               : "Sign in with your registered email or mobile number."}
//           </p>

//           <div
//             className="mt-3 mb-5 h-1 w-16 rounded-full"
//             style={{ backgroundColor: secondaryColor }}
//           />

//           {/* Error Alert */}
//           {error && (
//             <div
//               role="alert"
//               className="w-full flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/90 p-3 text-red-700 mb-4 animate-in slide-in-from-top-2"
//             >
//               <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
//               <p className="text-xs font-semibold leading-snug">{error}</p>
//             </div>
//           )}

//           {/* Unregistered Account Info Alert */}
//           {registrationMsg && (
//             <div
//               role="status"
//               className="w-full flex items-start gap-2.5 rounded-xl border border-amber-300/80 bg-[#FEF3C7]/70 p-3.5 text-stone-800 mb-4 animate-in slide-in-from-top-2"
//             >
//               <Info
//                 className="w-4 h-4 mt-0.5 shrink-0"
//                 style={{ color: primaryColor }}
//               />
//               <div className="text-xs font-medium leading-snug">
//                 <p>{registrationMsg}</p>
//                 <button
//                   type="button"
//                   onClick={handleSwitchToRegister}
//                   className="mt-1.5 inline-flex items-center font-extrabold underline transition-opacity hover:opacity-80 cursor-pointer"
//                   style={{ color: primaryColor }}
//                 >
//                   Create a Devotee Account →
//                 </button>
//               </div>
//             </div>
//           )}

//           <form className="w-full flex flex-col" onSubmit={handleFormSubmit}>
//             {isOtpSent ? (
//               <div className="w-full flex flex-col animate-in fade-in duration-200">
//                 {/* Active OTP Target Banner */}
//                 <div className="w-full flex items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-[#FEF3C7]/45 px-3.5 py-2.5 text-xs text-stone-700 mb-4">
//                   <span className="flex items-center gap-2 font-semibold truncate">
//                     {otpChannel === "email" ? (
//                       <Mail
//                         className="w-4 h-4 shrink-0"
//                         style={{ color: primaryColor }}
//                       />
//                     ) : (
//                       <Phone
//                         className="w-4 h-4 shrink-0"
//                         style={{ color: primaryColor }}
//                       />
//                     )}
//                     <span className="truncate">{otpTarget}</span>
//                   </span>
//                   <button
//                     type="button"
//                     onClick={handleChangeTarget}
//                     disabled={isLoading}
//                     className="font-extrabold hover:underline shrink-0 disabled:opacity-50 cursor-pointer"
//                     style={{ color: primaryColor }}
//                   >
//                     Change
//                   </button>
//                 </div>

//                 <label
//                   htmlFor="signin-otp-input"
//                   className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5"
//                 >
//                   6-Digit Verification Code *
//                 </label>

//                 <input
//                   id="signin-otp-input"
//                   ref={otpInputRef}
//                   type="text"
//                   inputMode="numeric"
//                   autoComplete="one-time-code"
//                   maxLength={6}
//                   value={otpCode}
//                   onChange={(e) =>
//                     setOtpCode(e.target.value.replace(/\D/g, ""))
//                   }
//                   placeholder="• • • • • •"
//                   disabled={isLoading}
//                   className="w-full rounded-xl border border-amber-900/20 bg-white px-4 py-3 text-center text-xl tracking-[0.35em] font-extrabold text-stone-900 placeholder:text-stone-300 placeholder:tracking-[0.25em] focus:border-[#900000] focus:outline-none focus:ring-2 focus:ring-[#900000]/20 transition-all mb-3 disabled:bg-stone-100 disabled:opacity-70"
//                 />

//                 {otpChannel === "email" && (
//                   <div className="w-full flex justify-end mb-5 px-0.5">
//                     <button
//                       type="button"
//                       onClick={handleResendOtp}
//                       disabled={isLoading}
//                       className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline disabled:opacity-50 cursor-pointer"
//                       style={{ color: primaryColor }}
//                     >
//                       <RefreshCw
//                         className={`w-3.5 h-3.5 ${isSendingOtp ? "animate-spin" : ""}`}
//                       />
//                       <span>Resend Code</span>
//                     </button>
//                   </div>
//                 )}

//                 <button
//                   type="submit"
//                   disabled={isLoading || otpCode.trim().length < 4}
//                   className="mt-1 flex w-full h-11 items-center justify-center gap-2 rounded-xl px-6 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
//                   style={{ backgroundColor: primaryColor }}
//                 >
//                   {isVerifyingOtp ? (
//                     <Loader2 className="w-5 h-5 animate-spin" />
//                   ) : (
//                     <>
//                       <ShieldCheck className="w-4 h-4" aria-hidden="true" />
//                       <span>Verify & Login</span>
//                     </>
//                   )}
//                 </button>

//                 <button
//                   type="button"
//                   onClick={handleChangeTarget}
//                   disabled={isLoading}
//                   className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 transition-colors disabled:opacity-50 cursor-pointer"
//                 >
//                   <ArrowLeft className="w-3.5 h-3.5" />
//                   <span>Back to Sign In options</span>
//                 </button>
//               </div>
//             ) : (
//               <>
//                 {/* Email Input Card */}
//                 <div
//                   onClick={handleEmailTap}
//                   className={`w-full transition-all duration-200 ${
//                     isEmailDead ? "opacity-45 cursor-pointer" : "opacity-100"
//                   }`}
//                 >
//                   <div className={isEmailDead ? "pointer-events-none" : ""}>
//                     <label
//                       htmlFor="signin-email-input"
//                       className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5"
//                     >
//                       <span>Email Address</span>
//                       {isEmailDead && (
//                         <span className="text-[10px] font-semibold normal-case text-amber-700">
//                           Click to use email instead
//                         </span>
//                       )}
//                     </label>
//                     <div className="relative">
//                       <Mail
//                         className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400"
//                         aria-hidden="true"
//                       />
//                       <input
//                         id="signin-email-input"
//                         ref={emailInputRef}
//                         type="email"
//                         name="email"
//                         value={email}
//                         onChange={handleEmailChange}
//                         placeholder="devotee@example.com"
//                         disabled={isLoading}
//                         className="w-full rounded-xl border border-amber-900/15 bg-white pl-10 pr-4 py-3 text-sm font-medium text-stone-800 placeholder:text-stone-400 focus:border-[#900000]/60 focus:outline-none focus:ring-2 focus:ring-[#900000]/20 transition-all disabled:bg-stone-100 disabled:opacity-70"
//                       />
//                     </div>
//                   </div>
//                 </div>

//                 {/* Divider */}
//                 <div className="relative flex items-center justify-center w-full my-4">
//                   <div className="w-full border-t border-amber-200/80" />
//                   <span className="relative bg-[#FFFDF9] px-3 text-[11px] font-extrabold uppercase tracking-widest text-stone-400">
//                     OR
//                   </span>
//                 </div>

//                 {/* Phone Input Card */}
//                 <div
//                   ref={phoneContainerRef}
//                   onClick={handlePhoneTap}
//                   className={`w-full mb-6 relative z-50 transition-all duration-200 ${
//                     isPhoneDead ? "opacity-45 cursor-pointer" : "opacity-100"
//                   }`}
//                 >
//                   <div className={isPhoneDead ? "pointer-events-none" : ""}>
//                     <label className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5">
//                       <span>Mobile Number</span>
//                       {isPhoneDead && (
//                         <span className="text-[10px] font-semibold normal-case text-amber-700">
//                           Click to use phone instead
//                         </span>
//                       )}
//                     </label>
//                     <PhoneInputField
//                       name="phone"
//                       value={phone}
//                       onChange={handlePhoneChange}
//                       onCountryChange={(code) => setCountryCode(code)}
//                     />
//                   </div>
//                 </div>

//                 <div id="recaptcha-container" />

//                 <button
//                   type="submit"
//                   disabled={isLoading}
//                   className="flex w-full h-11 items-center justify-center rounded-xl px-6 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
//                   style={{ backgroundColor: primaryColor }}
//                 >
//                   {isSendingOtp || isLoading ? (
//                     <Loader2 className="w-5 h-5 animate-spin" />
//                   ) : (
//                     "Continue to Sign In"
//                   )}
//                 </button>

//                 <div className="mt-5 pt-4 border-t border-amber-200/60 text-center">
//                   <p className="text-xs sm:text-[13px] font-medium text-stone-600">
//                     New to Hindu Temple of Kentucky?{" "}
//                     <button
//                       type="button"
//                       onClick={handleSwitchToRegister}
//                       className="font-extrabold hover:underline transition-all ml-1 cursor-pointer"
//                       style={{ color: primaryColor }}
//                     >
//                       Register Now
//                     </button>
//                   </p>
//                 </div>
//               </>
//             )}
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export const SignInModal = ({
//   isOpen,
//   onClose,
//   logoUrl,
//   requireOtp = true,
//   redirectTo = "",
// }) => {
//   if (!isOpen) return null;
//   return (
//     <SignInModalContent
//       onClose={onClose}
//       logoUrl={logoUrl}
//       requireOtp={requireOtp}
//       redirectTo={redirectTo}
//     />
//   );
// };

/**
 * @file htky/src/components/auth/SignInModal.jsx
 * @description Upgraded Heritage Maroon & Warm Saffron Gold Sign In Modal for HTKY.
 * Pure presentational component supporting:
 * 1) Email / Mobile Number entry
 * 2) Visible reCAPTCHA v2 ("I'm not a robot") verification step for Phone Sign-In
 * 3) 6-digit OTP verification & login
 * Delegates all orchestration to `useSignInController` (Strict Separation of Concerns).
 */

import { useEffect, useState, useRef, useCallback } from "react";
import {
  X,
  AlertCircle,
  Info,
  Loader2,
  ArrowLeft,
  RefreshCw,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PhoneInputField } from "../ui/PhoneInputField";
import { useSignInController } from "../../hooks/queries/Auth/useSignInController";
import { useModalStore } from "../../store/useModalStore";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";
import logo from "../../assets/logo.png";

const SignInModalContent = ({
  onClose,
  logoUrl,
  requireOtp = true,
  redirectTo = "",
}) => {
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("+1");
  const [otpCode, setOtpCode] = useState("");

  const [activeField, setActiveField] = useState(null);

  const emailInputRef = useRef(null);
  const phoneContainerRef = useRef(null);
  const otpInputRef = useRef(null);

  const isEmailDead = activeField === "phone";
  const isPhoneDead = activeField === "email";

  const openModal = useModalStore((state) => state.openModal);

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  const {
    handleSignInSequence,
    handleSendEmailOtp,
    handleVerifyEmailOtp,
    handleVerifyPhoneOtp,
    resetOtpFlow,
    otpChannel,
    isOtpSent,
    isCaptchaStep,
    pendingPhoneDisplay,
    otpTarget,
    isLoading,
    isSendingOtp,
    isVerifyingOtp,
    error,
    registrationMsg,
  } = useSignInController({ requireOtp, redirectTo });

  const handleClose = useCallback(() => {
    if (isLoading) return;
    onClose?.();
  }, [isLoading, onClose]);

  const handleSwitchToRegister = (e) => {
    e.preventDefault();
    if (isLoading) return;
    handleClose();
    openModal("REGISTER", { logoUrl, redirectTo });
  };

  useEffect(() => {
    if (isOtpSent) {
      const timer = setTimeout(() => {
        otpInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOtpSent]);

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

  const handleEmailChange = (e) => {
    const val = e.target.value;
    setEmail(val);
    if (val.trim().length > 0) {
      setActiveField("email");
    } else {
      setActiveField(null);
    }
  };

  const handlePhoneChange = (e) => {
    const val = e.target.value;
    setPhone(val);
    if (val && String(val).trim().length > 0) {
      setActiveField("phone");
    } else {
      setActiveField(null);
    }
  };

  const handleEmailTap = () => {
    if (!isEmailDead) return;
    setPhone("");
    setActiveField("email");
    setTimeout(() => {
      emailInputRef.current?.focus();
    }, 0);
  };

  const handlePhoneTap = () => {
    if (!isPhoneDead) return;
    setEmail("");
    setActiveField("phone");
    setTimeout(() => {
      const input = phoneContainerRef.current?.querySelector("input");
      input?.focus();
    }, 0);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (isLoading || isCaptchaStep) return;

    if (isOtpSent) {
      if (otpChannel === "email") {
        await handleVerifyEmailOtp(otpCode, otpTarget || email);
      } else if (otpChannel === "phone") {
        await handleVerifyPhoneOtp(otpCode);
      }
      return;
    }

    await handleSignInSequence({
      email: isEmailDead ? "" : email.trim(),
      phone: isPhoneDead ? "" : phone,
      countryCode: countryCode,
      code: otpCode,
    });
  };

  const handleResendOtp = async () => {
    if (isLoading || !otpTarget) return;
    setOtpCode("");
    if (otpChannel === "email") {
      await handleSendEmailOtp(otpTarget);
    }
  };

  const handleChangeTarget = () => {
    if (isLoading) return;
    setOtpCode("");
    resetOtpFlow?.();
  };

  const modalTitle = isOtpSent
    ? "Verify Security Code"
    : isCaptchaStep
      ? "Security Verification"
      : "Welcome Back";

  const modalSubtitle = isOtpSent
    ? "Enter the 6-digit verification code sent to your account."
    : isCaptchaStep
      ? "Please complete the CAPTCHA check below to receive your SMS code."
      : "Sign in with your registered email or mobile number.";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/65 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
      style={{ fontFamily: APP_FONTS?.body }}
    >
      <div
        className="fixed inset-0 cursor-pointer"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[430px] overflow-hidden rounded-2xl border border-amber-200/90 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_24px_60px_-15px_rgba(41,0,0,0.45)] animate-in zoom-in-95 duration-200">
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
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border border-amber-200/80 bg-white/90 text-stone-500 transition-all hover:border-[#900000]/30 hover:bg-red-50 hover:text-[#900000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-50 cursor-pointer"
          aria-label="Close sign in dialog"
        >
          <X className="w-4 h-4 stroke-[2.25]" />
        </button>

        <div className="px-6 py-7 sm:px-8 sm:py-8 flex flex-col items-center">
          {/* Circular Framed Temple Crest */}
          <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full border border-amber-300/80 bg-white p-1.5 shadow-sm ring-4 ring-[#FEF3C7]/60">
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

          {/* Devotee Portal Pill */}
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-[#FEF3C7]/85 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.16em]"
            style={{ color: primaryColor }}
          >
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>Devotee Portal</span>
          </span>

          <h2
            id="signin-modal-title"
            className="mt-2 text-2xl font-extrabold tracking-tight"
            style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
          >
            {modalTitle}
          </h2>

          <p className="mt-1 text-center text-xs text-stone-500">
            {modalSubtitle}
          </p>

          <div
            className="mt-3 mb-5 h-1 w-16 rounded-full"
            style={{ backgroundColor: secondaryColor }}
          />

          {/* Error Alert */}
          {error && (
            <div
              role="alert"
              className="w-full flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/90 p-3 text-red-700 mb-4 animate-in slide-in-from-top-2"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <p className="text-xs font-semibold leading-snug">{error}</p>
            </div>
          )}

          {/* Unregistered Account Info Alert */}
          {registrationMsg && (
            <div
              role="status"
              className="w-full flex items-start gap-2.5 rounded-xl border border-amber-300/80 bg-[#FEF3C7]/70 p-3.5 text-stone-800 mb-4 animate-in slide-in-from-top-2"
            >
              <Info
                className="w-4 h-4 mt-0.5 shrink-0"
                style={{ color: primaryColor }}
              />
              <div className="text-xs font-medium leading-snug">
                <p>{registrationMsg}</p>
                <button
                  type="button"
                  onClick={handleSwitchToRegister}
                  className="mt-1.5 inline-flex items-center font-extrabold underline transition-opacity hover:opacity-80 cursor-pointer"
                  style={{ color: primaryColor }}
                >
                  Create a Devotee Account →
                </button>
              </div>
            </div>
          )}

          <form className="w-full flex flex-col" onSubmit={handleFormSubmit}>
            {isOtpSent ? (
              <div className="w-full flex flex-col animate-in fade-in duration-200">
                {/* Active OTP Target Banner */}
                <div className="w-full flex items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-[#FEF3C7]/45 px-3.5 py-2.5 text-xs text-stone-700 mb-4">
                  <span className="flex items-center gap-2 font-semibold truncate">
                    {otpChannel === "email" ? (
                      <Mail
                        className="w-4 h-4 shrink-0"
                        style={{ color: primaryColor }}
                      />
                    ) : (
                      <Phone
                        className="w-4 h-4 shrink-0"
                        style={{ color: primaryColor }}
                      />
                    )}
                    <span className="truncate">{otpTarget}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleChangeTarget}
                    disabled={isLoading}
                    className="font-extrabold hover:underline shrink-0 disabled:opacity-50 cursor-pointer"
                    style={{ color: primaryColor }}
                  >
                    Change
                  </button>
                </div>

                <label
                  htmlFor="signin-otp-input"
                  className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5"
                >
                  6-Digit Verification Code *
                </label>

                <input
                  id="signin-otp-input"
                  ref={otpInputRef}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) =>
                    setOtpCode(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="• • • • • •"
                  disabled={isLoading}
                  className="w-full rounded-xl border border-amber-900/20 bg-white px-4 py-3 text-center text-xl tracking-[0.35em] font-extrabold text-stone-900 placeholder:text-stone-300 placeholder:tracking-[0.25em] focus:border-[#900000] focus:outline-none focus:ring-2 focus:ring-[#900000]/20 transition-all mb-3 disabled:bg-stone-100 disabled:opacity-70"
                />

                {otpChannel === "email" && (
                  <div className="w-full flex justify-end mb-5 px-0.5">
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline disabled:opacity-50 cursor-pointer"
                      style={{ color: primaryColor }}
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${isSendingOtp ? "animate-spin" : ""}`}
                      />
                      <span>Resend Code</span>
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || otpCode.trim().length < 4}
                  className="mt-1 flex w-full h-11 items-center justify-center gap-2 rounded-xl px-6 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  {isVerifyingOtp ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Verify & Login</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleChangeTarget}
                  disabled={isLoading}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In options</span>
                </button>
              </div>
            ) : isCaptchaStep ? (
              <div className="w-full flex flex-col items-center animate-in fade-in duration-200">
                {/* Pending Phone Target Banner */}
                <div className="w-full flex items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-[#FEF3C7]/45 px-3.5 py-2.5 text-xs text-stone-700 mb-4">
                  <span className="flex items-center gap-2 font-semibold truncate">
                    <Phone
                      className="w-4 h-4 shrink-0"
                      style={{ color: primaryColor }}
                    />
                    <span className="truncate">{pendingPhoneDisplay}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleChangeTarget}
                    disabled={isSendingOtp}
                    className="font-extrabold hover:underline shrink-0 disabled:opacity-50 cursor-pointer"
                    style={{ color: primaryColor }}
                  >
                    Change
                  </button>
                </div>

                {/* Visible reCAPTCHA v2 Mount Card */}
                <div className="w-full flex flex-col items-center justify-center rounded-xl border border-amber-200/80 bg-white/90 px-3 py-4 mb-4 shadow-xs">
                  <div
                    id="recaptcha-container"
                    className="flex items-center justify-center min-h-[78px]"
                  />
                  {isSendingOtp && (
                    <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-stone-600">
                      <Loader2
                        className="w-4 h-4 animate-spin"
                        style={{ color: primaryColor }}
                      />
                      <span>Sending verification code...</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleChangeTarget}
                  disabled={isSendingOtp}
                  className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In options</span>
                </button>
              </div>
            ) : (
              <>
                {/* Email Input Card */}
                <div
                  onClick={handleEmailTap}
                  className={`w-full transition-all duration-200 ${
                    isEmailDead ? "opacity-45 cursor-pointer" : "opacity-100"
                  }`}
                >
                  <div className={isEmailDead ? "pointer-events-none" : ""}>
                    <label
                      htmlFor="signin-email-input"
                      className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5"
                    >
                      <span>Email Address</span>
                      {isEmailDead && (
                        <span className="text-[10px] font-semibold normal-case text-amber-700">
                          Click to use email instead
                        </span>
                      )}
                    </label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400"
                        aria-hidden="true"
                      />
                      <input
                        id="signin-email-input"
                        ref={emailInputRef}
                        type="email"
                        name="email"
                        value={email}
                        onChange={handleEmailChange}
                        placeholder="devotee@example.com"
                        disabled={isLoading}
                        className="w-full rounded-xl border border-amber-900/15 bg-white pl-10 pr-4 py-3 text-sm font-medium text-stone-800 placeholder:text-stone-400 focus:border-[#900000]/60 focus:outline-none focus:ring-2 focus:ring-[#900000]/20 transition-all disabled:bg-stone-100 disabled:opacity-70"
                      />
                    </div>
                  </div>
                </div>

                {/* Centered Symmetrical Divider */}
                <div
                  className="flex items-center justify-center gap-3 w-full my-4"
                  role="separator"
                  aria-label="or"
                >
                  <div className="flex-1 h-px bg-amber-200/80" />
                  <span className="shrink-0 text-[11px] font-extrabold uppercase tracking-widest text-stone-400 select-none">
                    OR
                  </span>
                  <div className="flex-1 h-px bg-amber-200/80" />
                </div>

                {/* Phone Input Card */}
                <div
                  ref={phoneContainerRef}
                  onClick={handlePhoneTap}
                  className={`w-full mb-6 relative z-50 transition-all duration-200 ${
                    isPhoneDead ? "opacity-45 cursor-pointer" : "opacity-100"
                  }`}
                >
                  <div className={isPhoneDead ? "pointer-events-none" : ""}>
                    <label className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5">
                      <span>Mobile Number</span>
                      {isPhoneDead && (
                        <span className="text-[10px] font-semibold normal-case text-amber-700">
                          Click to use phone instead
                        </span>
                      )}
                    </label>
                    <PhoneInputField
                      name="phone"
                      value={phone}
                      onChange={handlePhoneChange}
                      onCountryChange={(code) => setCountryCode(code)}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex w-full h-11 items-center justify-center rounded-xl px-6 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  {isSendingOtp || isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Continue to Sign In"
                  )}
                </button>

                <div className="mt-5 pt-4 border-t border-amber-200/60 text-center">
                  <p className="text-xs sm:text-[13px] font-medium text-stone-600">
                    New to Hindu Temple of Kentucky?{" "}
                    <button
                      type="button"
                      onClick={handleSwitchToRegister}
                      className="font-extrabold hover:underline transition-all ml-1 cursor-pointer"
                      style={{ color: primaryColor }}
                    >
                      Register Now
                    </button>
                  </p>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export const SignInModal = ({
  isOpen,
  onClose,
  logoUrl,
  requireOtp = true,
  redirectTo = "",
}) => {
  if (!isOpen) return null;
  return (
    <SignInModalContent
      onClose={onClose}
      logoUrl={logoUrl}
      requireOtp={requireOtp}
      redirectTo={redirectTo}
    />
  );
};
