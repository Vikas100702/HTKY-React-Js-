/**
 * @file hsky/src/hooks/queries/Auth/useParentLoginController.js
 * @description Standalone controller hook for HSKY Parent Login.
 * Handles Email OTP (`checkDevoteeExistWeb` -> `sendMemberAuthCode` -> `verifyMemberCode` -> `parentLoginWeb`)
 * and Firebase Phone OTP (`checkDevoteeExistWeb` -> visible reCAPTCHA -> SMS OTP -> `parentLoginWeb`).
 * Completely decoupled from Event Registration so it can be reused anywhere.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import {
    checkDevoteeExistWeb,
    parentLoginWeb,
    sendMemberAuthCode,
    verifyMemberCode,
} from "./parentAuthApi";
import {
    cleanupRecaptchaVerifier,
    confirmPhoneOtp,
    renderAndVerifyVisibleRecaptcha,
    requestPhoneOtp,
} from "@/services/firebaseAuthService";
import { useAuthStore } from "@/store/useAuthStore";
import { decodeBase64 } from "@/utils/base64";
import { logError } from "@/utils/logger";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RECAPTCHA_CONTAINER_ID = "recaptcha-container";

const normalizeDigits = (val) => String(val || "").replace(/\D/g, "").trim();

/**
 * Normalizes a `parentLoginWeb` record into a clean user object for `useAuthStore.login(...)`.
 *
 * @param {object} record - Raw parent record from `parentLoginWeb`.
 * @param {string} token - JWT token returned from `parentLoginWeb`.
 * @returns {object} Normalized auth user object.
 */
const buildAuthUser = (record, token) => {
    const email = decodeBase64(record?.email) || "";
    const phone = decodeBase64(record?.phone) || "";

    return {
        _id: record?._id || "",
        id: record?._id || "",
        parentId: record?._id || "",
        parentDevoteeId: record?.parentDevoteeId || "",
        refDataName: String(record?.refDataName || "").trim(),
        firstName: String(record?.firstName || "").trim(),
        lastName: String(record?.lastName || "").trim(),
        email,
        phone,
        countryCode: String(record?.contryCode || "+1").trim(),
        primary: String(record?.primary || "").trim(),
        memberTypes: String(record?.memberTypes || "PARENT").trim(),
        token: token || String(record?.token || "").trim(),
    };
};

/**
 * Controller hook for the HSKY Parent Login Modal.
 *
 * @param {{
 *   onSuccess?: (user: object) => void,
 *   onClose?: () => void,
 *   initialEmail?: string,
 *   initialMethod?: "email" | "phone",
 *   autoSendOtp?: boolean,
 * }} [options]
 */
