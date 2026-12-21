import { useCallback, useEffect, useRef, useState } from "react";
import {
    checkDevoteeExistWeb,
    parentLoginWeb,
    sendMemberAuthCode,
    verifyMemberCode,
} from "./eventRegistrationApi";
import { logError } from "@/utils/logger";
import { decodeBase64 } from "@/utils/base64";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizeYesNo = (val) => {
    const upper = String(val || "").trim().toUpperCase();
    if (upper === "YES") return "Yes";
    if (upper === "NO") return "No";
    return "";
};

const normalizePrimaryRole = (val, fallback) => {
    const upper = String(val || "").trim().toUpperCase();
    if (upper === "MOTHER") return "Mother";
    if (upper === "FATHER") return "Father";
    return fallback;
};

const mapParentLoginAutofill = (record, fallbackRole) => {
    const primaryParent = normalizePrimaryRole(record?.primary, fallbackRole);
    const motherEmail = decodeBase64(record?.motherEmail);
    const motherPhone = decodeBase64(record?.motherPhone);
    const fatherEmail = decodeBase64(record?.fatherEmail);
    const fatherPhone = decodeBase64(record?.fatherPhone);

    return {
        ...(record?.hearAbout ? { hearAbout: String(record.hearAbout).trim() } : {}),
        ...(record?.hearAboutOther
            ? { hearAboutOther: String(record.hearAboutOther).trim() }
            : {}),
        ...(primaryParent ? { primaryParent } : {}),
        ...(motherEmail ? { motherEmail } : {}),
        ...(motherPhone ? { motherPhone } : {}),
        ...(record?.motherFirstName
            ? { motherFirstName: String(record.motherFirstName).trim() }
            : {}),
        ...(record?.motherLastName
            ? { motherLastName: String(record.motherLastName).trim() }
            : {}),
        ...(record?.motherAllowWhatsAppGroup
            ? { motherWhatsappConsent: normalizeYesNo(record.motherAllowWhatsAppGroup) }
            : {}),
        ...(fatherEmail ? { fatherEmail } : {}),
        ...(fatherPhone ? { fatherPhone } : {}),
        ...(record?.fatherFirstName
            ? { fatherFirstName: String(record.fatherFirstName).trim() }
            : {}),
        ...(record?.fatherLastName
            ? { fatherLastName: String(record.fatherLastName).trim() }
            : {}),
        ...(record?.fatherAllowWhatsAppGroup
            ? { fatherWhatsappConsent: normalizeYesNo(record.fatherAllowWhatsAppGroup) }
            : {}),
        ...(record?.asAParent
            ? { parentConsentAgreed: String(record.asAParent).toUpperCase() === "YES" }
            : {}),
        ...(record?.asAVolunteer
            ? { volunteerConsent: String(record.asAVolunteer).toUpperCase() === "YES" }
            : {}),
    };
};

const mapDevoteeAutofill = (record, primaryRole) => {
    const email = decodeBase64(record?.email);
    const phone = decodeBase64(record?.phone);
    const firstName = String(record?.firstName || "").trim();
    const lastName = String(record?.lastName || "").trim();

    if (primaryRole === "Father") {
        return {
            ...(email ? { fatherEmail: email } : {}),
            ...(phone ? { fatherPhone: phone } : {}),
            ...(firstName ? { fatherFirstName: firstName } : {}),
            ...(lastName ? { fatherLastName: lastName } : {}),
        };
    }

    return {
        ...(email ? { motherEmail: email } : {}),
        ...(phone ? { motherPhone: phone } : {}),
        ...(firstName ? { motherFirstName: firstName } : {}),
        ...(lastName ? { motherLastName: lastName } : {}),
    };
};

