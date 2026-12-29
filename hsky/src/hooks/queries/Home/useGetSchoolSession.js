import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { ROUTES } from "../../../constants/routes";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import {
    cleanDisplayText,
    parseNestedHtmlList,
    resolveAssetUrl,
} from "@/utils/formatters";
import { logError } from "@/utils/logger";

const SESSION_QUERY_META = Object.freeze({
    moduleName: "School Session",
    aspectType: "sessionSettings",
    sessionType: "CLASS REGISTRATION",
    status: "ACTIVE",
    skip: 0,
    next: 11,
});

export const adaptSchoolSessionData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];
        const activeSession =
            records.find(
                (item) =>
                    String(item?.status || "").trim().toUpperCase() ===
                    SESSION_QUERY_META.status &&
                    String(item?.sessionType || "").trim().toUpperCase() ===
                    SESSION_QUERY_META.sessionType
            ) || records[0];

        if (!activeSession || typeof activeSession !== "object") {
            return null;
        }

        const sessionTitle =
            cleanDisplayText(activeSession.sessionTitle) ||
            cleanDisplayText(activeSession.refDataName);
        const sessionYear = cleanDisplayText(activeSession.refDataName);
        const sessionSubtitle = cleanDisplayText(activeSession.sessionSubtitle);
        const startDate = cleanDisplayText(activeSession.sessionStartDate);
        const endDate = cleanDisplayText(activeSession.sessionEndDate);
        const startTime = cleanDisplayText(activeSession.sessionStartTime);
        const endTime = cleanDisplayText(activeSession.sessionEndTime);
        const lateDate = cleanDisplayText(activeSession.lateDate);

        const dateRange =
            startDate && endDate ? `${startDate} – ${endDate}` : startDate || endDate;
        const timeRange =
            startTime && endTime ? `${startTime} – ${endTime}` : startTime || endTime;

        return Object.freeze({
            id: String(activeSession._id || activeSession.insertedId || "hsky-session"),
            sessionType: cleanDisplayText(activeSession.sessionType),
            sessionYear,
            sessionTitle,
            sessionSubtitle,
            imageUrl: resolveAssetUrl(activeSession.image),
            feeGroups: parseNestedHtmlList(
                activeSession.description,
                "session-fee-group"
            ),
            dateRange,
            timeRange,
            lateDate,
            ctaLabel: "CLICK HERE TO REGISTER",
            ctaPath: ROUTES.CLASS_REGISTRATION,
        });
    } catch (error) {
        logError("HSKY_SCHOOL_SESSION_ADAPTER_ERROR", error);
        return null;
    }
};

export const fetchSchoolSessionData = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: SESSION_QUERY_META.moduleName,
            aspectType: SESSION_QUERY_META.aspectType,
            skip: SESSION_QUERY_META.skip,
            next: SESSION_QUERY_META.next,
            query: {
                aspectType: SESSION_QUERY_META.aspectType,
                status: SESSION_QUERY_META.status,
                sessionType: SESSION_QUERY_META.sessionType,
            },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptSchoolSessionData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_SCHOOL_SESSION_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        throw error;
    }
};

export const useGetSchoolSession = () => {
    return useQuery({
        queryKey: QUERY_KEYS.SCHOOL_SESSION,
        queryFn: ({ signal }) => fetchSchoolSessionData({ signal }),
        staleTime: 10 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.isCanceled) {
                return false;
            }
            return failureCount < 1;
        },
    });
};