import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import {
    cleanDisplayText,
    resolveAssetUrl,
    sanitizeRichHtml,
} from "@/utils/formatters";
import { logError } from "@/utils/logger";

const EVENTS_QUERY_META = Object.freeze({
    moduleName: "School Session",
    aspectType: "sessionSettings",
    sessionType: "SCHOOL EVENT",
    status: "ACTIVE",
    skip: 0,
    next: 1024,
});

/**
 * Parses backend date strings including `MM/DD/YYYY` and ordinal formats
 * like `"September 27th 2026"` into a local midnight `Date` object.
 *
 * @param {string} rawDate
 * @returns {Date|null}
 */
const parseEventDate = (rawDate) => {
    const cleaned = cleanDisplayText(rawDate);
    if (!cleaned) {
        return null;
    }

    const slashParts = cleaned.split("/");
    if (slashParts.length === 3) {
        const month = Number.parseInt(slashParts[0], 10);
        const day = Number.parseInt(slashParts[1], 10);
        const year = Number.parseInt(slashParts[2], 10);

        if (
            Number.isFinite(month) &&
            Number.isFinite(day) &&
            Number.isFinite(year) &&
            month >= 1 &&
            month <= 12 &&
            day >= 1 &&
            day <= 31
        ) {
            const parsed = new Date(year, month - 1, day);
            parsed.setHours(0, 0, 0, 0);
            return Number.isNaN(parsed.getTime()) ? null : parsed;
        }
    }

    // Strip English ordinal suffixes ("27th" -> "27", "1st" -> "1") before parsing
    const withoutOrdinals = cleaned.replace(/\b(\d+)(st|nd|rd|th)\b/gi, "$1");
    const fallback = new Date(withoutOrdinals);
    if (Number.isNaN(fallback.getTime())) {
        return null;
    }
    fallback.setHours(0, 0, 0, 0);
    return fallback;
};

