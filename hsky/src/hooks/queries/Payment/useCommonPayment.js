/**
 * @file hsky/src/hooks/queries/Payment/useCommonPayment.js
 * @description Reusable HSKY payment gateway & mutation hook (MPI / BridgePay).
 * Plug-and-play across Event Registration, Class Registration, and future modules.
 *
 * Strictly skips HTKY-only `UPDATE_TRANSACTION_STATUS`, `fetchCumulativeAmount`,
 * and `useCartStore` dependencies.
 */

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import {
    ENDPOINTS,
    MPI_GATEWAY_CONFIG,
    QUERY_KEYS,
} from "@/constants/apiConstants";
import { ENV_CONFIG } from "@shared/config/envConfig";
import { useAuthStore } from "@/store/useAuthStore";
import { logError } from "@/utils/logger";
import { encodeBase64 } from "@/utils/base64";
import {
    getFormattedCartTimestamp,
    resolveParentAuth,
} from "@/utils/Payment/paymentUtils";

const JQUERY_CDN_URL =
    "https://ajax.googleapis.com/ajax/libs/jquery/3.6.4/jquery.min.js";

/**
 * Loads an external script tag idempotently and replaces it if `src` changes
 * (e.g., TEST <-> LIVE switch).
 *
 * @param {string} id
 * @param {string} src
 * @returns {Promise<void>}
 */
const loadExternalScript = (id, src) => {
    return new Promise((resolve, reject) => {
        const existing = document.getElementById(id);
        if (existing) {
            if (existing.src === src) {
                if (existing.getAttribute("data-loaded") === "true") {
                    resolve();
                    return;
                }
                existing.addEventListener("load", () => resolve(), { once: true });
                existing.addEventListener(
                    "error",
                    () => reject(new Error(`Failed to load script: ${src}`)),
                    { once: true }
                );
                return;
            }
            existing.remove();
        }

        const script = document.createElement("script");
        script.id = id;
        script.type = "text/javascript";
        script.src = src;
        script.async = true;

        script.onload = () => {
            script.setAttribute("data-loaded", "true");
            resolve();
        };

        script.onerror = () => {
            script.remove();
            reject(new Error(`Failed to load script: ${src}`));
        };

        document.body.appendChild(script);
    });
};

/**
 * Parses `CLIENT_SETTINGS` using the two-tier WEBSITE validation contract.
 *
 * @param {object} settingsResponse
 * @returns {object}
 */
const parseMpiGatewaySettings = (settingsResponse) => {
    const defaultState = {
        isPaymentEnabled: false,
        gatewayMode: "TEST",
        downReason:
            "Payment service is currently unavailable. Sorry for the inconvenience.",
        tokenizationKey: "",
    };

    if (!settingsResponse) return defaultState;

    const rootData =
        settingsResponse?.result?.data?.[0] ||
        settingsResponse?.data?.result?.data?.[0] ||
        settingsResponse?.data?.data?.[0] ||
        settingsResponse?.data?.[0] ||
        settingsResponse?.data ||
        settingsResponse ||
        {};

    const gatewayOnOffList = Array.isArray(rootData?.paymentGatewayoffon)
        ? rootData.paymentGatewayoffon
        : [];
    const gatewaySettingsList = Array.isArray(rootData?.paymentGatewaySettings)
        ? rootData.paymentGatewaySettings
        : [];
    const clientInfoById =
        rootData?.getclientInfoById || rootData?.clientInfo || {};

    // Tier 1: Check WEBSITE kill-switch
    const websiteOffOn = gatewayOnOffList.find(
        (item) => String(item?.source || "").trim().toUpperCase() === "WEBSITE"
    );
    const isEnabled =
        Boolean(websiteOffOn) &&
        (websiteOffOn.isenable === true ||
            String(websiteOffOn.isenable).toLowerCase() === "true" ||
            Number(websiteOffOn.isenable) === 1);

    if (!isEnabled) {
        return {
            ...defaultState,
            isPaymentEnabled: false,
            downReason:
                websiteOffOn?.desc?.trim() ||
                "Payment service is currently down for maintenance. Sorry for the inconvenience.",
        };
    }

    // Tier 2: Resolve WEBSITE gateway mode & key parity
    const websitePlatformSetting = gatewaySettingsList.find(
        (item) => String(item?.platform || "").trim().toUpperCase() === "WEBSITE"
    );
    const rawGatewayName = Array.isArray(websitePlatformSetting?.paymentGateway)
        ? String(websitePlatformSetting.paymentGateway[0] || "")
            .trim()
            .toUpperCase()
        : "";

    const explicitTestFlag =
        !rawGatewayName ||
        rawGatewayName.includes("TEST") ||
        rawGatewayName === "MPITEST";

    const defaultTestToken = MPI_GATEWAY_CONFIG.DEFAULT_TEST_TOKEN || "";
    const configuredMpiKey = String(
        clientInfoById?.MPItokenPay || rootData?.MPItokenPay || ""
    ).trim();

    const hasValidLiveKey =
        !explicitTestFlag &&
        Boolean(configuredMpiKey) &&
        configuredMpiKey !== defaultTestToken;

    return {
        isPaymentEnabled: true,
        gatewayMode: hasValidLiveKey ? "LIVE" : "TEST",
        downReason: "",
        tokenizationKey: hasValidLiveKey
            ? configuredMpiKey
            : configuredMpiKey || defaultTestToken,
    };
};

