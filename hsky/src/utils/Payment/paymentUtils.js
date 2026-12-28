/**
 * @file hsky/src/hooks/queries/Payment/paymentUtils.js
 * @description Pure shared utilities for HSKY's reusable payment module.
 * Handles timestamps, safe Base64 encoding, parent auth lookup, and
 * extracting `batchNo` / `transactionId` from MPI payment responses.
 */

/**
 * Formats current local date (MM/DD/YYYY) and time (hh:mm AM/PM).
 *
 * @returns {{ cartCreDate: string, cartCreTime: string }}
 */
export const getFormattedCartTimestamp = () => {
    const now = new Date();
    const cartCreDate = `${String(now.getMonth() + 1).padStart(2, "0")}/${String(
        now.getDate()
    ).padStart(2, "0")}/${now.getFullYear()}`;
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const cartCreTime = `${String(hours % 12 || 12).padStart(2, "0")}:${minutes} ${ampm}`;

    return { cartCreDate, cartCreTime };
};

/**
 * Resolves active parent identity from Zustand `useAuthStore` with a safe
 * `localStorage` (`hsky-auth-storage`) fallback.
 *
 * @param {object|null} authUser
 * @param {string|null} authUserId
 * @returns {{ memberId: string, memberName: string, prsnEmail: string, prsnPhone: string }}
 */
export const resolveParentAuth = (authUser, authUserId) => {
    let user = authUser;
    let userId = authUserId;

    if (!user || !userId) {
        try {
            const raw = window.localStorage.getItem("hsky-auth-storage");
            if (raw) {
                const parsed = JSON.parse(raw);
                const state = parsed?.state || parsed || null;
                user = user || state?.user || null;
                userId = userId || state?.userId || "";
            }
        } catch {
            // Ignore storage access errors in restricted browser contexts
        }
    }

    const memberId = String(
        user?.parentId || user?._id || user?.id || userId || ""
    ).trim();
    const memberName =
        String(
            user?.refDataName ||
            `${user?.firstName || ""} ${user?.lastName || ""}`.trim()
        ).trim() || "Parent";

    return {
        memberId,
        memberName,
        prsnEmail: String(user?.email || "").trim(),
        prsnPhone: String(user?.phone || "").trim(),
    };
};

/**
 * Extracts normalized `batchNo` and `transactionId` from an MPI payment response.
 *
 * @param {object} rawResponse
 * @returns {{ batchNo: string, transactionId: string, paymentSource: string }}
 */
export const extractPaymentResult = (rawResponse) => {
    const data = rawResponse?.data || rawResponse || {};
    const batchNo = String(
        data?.batchNo ??
        data?.tokenNumber ??
        data?.envoiceNo ??
        data?.invoiceNo ??
        data?.InvoiceNum ??
        ""
    ).trim();

    const transactionId = String(
        data?.transactionId ?? data?.TransactionId ?? data?.message ?? ""
    ).trim();

    return {
        batchNo,
        transactionId,
        paymentSource: "MPI_CARD_NOT_PRESENT",
    };
};