const parseFeeAmount = (rawAmount) => {
    const sanitized = String(rawAmount ?? "")
        .replace(/[^0-9.]/g, "")
        .trim();
    if (!sanitized) {
        return 0;
    }
    const parsed = Number.parseFloat(sanitized);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

const formatUsdAmount = (amount) => {
    if (!Number.isFinite(amount) || amount <= 0) {
        return "";
    }
    return `$${amount.toFixed(2)}`;
};

const formatEventDateRange = (startDate, endDate) => {
    const cleanStart = cleanDisplayText(startDate);
    const cleanEnd = cleanDisplayText(endDate);

    if (cleanStart && cleanEnd && cleanStart !== cleanEnd) {
        return `${cleanStart} - ${cleanEnd}`;
    }
    return cleanStart || cleanEnd || "";
};

const formatEventTimeRange = (startTime, endTime) => {
    const cleanStart = cleanDisplayText(startTime);
    const cleanEnd = cleanDisplayText(endTime);

    if (cleanStart && cleanEnd && cleanStart !== cleanEnd) {
        return `${cleanStart} - ${cleanEnd}`;
    }
    return cleanStart || cleanEnd || "";
};

export const adaptSchoolEventsData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];

        const todayMidnight = new Date();
        todayMidnight.setHours(0, 0, 0, 0);

        const activeUpcoming = records.filter((item) => {
            if (!item || typeof item !== "object") {
                return false;
            }

            const itemStatus = cleanDisplayText(item.status).toUpperCase();
            if (itemStatus && itemStatus !== EVENTS_QUERY_META.status) {
                return false;
            }

            const itemType = cleanDisplayText(item.sessionType).toUpperCase();
            if (itemType && itemType !== EVENTS_QUERY_META.sessionType) {
                return false;
            }

            // Exclude events whose sessionEndDate has strictly passed
            const parsedEnd = parseEventDate(item.sessionEndDate);
            if (parsedEnd && parsedEnd < todayMidnight) {
                return false;
            }

            return true;
        });

        const normalized = activeUpcoming.map((item, idx) => {
            const parsedStart = parseEventDate(item.sessionStartDate);
            const parsedLateDate = parseEventDate(item.lateDate);
            const primaryTitle =
                cleanDisplayText(item.refDataName) ||
                cleanDisplayText(item.sessionTitle) ||
                "HSKY School Event";

            const candidateSubtitle =
                cleanDisplayText(item.sessionTitle) ||
                cleanDisplayText(item.sessionSubtitle);
            const subtitle =
                candidateSubtitle &&
                    candidateSubtitle.toLowerCase() !== primaryTitle.toLowerCase()
                    ? candidateSubtitle
                    : "";

            const studentFeeAmount = parseFeeAmount(item.studentRegistrationAmount);
            const siblingFeeAmount = parseFeeAmount(item.siblingRegistrationAmount);
            const lateStudentFeeAmount = parseFeeAmount(item.lateFeeStudent);
            const lateSiblingFeeAmount = parseFeeAmount(item.lateFeeSibling);

            const isLateFeeActive = Boolean(
                parsedLateDate &&
                todayMidnight > parsedLateDate &&
                (lateStudentFeeAmount > 0 || lateSiblingFeeAmount > 0)
            );

            const isFreeEvent =
                studentFeeAmount === 0 &&
                siblingFeeAmount === 0 &&
                lateStudentFeeAmount === 0 &&
                lateSiblingFeeAmount === 0;
            const lateDateLabel = cleanDisplayText(item.lateDate);

            return Object.freeze({
                id: String(item._id || item.insertedId || `hsky-event-${idx}`),
                title: primaryTitle,
                subtitle,
                imageUrl: resolveAssetUrl(item.image),
                descriptionHtml: sanitizeRichHtml(item.description),
                dateRange: formatEventDateRange(
                    item.sessionStartDate,
                    item.sessionEndDate
                ),
                timeRange: formatEventTimeRange(
                    item.sessionStartTime,
                    item.sessionEndTime
                ),
                startDateRaw: cleanDisplayText(item.sessionStartDate),
                endDateRaw: cleanDisplayText(item.sessionEndDate),
                sortTimestamp: parsedStart ? parsedStart.getTime() : Number.MAX_SAFE_INTEGER,
                isFreeEvent,
                isLateFeeActive,
                studentFeeAmount,
                studentFeeLabel: formatUsdAmount(studentFeeAmount),
                siblingFeeAmount,
                siblingFeeLabel: formatUsdAmount(siblingFeeAmount),
                lateStudentFeeAmount,
                lateStudentFeeLabel: formatUsdAmount(lateStudentFeeAmount),
                lateSiblingFeeAmount,
                lateSiblingFeeLabel: formatUsdAmount(lateSiblingFeeAmount),
                lateDateLabel,
            });
        });

        normalized.sort((a, b) => a.sortTimestamp - b.sortTimestamp);

        return Object.freeze(normalized);
    } catch (error) {
        logError("HSKY_SCHOOL_EVENTS_ADAPTER_ERROR", error);
        return Object.freeze([]);
    }
};

export const fetchSchoolEventsData = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: EVENTS_QUERY_META.moduleName,
            aspectType: EVENTS_QUERY_META.aspectType,
            skip: EVENTS_QUERY_META.skip,
            next: EVENTS_QUERY_META.next,
            query: {
                aspectType: EVENTS_QUERY_META.aspectType,
                sessionType: EVENTS_QUERY_META.sessionType,
                status: EVENTS_QUERY_META.status,
            },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptSchoolEventsData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_SCHOOL_EVENTS_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        throw error;
    }
};

export const useGetSchoolEvents = () => {
    return useQuery({
        queryKey: QUERY_KEYS.SCHOOL_EVENTS,
        queryFn: ({ signal }) => fetchSchoolEventsData({ signal }),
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