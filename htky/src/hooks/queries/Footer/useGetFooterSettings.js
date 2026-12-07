/**
 * @file htky/src/hooks/queries/Footer/useGetFooterSettings.js
 * @description TanStack Query hook to fetch Footer configuration.
 * Includes a fail-safe data adapter to gracefully map contact info,
 * timings, social links, policy HTML content, and static navigation links.
 */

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
export const FOOTER_STATIC_DATA = {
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
};

/**
 * 1. Data Adapter ("Mapper" Equivalent)
 * Extracts the 0th index object and neutralizes undefined/null values.
 * @param {Object} rawData - Raw JSON response from the API
 * @returns {Object|null} Cleaned footer configuration object
 */
export const adaptFooterData = (rawData) => {
    try {
        if (!rawData?.data || rawData.data.length === 0) {
            console.warn("[Adapter] Footer API returned empty data. Using fallback.");
            return null;
        }

        const footerItem = rawData.data[0];
        if (!footerItem) return null;

        let formattedLogoUrl = null;
        if (footerItem?.footerLogo) {
            formattedLogoUrl = footerItem.footerLogo.startsWith("http")
                ? footerItem.footerLogo
                : `${BASE_URL}${footerItem.footerLogo}`;
        }

        return {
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
            copyright: footerItem?.copyRight || "",
            termsOfUse: footerItem?.termsOfUse || "",
            privacyPolicy: footerItem?.privacyPolicy || "",
            security: footerItem?.securityPage || "",
            aboutUsLinks: FOOTER_STATIC_DATA.aboutUsLinks,
            policyLinks: FOOTER_STATIC_DATA.policyLinks,
            contactUsPath: FOOTER_STATIC_DATA.contactUsPath,
        };
    } catch (error) {
        console.error("[Adapter Error] Failed to map Footer Data:", error);
        return null;
    }
};

/**
 * 2. Service Function
 */
const fetchFooterSettings = async ({ signal }) => {
    const payload = buildComponentConfigPayload({
        moduleName: "Footer Settings",
        aspectType: "footerSettings",
        query: { aspectType: "footerSettings" },
    });

    const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
        signal,
    });

    return adaptFooterData(response);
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

// 2. BACKGROUND MUSIC ADAPTER & HOOK
export const adaptBackgroundMusicData = (rawData) => {
    try {
        if (!rawData?.data || rawData.data.length === 0) return null;

        const todayDay = new Date()
            .toLocaleDateString("en-US", { weekday: "long" })
            .toUpperCase();
        const todayMusic =
            rawData.data.find((m) => m.dayName === todayDay) || rawData.data[0];

        if (!todayMusic?.refDataName) return null;

        return {
            musicName: todayMusic.musicName || "Temple Music",
            url: todayMusic.refDataName.startsWith("http")
                ? todayMusic.refDataName
                : `${BASE_URL}${todayMusic.refDataName}`,
        };
    } catch (error) {
        console.error("[Adapter Error] Failed to map Background Music:", error);
        return null;
    }
};

const fetchBackgroundMusic = async ({ signal }) => {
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
};

export const useGetBackgroundMusic = () => {
    return useQuery({
        queryKey: ["backgroundMusic"],
        queryFn: fetchBackgroundMusic,
        staleTime: 1000 * 60 * 60 * 24,
        refetchOnWindowFocus: false,
    });
};