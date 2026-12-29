/**
 * @file hsky/src/constants/apiConstants.js
 * @description Centralized API endpoint & query key constants for HSKY.
 * Payment endpoints match HTKY's verified backend contract.
 */

import { ENV_CONFIG, MPI_PAYMENT_CONFIG } from "@shared/config/envConfig";

export const BASE_URL = ENV_CONFIG.BASE_URL;
export const PRE_BASE_URL = ENV_CONFIG.PRE_BASE_URL;

export const NETWORK_TIMEOUTS = Object.freeze({
    DEFAULT_MS: 15000,
    UPLOAD_MS: 30000,
});

export const MPI_GATEWAY_CONFIG = Object.freeze({
    LIVE_SCRIPT: MPI_PAYMENT_CONFIG.LIVE_SCRIPT,
    TEST_SCRIPT: MPI_PAYMENT_CONFIG.TEST_SCRIPT,
    DEFAULT_TEST_TOKEN: MPI_PAYMENT_CONFIG.DEFAULT_TEST_TOKEN,
});

export const ENDPOINTS = Object.freeze({
    FILTER_API: "/api/appgen/filterAPI",
    SEND_MEMBER_AUTH_CODE: "/api/auth/sendMemberAuthCode",
    VERIFY_MEMBER_CODE: "/api/auth/verifyMemberCode",
    CHECK_DEVOTEE_EXIST_WEB: "/api/customerDetails/checkDevoteExistWeb",
    GET_PARENT_DETAILS: "/api/school/getParentDetails",
    PARENT_LOGIN_WEB: "/api/school/parentLoginWeb",
    STUDENT_REGISTRATION: "/api/school/studentRegistration",

    // Shared Payment & School Registration Endpoints (aligned with HTKY)
    CLIENT_SETTINGS: "/api/appsettings/setting",
    ADD_SERVICE_CART_TEMP: "/api/bookingService/addServiceCartTemp",
    ADD_TO_CART: "/api/bookingService/addServiceCart",
    MPI_CARD_PAYMENT_TEST: "/api/vaaptech/mpiCardPaymentTest",
    MPI_CARD_PAYMENT_LIVE: "/api/vaaptech/mpiCardPayment",
    REGISTER_STUDENT_CLASS: "/api/school/registerStudentClass",
});

export const QUERY_KEYS = Object.freeze({
    HEADER: Object.freeze(["hsky", "header"]),
    NAV_MENU: Object.freeze(["hsky", "navMenu"]),
    FOOTER: Object.freeze(["hsky", "footer"]),
    HOME_CONTENT: Object.freeze(["hsky", "homeContent"]),
    SCHOOL_BANNER: Object.freeze(["hsky", "schoolBanner"]),
    SCHOOL_SESSION: Object.freeze(["hsky", "schoolSession"]),
    SCHOOL_EVENTS: Object.freeze(["hsky", "schoolEvents"]),
    CLASSES: Object.freeze(["hsky", "classes"]),
    SCHOOL_GRADES: Object.freeze(["hsky", "schoolGrades"]),
    SCHOOL_BOOKS: Object.freeze(["hsky", "schoolBooks"]),
    GALLERY: Object.freeze(["hsky", "gallery"]),
    SCHOOL_TEAM: Object.freeze(["hsky", "schoolTeam"]),
    SCHOOL_SUPPORT_TEAM: Object.freeze(["hsky", "schoolSupportTeam"]),
    SCHOOL_CALENDAR: Object.freeze(["hsky", "schoolCalendar"]),
    PARENT_GUIDELINES: Object.freeze(["hsky", "parentGuidelines"]),
    CONSENT_POLICIES: Object.freeze(["hsky", "consentPolicies"]),
    PAYMENT_GATEWAY: Object.freeze(["hsky", "paymentGateway"]),
});