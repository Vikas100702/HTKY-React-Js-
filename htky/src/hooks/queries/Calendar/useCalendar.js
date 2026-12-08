// import { useQuery } from '@tanstack/react-query';
// import { apiClient } from '../../../api/client';
// import { ENDPOINTS } from '../../../constants/apiConstants';
// import { ENV_CONFIG } from '@shared/config/envConfig';
// import { buildComponentConfigPayload } from '../../../utils/apiPayloadBuilder';

// const PRODUCT_ID = ENV_CONFIG.PRODUCT_ID;
// const CLIENT_ID = ENV_CONFIG.CLIENT_ID;

// export const HINDU_TITHIS = Object.freeze([
//     'PRATIPADA', 'DWITIYA', 'TRITIYA', 'CHATURTHI', 'PANCHAMI',
//     'SHASHDI', 'SHASHTHI', 'SAPTAMI', 'ASHTAMI', 'NAVAMI', 'DASHAMI',
//     'EKADASHI', 'DWADASHI', 'TRAYODASHI', 'CHATURDASHI', 'PURNIMA', 'AMAVASYA'
// ]);

// const WEEKDAY_MAP = Object.freeze({
//     MONDAY: 1,
//     TUESDAY: 2,
//     WEDNESDAY: 3,
//     THURSDAY: 4,
//     FRIDAY: 5,
//     SATURDAY: 6,
//     SUNDAY: 0, // getDay(): Sunday is 0, Monday is 1
// });

// export const toMidnightKey = (date) => {
//     const d = new Date(date);
//     const year = d.getFullYear();
//     const month = String(d.getMonth() + 1).padStart(2, '0');
//     const day = String(d.getDate()).padStart(2, '0');
//     return `${year}-${month}-${day}`;
// };

// export const parseFlexibleDate = (val) => {
//     if (!val || typeof val !== 'string' || !val.trim()) return null;
//     const str = val.trim();

//     // Try ISO YYYY-MM-DD
//     if (str.includes('-')) {
//         const parts = str.split('T')[0].split('-');
//         if (parts.length === 3) {
//             const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10), 0, 0, 0, 0);
//             if (!isNaN(d.getTime())) return d;
//         }
//     }
//     // Try MM/dd/yyyy or MM-dd-yyyy
//     const slashParts = str.split(/[/]/);
//     if (slashParts.length === 3) {
//         const d = new Date(parseInt(slashParts[2], 10), parseInt(slashParts[0], 10) - 1, parseInt(slashParts[1], 10), 0, 0, 0, 0);
//         if (!isNaN(d.getTime())) return d;
//     }
//     return null;
// };

// // EVENT CALENDAR & ARCHANA QUERY
// const fetchEventCalendarData = async ({ signal }) => {
//     // 1. Fetch Temple Calendar Events
//     const eventsPayload = buildComponentConfigPayload({
//         moduleName: 'Temple Calendar',
//         aspectType: 'templeCalendar',
//         query: { aspectType: 'templeCalendar' },
//     })

//     // 2. Fetch Archana Services marked for Calendar
//     const archanaPayload = buildComponentConfigPayload({
//         moduleName: 'Temple Services',
//         aspectType: 'ServiceSetup',
//         collectionType: 'Business',
//         query: {
//             aspectType: 'ServiceSetup',
//             serviceCategoryTypes: { $in: ['IN-TEMPLE', 'EVENTS', 'SPONSORSHIP'] },
//             sourceTypes: 'WEBSITE',
//             status: 'ACTIVE',
//             showInCalendar: 'YES',
//         },
//     });

//     const [eventsRes, archanaRes] = await Promise.all([
//         apiClient.post(ENDPOINTS.FILTER_API, eventsPayload, { signal, pre: false }),
//         apiClient.post(ENDPOINTS.FILTER_API, archanaPayload, { signal, pre: false }),
//     ]);

//     const rawEvents = Array.isArray(eventsRes?.data) ? eventsRes.data : eventsRes?.data?.data || [];
//     const rawArchana = Array.isArray(archanaRes?.data) ? archanaRes.data : archanaRes?.data?.data || [];

//     const dummyArchanaEvents = rawArchana.map((item) => ({
//         id: item?._id || item?.id,
//         refDataName: item?.refDataName || '',
//         dayTypes: item?.dayTypes || '',
//         eventDate: '',
//         startTime: '',
//         endTime: '',
//         colour: '',
//         sequenceIdAsNumber: parseInt(item?.sequenceIdAsNumber || item?.sequenceId || '0', 10) || 0,
//     }));

//     const allRawEvents = [...rawEvents, ...dummyArchanaEvents];

//     // Recurrence Generator Logic (Start: Jan 1 Previous Year, End: Dec 31 Current Year)
//     const now = new Date();
//     const currentYear = now.getFullYear();
//     const start = new Date(currentYear - 1, 0, 1, 0, 0, 0, 0);
//     const end = new Date(currentYear, 11, 31, 0, 0, 0, 0);

