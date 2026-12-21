import { ENV_CONFIG } from "@shared/config/envConfig";

export const BASE_URL = ENV_CONFIG.BASE_URL;
export const PRE_BASE_URL = ENV_CONFIG.PRE_BASE_URL;

export const NETWORK_TIMEOUTS = Object.freeze({
    DEFAULT_MS: 15000,
    UPLOAD_MS: 30000,
});

export const ENDPOINTS = Object.freeze({
    FILTER_API: "/api/appgen/filterAPI",
    SEND_MEMBER_AUTH_CODE: "/api/auth/sendMemberAuthCode",
    VERIFY_MEMBER_CODE: "/api/auth/verifyMemberCode",
    CHECK_DEVOTEE_EXIST_WEB: "/api/customerDetails/checkDevoteExistWeb",
    PARENT_LOGIN_WEB: "/api/school/parentLoginWeb",
});

export const QUERY_KEYS = Object.freeze({
    HEADER: Object.freeze(["hsky", "header"]),
    NAV_MENU: Object.freeze(["hsky", "navMenu"]),
    FOOTER: Object.freeze(["hsky", "footer"]),
    HOME_CONTENT: Object.freeze(["hsky", "homeContent"]),
    SCHOOL_SESSION: Object.freeze(["hsky", "schoolSession"]),
    SCHOOL_EVENTS: Object.freeze(["hsky", "schoolEvents"]),
    CLASSES: Object.freeze(["hsky", "classes"]),
    GALLERY: Object.freeze(["hsky", "gallery"]),
    CONSENT_POLICIES: Object.freeze(["hsky", "consentPolicies"]),
});