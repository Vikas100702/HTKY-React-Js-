/**
 * @file hsky/src/constants/appColors.js
 * @description WCAG 2.1 AA-compliant Heritage Maroon & Warm Saffron Gold color tokens
 * for HSKY (Hindu School of Kentucky). Centralizes brand surfaces, typography inks,
 * borders, and semantic status palettes to prevent contrast failures and hardcoded hex sprawl.
 */

export const APP_COLORS = Object.freeze({
    // --- Core Heritage Brand Anchors ---
    primary: "#900000",          // Deep Heritage Maroon (7.8:1 contrast on #FFFFFF / #FAF8F5)
    primaryDark: "#5C0000",      // Deep Crimson Maroon for active/hover states
    primarySoft: "#FEF2F2",      // Soft Rose-Maroon tint for active badges & subtle highlights

    secondary: "#F59E0B",        // Warm Saffron Gold accent
    secondaryDark: "#B45309",    // High-contrast Amber-Gold for text/icons on light surfaces (5.0:1)
    secondarySoft: "#FEF3C7",    // Soft Sandalwood Saffron pill background

    // --- Warm Alabaster & Ivory Surfaces ---
    canvas: "#FAF8F5",           // Main page background (warm alabaster)
    surface: "#FFFFFF",          // Elevated card & modal surface
    surfaceIvory: "#FFFDF9",     // Warm ivory gradient base
    surfaceSandalwood: "#FFFBF2",// Subtle warm footer/banner tint

    // --- High-Contrast Typography Inks ---
    textPrimary: "#1C1917",      // Warm Stone Charcoal for primary headings & body (16.5:1)
    textSecondary: "#44403C",    // Muted Stone Slate for descriptions & metadata (9.6:1)
    textMuted: "#57534E",        // WCAG AA safe secondary caption ink (7.2:1)
    textInverse: "#FFFFFF",      // Crisp white text on #900000 maroon surfaces

    // --- Hairline Borders & Dividers ---
    borderSubtle: "#E7E5E4",     // Stone-200 hairline card/section divider
    borderGold: "#FDE68A",       // Amber-200 subtle heritage card border
    borderFocus: "#F59E0B",      // Accessible keyboard focus ring color

    // --- Semantic Status Tokens ---
    success: "#15803D",          // Emerald-700 (5.1:1 on white)
    successSoft: "#F0FDF4",
    warning: "#B45309",          // Amber-700 (5.0:1 on white)
    warningSoft: "#FFFBEB",
    danger: "#B91C1C",           // Red-700 (6.4:1 on white)
    dangerSoft: "#FEF2F2",
});