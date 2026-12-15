/**
 * @file src/hooks/queries/Donations/useGetDonations.js
 * @description Centralized TanStack Query hooks and data adapters for General Donations.
 * Reuses shared `adaptServiceSetupData`, `parseServiceDate`, `fetchTithiDates`, and
 * `fetchServiceAvailability` from `../Services/Book_Services/useGetServices` as a single
 * source of truth across Services, Sponsorships, and Donations while preserving
 * backward-compatible exports for `useGeneralDonation.js`.
 */

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../api/client';
import { ENDPOINTS } from '../../../constants/apiConstants';
import { buildComponentConfigPayload } from '../../../utils/apiPayloadBuilder';
import { ENV_CONFIG } from '@shared/config/envConfig';
import {
    adaptServiceSetupData,
    parseServiceDate as parseDateString,
    fetchTithiDates as fetchCommonTithiDates,
    fetchServiceAvailability as fetchCommonServiceAvailability,
} from '../Services/Book_Services/useGetServices';

export { parseDateString };

export const HINDU_TITHIS = Object.freeze([
    'PRATIPADA',
    'DWITIYA',
    'TRITIYA',
    'CHATURTHI',
    'PANCHAMI',
    'SHASHTHI',
    'SAPTAMI',
    'ASHTAMI',
    'NAVAMI',
    'DASHAMI',
    'EKADASHI',
    'DWADASHI',
    'TRAYODASHI',
    'CHATURDASHI',
    'PURNIMA',
    'AMAVASYA',
    'SANKASHTI',
]);

const logTelemetry = (level, message, context = {}) => {
    const telemetryEvent = {
        timestamp: new Date().toISOString(),
        module: 'HTKY_DONATION_SERVER_STATE',
        level,
        message,
        context: {
            productId: ENV_CONFIG.PRODUCT_ID,
            clientId: ENV_CONFIG.CLIENT_ID,
            ...context,
        },
    };

    if (level === 'error') {
        console.error(`[HTKY_APM][ERROR] ${message}`, telemetryEvent);
    } else if (level === 'warn') {
        console.warn(`[HTKY_APM][WARN] ${message}`, telemetryEvent);
    } else {
        console.log(`[HTKY_APM][INFO] ${message}`, telemetryEvent);
    }
};

export const extractTithiKeyword = (dayTypes) => {
    if (!dayTypes || typeof dayTypes !== 'string') return null;
    const upper = dayTypes.toUpperCase();

    for (const tithi of HINDU_TITHIS) {
        if (upper.includes(tithi)) {
            return tithi;
        }
    }
    return null;
};

export const adaptCategoriesData = (rawData) => {
    try {
        const rawList = Array.isArray(rawData?.data)
            ? rawData.data
            : Array.isArray(rawData?.data?.data)
                ? rawData.data.data
                : Array.isArray(rawData)
                    ? rawData
                    : [];

        return rawList
            .filter((item) => item?.status === 'ACTIVE' && item?.refDataName && typeof item.refDataName === 'string')
            .map((item) => ({
                id: item?._id || item?.id || '',
                refDataCode: item?.refDataCode || 'DONATIONS',
                refDataName: item?.refDataName.trim(),
                displayName: (item?.displayName || item?.refDataName || '').trim(),
                description: item?.description || '',
                image: item?.image || '',
                sequenceId: item?.sequenceIdAsNumber ?? (parseInt(item?.sequenceId, 10) || 999999),
                isRecurring: (item?.isRecurring || '').toUpperCase() === 'ACTIVE',
            }))
            .sort((a, b) => a.sequenceId - b.sequenceId);
    } catch (error) {
        logTelemetry('error', 'Exception in adaptCategoriesData', { error: error.message });
        return [];
    }
};

/**
 * Normalizes General Donation `ServiceSetup` items via the shared `adaptServiceSetupData`
 * adapter (single source of truth for expiry, sorting, `isDietySelected`, `multiSelectDeity`,
 * `maxDeitySelection`, date/time flags, and image resolution) while retaining legacy
 * fields expected by `useGeneralDonation.js`.
 *
 * @param {Object|Array} rawData
 * @returns {Array<Object>}
 */
export const adaptCategoryDetailsData = (rawData) => {
    try {
        return adaptServiceSetupData(rawData, 'DONATIONS').map((item) => ({
            ...item,
            refDataName: item.title,
            image: item.imageUrl || item.rawItem?.Image || item.rawItem?.image || '',
            parsedAmount: item.amount,
            isAnyAmount: item.amount <= 0,
            isDTVisible: item.isDTVisible ? 'YES' : 'NO',
            isTimeVisible: item.isTimeVisible ? 'YES' : 'NO',
            qtyCounter: item.qtyCounterEnabled ? 'YES' : 'NO',
            serviceOccurrencesNo: String(item.serviceOccurrencesNo ?? '0'),
        }));
    } catch (error) {
        logTelemetry('error', 'Exception in adaptCategoryDetailsData', { error: error.message });
        return [];
    }
};

export const formatDateToMMDDYYYY = (date) => {
    if (!(date instanceof Date) || isNaN(date.getTime())) return '';
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
};

