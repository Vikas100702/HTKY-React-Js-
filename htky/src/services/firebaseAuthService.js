// import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
// import { auth } from "@shared/config/firebaseConfig";

// let activeRecaptchaVerifier = null;

// const FIREBASE_AUTH_ERROR_MAP = Object.freeze({
//     "auth/invalid-phone-number": "Please enter a valid phone number (with country code).",
//     "auth/missing-phone-number": "Phone number cannot be empty.",
//     "auth/quota-exceeded": "The SMS quota has been exceeded. Please try again later.",
//     "auth/too-many-requests": "Too many attempts have been made. Please wait a moment and try again.",
//     "auth/invalid-verification-code": "The OTP you entered is incorrect.",
//     "auth/code-expired": "This OTP has expired. Please request a new OTP.",
//     "auth/captcha-check-failed": "reCAPTCHA verification failed. Please refresh the page.",
// });

// export const formatToE164 = (phone = "", countryCode = "+1") => {
//     const cleanPhone = String(phone).replace(/[^0-9]/g, "");
//     let cleanCode = String(countryCode).replace(/[^0-9]/g, "");

//     if (!cleanCode) {
//         cleanCode = "1";
//     }

//     if (cleanPhone.startsWith(cleanCode)) {
//         return `+${cleanPhone}`;
//     }

//     return `+${cleanCode}${cleanPhone}`;
// };

// export const getOrCreateRecaptchaVerifier = (containerId = "recaptcha-container") => {
//     try {
//         if (activeRecaptchaVerifier) cleanupRecaptchaVerifier();

//         const containerElem = document.getElementById(containerId);

//         if (!containerElem) {
//             const errorMsg = `reCAPTCHA container '#${containerId}' DOM me mojud nahi hai.`;
//             console.error(`[HTKY_APM][RECAPTCHA_DOM_ERROR] ${new Date().toISOString()}`, { containerId });
//             throw new Error(errorMsg);
//         }

//         activeRecaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
//             size: "invisible",
//             callback: () => {
//                 // Invisible reCAPTCHA solved
//             },
//             "expired-callback": () => {
//                 console.warn(`[HTKY_APM][RECAPTCHA_EXPIRED] ${new Date().toISOString()}`);
//                 cleanupRecaptchaVerifier();
//             },
//         });

//         return activeRecaptchaVerifier;
//     } catch (error) {
//         console.error(`[HTKY_APM][RECAPTCHA_INIT_ERROR] ${new Date().toISOString()}`, {
//             message: error?.message || error,
//             stack: error?.stack,
//         });
//         throw error;
//     }
// };

// export const cleanupRecaptchaVerifier = () => {
//     try {
//         if (activeRecaptchaVerifier) {
//             activeRecaptchaVerifier.clear();
//             activeRecaptchaVerifier = null;
//         }
//     } catch (error) {
//         console.warn(`[HTKY_APM][RECAPTCHA_CLEANUP_WARN] ${new Date().toISOString()}`, {
//             message: error?.message || error,
//         });
//         activeRecaptchaVerifier = null;
//     }
// };

// export const requestPhoneOtp = async (rawPhone, countryCode = "+1", containerId = "recaptcha-container") => {
//     try {
//         const formattedPhone = formatToE164(rawPhone, countryCode);

//         if (!rawPhone || String(rawPhone).trim().length < 4) {
//             throw new Error("Please enter a valid phone number.");
//         }

//         const appVerifier = getOrCreateRecaptchaVerifier(containerId);
//         const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);

//         return confirmationResult;
//     } catch (error) {
//         const errorCode = error?.code || "";
//         const userMessage = FIREBASE_AUTH_ERROR_MAP[errorCode] || error?.message || "An error occurred while sending the OTP. Please try again.";

//         console.error(`[HTKY_APM][FIREBASE_SEND_OTP_ERROR] ${new Date().toISOString()}`, {
//             code: errorCode,
//             rawMessage: error?.message,
//             phoneLength: rawPhone?.length
//         });

//         cleanupRecaptchaVerifier();

//         const normalizedError = new Error(userMessage);
//         normalizedError.code = errorCode;
//         throw normalizedError;
//     }
// };

// export const confirmPhoneOtp = async (confirmationResult, otpCode) => {
//     try {
//         if (!confirmationResult || typeof confirmationResult.confirm !== "function") {
//             throw new Error("The verification session has expired. Please request a new OTP.");
//         }

//         const cleanCode = String(otpCode).trim().replace(/[^0-9]/g, "");
//         if (cleanCode.length !== 6) {
//             throw new Error("Kripya pura 6-digit OTP code enter karein.");
//         }

//         const userCredential = await confirmationResult.confirm(cleanCode);

//         cleanupRecaptchaVerifier();

//         return userCredential;
//     } catch (error) {
//         const errorCode = error?.code || "";
//         const userMessage = FIREBASE_AUTH_ERROR_MAP[errorCode] || error?.message || "OTP verification fail ho gaya.";