/**
 * Fetches `CLIENT_SETTINGS` and preloads `jQuery` -> BridgePay `tokenPay.js`.
 *
 * @param {{ forceTestMode?: boolean }} [options]
 */
export const useHskyPaymentGateway = ({ forceTestMode = false } = {}) => {
    const [isScriptReady, setIsScriptReady] = useState(false);
    const [scriptError, setScriptError] = useState(null);

    const {
        data: settingsResponse,
        isLoading: isSettingsLoading,
        isError,
    } = useQuery({
        queryKey: QUERY_KEYS.PAYMENT_GATEWAY,
        queryFn: ({ signal }) =>
            apiClient.post(
                ENDPOINTS.CLIENT_SETTINGS,
                {
                    action: "getClientSetting",
                    productId: ENV_CONFIG.PRODUCT_ID,
                    clientId: ENV_CONFIG.CLIENT_ID,
                },
                { signal }
            ),
        staleTime: 10 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
            if (error?.isCanceled) return false;
            return failureCount < 1;
        },
    });

    const gatewayInfo = useMemo(() => {
        const parsed = parseMpiGatewaySettings(settingsResponse);
        if (forceTestMode) {
            return {
                ...parsed,
                gatewayMode: "TEST",
                tokenizationKey:
                    parsed.tokenizationKey || MPI_GATEWAY_CONFIG.DEFAULT_TEST_TOKEN || "",
            };
        }
        return parsed;
    }, [settingsResponse, forceTestMode]);

    useEffect(() => {
        let isCancelled = false;

        if (!gatewayInfo.isPaymentEnabled) {
            return undefined;
        }

        const initScripts = async () => {
            try {
                if (!window.jQuery) {
                    await loadExternalScript("hsky-jquery-sdk", JQUERY_CDN_URL);
                }

                const tokenPayUrl =
                    gatewayInfo.gatewayMode === "LIVE"
                        ? MPI_GATEWAY_CONFIG.LIVE_SCRIPT
                        : MPI_GATEWAY_CONFIG.TEST_SCRIPT;

                await loadExternalScript("hsky-bridgepay-tokenpay", tokenPayUrl);

                if (!isCancelled) {
                    setIsScriptReady(true);
                    setScriptError(null);
                }
            } catch (error) {
                if (!isCancelled) {
                    logError("HSKY_GATEWAY_SCRIPT_ERROR", error);
                    setScriptError(
                        error?.message || "Failed to load payment gateway security script."
                    );
                }
            }
        };

        initScripts();

        return () => {
            isCancelled = true;
        };
    }, [gatewayInfo.isPaymentEnabled, gatewayInfo.gatewayMode]);

    return {
        isSettingsLoading,
        isScriptReady,
        isPaymentEnabled: gatewayInfo.isPaymentEnabled,
        gatewayMode: gatewayInfo.gatewayMode, // 'TEST' | 'LIVE'
        downReason: gatewayInfo.downReason,
        tokenizationKey: gatewayInfo.tokenizationKey,
        gatewayError:
            scriptError || (isError ? "Failed to fetch gateway configuration." : null),
    };
};