export const useStep1Verification = ({
    primaryParent,
    primaryEmail,
    onAutofill,
}) => {
    const [otpCode, setOtpCode] = useState("");
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const [isSendingOtp, setIsSendingOtp] = useState(false);
    const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
    const [parentToken, setParentToken] = useState("");

    const abortControllerRef = useRef(null);

    const resetAbortController = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();
        return abortControllerRef.current.signal;
    };

    useEffect(() => {
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, []);

    const resetVerification = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        setOtpCode("");
        setIsOtpSent(false);
        setIsEmailVerified(false);
        setIsSendingOtp(false);
        setIsVerifyingOtp(false);
        setStatusMessage({ type: "", text: "" });
        setParentToken("");
    }, []);

    const handleSendOtp = useCallback(async () => {
        const cleanEmail = String(primaryEmail || "").trim();
        if (!cleanEmail || !EMAIL_PATTERN.test(cleanEmail)) {
            setStatusMessage({
                type: "error",
                text: "Please enter a valid email address before sending OTP.",
            });
            return;
        }

        const signal = resetAbortController();
        setIsSendingOtp(true);
        setStatusMessage({ type: "", text: "" });

        try {
            const result = await sendMemberAuthCode({ emailID: cleanEmail, signal });
            if (result.ok) {
                setIsOtpSent(true);
                setOtpCode("");
                setStatusMessage({
                    type: "success",
                    text: `OTP sent to ${cleanEmail}. Please check your inbox.`,
                });
            } else {
                setStatusMessage({
                    type: "error",
                    text: result.message || "Unable to send OTP. Please try again.",
                });
            }
        } catch (error) {
            if (error?.isCanceled) return;
            logError("HSKY_STEP1_SEND_OTP_ERROR", error);
            setStatusMessage({
                type: "error",
                text: error?.message || "Failed to send OTP. Please try again.",
            });
        } finally {
            setIsSendingOtp(false);
        }
    }, [primaryEmail]);

    const handleVerifyOtp = useCallback(async () => {
        const cleanEmail = String(primaryEmail || "").trim();
        const cleanCode = String(otpCode || "").trim();

        if (!cleanCode) {
            setStatusMessage({
                type: "error",
                text: "Please enter the OTP code received on your email.",
            });
            return;
        }

        const signal = resetAbortController();
        setIsVerifyingOtp(true);
        setStatusMessage({ type: "", text: "" });

        try {
            const verifyResult = await verifyMemberCode({
                emailID: cleanEmail,
                code: cleanCode,
                signal,
            });

            if (!verifyResult.ok) {
                setStatusMessage({
                    type: "error",
                    text: verifyResult.message || "Invalid OTP code. Please try again.",
                });
                return;
            }

            setIsEmailVerified(true);

            // Step 2: Check if devotee exists
            const existResult = await checkDevoteeExistWeb({
                email: cleanEmail,
                signal,
            });

            if (!existResult.exists) {
                setStatusMessage({
                    type: "success",
                    text: "Email verified. Please fill in your details below.",
                });
                return;
            }

            // Step 3: Fetch HSKY parent login profile for autofill
            const loginResult = await parentLoginWeb({
                email: cleanEmail,
                signal,
            });

            if (loginResult.found && loginResult.record) {
                if (loginResult.token) {
                    setParentToken(loginResult.token);
                }
                onAutofill?.(mapParentLoginAutofill(loginResult.record, primaryParent));
                setStatusMessage({
                    type: "success",
                    text: "Email verified and existing parent details autofilled.",
                });
            } else if (existResult.record) {
                onAutofill?.(mapDevoteeAutofill(existResult.record, primaryParent));
                setStatusMessage({
                    type: "success",
                    text: "Email verified. Available account details have been autofilled.",
                });
            } else {
                setStatusMessage({
                    type: "success",
                    text: "Email verified. Please complete the remaining details.",
                });
            }
        } catch (error) {
            if (error?.isCanceled) return;
            logError("HSKY_STEP1_VERIFY_OTP_ERROR", error);
            setStatusMessage({
                type: "error",
                text: error?.message || "Verification failed. Please try again.",
            });
        } finally {
            setIsVerifyingOtp(false);
        }
    }, [otpCode, primaryEmail, primaryParent, onAutofill]);

    return {
        otpCode,
        setOtpCode,
        isOtpSent,
        isEmailVerified,
        isSendingOtp,
        isVerifyingOtp,
        statusMessage,
        parentToken,
        handleSendOtp,
        handleVerifyOtp,
        resetVerification,
    };
};