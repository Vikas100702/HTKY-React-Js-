import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { cleanDisplayText } from "@/utils/formatters";
import { logError } from "@/utils/logger";

const CLASSES_QUERY_META = Object.freeze({
    moduleName: "Classes",
    aspectType: "schoolClasses",
    status: "ACTIVE",
    skip: 0,
    next: 1220,
});

const HEX_COLOR_REGEX = /^#[0-9a-f]{3}([0-9a-f]{3})?$/i;

const normalizeHexColor = (rawColor) => {
    const trimmed = typeof rawColor === "string" ? rawColor.trim() : "";
    if (!HEX_COLOR_REGEX.test(trimmed)) {
        return null;
    }

    if (trimmed.length === 4) {
        const [, r, g, b] = trimmed;
        return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
    }

    return trimmed.toLowerCase();
};

/**
 * Computes relative luminance (0 to 1) for a normalized `#rrggbb` hex string
 * so badge text remains legible on light or saturated API background colors.
 */
const getHexLuminance = (hex6) => {
    const toLinear = (channel) => {
        const srgb = channel / 255;
        return srgb <= 0.03928
            ? srgb / 12.92
            : Math.pow((srgb + 0.055) / 1.055, 2.4);
    };

    const r = parseInt(hex6.slice(1, 3), 16);
    const g = parseInt(hex6.slice(3, 5), 16);
    const b = parseInt(hex6.slice(5, 7), 16);

    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
};

/**
 * Safely parses the backend `Grade` field (JSON array string, array, or delimited string)
 * into a clean frozen list of grade labels.
 */
const parseGradeList = (rawGrade) => {
    if (Array.isArray(rawGrade)) {
        return Object.freeze(
            rawGrade.map((g) => cleanDisplayText(String(g ?? ""))).filter(Boolean)
        );
    }

    if (typeof rawGrade !== "string" || !rawGrade.trim()) {
        return Object.freeze([]);
    }

    const trimmed = rawGrade.trim();

    if (trimmed.startsWith("[")) {
        try {
            const parsed = JSON.parse(trimmed);
            if (Array.isArray(parsed)) {
                return Object.freeze(
                    parsed
                        .map((g) => cleanDisplayText(String(g ?? "")))
                        .filter(Boolean)
                );
            }
        } catch {
            // Fall through to comma-separated fallback below
        }
    }

    return Object.freeze(
        trimmed
            .replace(/^\[|\]$/g, "")
            .split(",")
            .map((part) => cleanDisplayText(part.replace(/^["']|["']$/g, "")))
            .filter(Boolean)
    );
};

/**
 * Formats class day and start/end times into a clean schedule string.
 */
const formatClassSchedule = (item) => {
    const rawDay = cleanDisplayText(item?.day);
    const dayLabel = rawDay
        ? rawDay.charAt(0).toUpperCase() + rawDay.slice(1).toLowerCase()
        : "";

    const startTime = cleanDisplayText(item?.startTime);
    const endTime = cleanDisplayText(item?.endTime);

    const timeLabel =
        startTime && endTime
            ? `${startTime} – ${endTime}`
            : startTime || endTime || "";

    const scheduleSummary =
        dayLabel && timeLabel
            ? `${dayLabel} • ${timeLabel}`
            : dayLabel || timeLabel || "";

    return Object.freeze({
        dayLabel,
        timeLabel,
        scheduleSummary,
    });
};

/**
 * Resolves a safe, accessible swatch/badge style from `backgroundcolour` and `textcolour`.
 */
const resolveClassBadgeTheme = (item) => {
    const normalizedBg = normalizeHexColor(item?.backgroundcolour);
    const normalizedFg = normalizeHexColor(item?.textcolour);

    const swatchColor = normalizedBg || "#F59E0B";
    const luminance = normalizedBg ? getHexLuminance(normalizedBg) : 0.7;

    // Use high-contrast dark stone ink on bright/pastel backgrounds, or crisp white on dark tones
    const badgeText =
        normalizedFg && getHexLuminance(swatchColor) > 0.45
            ? normalizedFg
            : luminance > 0.38
                ? "#1C1917"
                : "#FFFFFF";

    const badgeBg = normalizedBg || "#FEF3C7";
    const badgeBorder = luminance > 0.45 ? "rgba(144, 0, 0, 0.16)" : swatchColor;

    return Object.freeze({
        swatchColor,
        badgeBg,
        badgeText,
        badgeBorder,
    });
};

export const adaptSchoolClassesData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];

        const activeRecords = records.filter((item) => {
            if (!item || typeof item !== "object") return false;
            if (!item.status) return true;
            return String(item.status).trim().toUpperCase() === CLASSES_QUERY_META.status;
        });

        const normalized = activeRecords.map((item, idx) => {
            const seqRaw =
                typeof item.sequenceIdAsNumber === "number" &&
                    Number.isFinite(item.sequenceIdAsNumber)
                    ? item.sequenceIdAsNumber
                    : Number.parseInt(String(item.sequenceId ?? ""), 10);

            const sequenceNumber = Number.isFinite(seqRaw) ? seqRaw : idx + 1;
            const grades = parseGradeList(item.Grade);
            const schedule = formatClassSchedule(item);
            const badge = resolveClassBadgeTheme(item);

            return Object.freeze({
                id: String(item._id || item.insertedId || `hsky-class-${idx}`),
                sequenceNumber,
                className: cleanDisplayText(item.refDataName),
                grades,
                gradesSummary: grades.join(", "),
                description: cleanDisplayText(item.classDesc),
                dayLabel: schedule.dayLabel,
                timeLabel: schedule.timeLabel,
                scheduleSummary: schedule.scheduleSummary,
                swatchColor: badge.swatchColor,
                badgeBg: badge.badgeBg,
                badgeText: badge.badgeText,
                badgeBorder: badge.badgeBorder,
            });
        });

        normalized.sort((a, b) => a.sequenceNumber - b.sequenceNumber);

        return Object.freeze(normalized);
    } catch (error) {
        logError("HSKY_SCHOOL_CLASSES_ADAPTER_ERROR", error);
        return Object.freeze([]);
    }
};

export const fetchSchoolClassesData = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: CLASSES_QUERY_META.moduleName,
            aspectType: CLASSES_QUERY_META.aspectType,
            skip: CLASSES_QUERY_META.skip,
            next: CLASSES_QUERY_META.next,
            query: {
                aspectType: CLASSES_QUERY_META.aspectType,
                status: CLASSES_QUERY_META.status,
            },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptSchoolClassesData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_SCHOOL_CLASSES_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        throw error;
    }
};

export const useGetSchoolClasses = () => {
    return useQuery({
        queryKey: QUERY_KEYS.CLASSES,
        queryFn: ({ signal }) => fetchSchoolClassesData({ signal }),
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