export const adaptClientSettings = (rawData) => {
    const generalSetting =
        rawData?.result?.data?.[0]?.generalSetting ||
        rawData?.data?.[0]?.generalSetting ||
        {};

    return {
        currencySymbol: (generalSetting?.currencySymbol || '$').trim(),
        currencyCode: generalSetting?.currencyCode || 'USD',
        showSankalpam: Boolean(generalSetting?.showSanaklpam),
        generalDonationAmount: Boolean(generalSetting?.GeneralDonationAmount),
    };
};

const fetchDonationCategories = async ({ signal }) => {
    const payload = buildComponentConfigPayload({
        query: {
            aspectType: 'serviceTypes',
            refDataCode: 'DONATIONS',
            status: 'ACTIVE',
        },
        moduleName: 'Master Data Management',
        aspectType: 'serviceTypes',
    });

    try {
        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            signal,
        });

        return adaptCategoriesData(response);
    } catch (error) {
        if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
            logTelemetry('info', 'Donation categories request aborted by caller.');
            return [];
        }

        logTelemetry('error', 'Failed fetching donation categories', {
            error: error.message,
            stack: error.stack,
        });
        throw error;
    }
};

export const useGetDonationCategories = () => {
    return useQuery({
        queryKey: ['donations', 'categories'],
        queryFn: fetchDonationCategories,
        staleTime: 1000 * 60 * 30,
        gcTime: 1000 * 60 * 60,
        refetchOnWindowFocus: false,
        retry: 2,
    });
};

const fetchDonationDetails = async ({ queryKey, signal }) => {
    const [, , categoryName] = queryKey;

    if (!categoryName || typeof categoryName !== 'string' || !categoryName.trim()) {
        return [];
    }

    const payload = buildComponentConfigPayload({
        query: {
            aspectType: 'ServiceSetup',
            serviceTypes: categoryName.trim(),
            sourceTypes: 'WEBSITE',
            status: 'ACTIVE',
        },
        moduleName: 'Temple Services',
        aspectType: 'ServiceSetup',
    });

    try {
        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            signal,
        });

        return adaptCategoryDetailsData(response);
    } catch (error) {
        if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
            logTelemetry('info', `Details fetch for category [${categoryName}] aborted.`);
            return [];
        }

        logTelemetry('error', `Failed fetching details for category [${categoryName}]`, {
            categoryName,
            error: error.message,
            stack: error.stack,
        });
        throw error;
    }
};

export const useGetDonationCategoryDetails = (categoryName) => {
    return useQuery({
        queryKey: ['donations', 'details', categoryName],
        queryFn: fetchDonationDetails,
        enabled: Boolean(categoryName && typeof categoryName === 'string' && categoryName.trim().length > 0),
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 15,
        refetchOnWindowFocus: false,
        retry: 2,
    });
};

/**
 * Reuses the common `fetchTithiDates` fetcher from `useGetServices.js`
 * and wraps each Date into the legacy `{ id, date }` shape expected by `useGeneralDonation.js`.
 */
export const fetchTithiDates = async ({ tithi, signal }) => {
    const dates = await fetchCommonTithiDates(tithi, signal);
    return dates.map((dateObj, idx) => ({
        id: `tithi-${idx}-${dateObj.getTime()}`,
        date: dateObj,
    }));
};

export const useGetTithiDates = (tithi) => {
    const canonicalTithi = extractTithiKeyword(tithi);

    return useQuery({
        queryKey: ['tithi', 'next90days', canonicalTithi],
        queryFn: ({ signal }) => fetchTithiDates({ tithi: canonicalTithi, signal }),
        enabled: Boolean(canonicalTithi),
        staleTime: 1000 * 60 * 60 * 12,
        gcTime: 1000 * 60 * 60 * 24,
        refetchOnWindowFocus: false,
        retry: 1,
    });
};

const fetchClientSettings = async ({ signal }) => {
    const payload = {
        action: 'getClientSetting',
        productId: ENV_CONFIG.PRODUCT_ID,
        clientId: ENV_CONFIG.CLIENT_ID,
    };

    try {
        const response = await apiClient.post(
            ENDPOINTS.CLIENT_SETTINGS,
            payload,
            { signal }
        );
        return adaptClientSettings(response);
    } catch (error) {
        if (error?.name === 'CanceledError') return adaptClientSettings({});
        return adaptClientSettings({});
    }
};

export const useGetClientSettings = () => {
    return useQuery({
        queryKey: ['temple', 'clientSettings', ENV_CONFIG.CLIENT_ID],
        queryFn: fetchClientSettings,
        staleTime: 1000 * 60 * 60,
        refetchOnWindowFocus: false,
        retry: 1,
    });
};

/**
 * Reuses the common `fetchServiceAvailability` fetcher from `useGetServices.js`.
 */
export const useGetServiceAvailability = (serviceSetup, serviceTypes, enabled = false) => {
    return useQuery({
        queryKey: ['booking', 'availability', serviceSetup, serviceTypes],
        queryFn: ({ signal }) =>
            fetchCommonServiceAvailability(
                {
                    serviceSetup,
                    startDate: '',
                    endDate: '',
                    serviceTypes,
                },
                signal
            ),
        enabled: Boolean(enabled && serviceSetup && serviceTypes),
        staleTime: 1000 * 60 * 2,
        refetchOnWindowFocus: false,
        retry: 1,
    });
};