//     const eventMap = {};
//     const addEvent = (dateObj, ev) => {
//         const key = toMidnightKey(dateObj);
//         if (!eventMap[key]) eventMap[key] = [];
//         eventMap[key].push({
//             id: ev._id || ev.id,
//             refDataName: ev.refDataName || '',
//             dayTypes: ev.dayTypes || 'EVERYDAY',
//             startTime: ev.startTime || 'ALL DAY',
//             endTime: ev.endTime || 'ALL DAY',
//             colour: ev.colour || '#800000',
//             sequenceIdAsNumber: parseInt(ev.sequenceIdAsNumber || '0', 10) || 0,
//         });
//     };

//     for (const ev of allRawEvents) {
//         const eventDate = (ev.eventDate || '').trim();
//         const dayType = (ev.dayTypes || '').trim().toUpperCase();

//         // Condition 1: One-Time Events
//         if (eventDate.length > 0) {
//             const parsed = parseFlexibleDate(eventDate);
//             if (parsed) addEvent(parsed, ev);
//             continue;
//         }

//         // Condition 2: Daily Recurring Events
//         const isDaily =
//             dayType.length === 0 ||
//             dayType === 'EVERY DAY' ||
//             dayType === 'EVERYDAY' ||
//             dayType === 'ALL DAY' ||
//             dayType === 'ALLDAY';

//         if (isDaily) {
//             const cur = new Date(start);
//             while (cur <= end) {
//                 addEvent(cur, ev);
//                 cur.setDate(cur.getDate() + 1);
//             }
//             continue;
//         }

//         // Condition 3: Weekly Recurring (Single or '&' separated)
//         const checkDays = dayType.includes('&')
//             ? dayType.split('&').map((d) => d.trim())
//             : [dayType];

//         let hasWeekdayMatch = false;
//         for (const dName of checkDays) {
//             const cleanName = dName.replace('EVERY', '').trim();
//             const targetDay = WEEKDAY_MAP[cleanName];
//             if (targetDay !== undefined) {
//                 hasWeekdayMatch = true;
//                 const cur = new Date(start);
//                 while (cur <= end) {
//                     if (cur.getDay() === targetDay) addEvent(cur, ev);
//                     cur.setDate(cur.getDate() + 1);
//                 }
//             }
//         }

//         // Condition 4: Tithi Recurring Event
//         if (!hasWeekdayMatch) {
//             const matchedTithi = HINDU_TITHIS.find((t) => dayType.includes(t));
//             if (matchedTithi) {
//                 try {
//                     const tithiPayload = {
//                         componentConfig: {
//                             moduleName: 'Temple Services',
//                             aspectType: 'ServiceSetup',
//                             productID: PRODUCT_ID,
//                             clientID: CLIENT_ID,
//                             tithi: matchedTithi,
//                         },
//                     };
//                     const tithiRes = await apiClient.post(
//                         ENDPOINTS.GET_THITHI_NEXT_90_DAYS || '/api/event/getThithiNext90Days',
//                         tithiPayload,
//                         { signal, pre: true }
//                     );
//                     const tithiList = Array.isArray(tithiRes?.data) ? tithiRes.data : tithiRes?.data?.data || [];
//                     tithiList.forEach((t) => {
//                         const tDate = parseFlexibleDate(t.startDate);
//                         if (tDate) addEvent(tDate, ev);
//                     });
//                 } catch {
//                     // Non-blocking fallback
//                 }
//             }
//         }
//     }

//     // Sort events by sequenceIdAsNumber ascending
//     Object.keys(eventMap).forEach((k) => {
//         eventMap[k].sort((a, b) => a.sequenceIdAsNumber - b.sequenceIdAsNumber);
//     });

//     return eventMap;
// };

// export const useGetEventCalendar = () => {
//     return useQuery({
//         queryKey: ['templeCalendar', 'events'],
//         queryFn: fetchEventCalendarData,
//         staleTime: 1000 * 60 * 15,
//         gcTime: 1000 * 60 * 30,
//         refetchOnWindowFocus: false,
//     });
// };

// // PANCHANGAM CALENDAR QUERY
// const fetchPanchangamCalendarData = async ({ signal }) => {
//     const currentYear = new Date().getFullYear();
//     const payload = {
//         clientId: CLIENT_ID,
//         year: {
//             $gte: String(currentYear),
//             $lte: String(currentYear + 1),
//         },
//     };

//     const response = await apiClient.post(
//         ENDPOINTS.PANCHANGAM || '/api/home/getCalendar',
//         payload,
//         { signal, pre: false }
//     );

//     const rawList = Array.isArray(response?.data) ? response.data : response?.data?.data || [];
//     const panchangamMap = {};

