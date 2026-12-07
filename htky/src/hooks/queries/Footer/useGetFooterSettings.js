import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../../../api/client";
import { BASE_URL, ENDPOINTS } from "../../../constants/apiConstants";
import { ROUTES } from "../../../constants/routes";
import { APP_STRINGS } from "../../../constants/appStrings";
import { APP_URLS } from "@shared/config/envConfig";
import { buildComponentConfigPayload } from "../../../utils/apiPayloadBuilder";

/**
 * Static Footer Links Data (Centralized configuration for Footer navigation & policies)
 */
export const FOOTER_STATIC_DATA = Object.freeze({
    aboutUsLinks: [
        { label: "Hindu School", path: APP_URLS.HSKY_URL, isExternal: true },
        { label: "Membership", path: ROUTES.membership || "/membership", isExternal: false },
        { label: "About Temple", path: ROUTES.aboutTemple || "/about-temple", isExternal: false },
        { label: "Events", path: ROUTES.communityEvents || "/community-events", isExternal: false },
        { label: "Services", path: ROUTES.services || "/services", isExternal: false },
        { label: "Donations", path: ROUTES.generalDonations || "/donations/general", isExternal: false },
        { label: "Gallery", path: ROUTES.gallery || "/gallery", isExternal: false },
        { label: "Download APK", path: ROUTES.calendar || "/calendar", isExternal: false },
    ],
    policyLinks: [
        { label: APP_STRINGS.copyright, path: ROUTES.copyright || "/copyright" },
        { label: APP_STRINGS.termsConditions, path: ROUTES.termsOfUse || "/terms-of-use" },
        { label: APP_STRINGS.privacyPolicy, path: ROUTES.privacyPolicy || "/privacy-policy" },
        { label: APP_STRINGS.security, path: ROUTES.security || "/security" },
    ],
    contactUsPath: ROUTES.contactUs || "/contact-us",
});

const sanitizePolicyHtml = (rawHtml) => {
    if (!rawHtml || typeof rawHtml !== "string") {
        return "";
    }

    return rawHtml
        .replace(/<(script|iframe|object|embed|style|link|meta)[^>]*>[\s\S]*?<\/\1>/gi, "")
        .replace(/<(script|iframe|object|embed|style|link|meta)[^>]*\/?>/gi, "")
        .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
        .replace(/\s+href\s*=\s*(?:"javascript:[^"]*"|'javascript:[^']*')/gi, ' href="#"')
        .replace(/<\/?bdt[^>]*>/gi, "")
        .replace(/\s+(?:style|align|data-custom-class|data-id|data-type|data-record-question-key)\s*=\s*(?:"[^"]*"|'[^']*')/gi, "")
        .replace(/<a\s+([^>]*href\s*=\s*["']https?:\/\/[^"']+["'][^>]*)>/gi, (match, attrs) => {
            if (/rel\s*=/i.test(attrs)) return match;
            return `<a ${attrs} rel="noopener noreferrer">`;
        })
        .trim();
};

/**
 * 1. Data Adapter
 * Extracts the 0th index object and normalizes contact info, timings, social links,
 * and sanitized policy HTML strings.
 *
 * @param {Object} rawData - Raw JSON response from the API
 * @returns {Object|null} Cleaned footer configuration object
 */
export const adaptFooterData = (rawData) => {
    try {
        const records = Array.isArray(rawData?.data) ? rawData.data : [];
        if (records.length === 0) {
            return null;
        }

        const footerItem = records[0];
        if (!footerItem) return null;

        let formattedLogoUrl = null;
        if (footerItem?.footerLogo) {
            formattedLogoUrl = footerItem.footerLogo.startsWith("http")
                ? footerItem.footerLogo
                : `${BASE_URL}${footerItem.footerLogo}`;
        }

        return {
            id: footerItem?._id || "",
            phone: footerItem?.phone || "",
            email: footerItem?.email || "",
            address: footerItem?.refDataCode || "",
            logoUrl: formattedLogoUrl,
            weekdayMorningTime: footerItem?.weekdayMorningTime || "",
            weekDayEveningTime: footerItem?.weekDayEveningTime || "",
            weekEndMorningTime: footerItem?.weekEndMorningTime || "",
            weekEndEveningTime: footerItem?.weekEndEveningTime || "",
            facebookLink: footerItem?.facebookLink || "",
            twitterLink: footerItem?.twitterLink || "",
            youtubeLink: footerItem?.youtubeLink || "",
            instagramLink: footerItem?.instagramLink || "",
            copyright: sanitizePolicyHtml(footerItem?.copyRight),
            termsOfUse: sanitizePolicyHtml(footerItem?.termsOfUse),
            privacyPolicy: sanitizePolicyHtml(footerItem?.privacyPolicy),
            security: sanitizePolicyHtml(footerItem?.securityPage),
            aboutUsLinks: FOOTER_STATIC_DATA.aboutUsLinks,
            policyLinks: FOOTER_STATIC_DATA.policyLinks,
            contactUsPath: FOOTER_STATIC_DATA.contactUsPath,
        };
    } catch (error) {
        console.error(`[HTKY_APM][FOOTER_ADAPTER_ERROR] ${new Date().toISOString()}`, {
            message: error?.message || error,
        });
        return null;
    }
};

/**
 * 2. Service Function
 * Executes network call with AbortController signal and structured error logging.
 *
 * @param {{ signal?: AbortSignal }} context - TanStack Query context
 * @returns {Promise<Object|null>} Adapted footer settings
 */
const fetchFooterSettings = async ({ signal }) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: "Footer Settings",
            aspectType: "footerSettings",
            query: { aspectType: "footerSettings" },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            signal,
        });

        return adaptFooterData(response);
    } catch (error) {
        if (error?.name === "CanceledError" || error?.name === "AbortError" || error?.isCanceled) {
            throw error;
        }

        console.error(`[HTKY_APM][FOOTER_SETTINGS_FETCH_FAILED] ${new Date().toISOString()}`, {
            message: error?.message || error,
            status: error?.response?.status,
        });
        throw error;
    }
};

