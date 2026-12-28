import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/constants/apiConstants";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { ENV_CONFIG } from "@shared/config/envConfig";
import { logError } from "@/utils/logger";

const getCurrentDateMMDDYYYY = () => {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const yyyy = now.getFullYear();
    return `${mm}/${dd}/${yyyy}`;
};

const getCurrentTime12Hour = () => {
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${String(hours).padStart(2, "0")}:${minutes} ${ampm}`;
};

const resolvePrimaryParentId = (
    loggedInDevoteeId = "",
    formData = {},
    authUser = null
) => {
    const candidates = [
        loggedInDevoteeId,
        formData?.parentDevoteeId,
        authUser?._id,
        authUser?.parentId,
        authUser?.id,
        formData?.motherDevoteeId,
        formData?.fatherDevoteeId,
    ];

    for (const candidate of candidates) {
        const clean = String(candidate || "").trim();
        if (clean) return clean;
    }

    return "";
};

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
        logError("HSKY_EVENT_PARENT_LOGIN_FAILED", error, { email, isMobile });
        throw error;
    }
};

export const getParentDetails = async ({
    parentId,
    currentSessionId = "",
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
                currentSessionId: String(currentSessionId || "").trim(),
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

export const buildStudentRegistrationPayload = ({
    formData = {},
    loggedInDevoteeId = "",
    authUser = null,
}) => {
    const normalizedPrimary =
        String(formData.primaryParent || "").trim().toUpperCase() === "FATHER"
            ? "FATHER"
            : "MOTHER";

    const activeParentId = resolvePrimaryParentId(
        loggedInDevoteeId,
        formData,
        authUser
    );

    const fatherDevoteeId = normalizedPrimary === "FATHER" ? activeParentId : "";
    const motherDevoteeId = normalizedPrimary === "MOTHER" ? activeParentId : "";

    const students = Array.isArray(formData.students) ? formData.students : [];
    const studentDetails = students
        .filter((s) => s && String(s.firstName || "").trim())
        .map((s) => {
            const firstName = String(s.firstName || "").trim();
            const lastName = String(s.lastName || "").trim();
            const refDataName = [firstName, lastName].filter(Boolean).join(" ");
            const existingId =
                s.isExisting && s.id && !String(s.id).startsWith("student-")
                    ? String(s.id).trim()
                    : String(s.stuId || "").trim();

            return {
                refDataName,
                firstName,
                lastName,
                stuId: existingId,
                grade: String(s.grade || "").trim(),
                gender: s.gender ?? null,
            };
        });

    return {
        hear_about: String(formData.hearAbout || "").trim(),
        hearAboutOther:
            formData.hearAbout === "Other"
                ? String(formData.hearAboutOther || "").trim()
                : "",
        asAVolunteer: formData.volunteerConsent ? "YES" : "NO",
        asAParent: formData.parentConsentAgreed ? "YES" : "NO",

        fatherFirstName: String(formData.fatherFirstName || "").trim(),
        fatherLastName: String(formData.fatherLastName || "").trim(),
        fatherEmail: String(formData.fatherEmail || "").trim(),
        fatherPhone: String(formData.fatherPhone || "").trim(),
        fatherDevoteeId,
        fatherCountryCode: "+1",
        fatherAllowWhatsAppGroup:
            String(formData.fatherWhatsappConsent || "").toUpperCase() === "YES"
                ? "YES"
                : "NO",

        motherFirstName: String(formData.motherFirstName || "").trim(),
        motherLastName: String(formData.motherLastName || "").trim(),
        motherCountryCode: "+1",
        motherEmail: String(formData.motherEmail || "").trim(),
        motherPhone: String(formData.motherPhone || "").trim(),
        motherDevoteeId,
        motherAllowWhatsAppGroup:
            String(formData.motherWhatsappConsent || "").toUpperCase() === "YES"
                ? "YES"
                : "NO",

        studentDetails,
        consentDisclaimerSignature: {
            consentFirstName: String(formData.consentFirstName || "").trim(),
            consentLastName: String(formData.consentLastName || "").trim(),
            consentSignedDate:
                String(formData.consentSignedDate || "").trim() ||
                getCurrentDateMMDDYYYY(),
        },

        clientId: ENV_CONFIG.CLIENT_ID,
        productId: ENV_CONFIG.PRODUCT_ID,
        cartCreDate: getCurrentDateMMDDYYYY(),
        cartCreTime: getCurrentTime12Hour(),
        NoOfBooks: "0",
        source: "WEBSITE",
        primary: normalizedPrimary,
    };
};

/**
 * Calls `POST /api/school/studentRegistration` when clicking Next on Step 1.
 *
 * @param {{
 *   formData: object,
 *   loggedInDevoteeId?: string,
 *   authUser?: object|null,
 *   signal?: AbortSignal,
 * }} params
 * @returns {Promise<{ ok: boolean, message: string, parentRecord: object|null, raw: object }>}
 */
export const studentRegistration = async ({
    formData,
    loggedInDevoteeId = "",
    authUser = null,
    signal,
}) => {
    try {
        const payload = buildStudentRegistrationPayload({
            formData,
            loggedInDevoteeId,
            authUser,
        });

        const response = await apiClient.post(
            ENDPOINTS.STUDENT_REGISTRATION,
            payload,
            { pre: true, signal }
        );

        const statusCode = String(
            response?.statusCode ?? response?.data?.statusCode ?? ""
        ).trim();
        const message = String(
            response?.message || response?.data?.msg || "Student registration saved."
        ).trim();
        const parentRecord = response?.data?.data || response?.data || null;

        return {
            ok: statusCode === "1",
            message,
            parentRecord,
            raw: response,
        };
    } catch (error) {
        if (error?.isCanceled) throw error;
        logError("HSKY_STUDENT_REGISTRATION_FAILED", error, {
            primary: formData?.primaryParent,
        });
        throw error;
    }
};