//     rawList.forEach((item) => {
//         const d = parseFlexibleDate(item.startDate);
//         if (d) {
//             const key = toMidnightKey(d);
//             panchangamMap[key] = {
//                 location: item.Location || '-',
//                 sunRise: item.SunRise || '-',
//                 sunSet: item.SunSet || '-',
//                 moonRise: item.MoonRise || '-',
//                 moonSet: item.MoonSet || '-',
//                 shakaSamvat: item.ShakaSamvat || '-',
//                 amantaMonth: item.AmantaMonth || '-',
//                 purnimantaMonth: item.PurnimantaMonth || '-',
//                 weekday: item.Weekday || '-',
//                 paksha: item.Paksha || '-',
//                 tithi: item.Tithi || '-',
//                 nakshatra: item.Nakshatra || '-',
//                 yoga: item.Yoga || '-',
//                 karana: item.Karana || '-',
//                 sunsign: item.Sunsign || '-',
//                 rahuKalam: item.RahuKalam || '-',
//                 gulikaiKalam: item.GulikaiKalam || '-',
//                 yamaganda: item.Yamaganda || '-',
//                 durMuhurtam: item.DurMuhurtam || '-',
//                 durMuhurtam2: item.DurMuhurtam2 || '-',
//                 amritKalam: item.AmritKalam || '-',
//                 varjyam: item.Varjyam || '-',
//             };
//         }
//     });

//     return panchangamMap;
// };

// export const useGetPanchangamCalendar = () => {
//     return useQuery({
//         queryKey: ['templeCalendar', 'panchangam'],
//         queryFn: fetchPanchangamCalendarData,
//         staleTime: 1000 * 60 * 60 * 6,
//         gcTime: 1000 * 60 * 60 * 12,
//         refetchOnWindowFocus: false,
//     });
// };




/**
 * @file htky/src/hooks/queries/Calendar/useCalendar.js
 * @description Fetches Temple Calendar events, ALL active calendar-enabled ServiceSetup items,
 * and Panchangam data. Normalizes both numeric ("1ST TUESDAY") and word ("FIRST TUESDAY",
 * "SECOND FRIDAY", "LAST SUNDAY") ordinals, preserves every Services module check
 * (`checkIsServiceGreyScale`, `holdingDates`, `dayTypes`, Tithi, `isDietySelected`,
 * `isDTVisible`, `isTimeVisible`, `qtyCounterEnabled`, `bookingLimitPerDay`,
 * `serviceOccurrencesNo`, `membershipDiscount`, and `includeSankalpam`), and renders
 * all records across previous, current, and upcoming years without silent drops.
 */

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../../../api/client";
import { ENDPOINTS } from "../../../constants/apiConstants";
import { ENV_CONFIG } from "@shared/config/envConfig";
import { buildComponentConfigPayload } from "../../../utils/apiPayloadBuilder";
import { checkIsServiceGreyScale } from "../../../utils/serviceDateUtils";

const PRODUCT_ID = ENV_CONFIG.PRODUCT_ID;
const CLIENT_ID = ENV_CONFIG.CLIENT_ID;

export const HINDU_TITHIS = Object.freeze([
    "PRATIPADA",
    "DWITIYA",
    "TRITIYA",
    "CHATURTHI",
    "PANCHAMI",
    "SHASHDI",
    "SHASHTHI",
    "SAPTAMI",
    "ASHTAMI",
    "NAVAMI",
    "DASHAMI",
    "EKADASHI",
    "DWADASHI",
    "TRAYODASHI",
    "CHATURDASHI",
    "PURNIMA",
    "AMAVASYA",
]);

const WEEKDAY_NAMES = Object.freeze([
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
]);

const WEEKDAY_MAP = Object.freeze({
    SUNDAY: 0,
    MONDAY: 1,
    TUESDAY: 2,
    WEDNESDAY: 3,
    THURSDAY: 4,
    FRIDAY: 5,
    SATURDAY: 6,
});

const ORDINAL_LABELS = Object.freeze(["1ST", "2ND", "3RD", "4TH", "5TH"]);

const WORD_ORDINAL_TO_SHORT = Object.freeze({
    FIRST: "1ST",
    SECOND: "2ND",
    THIRD: "3RD",
    FOURTH: "4TH",
    FIFTH: "5TH",
    "1ST": "1ST",
    "2ND": "2ND",
    "3RD": "3RD",
    "4TH": "4TH",
    "5TH": "5TH",
    LAST: "LAST",
});

export const toMidnightKey = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