export const useParentLoginController = ({
    onSuccess,
    onClose,
    initialEmail = "",
    initialMethod = "email",
    autoSendOtp = false,
} = {}) => {
    const loginToStore = useAuthStore((state) => state.login);

    // "email" | "phone"
    const [authMethod, setAuthMethod] = useState(initialMethod);
    // "input" | "captcha" | "otp"
    const [stage, setStage] = useState("input");

    const [email, setEmail] = useState(initialEmail);
    const [phone, setPhone] = useState("");
    const [countryCode, setCountryCode] = useState("+1");
    const [otpCode, setOtpCode] = useState("");

    const [isLoading, setIsLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
    const [showRegisterPrompt, setShowRegisterPrompt] = useState(false);

    const abortControllerRef = useRef(null);
    const confirmationResultRef = useRef(null);
    const isMountedRef = useRef(true);
    const hasAutoSentRef = useRef(false);

    const resetAbortController = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();
        return abortControllerRef.current.signal;
    };

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            cleanupRecaptchaVerifier(RECAPTCHA_CONTAINER_ID);
        };
    }, []);

    const resetFlow = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        cleanupRecaptchaVerifier(RECAPTCHA_CONTAINER_ID);
        confirmationResultRef.current = null;
        setStage("input");
        setOtpCode("");
        setIsLoading(false);
        setStatusMessage({ type: "", text: "" });
        setShowRegisterPrompt(false);
    }, []);

    const handleMethodSwitch = useCallback(
        (method) => {
            if (method === authMethod) return;
            resetFlow();
            setAuthMethod(method);
        },
        [authMethod, resetFlow]
    );

    /**
     * Renders visible reCAPTCHA only AFTER `#recaptcha-container` is mounted
     * in the DOM (`stage === "captcha"`), then dispatches Firebase SMS OTP once solved.
     */
    useEffect(() => {
        if (stage !== "captcha" || authMethod !== "phone") return;

        const cleanPhone = normalizeDigits(phone);
        if (!cleanPhone || cleanPhone.length < 10) return;

        let isCancelled = false;

        const startRecaptchaAndOtp = async () => {
            try {
                const fullPhone = `${countryCode}${cleanPhone}`;
                await renderAndVerifyVisibleRecaptcha(RECAPTCHA_CONTAINER_ID);

                if (isCancelled || !isMountedRef.current) return;

                setIsLoading(true);
                const confirmationResult = await requestPhoneOtp(fullPhone);

                if (isCancelled || !isMountedRef.current) return;

                confirmationResultRef.current = confirmationResult;
                setStage("otp");
                setOtpCode("");
                setStatusMessage({
                    type: "success",
                    text: `OTP sent to ${fullPhone}.`,
                });
            } catch (error) {
                if (isCancelled || !isMountedRef.current) return;
                logError("HSKY_PARENT_LOGIN_RECAPTCHA_OR_OTP_ERROR", error);
                cleanupRecaptchaVerifier(RECAPTCHA_CONTAINER_ID);
                setStage("input");
                setStatusMessage({
                    type: "error",
                    text: error?.message || "Failed to send SMS OTP. Please try again.",
                });
            } finally {
                if (!isCancelled && isMountedRef.current) {
                    setIsLoading(false);
                }
            }
        };

        startRecaptchaAndOtp();

        return () => {
            isCancelled = true;
        };
    }, [stage, authMethod, phone, countryCode]);

    /**
     * Step 1 & 2: Check user existence first, then send Email OTP or advance to Phone captcha stage.
     */
    const handleContinue = useCallback(async () => {
        setStatusMessage({ type: "", text: "" });
        setShowRegisterPrompt(false);

        if (authMethod === "email") {
            const cleanEmail = String(email || "").trim();
            if (!cleanEmail || !EMAIL_PATTERN.test(cleanEmail)) {
                setStatusMessage({
                    type: "error",
                    text: "Please enter a valid email address.",
                });
                return;
            }

            const signal = resetAbortController();
            setIsLoading(true);

            try {
                // 1. Check devotee existence
                const existResult = await checkDevoteeExistWeb({
                    email: cleanEmail,
                    isMobile: false,
                    signal,
                });

                if (!isMountedRef.current) return;

                if (!existResult.exists) {
                    setShowRegisterPrompt(true);
                    setStatusMessage({
                        type: "error",
                        text: "Account not found. Please register to continue.",
                    });
                    return;
                }

                // 2. Send Email OTP
                const otpResult = await sendMemberAuthCode({
                    emailID: cleanEmail,
                    signal,
                });

                if (!isMountedRef.current) return;

                if (!otpResult.ok) {
                    setStatusMessage({
                        type: "error",
                        text: otpResult.message || "Unable to send OTP. Please try again.",
                    });
                    return;
                }

                setStage("otp");
                setOtpCode("");
                setStatusMessage({
                    type: "success",
                    text: `Verification code sent to ${cleanEmail}.`,
                });
            } catch (error) {
                if (error?.isCanceled || !isMountedRef.current) return;
                logError("HSKY_PARENT_LOGIN_EMAIL_INIT_ERROR", error);
                setStatusMessage({
                    type: "error",
                    text: error?.message || "Something went wrong. Please try again.",
                });
            } finally {
                if (isMountedRef.current) {
                    setIsLoading(false);
                }
            }
            return;
        }

        // Phone flow (Firebase Phone Auth + visible reCAPTCHA)
        const cleanPhone = normalizeDigits(phone);
        if (!cleanPhone || cleanPhone.length < 10) {
            setStatusMessage({
                type: "error",
                text: "Please enter a valid 10-digit phone number.",
            });
            return;
        }

        const signal = resetAbortController();
        setIsLoading(true);

        try {
            // 1. Check devotee existence by phone before rendering reCAPTCHA
            const existResult = await checkDevoteeExistWeb({
                email: "",
                phone: cleanPhone,
                isMobile: true,
                signal,
            });

            if (!isMountedRef.current) return;

            if (!existResult.exists) {
                setShowRegisterPrompt(true);
                setStatusMessage({
                    type: "error",
                    text: "Account not found. Please register to continue.",
                });
                setIsLoading(false);
                return;
            }

            // 2. Move to captcha stage; the useEffect above renders reCAPTCHA after DOM mount
            setStage("captcha");
            setIsLoading(false);
        } catch (error) {
            if (error?.isCanceled || !isMountedRef.current) return;
            logError("HSKY_PARENT_LOGIN_PHONE_INIT_ERROR", error);
            cleanupRecaptchaVerifier(RECAPTCHA_CONTAINER_ID);
            setStage("input");
            setStatusMessage({
                type: "error",
                text: error?.message || "Failed to verify phone number. Please try again.",
            });
            setIsLoading(false);
        }
    }, [authMethod, email, phone]);

    useEffect(() => {
        if (!autoSendOtp || initialMethod !== "email") return;
        const cleanEmail = String(initialEmail || "").trim();
        if (!cleanEmail || !EMAIL_PATTERN.test(cleanEmail) || hasAutoSentRef.current) {
            return;
        }
        hasAutoSentRef.current = true;
        handleContinue();
    }, [autoSendOtp, initialMethod, initialEmail, handleContinue]);

    /**
     * Step 3 & 4: Verify OTP, then call `parentLoginWeb` and persist session in Zustand.
     */
    const handleVerifyOtp = useCallback(async () => {
        const cleanCode = String(otpCode || "").trim();
        if (!cleanCode || cleanCode.length < 6) {
            setStatusMessage({
                type: "error",
                text: "Please enter the 6-digit verification code.",
            });
            return;
        }

        const signal = resetAbortController();
        setIsLoading(true);
        setStatusMessage({ type: "", text: "" });

        try {
            const cleanEmail = String(email || "").trim();
            const cleanPhone = normalizeDigits(phone);

            if (authMethod === "email") {
                const verifyResult = await verifyMemberCode({
                    emailID: cleanEmail,
                    code: cleanCode,
                    signal,
                });

                if (!isMountedRef.current) return;

                if (!verifyResult.ok) {
                    setStatusMessage({
                        type: "error",
                        text: verifyResult.message || "Invalid OTP code. Please try again.",
                    });
                    return;
                }
            } else {
                if (!confirmationResultRef.current) {
                    setStatusMessage({
                        type: "error",
                        text: "OTP session expired. Please request a new code.",
                    });
                    setStage("input");
                    return;
                }
                await confirmPhoneOtp(confirmationResultRef.current, cleanCode);
                if (!isMountedRef.current) return;
            }

            // Fetch parent profile & token via parentLoginWeb
            const loginResult = await parentLoginWeb({
                email: authMethod === "email" ? cleanEmail : "",
                phone: authMethod === "phone" ? cleanPhone : "",
                isMobile: authMethod === "phone",
                signal,
            });

            if (!isMountedRef.current) return;

            if (!loginResult.found || !loginResult.record) {
                setShowRegisterPrompt(true);
                setStatusMessage({
                    type: "error",
                    text: "No parent account found for these credentials. Please register.",
                });
                return;
            }

            const authUser = buildAuthUser(loginResult.record, loginResult.token);
            loginToStore?.(authUser);

            setStatusMessage({
                type: "success",
                text: "Login successful!",
            });

            onSuccess?.(authUser);
            if (!onSuccess) {
                onClose?.();
            }
        } catch (error) {
            if (error?.isCanceled || !isMountedRef.current) return;
            logError("HSKY_PARENT_LOGIN_VERIFY_ERROR", error);
            setStatusMessage({
                type: "error",
                text: error?.message || "Verification failed. Please try again.",
            });
        } finally {
            if (isMountedRef.current) {
                setIsLoading(false);
            }
        }
    }, [authMethod, email, phone, otpCode, loginToStore, onSuccess, onClose]);

    return {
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
        recaptchaContainerId: RECAPTCHA_CONTAINER_ID,
        handleMethodSwitch,
        handleContinue,
        handleVerifyOtp,
        resetFlow,
    };
};