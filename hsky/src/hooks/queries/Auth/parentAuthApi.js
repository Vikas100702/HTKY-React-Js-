/**
 * @file hsky/src/hooks/queries/Auth/parentAuthApi.js
 * @description Standalone API service layer for HSKY Parent Authentication.
 * Completely decoupled from Event Registration so it can be reused anywhere.
 */

import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/constants/apiConstants";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { ENV_CONFIG } from "@shared/config/envConfig";
import { logError } from "@/utils/logger";

/**
 * Checks whether a devotee/parent account exists by email or phone.
 */
export const checkDevoteeExistWeb = async ({
    email = "",
    phone = "",
    isMobile = false,
    signal,
}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: "Contacts",
            aspectType: "Member Directory",
            dataJson: {
                email: String(email || "").trim(),
                isMobile: Boolean(isMobile),
                phone: String(phone || "").trim(),
                ipAddress: "::1",
            },
        });

        const response = await apiClient.post(
            ENDPOINTS.CHECK_DEVOTEE_EXIST_WEB,
            payload,
            { pre: true, signal }
        );

        const statusCode = String(response?.statusCode ?? "").trim();
        const list = Array.isArray(response?.data) ? response.data : [];

        return {
            exists: statusCode === "1" && list.length > 0,
            record: statusCode === "1" && list.length > 0 ? list[0] : null,
            raw: response,
        };
    } catch (error) {
        if (error?.isCanceled) throw error;
        logError("HSKY_AUTH_CHECK_DEVOTEE_FAILED", error, { isMobile });
        throw error;
    }
};

/**
 * Sends a verification OTP to the parent's email.
 */
export const sendMemberAuthCode = async ({ emailID, signal }) => {
    try {
        const payload = {
            emailID: String(emailID || "").trim(),
            clientID: ENV_CONFIG.CLIENT_ID,
        };

        const response = await apiClient.post(
            ENDPOINTS.SEND_MEMBER_AUTH_CODE,
            payload,
            { pre: true, signal }
        );

        const userEnvelope = response?.user || response?.data?.user || response || {};
        const statusCode = Number(userEnvelope?.statusCode ?? 0);
        const message = String(userEnvelope?.message || "Verification code sent.").trim();

        return {
            ok: statusCode === 1,
            message,
            raw: response,
        };
    } catch (error) {
        if (error?.isCanceled) throw error;
        logError("HSKY_AUTH_SEND_OTP_FAILED", error, { emailID });
        throw error;
    }
};

/**
 * Verifies the email OTP code entered by the parent.
 */
export const verifyMemberCode = async ({ emailID, code, signal }) => {
    try {
        const payload = {
            emailID: String(emailID || "").trim(),
            code: String(code || "").trim(),
        };

        const response = await apiClient.post(
            ENDPOINTS.VERIFY_MEMBER_CODE,
            payload,
            { pre: true, signal }
        );

        const userEnvelope = response?.user || response?.data?.user || response || {};
        const statusCode = Number(userEnvelope?.statusCode ?? 0);
        const message = String(
            userEnvelope?.message ||
            (statusCode === 1 ? "Token verified" : "Invalid verification code.")
        ).trim();

        return {
            ok: statusCode === 1,
            message,
            raw: response,
        };
    } catch (error) {
        if (error?.isCanceled) throw error;
        logError("HSKY_AUTH_VERIFY_OTP_FAILED", error, { emailID });
        throw error;
    }
};

/**
 * Logs in the parent via `/api/school/parentLoginWeb` and returns profile + token.
 */
export const parentLoginWeb = async ({
    email = "",
    phone = "",
    isMobile = false,
    signal,
}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: "Contacts",
            aspectType: "Student Directory",
            dataJson: {
                email: String(email || "").trim(),
                isMobile: Boolean(isMobile),
                phone: String(phone || "").trim(),
                ipAddress: "::1",
            },
        });

        const response = await apiClient.post(
            ENDPOINTS.PARENT_LOGIN_WEB,
            payload,
            { pre: true, signal }
        );

        const statusCode = String(response?.statusCode ?? "").trim();
        const list = Array.isArray(response?.data) ? response.data : [];
        const record = statusCode === "1" && list.length > 0 ? list[0] : null;

        return {
            found: Boolean(record),
            record,
            token: String(record?.token || "").trim(),
            raw: response,
        };
    } catch (error) {
        if (error?.isCanceled) throw error;
        logError("HSKY_AUTH_PARENT_LOGIN_FAILED", error, { isMobile });
        throw error;
    }
};