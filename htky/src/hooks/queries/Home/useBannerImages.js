/**
 * @file src/hooks/queries/Home/useBannerImages.js
 * @description TanStack Query hook to fetch and map dynamic Banner Images.
 * Isolates URL resolution, HTML sanitization, date badge parsing, and banner layout
 * normalization so BannerImages.jsx remains strictly presentational.
 */

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../../../api/client";
import { BASE_URL, ENDPOINTS } from "../../../constants/apiConstants";
import { buildComponentConfigPayload } from "../../../utils/apiPayloadBuilder";

const MONTH_ABBR = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
];

/**
 * Strips legacy <font>, Canva clipboard spans, and HTML tags while decoding
 * single- and double-escaped HTML entities (such as `&nbsp;`).
 *
 * @param {string} rawHtml
 * @returns {string}
 */
const sanitizeBannerDescription = (rawHtml) => {
    if (!rawHtml || typeof rawHtml !== "string") return "";

    const withoutCanva = rawHtml.replace(
        /<span[^>]*data-canva-clipboard[^>]*>[\s\S]*?<\/span>/gi,
        " "
    );

    const withSpacing = withoutCanva
        .replace(/<\/(li|p|h[1-6]|div)\s*>/gi, " • ")
        .replace(/<br\s*\/?>/gi, " ");

    const plainText = withSpacing.replace(/<[^>]+>/g, " ");

    const decoded = plainText
        .replace(/&/gi, "&")
        .replace(/&amp;/gi, "&")
        .replace(/\u00a0/g, "kkkk")
        .replace(/&nbsp;/gi, " ")
        .replace(/"/gi, '"')
        .replace(/'/gi, "'")
        .replace(/</gi, "<")
        .replace(/>/gi, ">");

    return decoded
        .replace(/(?:\s*•\s*)+/g, " • ")
        .replace(/^[\s•]+|[\s•]+$/g, "")
        .replace(/\s+/g, " ")
        .trim();
};

/**
 * Parses MM/DD/YYYY or ISO date strings into { day, month, formatted }.
 *
 * @param {string} rawDate
 * @returns {{ day: string, month: string, formatted: string } | null}
 */
const parseBannerDateBadge = (rawDate) => {
    if (!rawDate || typeof rawDate !== "string" || !rawDate.trim()) return null;

    const parsed = new Date(rawDate.trim());
    if (Number.isNaN(parsed.getTime())) return null;

    const day = String(parsed.getDate()).padStart(2, "0");
    const month = MONTH_ABBR[parsed.getMonth()] || "";
    const formatted = parsed.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
    });

    return { day, month, formatted };
};

/**
 * Normalizes backend `bannerType` strings into one of the 4 design variants:
 * - "IMAGE_RIGHT"  ("IMAGE RIGHT TEXT LEFT" / "TEXT LEFT IMAGE RIGHT")
 * - "BOTTOM_TEXT"  ("BOTTOM TEXT" / "IMAGE WITH BOTTOM TEXT" / "OVERLAY")
 * - "IMAGE_LEFT"   ("IMAGE LEFT TEXT RIGHT")
 * - "ONLY_IMAGE"   ("ONLY IMAGE")
 *
 * @param {string} rawType
 * @returns {"IMAGE_RIGHT" | "BOTTOM_TEXT" | "IMAGE_LEFT" | "ONLY_IMAGE"}
 */
const normalizeBannerVariant = (rawType) => {
    const normalized = (rawType || "").toUpperCase().trim();

    if (normalized.includes("IMAGE RIGHT") || normalized.includes("TEXT LEFT")) {
        return "IMAGE_RIGHT";
    }
    if (
        normalized.includes("BOTTOM TEXT") ||
        normalized.includes("OVERLAY") ||
        normalized.includes("IMAGE WITH")
    ) {
        return "BOTTOM_TEXT";
    }
    if (normalized.includes("IMAGE LEFT") || normalized.includes("TEXT RIGHT")) {
        return "IMAGE_LEFT";
    }
    return "ONLY_IMAGE";
};

/**
 * 1. Data Adapter
 * Safely parses raw API response into a clean array of banner objects.
 *
 * @param {Object} rawData - Raw JSON response from the API
 * @returns {Array} Sanitized array of banner objects
 */
export const adaptBannerData = (rawData) => {
    try {
        if (!Array.isArray(rawData?.data) || rawData.data.length === 0) {
            return [];
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return rawData.data
            .filter((item) => {
                const isActive = item?.status === "ACTIVE";
                let isEndDateValid = true;

                if (item?.endDate && item.endDate.trim() !== "") {
                    const bannerEndDate = new Date(item.endDate);
                    if (!Number.isNaN(bannerEndDate.getTime())) {
                        bannerEndDate.setHours(0, 0, 0, 0);
                        isEndDateValid = bannerEndDate >= today;
                    }
                }

                return isActive && isEndDateValid;
            })
            .sort((a, b) => (a?.sequenceIdAsNumber || 0) - (b?.sequenceIdAsNumber || 0))
            .map((item, idx) => {
                const rawImage = item?.refDataName?.trim() || "";
                const imageUrl = rawImage
                    ? rawImage.startsWith("http")
                        ? rawImage
                        : `${BASE_URL}${rawImage}`
                    : null;

                const buttonLink = item?.bannerButtonLink?.trim() || "";
                const isExternalLink = /^https?:\/\//i.test(buttonLink);
                const cleanDescription = sanitizeBannerDescription(item?.bannerDesc);
                const heading = item?.bannerHeading?.trim() || "";
                const subHeading = item?.bannerSubHeading?.trim() || "";
                const dateBadge = parseBannerDateBadge(item?.startDate);

                return {
                    id: item?._id || `banner-${idx}`,
                    bannerType: item?.bannerType || "",
                    variant: normalizeBannerVariant(item?.bannerType),
                    imageUrl,
                    altText: item?.altName?.trim() || heading || "Hindu Temple of Kentucky Banner",
                    heading,
                    subHeading,
                    description: cleanDescription,
                    isQuoteOnly: !heading && Boolean(cleanDescription),
                    buttonLink,
                    isExternalLink,
                    dateBadge,
                };
            })
            .filter((banner) => banner.imageUrl !== null);
    } catch (error) {
        console.error("[HTKY_APM] Failed to map Banner Data:", error);
        return [];
    }
};

/**
 * 2. Service Function
 * Executes the network request with AbortController signal support.
 */
const fetchBannerImages = async ({ signal }) => {
    const payload = buildComponentConfigPayload({
        moduleName: "Banner Images",
        aspectType: "bannerImages",
        query: {
            aspectType: "bannerImages",
            status: "ACTIVE",
        },
    });

    const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, { signal });
    return adaptBannerData(response);
};

/**
 * 3. Custom Hook (Server State Manager)
 */
export const useGetBannerImages = () => {
    return useQuery({
        queryKey: ["bannerImages"],
        queryFn: fetchBannerImages,
        staleTime: 1000 * 60 * 60,
        retry: 2,
        refetchOnWindowFocus: false,
    });
};