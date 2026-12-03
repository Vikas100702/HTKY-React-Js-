/**
 * @file hsky/src/utils/logger.js
 * @description Enterprise structured observability logger for HSKY (Hindu School of Kentucky).
 * Captures breadcrumbs, ISO timestamps, route metadata, and sanitized user context
 * so errors can be seamlessly piped into Sentry, Datadog, or LogRocket without crashing the UI thread.
 */

const MAX_BREADCRUMBS = 25;
const breadcrumbTrail = [];
const IS_DEV = Boolean(import.meta.env?.DEV);

let activeUserContext = Object.freeze({
    uid: "anonymous",
    role: "guest",
});

/**
 * Safely serializes unknown error objects into plain, circular-reference-safe payloads.
 *
 * @param {unknown} error - Caught error instance or string.
 * @returns {{ name: string, message: string, stack?: string, code?: string | number, status?: number }}
 */
const serializeError = (error) => {
    if (!error) {
        return { name: "UnknownError", message: "An unspecified error occurred" };
    }

    if (typeof error === "string") {
        return { name: "Error", message: error };
    }

    return {
        name: error.name || "Error",
        message: error.message || "Unexpected runtime failure",
        ...(error.code !== undefined ? { code: error.code } : {}),
        ...(error.response?.status !== undefined ? { status: error.response.status } : {}),
        ...(IS_DEV && error.stack ? { stack: error.stack } : {}),
    };
};

/**
 * Updates sanitized user context attached to all future error reports.
 * Never store PII passwords or raw payment tokens here.
 *
 * @param {{ uid?: string, role?: string } | null} user - Minimal non-sensitive user metadata.
 */
export const setLoggerUserContext = (user) => {
    try {
        if (!user || !user.uid) {
            activeUserContext = Object.freeze({ uid: "anonymous", role: "guest" });
            return;
        }

        activeUserContext = Object.freeze({
            uid: String(user.uid),
            role: String(user.role || "parent"),
        });
    } catch {
        // Fail silently to preserve main UI thread stability
    }
};

/**
 * Records a chronological user/system action breadcrumb (capped at MAX_BREADCRUMBS to prevent memory leaks).
 *
 * @param {string} category - Domain category (e.g., 'navigation', 'api', 'ui', 'auth').
 * @param {string} message - Human-readable event description.
 * @param {Record<string, unknown>} [data={}] - Lightweight metadata payload.
 */
export const addBreadcrumb = (category, message, data = {}) => {
    try {
        if (breadcrumbTrail.length >= MAX_BREADCRUMBS) {
            breadcrumbTrail.shift();
        }

        breadcrumbTrail.push(
            Object.freeze({
                timestamp: new Date().toISOString(),
                category: String(category || "general"),
                message: String(message || ""),
                data,
            })
        );
    } catch {
        // Never allow telemetry failure to disrupt user interactions
    }
};

/**
 * Emits a structured, observability-ready error report with breadcrumbs and user context.
 *
 * @param {string} eventCode - Standardized error identifier (e.g., 'API_NETWORK_FAILURE', 'UI_BOUNDARY_CRASH').
 * @param {unknown} error - Caught error object.
 * @param {Record<string, unknown>} [extra={}] - Additional diagnostic context (endpoint, componentStack, etc.).
 * @returns {Record<string, unknown>} Structured error envelope ready for Sentry/Datadog forwarding.
 */
export const logError = (eventCode, error, extra = {}) => {
    const payload = {
        app: "HSKY",
        level: "error",
        eventCode: String(eventCode || "UNHANDLED_ERROR"),
        timestamp: new Date().toISOString(),
        route: typeof window !== "undefined" ? window.location.pathname : "ssr",
        userContext: activeUserContext,
        error: serializeError(error),
        extra,
        breadcrumbs: [...breadcrumbTrail],
    };

    try {
        // Hook point for Sentry / Datadog SDK integration in production:
        // if (window.Sentry) window.Sentry.captureException(error, { extra: payload });
        console.error(`[HSKY_APM][${payload.eventCode}]`, payload);
    } catch {
        // Swallow logging failures
    }

    return payload;
};

/**
 * Emits a structured warning log for recoverable anomalies (e.g., canceled requests, fallback triggers).
 *
 * @param {string} eventCode - Standardized warning identifier.
 * @param {string} message - Descriptive warning message.
 * @param {Record<string, unknown>} [extra={}] - Diagnostic metadata.
 */
export const logWarn = (eventCode, message, extra = {}) => {
    try {
        addBreadcrumb("warning", `${eventCode}: ${message}`, extra);
        if (IS_DEV) {
            console.warn(`[HSKY_WARN][${eventCode}]`, {
                timestamp: new Date().toISOString(),
                message,
                extra,
            });
        }
    } catch {
        // Fail silently
    }
};