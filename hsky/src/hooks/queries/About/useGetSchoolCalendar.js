import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { cleanDisplayText } from "@/utils/formatters";
import { logError } from "@/utils/logger";

const CALENDAR_QUERY_META = Object.freeze({
    moduleName: "School Calendar",
    aspectType: "schoolCalendar",
    skip: 0,
    next: 10000,
});

const parseCalendarDate = (rawDate) => {
    const cleaned = cleanDisplayText(rawDate);
    if (!cleaned) return null;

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

    const fallback = new Date(cleaned);
    if (Number.isNaN(fallback.getTime())) return null;
    fallback.setHours(0, 0, 0, 0);
    return fallback;
};

export const adaptSchoolCalendarData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];

        const todayMidnight = new Date();
        todayMidnight.setHours(0, 0, 0, 0);
        const todayTs = todayMidnight.getTime();

        const normalized = records
            .filter((item) => {
                if (!item || typeof item !== "object") return false;
                const status = cleanDisplayText(item.status || "").toUpperCase();
                return !status || status === "ACTIVE";
            })
            .map((item, idx) => {
                const rawDate = cleanDisplayText(item.date || "");
                const parsedDate = parseCalendarDate(rawDate);
                const dateTs = parsedDate ? parsedDate.getTime() : Number.MAX_SAFE_INTEGER;

                const displayDate = parsedDate
                    ? parsedDate.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                    })
                    : rawDate || "—";

                const monthKey = parsedDate
                    ? parsedDate.toLocaleDateString("en-US", {
                        month: "long",
                        year: "numeric",
                    })
                    : "Other";

                const shortMonth = parsedDate
                    ? parsedDate
                        .toLocaleDateString("en-US", { month: "short" })
                        .toUpperCase()
                    : "";

                const dayNumber = parsedDate
                    ? String(parsedDate.getDate()).padStart(2, "0")
                    : "";

                const seqNum = Number(
                    item.sequenceIdAsNumber ?? item.sequenceId ?? idx + 1
                );

                const weekLabel = cleanDisplayText(item.week || "");
                const dayLabel = cleanDisplayText(
                    item.weekdayMonth || item.refDataName || ""
                );

                // Prefer updated backend keys while falling back cleanly to legacy keys
                const activity = cleanDisplayText(
                    item.classActivity || item["class/activity"] || ""
                );
                const specialDays = cleanDisplayText(
                    item.festivalsSpecialdays || item["festivalsSpecial days"] || ""
                );

                return Object.freeze({
                    id: String(item._id || item.insertedId || `calendar-${idx}`),
                    weekLabel,
                    dayLabel,
                    rawDate,
                    displayDate,
                    shortMonth,
                    dayNumber,
                    monthKey,
                    dateTs,
                    activity,
                    specialDays,
                    isPast: parsedDate ? dateTs < todayTs : false,
                    isToday: parsedDate ? dateTs === todayTs : false,
                    isSpecialHighlight: Boolean(specialDays),
                    sequence: Number.isFinite(seqNum) ? seqNum : idx + 1,
                });
            });

        normalized.sort((a, b) => {
            if (a.sequence !== b.sequence) return a.sequence - b.sequence;
            return a.dateTs - b.dateTs;
        });

        return Object.freeze(normalized);
    } catch (error) {
        logError("HSKY_SCHOOL_CALENDAR_ADAPTER_ERROR", error);
        return Object.freeze([]);
    }
};

export const fetchSchoolCalendar = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: CALENDAR_QUERY_META.moduleName,
            aspectType: CALENDAR_QUERY_META.aspectType,
            skip: CALENDAR_QUERY_META.skip,
            next: CALENDAR_QUERY_META.next,
            query: {
                aspectType: CALENDAR_QUERY_META.aspectType,
            },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptSchoolCalendarData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_SCHOOL_CALENDAR_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        throw error;
    }
};

export const useGetSchoolCalendar = () => {
    return useQuery({
        queryKey: QUERY_KEYS.SCHOOL_CALENDAR ?? ["hsky", "schoolCalendar"],
        queryFn: ({ signal }) => fetchSchoolCalendar({ signal }),
        staleTime: 10 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.isCanceled) return false;
            return failureCount < 1;
        },
    });
};