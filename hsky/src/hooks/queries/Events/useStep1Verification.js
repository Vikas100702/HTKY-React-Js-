/**
 * @file hsky/src/hooks/queries/Events/useStep1Verification.js
 * @description Single common verification & autofill flow for BOTH:
 * 1. Already logged-in parent (Navbar login -> Register Now)
 * 2. Newly verified parent (Register Now -> Verify -> ParentLoginModal OTP)
 * Uses Zustand `useAuthStore` + `localStorage` (`hsky-auth-storage`) as the single source of truth.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { getParentDetails } from "./eventRegistrationApi";
import { useAuthStore } from "@/store/useAuthStore";
import { logError } from "@/utils/logger";
import { decodeBase64 } from "@/utils/base64";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AUTH_STORAGE_KEY = "hsky-auth-storage";

/**
 * Single helper to resolve active parent session from Zustand OR localStorage.
 */
const resolveActiveParentSession = (storeState) => {
    const storeId = String(
        storeState?.user?.parentId ||
        storeState?.user?._id ||
        storeState?.user?.id ||
        storeState?.userId ||
        ""
    ).trim();
    const storeToken = String(
        storeState?.token || storeState?.user?.token || ""
    ).trim();

    if (storeState?.isAuthenticated && storeId) {
        return { isAuth: true, parentId: storeId, token: storeToken };
    }

    try {
        const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
        if (!raw) return { isAuth: false, parentId: "", token: "" };
        const parsed = JSON.parse(raw);
        const persisted = parsed?.state || parsed || null;
        if (!persisted) return { isAuth: false, parentId: "", token: "" };

        const persistedId = String(
            persisted.user?.parentId ||
            persisted.user?._id ||
            persisted.user?.id ||
            persisted.userId ||
            ""
        ).trim();
        const persistedToken = String(
            persisted.token || persisted.user?.token || ""
        ).trim();

        return {
            isAuth: Boolean(persisted.isAuthenticated && persistedId),
            parentId: persistedId,
            token: persistedToken,
        };
    } catch {
        return { isAuth: false, parentId: "", token: "" };
    }
};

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

const normalizeGrade = (rawGrade) => {
    const clean = String(rawGrade || "").trim();
    if (!clean) return "";
    if (clean.toUpperCase() === "GRADE K") return "Grade K";
    if (clean.toUpperCase() === "PREK" || clean.toUpperCase() === "PRE K") {
        return "Pre-K";
    }
    return clean;
};

const mapParentDetailsAutofill = (record, fallbackRole) => {
    const primaryParent = normalizePrimaryRole(record?.primary, fallbackRole);
    const motherEmail = decodeBase64(record?.motherEmail);
    const motherPhone = decodeBase64(record?.motherPhone);
    const fatherEmail = decodeBase64(record?.fatherEmail);
    const fatherPhone = decodeBase64(record?.fatherPhone);

    const rawStudents = Array.isArray(record?.studentsList)
        ? record.studentsList
        : [];

    const students = rawStudents
        .filter((s) => s && typeof s === "object")
        .map((s, idx) => ({
            id: String(s._id || s.studentId || `student-${idx + 1}`),
            firstName: String(s.firstName || "").trim(),
            lastName: String(s.lastName || "").trim(),
            grade: normalizeGrade(s.grade),
            isExisting: true,
        }));

    const firstSignature =
        rawStudents.find((s) => s?.consentDisclaimerSignature)
            ?.consentDisclaimerSignature || null;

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
        ...(students.length > 0 ? { students } : {}),
        ...(firstSignature?.consentFirstName
            ? { consentFirstName: String(firstSignature.consentFirstName).trim() }
            : {}),
        ...(firstSignature?.consentLastName
            ? { consentLastName: String(firstSignature.consentLastName).trim() }
            : {}),
        ...(firstSignature?.consentSignedDate
            ? { consentSignedDate: String(firstSignature.consentSignedDate).trim() }
            : {}),
        ...(record?.asAParent
            ? { parentConsentAgreed: String(record.asAParent).toUpperCase() === "YES" }
            : {}),
        ...(record?.asAVolunteer
            ? { volunteerConsent: String(record.asAVolunteer).toUpperCase() === "YES" }
            : {}),
    };
};

