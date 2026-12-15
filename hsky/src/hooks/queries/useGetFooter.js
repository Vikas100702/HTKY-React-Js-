import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { APP_STRINGS } from "@/constants/appTheme";
import { EXTERNAL_LINKS, ROUTES } from "@/constants/routes";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import {
    cleanDisplayText,
    formatEmailContact,
    formatPhoneNumber,
    resolveAssetUrl,
    sanitizeRichHtml,
} from "@/utils/formatters";
import { logError } from "@/utils/logger";

const FOOTER_QUERY_META = Object.freeze({
    moduleName: "School Footer Settings",
    aspectType: "schoolFooterSettings",
});

export const FOOTER_QUICK_LINKS = Object.freeze([
    Object.freeze({
        id: "footer-link-home",
        label: "HOME",
        path: ROUTES.HOME,
        isExternal: false,
    }),
    Object.freeze({
        id: "footer-link-events",
        label: "EVENTS",
        path: ROUTES.HOME,
        isExternal: false,
    }),
    Object.freeze({
        id: "footer-link-gallery",
        label: "GALLERY",
        path: ROUTES.HOME,
        isExternal: false,
    }),
    Object.freeze({
        id: "footer-link-registration",
        label: "REGISTRATION FORM",
        path: ROUTES.HOME,
        isExternal: false,
    }),
    Object.freeze({
        id: "footer-link-parent-login",
        label: "PARENT LOGIN",
        path: ROUTES.HOME,
        isExternal: false,
    }),
    Object.freeze({
        id: "footer-link-htky",
        label: "HTKY TEMPLE",
        path: EXTERNAL_LINKS.HTKY_HOME,
        isExternal: true,
    }),
]);

export const FOOTER_POLICY_LINKS = Object.freeze([
    Object.freeze({
        id: "footer-policy-copyright",
        label: "Copyright",
        fieldKey: "copyrightHtml",
        path: ROUTES.HOME,
    }),
    Object.freeze({
        id: "footer-policy-terms",
        label: "Terms of Use",
        fieldKey: "termsOfUseHtml",
        path: ROUTES.HOME,
    }),
    Object.freeze({
        id: "footer-policy-privacy",
        label: "Privacy Policy",
        fieldKey: "privacyPolicyHtml",
        path: ROUTES.HOME,
    }),
    Object.freeze({
        id: "footer-policy-security",
        label: "Security",
        fieldKey: "securityHtml",
        path: ROUTES.HOME,
    }),
]);

const normalizeSocialUrl = (rawUrl) => {
    const trimmed = typeof rawUrl === "string" ? rawUrl.trim() : "";
    if (!trimmed) {
        return "";
    }
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

export const adaptFooterData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];
        const footerItem = records[0];

        if (!footerItem || typeof footerItem !== "object") {
            return null;
        }

        const phone = formatPhoneNumber(footerItem.phone);
        const emailContact = formatEmailContact(footerItem.email);
        const address = cleanDisplayText(footerItem.refDataCode || footerItem.address);
        const weekdayMorningTime = cleanDisplayText(footerItem.weekdayMorningTime);
        const weekDayEveningTime = cleanDisplayText(footerItem.weekDayEveningTime);
        const weekEndMorningTime = cleanDisplayText(footerItem.weekEndMorningTime);
        const weekEndEveningTime = cleanDisplayText(footerItem.weekEndEveningTime);
        const facebookLink = normalizeSocialUrl(footerItem.facebookLink);
        const twitterLink = normalizeSocialUrl(footerItem.twitterLink);
        const instagramLink = normalizeSocialUrl(footerItem.instagramLink);

        const copyrightHtml = sanitizeRichHtml(footerItem.copyRight);
        const termsOfUseHtml = sanitizeRichHtml(footerItem.termsOfUse);
        const privacyPolicyHtml = sanitizeRichHtml(footerItem.privacyPolicy);
        const securityHtml = sanitizeRichHtml(footerItem.securityPage);

        const htmlByKey = {
            copyrightHtml,
            termsOfUseHtml,
            privacyPolicyHtml,
            securityHtml,
        };

        const activePolicyLinks = Object.freeze(
            FOOTER_POLICY_LINKS.filter((item) => Boolean(htmlByKey[item.fieldKey]))
        );

        const hasWeekdayTimings = Boolean(weekdayMorningTime || weekDayEveningTime);
        const hasWeekendTimings = Boolean(weekEndMorningTime || weekEndEveningTime);
        const hasSocialLinks = Boolean(facebookLink || twitterLink || instagramLink);

        return Object.freeze({
            id: String(footerItem._id || footerItem.insertedId || "hsky-footer"),
            schoolName: APP_STRINGS.schoolName,
            parentOrgName: APP_STRINGS.parentOrgName,
            tagline: APP_STRINGS.tagline,
            logoUrl: resolveAssetUrl(footerItem.footerLogo),
            address,
            phoneDisplay: phone.display,
            phoneHref: phone.href,
            email: emailContact.email,
            emailHref: emailContact.href,
            weekdayMorningTime,
            weekDayEveningTime,
            weekEndMorningTime,
            weekEndEveningTime,
            hasWeekdayTimings,
            hasWeekendTimings,
            hasTimings: hasWeekdayTimings || hasWeekendTimings,
            facebookLink,
            twitterLink,
            instagramLink,
            hasSocialLinks,
            copyrightHtml,
            termsOfUseHtml,
            privacyPolicyHtml,
            securityHtml,
            quickLinks: FOOTER_QUICK_LINKS,
            policyLinks: FOOTER_POLICY_LINKS,
            activePolicyLinks,
        });
    } catch (error) {
        logError("HSKY_FOOTER_ADAPTER_ERROR", error);
        return null;
    }
};

export const fetchFooterData = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: FOOTER_QUERY_META.moduleName,
            aspectType: FOOTER_QUERY_META.aspectType,
            query: { aspectType: FOOTER_QUERY_META.aspectType },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptFooterData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_FOOTER_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        throw error;
    }
};

export const useGetFooter = () => {
    return useQuery({
        queryKey: QUERY_KEYS.FOOTER,
        queryFn: ({ signal }) => fetchFooterData({ signal }),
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