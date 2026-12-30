/**
 * @file hsky/src/constants/routes.js
 * @description Centralized route definitions and cross-site navigation constants for HSKY
 * (Hindu School of Kentucky). Keeps initial foundation minimal until page contracts are finalized.
 */

import { APP_URLS } from "@shared/config/envConfig";

/**
 * Internal SPA route paths for HSKY.
 */
export const ROUTES = Object.freeze({
    HOME: "/",
    GALLERY: "/gallery",
    GALLERY_DETAIL: "/gallery/:slug/:id",
    EVENTS: "/events",
    CLASS_REGISTRATION: "/registration-form/:sessionId/CLASS-REGISTRATION",
    CLASS_REGISTRATION_BASE: "/class-registration",
    HSKY_TEAM: "/hsky-team",
    SCHOOL_CALENDAR: "/school-calendar",
    PARENT_GUIDELINES: "/parent-guidelines",
    SCHOOL_BOOK: "/school-book",
    NOT_FOUND: "*",
});

/**
 * External cross-site destinations (HTKY primary temple portal).
 */
export const EXTERNAL_LINKS = Object.freeze({
    HTKY_HOME: APP_URLS.HTKY_URL,
});