export const useStep1Verification = ({
    primaryParent,
    primaryEmail,
    onAutofill,
}) => {
    const authUser = useAuthStore((state) => state.user);
    const authUserId = useAuthStore((state) => state.userId);
    const authToken = useAuthStore((state) => state.token);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
    const [parentToken, setParentToken] = useState("");

    const abortControllerRef = useRef(null);
    const loadedParentIdRef = useRef("");
    const isMountedRef = useRef(true);

    const onAutofillRef = useRef(onAutofill);
    const primaryParentRef = useRef(primaryParent);

    useEffect(() => {
        onAutofillRef.current = onAutofill;
    }, [onAutofill]);

    useEffect(() => {
        primaryParentRef.current = primaryParent;
    }, [primaryParent]);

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
        };
    }, []);

    /**
     * SINGLE COMMON FUNCTION for both Case 1 (already logged in) & Case 2 (just verified).
     * Calls `getParentDetails` once per parentId and autofills Step 1.
     */
    const fetchAndAutofillParent = useCallback(async (parentId, token = "") => {
        const cleanId = String(parentId || "").trim();
        if (!cleanId) return;

        // Prevent duplicate concurrent fetches for the same parentId
        if (loadedParentIdRef.current === cleanId) return;
        loadedParentIdRef.current = cleanId;

        const signal = resetAbortController();
        setIsLoadingDetails(true);
        setStatusMessage({ type: "", text: "" });

        try {
            const detailsResult = await getParentDetails({
                parentId: cleanId,
                currentSessionId: "",
                signal,
            });

            if (!isMountedRef.current) return;

            if (token) {
                setParentToken(token);
            }

            if (detailsResult.found && detailsResult.record) {
                onAutofillRef.current?.(
                    mapParentDetailsAutofill(detailsResult.record, primaryParentRef.current)
                );
                setIsEmailVerified(true);
                setStatusMessage({
                    type: "success",
                    text: "",
                });
            } else {
                setIsEmailVerified(true);
                setStatusMessage({
                    type: "success",
                    text: "Verified. Please complete the remaining details below.",
                });
            }
        } catch (error) {
            if (error?.isCanceled || !isMountedRef.current) return;
            loadedParentIdRef.current = "";
            logError("HSKY_STEP1_GET_PARENT_DETAILS_ERROR", error, {
                parentId: cleanId,
            });
            setStatusMessage({
                type: "error",
                text:
                    error?.message ||
                    "Verified, but failed to load existing student details.",
            });
        } finally {
            if (isMountedRef.current) {
                setIsLoadingDetails(false);
            }
        }
    }, []);

    /**
     * Common effect: whenever this hook mounts OR auth state changes (Navbar login OR Modal login),
     * resolve the active parent session and trigger `fetchAndAutofillParent`.
     */
    useEffect(() => {
        const session = resolveActiveParentSession({
            isAuthenticated,
            user: authUser,
            userId: authUserId,
            token: authToken,
        });

        if (!session.isAuth || !session.parentId) {
            return;
        }

        // Defer the fetch to the next task so state updates caused by it are
        // performed from an asynchronous callback rather than synchronously in
        // the effect body.
        const timeoutId = window.setTimeout(() => {
            fetchAndAutofillParent(session.parentId, session.token);
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, [isAuthenticated, authUser, authUserId, authToken, fetchAndAutofillParent]);

    const resetVerification = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        loadedParentIdRef.current = "";
        setIsLoginModalOpen(false);
        setIsEmailVerified(false);
        setIsLoadingDetails(false);
        setStatusMessage({ type: "", text: "" });
        setParentToken("");
    }, []);

    /**
     * Opens `ParentLoginModal` pre-filled with the email entered in Step 1.
     */
    const handleOpenVerifyModal = useCallback(() => {
        const cleanEmail = String(primaryEmail || "").trim();
        if (!cleanEmail || !EMAIL_PATTERN.test(cleanEmail)) {
            setStatusMessage({
                type: "error",
                text: "Please enter a valid email address before verifying.",
            });
            return;
        }
        setStatusMessage({ type: "", text: "" });
        setIsLoginModalOpen(true);
    }, [primaryEmail]);

    /**
     * Triggered by `ParentLoginModal` `onSuccess(authUser)`.
     * Just closes the modal and calls the exact same `fetchAndAutofillParent` helper.
     */
    const handleLoginSuccess = useCallback(
        async (loggedInUser) => {
            setIsLoginModalOpen(false);
            const parentId =
                loggedInUser?.parentId ||
                loggedInUser?._id ||
                loggedInUser?.id ||
                authUserId;
            await fetchAndAutofillParent(
                parentId,
                loggedInUser?.token || authToken || ""
            );
        },
        [authUserId, authToken, fetchAndAutofillParent]
    );

    return {
        isLoginModalOpen,
        setIsLoginModalOpen,
        isEmailVerified,
        isLoadingDetails,
        statusMessage,
        parentToken,
        handleOpenVerifyModal,
        handleLoginSuccess,
        resetVerification,
    };
};