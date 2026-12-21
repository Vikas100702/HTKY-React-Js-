import { ENV_CONFIG } from "@shared/config/envConfig";

export const BASE_URL = ENV_CONFIG.BASE_URL;
export const PRE_BASE_URL = ENV_CONFIG.PRE_BASE_URL;

export const NETWORK_TIMEOUTS = Object.freeze({
    DEFAULT_MS: 15000,
    UPLOAD_MS: 30000,
});

export const ENDPOINTS = Object.freeze({
    FILTER_API: "/api/appgen/filterAPI",
});
 
export const QUERY_KEYS = Object.freeze({
    HEADER: Object.freeze(["hsky", "header"]),
    NAV_MENU: Object.freeze(["hsky", "navMenu"]),
    FOOTER: Object.freeze(["hsky", "footer"]),
    HOME_CONTENT: Object.freeze(["hsky", "homeContent"]),
    SCHOOL_SESSION: Object.freeze(["hsky", "schoolSession"]),
    CLASSES: Object.freeze(["hsky", "classes"]),
    GALLERY: Object.freeze(["hsky", "gallery"]),
});