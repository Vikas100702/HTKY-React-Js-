import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, PRE_BASE_URL, QUERY_KEYS } from "@/constants/apiConstants";
import {
    cleanDisplayText,
    parseNestedHtmlList,
    resolveAssetUrl,
    sanitizeRichHtml,
} from "@/utils/formatters";
import { logError } from "@/utils/logger";
import { ENV_CONFIG } from "@shared/config/envConfig";

const normalizeBannerVariant = (rawType) => {
    const normalized = cleanDisplayText(String(rawType || ""))
        .toUpperCase()
        .replace(/\s+/g, " ");

    switch (normalized) {
        case "IMAGE RIGHT TEXT LEFT":
            return "IMAGE_RIGHT";
        case "BOTTOM TEXT":
            return "BOTTOM_TEXT";
        case "ONLY IMAGE":
            return "ONLY_IMAGE";
        case "IMAGE LEFT TEXT RIGHT":
        default:
            return "IMAGE_LEFT";
    }
};

/**
 * Parses an optional startDate string into a structured badge object.
 *
 * @param {string} rawDate
 * @returns {{ day: string, month: string, formatted: string } | null}
 */
const parseDateBadge = (rawDate) => {
    const value = String(rawDate || "").trim();
    if (!value) return null;

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return null;
    }

    return {
        day: String(parsed.getDate()).padStart(2, "0"),
        month: parsed
            .toLocaleString("en-US", { month: "short" })
            .toUpperCase(),
        formatted: parsed.toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
        }),
    };
};

/**
 * Pure adapter transforming raw `schoolBanner` records into UI-ready slide models.
 *
 * @param {Array<object>} rawList
 * @returns {Array<object>}
 */
export const adaptSchoolBannerData = (rawList) => {
    if (!Array.isArray(rawList)) return [];

    return rawList
        .filter((item) => item && item.status === "ACTIVE")
        .map((item, index) => {
            const id = String(item._id || item.insertedId || `school-banner-${index}`);
            const heading = cleanDisplayText(item.bannerHeading || "");
            const subHeading = cleanDisplayText(item.bannerSubHeading || "");
            const descriptionHtml = sanitizeRichHtml(item.bannerDesc || "");
            const descriptionLines = parseNestedHtmlList(
                item.bannerDesc || "",
                `banner-${id}`
            ).map((group) => group.title);
            const description = descriptionLines.join(" ");
            const buttonLink = String(item.bannerButtonLink || "").trim();
            const buttonText = cleanDisplayText(item.bannerButtonText || "");
            const imageUrl = resolveAssetUrl(item.refDataName, PRE_BASE_URL);
            const numericOrder = Number(
                item.sequenceIdAsNumber ?? item.sequenceId ?? index + 1
            );

            return {
                id,
                variant: normalizeBannerVariant(item.bannerType),
                imageUrl,
                altText: cleanDisplayText(item.altName || heading || "HSKY Banner"),
                heading,
                subHeading,
                description,
                descriptionLines,
                descriptionHtml,
                buttonLink,
                buttonText: buttonText || (buttonLink ? "Learn More" : ""),
                isExternalLink: /^https?:\/\//i.test(buttonLink),
                dateBadge: parseDateBadge(item.startDate),
                sequence: Number.isFinite(numericOrder) ? numericOrder : index + 1,
            };
        })
        .sort((a, b) => a.sequence - b.sequence);
};

/**
 * Fetches active HSKY banners from `/api/appgen/filterAPI` with AbortSignal support.
 *
 * @param {{ signal?: AbortSignal }} context
 * @returns {Promise<Array<object>>}
 */
const fetchSchoolBanners = async ({ signal }) => {
    const payload = {
        componentConfig: {
            moduleName: "Banner",
            aspectType: "schoolBanner",
            query: {
                aspectType: "schoolBanner",
                status: "ACTIVE",
            },
            productID: ENV_CONFIG.PRODUCT_ID,
            clientID: ENV_CONFIG.CLIENT_ID,
            userName: ENV_CONFIG.ADMIN_USERNAME,
            skip: 0,
            next: 1220,
        },
    };

    try {
        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            signal,
        });
        const rawData = response?.data?.data ?? response?.data ?? [];
        return adaptSchoolBannerData(rawData);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError({
            scope: "useBannerImages",
            message: "Failed to fetch HSKY school banners",
            error,
            context: {
                endpoint: ENDPOINTS.FILTER_API,
                aspectType: "schoolBanner",
            },
        });
        throw error;
    }
};

/**
 * TanStack Query hook providing normalized HSKY school banner slides.
 */
export const useBannerImages = () => {
    return useQuery({
        queryKey: QUERY_KEYS.SCHOOL_BANNER,
        queryFn: fetchSchoolBanners,
        staleTime: 5 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.isCanceled) return false;
            return failureCount < 1;
        },
    });
};