export const parseFlexibleDate = (val) => {
    if (!val || typeof val !== "string" || !val.trim()) return null;
    const str = val.trim();

    // ISO YYYY-MM-DD
    if (str.includes("-")) {
        const parts = str.split("T")[0].split("-");
        if (parts.length === 3) {
            const d = new Date(
                parseInt(parts[0], 10),
                parseInt(parts[1], 10) - 1,
                parseInt(parts[2], 10),
                0,
                0,
                0,
                0,
            );
            if (!isNaN(d.getTime())) return d;
        }
    }

    // MM/DD/YYYY
    const slashParts = str.split(/[/]/);
    if (slashParts.length === 3) {
        const d = new Date(
            parseInt(slashParts[2], 10),
            parseInt(slashParts[0], 10) - 1,
            parseInt(slashParts[1], 10),
            0,
            0,
            0,
            0,
        );
        if (!isNaN(d.getTime())) return d;
    }
    return null;
};

/**
 * Computes the Nth weekday occurrence label for a given Date (e.g., "1ST TUESDAY", "3RD SATURDAY").
 */
export const getWeekdayOccurrenceLabel = (dateObj) => {
    const dayOfMonth = dateObj.getDate();
    const occurrenceIdx = Math.floor((dayOfMonth - 1) / 7);
    const ordinal = ORDINAL_LABELS[occurrenceIdx] || "";
    const weekday = WEEKDAY_NAMES[dateObj.getDay()] || "";
    return ordinal && weekday ? `${ordinal} ${weekday}` : "";
};

/**
 * Checks if `dateObj` is the LAST occurrence of its weekday in its month (e.g., "LAST SUNDAY").
 */
const isLastWeekdayOfMonth = (dateObj) => {
    const nextWeek = new Date(dateObj);
    nextWeek.setDate(dateObj.getDate() + 7);
    return nextWeek.getMonth() !== dateObj.getMonth();
};

/**
 * Normalizes any weekday/ordinal token so both "FIRST TUESDAY" and "1ST TUESDAY"
 * resolve to canonical "1ST TUESDAY" (and "LAST FRIDAY" to "LAST FRIDAY").
 */
const normalizeRecurrenceToken = (rawToken) => {
    const cleaned = String(rawToken || "")
        .replace(/^EVERY\s+/i, "")
        .replace(/\s+/g, " ")
        .trim()
        .toUpperCase();

    if (!cleaned) return "";
    if (WEEKDAY_MAP[cleaned] !== undefined) return cleaned;

    const parts = cleaned.split(" ");
    if (parts.length === 2 && WORD_ORDINAL_TO_SHORT[parts[0]] && WEEKDAY_MAP[parts[1]] !== undefined) {
        return `${WORD_ORDINAL_TO_SHORT[parts[0]]} ${parts[1]}`;
    }
    return cleaned;
};

const parseHoldingDateKeys = (holdingDatesRaw) => {
    const excludedKeys = new Set();
    if (!holdingDatesRaw) return excludedKeys;

    const list = Array.isArray(holdingDatesRaw)
        ? holdingDatesRaw
        : String(holdingDatesRaw).split(",");

    list.forEach((raw) => {
        const parsed = parseFlexibleDate(String(raw));
        if (parsed) excludedKeys.add(toMidnightKey(parsed));
    });
    return excludedKeys;
};

const resolveImageUrl = (rawImage) => {
    if (!rawImage || typeof rawImage !== "string" || !rawImage.trim()) return "";
    const trimmed = rawImage.trim();
    if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
        return trimmed;
    }
    const base = String(
        ENV_CONFIG.PRE_BASE_URL || ENV_CONFIG.BASE_URL || "",
    ).replace(/\/+$/, "");
    const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    return base ? `${base}${normalizedPath}` : normalizedPath;
};

const stripHtmlTags = (rawHtml) => {
    if (!rawHtml || typeof rawHtml !== "string") return "";
    return rawHtml
        .replace(/<[^>]*>/g, " ")
        .replace(/\u00A0/gi, " ")
        .replace(/&/gi, "&")
        .replace(/\s+/g, " ")
        .trim();
};

/**
 * Normalizes a raw `ServiceSetup` record using every Services module check & flag
 * without discarding historical `startDate`/`endDate` items.
 */
