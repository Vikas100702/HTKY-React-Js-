import axios from "axios";
import { BASE_URL, PRE_BASE_URL, NETWORK_TIMEOUTS } from "@/constants/apiConstants";
import { addBreadcrumb, logError, logWarn } from "@/utils/logger";

/**
 * Primary Axios instance configured for HSKY network communication.
 * UI components must NEVER import this directly; consume exclusively via `hooks/queries/`.
 */
export const apiClient = axios.create({
    baseURL: PRE_BASE_URL,
    timeout: NETWORK_TIMEOUTS.DEFAULT_MS,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

/**
 * Request Interceptor:
 * - Routes to `BASE_URL` when `config.pre === false`, otherwise uses `PRE_BASE_URL`.
 * - Attaches Bearer token if provided.
 * - Records diagnostic breadcrumbs and warns in dev if `AbortSignal` is missing.
 */
apiClient.interceptors.request.use(
    (config) => {
        const nextConfig = { ...config };

        if (nextConfig.pre === false) {
            nextConfig.baseURL = PRE_BASE_URL;
        } else {
            nextConfig.baseURL = PRE_BASE_URL;
        }

        if (nextConfig.token) {
            nextConfig.headers = {
                ...nextConfig.headers,
                Authorization: `Bearer ${nextConfig.token}`,
            };
        }

        if (!nextConfig.signal) {
            logWarn(
                "API_MISSING_ABORT_SIGNAL",
                `Request to ${nextConfig.url || "unknown"} dispatched without an AbortController signal.`
            );
        }

        addBreadcrumb(
            "api",
            `HTTP ${(nextConfig.method || "GET").toUpperCase()} ${nextConfig.url || ""}`,
            {
                baseURL: nextConfig.baseURL,
                pre: nextConfig.pre !== false,
                hasSignal: Boolean(nextConfig.signal),
            }
        );

        return nextConfig;
    },
    (error) => {
        logError("API_REQUEST_SETUP_ERROR", error);
        return Promise.reject(error);
    }
);

/**
 * Response Interceptor:
 * - Unwraps `response.data` for clean consumption in `hooks/queries/`.
 * - Gracefully swallows `AbortController` cancellations without polluting error logs or UI toasts.
 * - Normalizes HTTP/network failures into predictable error objects piped to `logger.js`.
 */
apiClient.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const isCanceled =
            axios.isCancel(error) ||
            error?.code === "ERR_CANCELED" ||
            error?.name === "CanceledError";

        if (isCanceled) {
            addBreadcrumb("api", "Request safely aborted via AbortController", {
                url: error?.config?.url,
            });
            return Promise.reject({
                isCanceled: true,
                status: 0,
                message: "Request aborted",
            });
        }

        const status = error?.response?.status ?? 0;
        const isNetworkError = !error?.response;
        const serverMessage =
            error?.response?.data?.message ||
            error?.response?.data?.error ||
            error?.message ||
            "Unable to connect to the server. Please try again.";

        const normalizedError = {
            isCanceled: false,
            isNetworkError,
            status,
            message: String(serverMessage),
            endpoint: error?.config?.url || "unknown",
        };

        logError("API_RESPONSE_FAILURE", error, normalizedError);

        return Promise.reject(normalizedError);
    }
);