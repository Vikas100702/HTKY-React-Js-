import { ENV_CONFIG } from "@shared/config/envConfig";
import { logWarn } from "@/utils/logger";

export const PAYLOAD_DEFAULTS = Object.freeze({
    SKIP: 0,
    NEXT: 1220,
});

/**
 * Normalizes pagination numeric inputs into safe non-negative integers.
 */
const sanitizeLimit = (value, fallback) => {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0) {
        return fallback;
    }
    return Math.floor(parsed);
};

/**
 * Builds a standardized `componentConfig` request payload for HSKY API calls.
 * Preserves top-level keys (`dataJson`, `_id`, etc.) when provided while keeping
 * `moduleName`, `aspectType`, `productID`, `clientID`, `skip`, and `next`
 * consistently populated inside `componentConfig`.
 */
export const buildComponentConfigPayload = ({
    moduleName,
    aspectType,
    query,
    skip = PAYLOAD_DEFAULTS.SKIP,
    next = PAYLOAD_DEFAULTS.NEXT,
    productID,
    clientID,
    dataJson,
    _id,
    ...additionalProps
} = {}) => {
    const cleanModuleName = typeof moduleName === "string" ? moduleName.trim() : "";
    const cleanAspectType = typeof aspectType === "string" ? aspectType.trim() : "";

    if (!cleanModuleName || !cleanAspectType) {
        logWarn(
            "HSKY_PAYLOAD_BUILDER_MISSING_FIELDS",
            "Payload built with missing moduleName or aspectType.",
            {
                hasModuleName: Boolean(cleanModuleName),
                hasAspectType: Boolean(cleanAspectType),
            }
        );
    }

    const componentConfig = {
        ...additionalProps,
        moduleName: cleanModuleName,
        aspectType: cleanAspectType,
        productID: String(productID ?? ENV_CONFIG.PRODUCT_ID ?? "").trim(),
        clientID: String(clientID ?? ENV_CONFIG.CLIENT_ID ?? "").trim(),
        skip: sanitizeLimit(skip, PAYLOAD_DEFAULTS.SKIP),
        next: sanitizeLimit(next, PAYLOAD_DEFAULTS.NEXT),
    };

    if (query !== undefined) {
        componentConfig.query = query;
    }

    const payload = { componentConfig };

    if (_id !== undefined) {
        payload._id = _id;
    }

    if (dataJson !== undefined) {
        payload.dataJson = dataJson;
    }

    return payload;
};