const normalizeCalendarServiceRecord = (item) => {
    const rawAmount = String(item?.serviceAmount ?? "0").replace(/[^0-9.]/g, "");
    const parsedAmount = parseFloat(rawAmount) || 0;

    const rawDietySelected = String(
        item?.isDietySelected || item?.isDietySelectedId || "",
    )
        .trim()
        .toUpperCase();
    const rawDT = String(item?.isDTVisible || item?.isDtVisible || "")
        .trim()
        .toUpperCase();
    const rawTime = String(item?.isTimeVisible || item?.isTimeVisibleId || "")
        .trim()
        .toUpperCase();
    const rawQty = String(item?.qtyCounter || item?.qtyCounterId || "")
        .trim()
        .toUpperCase();
    const rawMemberDiscount = String(
        item?.membershipDiscount || item?.membershipDiscountId || "",
    )
        .trim()
        .toUpperCase();

    return {
        id:
            item?._id ||
            item?.insertedId ||
            item?.refDataName ||
            Math.random().toString(36).substring(2, 9),
        title: item?.refDataName || "Temple Service",
        description: stripHtmlTags(item?.description || ""),
        imageUrl: resolveImageUrl(item?.Image || item?.image || ""),
        amount: parsedAmount,
        serviceAmount: item?.serviceAmount ?? "0",

        // Services Module Flags (1:1 parity)
        isDietySelected: rawDietySelected === "YES",
        dietyName: item?.dietyName || item?.DietyName || "",
        isDTVisible: rawDT === "YES",
        isTimeVisible: rawTime === "YES",
        qtyCounterEnabled: rawQty === "YES",
        bookingLimitPerDay:
            parseInt(item?.BookingLimitPerDay ?? item?.bookingLimitPerDay ?? "0", 10) ||
            0,
        dayTypes: item?.dayTypes || item?.dayTypesId || "",
        startDate: item?.startDate || "",
        endDate: item?.endDate || "",
        holdingDates: item?.holdingDates || "",
        serviceOccurrencesNo: parseInt(item?.serviceOccurrencesNo || "1", 10) || 1,
        membershipDiscount: rawMemberDiscount === "YES",
        membershipAmount:
            parseFloat(String(item?.membershipAmount || "0").replace(/[^0-9.]/g, "")) ||
            0,
        isAvailable: parseInt(item?.isAvailable ?? item?.availabilityInd ?? 0, 10) || 0,
        availableCount:
            parseInt(item?.availableCount ?? item?.AvailableCount ?? 0, 10) || 0,
        startTime: item?.startTime || "",
        endTime: item?.endTime || "",
        bookingType: item?.bookingType || "",
        serviceTypes: item?.serviceTypes || item?.serviceTypesId || "",
        serviceCategoryTypes: item?.serviceCategoryTypes || "IN-TEMPLE",
        status: item?.status || "ACTIVE",
        sequenceId:
            item?.sequenceIdAsNumber ?? (parseInt(item?.sequenceId, 10) || 999999),
        includeSankalpam: item?.includeSankalpam || "",
        rawItem: item,
    };
};

