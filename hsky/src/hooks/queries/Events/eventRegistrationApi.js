import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/constants/apiConstants";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { ENV_CONFIG } from "@shared/config/envConfig";
import { logError } from "@/utils/logger";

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
        logError("HSKY_EVENT_SEND_OTP_FAILED", error, { emailID });
        throw error;
    }
};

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
            userEnvelope?.message || (statusCode === 1 ? "Token verified" : "Invalid verification code.")
        ).trim();

        return {
            ok: statusCode === 1,
            message,
            raw: response,
        };
    } catch (error) {
        if (error?.isCanceled) throw error;
        logError("HSKY_EVENT_VERIFY_OTP_FAILED", error, { emailID });
        throw error;
    }
};

export const checkDevoteeExistWeb = async ({ email, signal }) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: "Contacts",
            aspectType: "Member Directory",
            dataJson: {
                email: String(email || "").trim(),
                isMobile: false,
                phone: "",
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
        logError("HSKY_EVENT_CHECK_DEVOTEE_FAILED", error, { email });
        throw error;
    }
};

export const parentLoginWeb = async ({ email, signal }) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: "Contacts",
            aspectType: "Student Directory",
            dataJson: {
                email: String(email || "").trim(),
                isMobile: false,
                phone: "",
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
        logError("HSKY_EVENT_PARENT_LOGIN_FAILED", error, { email });
        throw error;
    }
};

export const getParentDetails = async ({
    parentId,
    // currentSessionId = "",
    signal,
}) => {
    try {
        const cleanParentId = String(parentId || "").trim();
        if (!cleanParentId) {
            return { found: false, record: null, raw: null };
        }

        const payload = buildComponentConfigPayload({
            moduleName: "Contacts",
            dataJson: {
                _id: cleanParentId,
                // currentSessionId: String(currentSessionId || "").trim(),
            },
        });

        const response = await apiClient.post(
            ENDPOINTS.GET_PARENT_DETAILS,
            payload,
            { pre: true, signal }
        );

        const statusCode = String(response?.statusCode ?? "").trim();
        const list = Array.isArray(response?.data) ? response.data : [];
        const record = statusCode === "1" && list.length > 0 ? list[0] : null;

        return {
            found: Boolean(record),
            record,
            raw: response,
        };
    } catch (error) {
        if (error?.isCanceled) throw error;
        logError("HSKY_EVENT_GET_PARENT_DETAILS_FAILED", error, { parentId });
        throw error;
    }
};

export const registerStudentsStep1 = async ({ payload, signal }) => {
    try {
        const response = await apiClient.post(
            ENDPOINTS.STUDENT_REGISTRATION,
            payload,
            { pre: true, signal }
        );

        const statusCode = Number(
            response?.statusCode ?? response?.data?.statusCode ?? 0
        );
        const message = String(
            response?.message || response?.data?.msg || "Student registration saved."
        ).trim();
        const record =
            response?.data?.data || response?.data || null;

        return {
            ok: statusCode === 1,
            statusCode,
            message,
            record,
            raw: response,
        };
    } catch (error) {
        if (error?.isCanceled) throw error;
        logError("HSKY_STEP1_STUDENT_REGISTRATION_FAILED", error);
        throw error;
    }
};