//         console.error(`[HTKY_APM][FIREBASE_VERIFY_OTP_ERROR] ${new Date().toISOString()}`, {
//             code: errorCode,
//             rawMessage: error?.message,
//         });

//         const normalizedError = new Error(userMessage);
//         normalizedError.code = errorCode;
//         throw normalizedError;
//     }
// };


/**
 * @file htky/src/services/firebaseAuthService.js
 * @description Firebase Phone Authentication & Visible reCAPTCHA v2 Service for HTKY.
 * Enforces explicit visible reCAPTCHA ("I'm not a robot") verification before dispatching
 * SMS OTPs, prevents DOM widget collisions via deterministic cleanup, and normalizes
 * Firebase error codes with structured observability telemetry.
 */

import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth } from "@shared/config/firebaseConfig";

let activeRecaptchaVerifier = null;
let activeContainerId = null;

const FIREBASE_AUTH_ERROR_MAP = Object.freeze({
    "auth/invalid-phone-number": "Please enter a valid phone number with country code.",
    "auth/missing-phone-number": "Phone number cannot be empty.",
    "auth/quota-exceeded": "The SMS quota has been exceeded. Please try again later.",
    "auth/too-many-requests": "Too many attempts have been made. Please wait a moment and try again.",
    "auth/invalid-verification-code": "The verification code you entered is incorrect.",
    "auth/code-expired": "This verification code has expired. Please request a new code.",
    "auth/captcha-check-failed": "reCAPTCHA verification failed. Please check the box again.",
    "auth/invalid-app-credential":
        "Phone verification could not be authorized for this domain. Please verify reCAPTCHA and ensure this domain is authorized in Firebase.",
    "auth/network-request-failed": "Network error while contacting verification service. Please check your connection.",
});

/**
 * Formats a raw phone number and dial code into strict E.164 format (e.g., "+15025551234").
 *
 * @param {string} [phone=""] - Raw phone number input.
 * @param {string} [countryCode="+1"] - Country dial code.
 * @returns {string} E.164 formatted phone number.
 */
export const formatToE164 = (phone = "", countryCode = "+1") => {
    const cleanPhone = String(phone).replace(/[^0-9]/g, "");
    let cleanCode = String(countryCode).replace(/[^0-9]/g, "");

    if (!cleanCode) {
        cleanCode = "1";
    }

    return `+${cleanCode}${cleanPhone}`;
};

/**
 * Safely tears down any active RecaptchaVerifier instance and clears its host DOM node
 * to prevent "reCAPTCHA has already been rendered in this element" errors.
 *
 * @param {string} [containerId] - Optional DOM container ID override.
 */
export const cleanupRecaptchaVerifier = (containerId) => {
    const targetId = containerId || activeContainerId || "recaptcha-container";

    try {
        if (activeRecaptchaVerifier) {
            activeRecaptchaVerifier.clear();
            activeRecaptchaVerifier = null;
        }
    } catch (error) {
        console.warn(`[HTKY_APM][RECAPTCHA_CLEANUP_WARN] ${new Date().toISOString()}`, {
            message: error?.message || error,
            containerId: targetId,
        });
        activeRecaptchaVerifier = null;
    }

    try {
        if (typeof document !== "undefined" && targetId) {
            const containerElem = document.getElementById(targetId);
            if (containerElem) {
                containerElem.innerHTML = "";
            }
        }
    } catch {
        // Ignore DOM cleanup errors during unmount
    }

    activeContainerId = null;
};

/**
 * Renders a visible reCAPTCHA v2 checkbox ("I'm not a robot") inside `containerId`
 * and resolves only after the user solves the challenge (or rejects on expiration/error).
 *
 * @param {string} [containerId="recaptcha-container"] - Target DOM container ID.
 * @returns {Promise<RecaptchaVerifier>} Verified RecaptchaVerifier instance ready for `signInWithPhoneNumber`.
 */