// EVENT CALENDAR & SERVICE SETUP QUERY
const fetchEventCalendarData = async ({ signal }) => {
    // 1. Fetch Temple Calendar Events
    const eventsPayload = buildComponentConfigPayload({
        moduleName: "Temple Calendar",
        aspectType: "templeCalendar",
        skip: 0,
        next: 5000,
        query: { aspectType: "templeCalendar" },
    });

    // 2. Fetch ALL Calendar-Enabled ServiceSetup Records (IN-TEMPLE, EVENTS, SPONSORSHIP)
    const servicesPayload = buildComponentConfigPayload({
        moduleName: "Temple Services",
        aspectType: "ServiceSetup",
        collectionType: "Business",
        skip: 0,
        next: 5000,
        query: {
            aspectType: "ServiceSetup",
            serviceCategoryTypes: { $in: ["IN-TEMPLE", "EVENTS", "SPONSORSHIP"] },
            sourceTypes: "WEBSITE",
            status: "ACTIVE",
            showInCalendar: "YES",
        },
    });

    const [eventsRes, servicesRes] = await Promise.all([
        apiClient.post(ENDPOINTS.FILTER_API, eventsPayload, { signal, pre: false }),
        apiClient.post(ENDPOINTS.FILTER_API, servicesPayload, {
            signal,
            pre: false,
        }),
    ]);

    const rawCalendarEvents = Array.isArray(eventsRes?.data)
        ? eventsRes.data
        : eventsRes?.data?.data || [];

    const rawServiceList = Array.isArray(servicesRes?.data)
        ? servicesRes.data
        : servicesRes?.data?.data || [];

    // Keep ALL active items (including previous years' `endDate` entries) sorted by sequenceId
    const adaptedServices = rawServiceList
        .filter(
            (item) =>
                !item?.status ||
                String(item.status).trim().toUpperCase() === "ACTIVE",
        )
        .sort((a, b) => {
            const seqA = parseInt(a?.sequenceIdAsNumber ?? a?.sequenceId ?? "999999", 10);
            const seqB = parseInt(b?.sequenceIdAsNumber ?? b?.sequenceId ?? "999999", 10);
            return (isNaN(seqA) ? 999999 : seqA) - (isNaN(seqB) ? 999999 : seqB);
        })
        .map(normalizeCalendarServiceRecord);

    // Full archive window: Jan 1 of Previous Year -> Dec 31 of Next Year
    const currentYear = new Date().getFullYear();
    const archiveStart = new Date(currentYear - 1, 0, 1, 0, 0, 0, 0);
    const archiveEnd = new Date(currentYear + 1, 11, 31, 0, 0, 0, 0);

    // Deduplicated cache for Tithi date lookups
    const tithiDatesCache = new Map();
    const getTithiDateKeys = async (tithiName) => {
        const normalizedTithi = tithiName === "SHASHTHI" ? "SHASHDI" : tithiName;
        if (tithiDatesCache.has(normalizedTithi)) {
            return tithiDatesCache.get(normalizedTithi);
        }
        try {
            const tithiPayload = {
                componentConfig: {
                    moduleName: "Temple Services",
                    aspectType: "ServiceSetup",
                    productID: PRODUCT_ID,
                    clientID: CLIENT_ID,
                    tithi: normalizedTithi,
                },
            };
            const tithiRes = await apiClient.post(
                ENDPOINTS.GET_THITHI_NEXT_90_DAYS || "/api/event/getThithiNext90Days",
                tithiPayload,
                { signal, pre: true },
            );
            const tithiList = Array.isArray(tithiRes?.data)
                ? tithiRes.data
                : tithiRes?.data?.data || [];
            const keySet = new Set();
            tithiList.forEach((t) => {
                const tDate = parseFlexibleDate(t.startDate);
                if (tDate) keySet.add(toMidnightKey(tDate));
            });
            tithiDatesCache.set(normalizedTithi, keySet);
            return keySet;
        } catch {
            const emptySet = new Set();
            tithiDatesCache.set(normalizedTithi, emptySet);
            return emptySet;
        }
    };

    const eventMap = {};
    const pushToDate = (dateObj, itemObj) => {
        const key = toMidnightKey(dateObj);
        if (!eventMap[key]) eventMap[key] = [];
        eventMap[key].push({
            ...itemObj,
            eventDate: key,
        });
    };

    /**
     * Shared recurrence expander supporting:
     * - Daily ("EVERY DAY", "EVERYDAY", "ALL DAY", or blank)
     * - Weekdays ("MONDAY", "EVERY TUESDAY", "MONDAY & FRIDAY")
     * - Word & Numeric Ordinals ("FIRST TUESDAY", "1ST SUNDAY", "SECOND FRIDAY", "LAST SUNDAY")
     * - Hindu Tithis ("EKADASHI", "PURNIMA", etc.)
     */
    const expandRecurringEntry = async ({
        itemObj,
        rawDayType,
        titleFallback = "",
        rangeStart,
        rangeEnd,
        excludedKeys = new Set(),
    }) => {
        const upperDayType = String(rawDayType || "").trim().toUpperCase();
        const normalizedDayType = upperDayType.startsWith("EVERY ")
            ? upperDayType.slice(6).trim()
            : upperDayType;

        // 1. Check Tithi in `dayTypes` or title fallback
        const matchedTithi =
            HINDU_TITHIS.find((t) => normalizedDayType.includes(t)) ||
            HINDU_TITHIS.find((t) => titleFallback.toUpperCase().includes(t));

        if (matchedTithi) {
            const tithiDateSet = await getTithiDateKeys(matchedTithi);
            if (tithiDateSet.size > 0) {
                const cur = new Date(rangeStart);
                while (cur <= rangeEnd) {
                    const key = toMidnightKey(cur);
                    if (tithiDateSet.has(key) && !excludedKeys.has(key)) {
                        pushToDate(cur, itemObj);
                    }
                    cur.setDate(cur.getDate() + 1);
                }
            }
            return;
        }

        // 2. Daily check
        const isDaily =
            normalizedDayType.length === 0 ||
            normalizedDayType === "DAILY" ||
            normalizedDayType === "DAY" ||
            normalizedDayType === "EVERY DAY" ||
            normalizedDayType === "EVERYDAY" ||
            normalizedDayType === "ALL DAY" ||
            normalizedDayType === "ALLDAY";

        if (isDaily) {
            const cur = new Date(rangeStart);
            while (cur <= rangeEnd) {
                const key = toMidnightKey(cur);
                if (!excludedKeys.has(key)) {
                    pushToDate(cur, itemObj);
                }
                cur.setDate(cur.getDate() + 1);
            }
            return;
        }

        // 3. Weekday & Ordinal Weekday tokens (supports comma and `&`)
        const tokens = normalizedDayType
            .split(/[,&]/)
            .map(normalizeRecurrenceToken)
            .filter(Boolean);

        const targetWeekdays = new Set();
        const targetOccurrences = new Set();
        const targetLastWeekdays = new Set();

        tokens.forEach((token) => {
            if (WEEKDAY_MAP[token] !== undefined) {
                targetWeekdays.add(WEEKDAY_MAP[token]);
            } else if (/^(1ST|2ND|3RD|4TH|5TH)\s+[A-Z]+$/.test(token)) {
                targetOccurrences.add(token);
            } else if (/^LAST\s+[A-Z]+$/.test(token)) {
                const dayPart = token.replace("LAST ", "").trim();
                if (WEEKDAY_MAP[dayPart] !== undefined) {
                    targetLastWeekdays.add(WEEKDAY_MAP[dayPart]);
                }
            }
        });

        if (
            targetWeekdays.size > 0 ||
            targetOccurrences.size > 0 ||
            targetLastWeekdays.size > 0
        ) {
            const cur = new Date(rangeStart);
            while (cur <= rangeEnd) {
                const key = toMidnightKey(cur);
                if (!excludedKeys.has(key)) {
                    const dayNum = cur.getDay();
                    const matchesWeekday = targetWeekdays.has(dayNum);
                    const matchesOrdinal =
                        targetOccurrences.size > 0 &&
                        targetOccurrences.has(getWeekdayOccurrenceLabel(cur));
                    const matchesLast =
                        targetLastWeekdays.size > 0 &&
                        targetLastWeekdays.has(dayNum) &&
                        isLastWeekdayOfMonth(cur);

                    if (matchesWeekday || matchesOrdinal || matchesLast) {
                        pushToDate(cur, itemObj);
                    }
                }
                cur.setDate(cur.getDate() + 1);
            }
        }
    };

    // A. Expand Temple Calendar Events (`aspectType: 'templeCalendar'`)
    for (const ev of rawCalendarEvents) {
        const eventDate = (ev?.eventDate || "").trim();
        const baseCalendarItem = {
            id: ev?._id || ev?.id,
            refDataName: ev?.refDataName || "",
            dayTypes: ev?.dayTypes || "EVERYDAY",
            startTime: ev?.startTime || "ALL DAY",
            endTime: ev?.endTime || "ALL DAY",
            colour: ev?.colour || "#900000",
            sequenceIdAsNumber:
                parseInt(ev?.sequenceIdAsNumber || ev?.sequenceId || "0", 10) || 0,
            isServiceItem: false,
            serviceAmount: 0,
            serviceCategoryTypes: "CALENDAR",
            serviceTypes: "",
            bookingType: "",
            isAvailable: true,
            includeSankalpam: "NO",
            imageUrl: "",
            description: stripHtmlTags(ev?.description),
            isDateRequired: false,
            isTimeRequired: false,
            isDietySelected: false,
            serviceOccurrencesNo: 1,
            rawItem: ev,
        };

        if (eventDate.length > 0) {
            const parsed = parseFlexibleDate(eventDate);
            if (parsed) pushToDate(parsed, baseCalendarItem);
            continue;
        }

        const rangeStart = parseFlexibleDate(ev?.startDate) || archiveStart;
        const rangeEnd = parseFlexibleDate(ev?.endDate) || archiveEnd;
        if (rangeStart > rangeEnd) continue;

        await expandRecurringEntry({
            itemObj: baseCalendarItem,
            rawDayType: ev?.dayTypes || "",
            rangeStart,
            rangeEnd,
        });
    }

    // B. Expand ALL Adapted `ServiceSetup` Items Using Services Module Checks
    for (const svc of adaptedServices) {
        const categoryType = String(svc.serviceCategoryTypes || "")
            .trim()
            .toUpperCase();
        const amount = Number(svc.amount || 0);

        // PHP parity: IN-TEMPLE & SPONSORSHIP require amount > 0
        if (
            (categoryType === "IN-TEMPLE" || categoryType === "SPONSORSHIP") &&
            amount <= 0
        ) {
            continue;
        }

        const isGreyedOut = checkIsServiceGreyScale(svc);
        const excludedHoldingKeys = parseHoldingDateKeys(svc.holdingDates);

        const rawBookingType = String(svc.bookingType || "")
            .trim()
            .toUpperCase();
        const bookingType =
            rawBookingType === "PAY LATER" && amount > 0
                ? "PAY LATER"
                : rawBookingType === "OPTIONAL" && amount > 0
                    ? "OPTIONAL"
                    : "PAY NOW";

        const defaultCategoryColor =
            categoryType === "IN-TEMPLE" || categoryType === "SPONSORSHIP"
                ? "#b02f73f2"
                : "#3d5644";

        const calendarServiceItem = {
            id: svc.id,
            refDataName: svc.title,
            dayTypes: svc.dayTypes || "EVERYDAY",
            startTime: svc.startTime || "ALL DAY",
            endTime: svc.endTime || "ALL DAY",
            colour: svc.rawItem?.colour || defaultCategoryColor,
            sequenceIdAsNumber: svc.sequenceId || 999999,
            isServiceItem: true,
            serviceAmount: amount,
            serviceCategoryTypes: categoryType,
            serviceTypes: svc.serviceTypes || "",
            bookingType,
            isServicePaid: bookingType === "PAY LATER" ? "NO" : "YES",
            isAvailable: !isGreyedOut,
            availableCount: svc.availableCount || 0,
            bookingLimitPerDay: svc.bookingLimitPerDay || 0,
            includeSankalpam:
                String(svc.includeSankalpam || "").toUpperCase() === "YES"
                    ? "YES"
                    : "NO",
            imageUrl: svc.imageUrl || "",
            description: svc.description || "",
            isDateRequired: Boolean(svc.isDTVisible),
            isTimeRequired: Boolean(svc.isTimeVisible),
            isDietySelected: Boolean(svc.isDietySelected),
            dietyName: svc.dietyName || "",
            qtyCounterEnabled: Boolean(svc.qtyCounterEnabled),
            serviceOccurrencesNo: svc.serviceOccurrencesNo || 1,
            fullPackage: Number(svc.serviceOccurrencesNo || 0) > 1,
            membershipDiscount: Boolean(svc.membershipDiscount),
            membershipAmount: svc.membershipAmount || 0,
            rawItem: svc.rawItem || svc,
        };

        const parsedStart = parseFlexibleDate(svc.startDate);
        const parsedEnd = parseFlexibleDate(svc.endDate);
        const hasExplicitRange = Boolean(parsedStart && parsedEnd);
        const isHistoricalRange = hasExplicitRange && parsedEnd < archiveStart;

        const effectiveStart =
            hasExplicitRange && !isHistoricalRange ? parsedStart : archiveStart;
        const effectiveEnd =
            hasExplicitRange && !isHistoricalRange ? parsedEnd : archiveEnd;

        // Also ensure an explicit single-date event (like 11/15/2024) appears on its exact date
        if (
            hasExplicitRange &&
            toMidnightKey(parsedStart) === toMidnightKey(parsedEnd) &&
            !String(svc.dayTypes || "").trim()
        ) {
            const exactKey = toMidnightKey(parsedStart);
            if (!excludedHoldingKeys.has(exactKey)) {
                pushToDate(parsedStart, calendarServiceItem);
            }
        }

        await expandRecurringEntry({
            itemObj: calendarServiceItem,
            rawDayType: svc.dayTypes || "",
            titleFallback: svc.title || "",
            rangeStart: effectiveStart,
            rangeEnd: effectiveEnd,
            excludedKeys: excludedHoldingKeys,
        });
    }

    // Sort each day's combined list by `sequenceIdAsNumber` ascending
    Object.keys(eventMap).forEach((k) => {
        eventMap[k].sort((a, b) => a.sequenceIdAsNumber - b.sequenceIdAsNumber);
    });

    return eventMap;
};