/**
 * 3. Custom Hook (Server State Manager)
 */
export const useGetFooterSettings = () => {
    return useQuery({
        queryKey: ["footerSettings"],
        queryFn: fetchFooterSettings,
        staleTime: 1000 * 60 * 60 * 24,
        retry: 2,
        refetchOnWindowFocus: false,
    });
};

// BACKGROUND MUSIC ADAPTER & HOOK
export const adaptBackgroundMusicData = (rawData) => {
    try {
        const records = Array.isArray(rawData?.data) ? rawData.data : [];
        if (records.length === 0) return null;

        const todayDay = new Date()
            .toLocaleDateString("en-US", { weekday: "long" })
            .toUpperCase();
        const todayMusic =
            records.find((m) => m.dayName === todayDay) || records[0];

        if (!todayMusic?.refDataName) return null;

        return {
            musicName: todayMusic.musicName || "Temple Music",
            url: todayMusic.refDataName.startsWith("http")
                ? todayMusic.refDataName
                : `${BASE_URL}${todayMusic.refDataName}`,
        };
    } catch (error) {
        console.error(`[HTKY_APM][BACKGROUND_MUSIC_ADAPTER_ERROR] ${new Date().toISOString()}`, {
            message: error?.message || error,
        });
        return null;
    }
};

const fetchBackgroundMusic = async ({ signal }) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: "Background Music",
            aspectType: "backgroundMusic",
            query: { aspectType: "backgroundMusic", status: "ACTIVE" },
            skip: 0,
            next: 10,
        });
        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            signal,
        });
        return adaptBackgroundMusicData(response);
    } catch (error) {
        if (error?.name === "CanceledError" || error?.name === "AbortError" || error?.isCanceled) {
            throw error;
        }

        console.error(`[HTKY_APM][BACKGROUND_MUSIC_FETCH_FAILED] ${new Date().toISOString()}`, {
            message: error?.message || error,
            status: error?.response?.status,
        });
        throw error;
    }
};

export const useGetBackgroundMusic = () => {
    return useQuery({
        queryKey: ["backgroundMusic"],
        queryFn: fetchBackgroundMusic,
        staleTime: 1000 * 60 * 60 * 24,
        refetchOnWindowFocus: false,
    });
};