/**
 * Reserves a temporary session via `ENDPOINTS.ADD_SERVICE_CART_TEMP`.
 */
export const useAddTempCart = () => {
    const authUser = useAuthStore((state) => state.user);
    const authUserId = useAuthStore((state) => state.userId);

    return useMutation({
        mutationFn: async (
            {
                invoiceNum,
                totalAmount = 0,
                cardData = [],
                eventDetail = {},
                serviceDetail = {},
                signal: callerSignal,
            },
            { signal: querySignal } = {}
        ) => {
            const { cartCreDate, cartCreTime } = getFormattedCartTimestamp();
            const { memberId, memberName, prsnEmail, prsnPhone } = resolveParentAuth(
                authUser,
                authUserId
            );

            const payload = {
                cardData,
                eventDetail,
                serviceDetail,
                Paymenttype: "CREDIT CARD",
                InvNumber: String(invoiceNum || Date.now()),
                totalAmount: Number(totalAmount || 0),
                acharyasanbhavana: 0,
                generaldonations: 0,
                TerminalId: "WEBSITE",
                clientId: ENV_CONFIG.CLIENT_ID,
                productId: ENV_CONFIG.PRODUCT_ID,
                paymentSource: "MPI_CARD_NOT_PRESENT",
                Source: "WEBSITE",
                cartCreDate,
                cartCreTime,
                remark: `WEBSITE~WEBSITE~${memberId}`,
                memberId,
                memberName,
                prsnEmail: encodeBase64(prsnEmail),
                prsnPhone: encodeBase64(prsnPhone),
            };

            try {
                const response = await apiClient.post(
                    ENDPOINTS.ADD_SERVICE_CART_TEMP,
                    payload,
                    { signal: callerSignal || querySignal }
                );
                return response?.data || response;
            } catch (error) {
                if (!error?.isCanceled) {
                    logError("HSKY_TEMP_CART_FAILED", error, { memberId });
                }
                throw error;
            }
        },
    });
};

/**
 * Charges a tokenized card via MPI / BridgePay (`TEST` or `LIVE`).
 */
export const useProcessMpiPayment = () => {
    return useMutation({
        mutationFn: async (
            {
                token,
                totalAmount,
                name,
                address = "",
                zipcode,
                invoiceNum,
                isTest = true,
                signal: callerSignal,
            },
            { signal: querySignal } = {}
        ) => {
            const roundedAmount = Math.round((Number(totalAmount) || 0) * 100) / 100;
            const amountInCents = Math.round(roundedAmount * 100);
            const endpoint = isTest
                ? ENDPOINTS.MPI_CARD_PAYMENT_TEST
                : ENDPOINTS.MPI_CARD_PAYMENT_LIVE;

            const payload = {
                token,
                amount: isTest ? 500 : amountInCents,
                name: String(name || "").trim(),
                address: String(address || "").trim(),
                zipcode: String(zipcode || "").trim(),
                clientId: ENV_CONFIG.CLIENT_ID,
                InvoiceNum: String(invoiceNum || Date.now()),
            };

            try {
                const response = await apiClient.post(endpoint, payload, {
                    signal: callerSignal || querySignal,
                });
                return response?.data || response;
            } catch (error) {
                if (!error?.isCanceled) {
                    logError("HSKY_MPI_CHARGE_FAILED", error, { isTest });
                }
                throw error;
            }
        },
    });
};

/**
 * Combined convenience hook for HSKY's reusable payment module.
 */
export const useCommonPayment = () => {
    const addTempCart = useAddTempCart();
    const processMpi = useProcessMpiPayment();

    return {
        addTempCart: addTempCart.mutateAsync,
        processMpiPayment: processMpi.mutateAsync,
        isProcessing: addTempCart.isPending || processMpi.isPending,
        errors: {
            tempCartError: addTempCart.error,
            mpiError: processMpi.error,
        },
    };
};