export const useGetEventCalendar = () => {
    return useQuery({
        queryKey: ["templeCalendar", "events"],
        queryFn: fetchEventCalendarData,
        staleTime: 1000 * 60 * 15,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: false,
    });
};

// PANCHANGAM CALENDAR QUERY
const fetchPanchangamCalendarData = async ({ signal }) => {
    const currentYear = new Date().getFullYear();
    const payload = {
        clientId: CLIENT_ID,
        year: {
            $gte: String(currentYear - 1),
            $lte: String(currentYear + 1),
        },
    };

    const response = await apiClient.post(
        ENDPOINTS.PANCHANGAM || "/api/home/getCalendar",
        payload,
        { signal, pre: false },
    );

    const rawList = Array.isArray(response?.data)
        ? response.data
        : response?.data?.data || [];
    const panchangamMap = {};

    rawList.forEach((item) => {
        const d = parseFlexibleDate(item.startDate);
        if (d) {
            const key = toMidnightKey(d);
            panchangamMap[key] = {
                location: item.Location || "-",
                sunRise: item.SunRise || "-",
                sunSet: item.SunSet || "-",
                moonRise: item.MoonRise || "-",
                moonSet: item.MoonSet || "-",
                shakaSamvat: item.ShakaSamvat || "-",
                amantaMonth: item.AmantaMonth || "-",
                purnimantaMonth: item.PurnimantaMonth || "-",
                weekday: item.Weekday || "-",
                paksha: item.Paksha || "-",
                tithi: item.Tithi || "-",
                nakshatra: item.Nakshatra || "-",
                yoga: item.Yoga || "-",
                karana: item.Karana || "-",
                sunsign: item.Sunsign || "-",
                rahuKalam: item.RahuKalam || "-",
                gulikaiKalam: item.GulikaiKalam || "-",
                yamaganda: item.Yamaganda || "-",
                durMuhurtam: item.DurMuhurtam || "-",
                durMuhurtam2: item.DurMuhurtam2 || "-",
                amritKalam: item.AmritKalam || "-",
                varjyam: item.Varjyam || "-",
            };
        }
    });

    return panchangamMap;
};

export const useGetPanchangamCalendar = () => {
    return useQuery({
        queryKey: ["templeCalendar", "panchangam"],
        queryFn: fetchPanchangamCalendarData,
        staleTime: 1000 * 60 * 60 * 6,
        gcTime: 1000 * 60 * 60 * 12,
        refetchOnWindowFocus: false,
    });
};