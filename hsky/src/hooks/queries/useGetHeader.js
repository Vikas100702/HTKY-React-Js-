import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { APP_STRINGS } from "@/constants/appTheme";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import {
    cleanDisplayText,
    formatEmailContact,
    formatPhoneNumber,
    resolveAssetUrl,
} from "@/utils/formatters";
import { logError } from "@/utils/logger";

const HEADER_QUERY_META = Object.freeze({
    moduleName: "Profile",
    aspectType: "schoolProfile",
});

export const adaptHeaderData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];
        const profile = records[0];

        if (!profile || typeof profile !== "object") {
            return null;
        }

        const schoolName =
            cleanDisplayText(profile.refDataName) || APP_STRINGS.schoolName;
        const address = cleanDisplayText(profile.address);
        const phone = formatPhoneNumber(profile.phone);
        const emailContact = formatEmailContact(profile.email);

        return Object.freeze({
            id: String(profile._id || profile.insertedId || "hsky-header"),
            schoolName,
            parentOrgName: APP_STRINGS.parentOrgName,
            tagline: APP_STRINGS.tagline,
            address,
            leftLogoUrl: resolveAssetUrl(profile.leftImage),
            rightLogoUrl: resolveAssetUrl(profile.rightImage),
            phoneDisplay: phone.display,
            phoneHref: phone.href,
            email: emailContact.email,
            emailHref: emailContact.href,
        });
    } catch (error) {
        logError("HSKY_HEADER_ADAPTER_ERROR", error);
        return null;
    }
};

export const fetchHeaderData = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: HEADER_QUERY_META.moduleName,
            aspectType: HEADER_QUERY_META.aspectType,
            query: { aspectType: HEADER_QUERY_META.aspectType },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptHeaderData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_HEADER_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        throw error;
    }
};

export const useGetHeader = () => {
    return useQuery({
        queryKey: QUERY_KEYS.HEADER,
        queryFn: ({ signal }) => fetchHeaderData({ signal }),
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