export const renderAndVerifyVisibleRecaptcha = (containerId = "recaptcha-container") => {
    return new Promise((resolve, reject) => {
        try {
            cleanupRecaptchaVerifier(containerId);

            const containerElem = document.getElementById(containerId);
            if (!containerElem) {
                const domError = new Error(`reCAPTCHA container '#${containerId}' was not found in the DOM.`);
                console.error(`[HTKY_APM][RECAPTCHA_DOM_ERROR] ${new Date().toISOString()}`, {
                    containerId,
                });
                reject(domError);
                return;
            }

            let isSettled = false;

            const verifier = new RecaptchaVerifier(auth, containerId, {
                size: "normal",
                theme: "light",
                callback: () => {
                    if (!isSettled) {
                        isSettled = true;
                        resolve(verifier);
                    }
                },
                "expired-callback": () => {
                    console.warn(`[HTKY_APM][RECAPTCHA_EXPIRED] ${new Date().toISOString()}`, {
                        containerId,
                    });
                    cleanupRecaptchaVerifier(containerId);
                    if (!isSettled) {
                        isSettled = true;
                        reject(new Error("reCAPTCHA expired. Please check the box again."));
                    }
                },
                "error-callback": (err) => {
                    console.error(`[HTKY_APM][RECAPTCHA_WIDGET_ERROR] ${new Date().toISOString()}`, {
                        containerId,
                        message: err?.message || err,
                    });
                    cleanupRecaptchaVerifier(containerId);
                    if (!isSettled) {
                        isSettled = true;
                        reject(new Error("reCAPTCHA failed to load. Please refresh and try again."));
                    }
                },
            });

            activeRecaptchaVerifier = verifier;
            activeContainerId = containerId;

            verifier.render().catch((renderErr) => {
                console.error(`[HTKY_APM][RECAPTCHA_RENDER_ERROR] ${new Date().toISOString()}`, {
                    containerId,
                    code: renderErr?.code || "",
                    message: renderErr?.message || renderErr,
                });
                cleanupRecaptchaVerifier(containerId);
                if (!isSettled) {
                    isSettled = true;
                    reject(
                        new Error(
                            FIREBASE_AUTH_ERROR_MAP[renderErr?.code] ||
                            "Unable to initialize security verification. Please try again."
                        )
                    );
                }
            });
        } catch (error) {
            console.error(`[HTKY_APM][RECAPTCHA_INIT_ERROR] ${new Date().toISOString()}`, {
                containerId,
                message: error?.message || error,
            });
            cleanupRecaptchaVerifier(containerId);
            reject(error);
        }
    });
};

/**
 * Dispatches a Firebase SMS OTP after the user solves the visible reCAPTCHA challenge.
 * Accepts either a pre-verified `RecaptchaVerifier` or renders one inside `containerId`.
 *
 * @param {string} rawPhone - User-entered local phone digits.
 * @param {string} [countryCode="+1"] - Selected dial code.
 * @param {string} [containerId="recaptcha-container"] - DOM container ID for visible reCAPTCHA.
 * @param {RecaptchaVerifier|null} [verifiedVerifier=null] - Pre-solved RecaptchaVerifier instance.
 * @returns {Promise<import("firebase/auth").ConfirmationResult>} Firebase confirmation result.
 */
export const requestPhoneOtp = async (
    rawPhone,
    countryCode = "+1",
    containerId = "recaptcha-container",
    verifiedVerifier = null
) => {
    try {
        const cleanDigits = String(rawPhone || "").replace(/[^0-9]/g, "");
        if (cleanDigits.length < 6) {
            throw new Error("Please enter a valid phone number.");
        }

        const formattedPhone = formatToE164(cleanDigits, countryCode);
        const appVerifier =
            verifiedVerifier || (await renderAndVerifyVisibleRecaptcha(containerId));

        const confirmationResult = await signInWithPhoneNumber(
            auth,
            formattedPhone,
            appVerifier
        );

        cleanupRecaptchaVerifier(containerId);
        return confirmationResult;
    } catch (error) {
        const errorCode = error?.code || "";
        const userMessage =
            FIREBASE_AUTH_ERROR_MAP[errorCode] ||
            error?.message ||
            "An error occurred while sending the verification code. Please try again.";

        console.error(`[HTKY_APM][FIREBASE_SEND_OTP_ERROR] ${new Date().toISOString()}`, {
            code: errorCode,
            rawMessage: error?.message,
            phoneLength: String(rawPhone || "").replace(/[^0-9]/g, "").length,
        });

        cleanupRecaptchaVerifier(containerId);

        const normalizedError = new Error(userMessage);
        normalizedError.code = errorCode;
        throw normalizedError;
    }
};

/**
 * Confirms the 6-digit SMS OTP code against Firebase's ConfirmationResult.
 *
 * @param {import("firebase/auth").ConfirmationResult} confirmationResult - Result returned by `requestPhoneOtp`.
 * @param {string} otpCode - 6-digit verification code entered by user.
 * @returns {Promise<import("firebase/auth").UserCredential>} Authenticated Firebase credential.
 */
export const confirmPhoneOtp = async (confirmationResult, otpCode) => {
    try {
        if (!confirmationResult || typeof confirmationResult.confirm !== "function") {
            throw new Error("The verification session has expired. Please request a new code.");
        }

        const cleanCode = String(otpCode || "").trim().replace(/[^0-9]/g, "");
        if (cleanCode.length !== 6) {
            throw new Error("Please enter the complete 6-digit verification code.");
        }

        const userCredential = await confirmationResult.confirm(cleanCode);
        cleanupRecaptchaVerifier();

        return userCredential;
    } catch (error) {
        const errorCode = error?.code || "";
        const userMessage =
            FIREBASE_AUTH_ERROR_MAP[errorCode] ||
            error?.message ||
            "Verification failed. Please check the code and try again.";

        console.error(`[HTKY_APM][FIREBASE_VERIFY_OTP_ERROR] ${new Date().toISOString()}`, {
            code: errorCode,
            rawMessage: error?.message,
        });

        const normalizedError = new Error(userMessage);
        normalizedError.code = errorCode;
        throw normalizedError;
    }
};