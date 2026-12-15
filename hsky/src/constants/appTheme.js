/**
 * @file hsky/src/constants/appTheme.js
 * @description Centralized typography, responsive container dimensions, elevation tokens,
 * and reusable surface styles for HSKY (Hindu School of Kentucky).
 * Keeps visual styling consistent across mobile, tablet, and desktop breakpoints.
 */

export const APP_FONTS = Object.freeze({
    heading: "Georgia, 'Times New Roman', serif",
    body: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
});

export const APP_LAYOUT = Object.freeze({
    containerClass: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
    narrowContainerClass: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
    sectionSpacingClass: "py-12 sm:py-16 lg:py-20",
});

export const APP_ELEVATION = Object.freeze({
    cardClass:
        "bg-white rounded-2xl border border-amber-200/80 shadow-[0_4px_20px_-6px_rgba(144,0,0,0.08)]",
    subtleCardClass:
        "bg-[#FFFDF9] rounded-xl border border-stone-200/90 shadow-sm",
    focusRingClass:
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] focus-visible:ring-offset-2",
});

export const APP_STRINGS = Object.freeze({
    schoolName: "Hindu School of Kentucky",
    schoolShortName: "HSKY",
    parentOrgName: "Hindu Temple of Kentucky",
    tagline: "Nurturing Dharma, Culture, Language & Heritage in Louisville, KY",
});