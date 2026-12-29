import { BASE_URL, PRE_BASE_URL } from "@/constants/apiConstants";
import { logWarn } from "@/utils/logger";

/**
 * Resolves a relative or absolute asset/media URL against a base URL.
 * Strips duplicate slashes safely and returns an empty string when empty.
 */
export const resolveAssetUrl = (rawUrl, baseUrl = BASE_URL) => {
    const trimmed = typeof rawUrl === "string" ? rawUrl.trim() : "";
    if (!trimmed) {
        return "";
    }

    if (/^https?:\/\//i.test(trimmed)) {
        return trimmed;
    }

    const cleanBase = String(baseUrl || "").replace(/\/+$/, "");
    const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;

    return cleanBase ? `${cleanBase}${normalizedPath}` : normalizedPath;
};

/**
 * Decodes common HTML entities and normalizes whitespace in text strings.
 */
export const cleanDisplayText = (rawText) => {
    if (typeof rawText !== "string") {
        return "";
    }

    return rawText
        .replace(/&amp;nbsp;/gi, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&#160;/gi, " ")
        .replace(/\u00a0/g, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/\s+/g, " ")
        .trim();
};

/**
 * Cleans rich HTML content for safe direct rendering while stripping scripts,
 * inline event handlers, and rigid inline font/color/size overrides.
 */
export const sanitizeRichHtml = (rawHtml) => {
    if (typeof rawHtml !== "string" || !rawHtml.trim()) {
        return "";
    }

    try {
        return rawHtml
            .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
            .replace(/<\/?bdt\b[^>]*>/gi, "")
            .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
            .replace(/\s+style\s*=\s*(?:"[^"]*"|'[^']*')/gi, "")
            .replace(/javascript\s*:/gi, "")
            .trim();
    } catch (error) {
        logWarn("HSKY_HTML_SANITIZE_FALLBACK", "Failed to sanitize rich HTML cleanly.", {
            message: error?.message || String(error),
        });
        return "";
    }
};

/**
 * Parses nested `<ul><li>` rich-text HTML into immutable `{ id, title, details }` groups.
 * Strips legacy `<font>` tags, inline styles, and trailing colons while preserving
 * hierarchical bullet structure for clean card/list rendering.
 */
export const parseNestedHtmlList = (rawHtml, idPrefix = "html-group") => {
    const cleanedHtml = sanitizeRichHtml(rawHtml);
    if (!cleanedHtml) {
        return Object.freeze([]);
    }

    try {
        if (typeof DOMParser !== "undefined") {
            const doc = new DOMParser().parseFromString(cleanedHtml, "text/html");
            const rootList = doc.querySelector("ul, ol");

            if (rootList) {
                const groups = [];
                const directNodes = Array.from(rootList.children);

                directNodes.forEach((node, idx) => {
                    const tag = node.tagName?.toUpperCase();

                    if (tag === "LI") {
                        const nestedList = node.querySelector("ul, ol");
                        const clonedLi = node.cloneNode(true);
                        clonedLi.querySelectorAll("ul, ol").forEach((el) => el.remove());

                        const title = cleanDisplayText(clonedLi.textContent || "")
                            .replace(/\s*:\s*$/, "")
                            .trim();

                        const details = nestedList
                            ? Array.from(nestedList.querySelectorAll("li"))
                                .map((subLi) => cleanDisplayText(subLi.textContent || ""))
                                .filter(Boolean)
                            : [];

                        if (title) {
                            groups.push(
                                Object.freeze({
                                    id: `${idPrefix}-${idx}`,
                                    title,
                                    details: Object.freeze(details),
                                })
                            );
                        }
                    } else if ((tag === "UL" || tag === "OL") && groups.length > 0) {
                        const prevGroup = groups[groups.length - 1];
                        const extraDetails = Array.from(node.querySelectorAll("li"))
                            .map((subLi) => cleanDisplayText(subLi.textContent || ""))
                            .filter(Boolean);

                        if (extraDetails.length > 0) {
                            groups[groups.length - 1] = Object.freeze({
                                ...prevGroup,
                                details: Object.freeze([...prevGroup.details, ...extraDetails]),
                            });
                        }
                    }
                });

                if (groups.length > 0) {
                    return Object.freeze(groups);
                }
            }
        }

        const plainLines = cleanedHtml
            .replace(/<\/(li|p|div|h[1-6])>/gi, "\n")
            .replace(/<[^>]+>/g, " ")
            .split("\n")
            .map((line) => cleanDisplayText(line))
            .filter(Boolean);

        return Object.freeze(
            plainLines.map((line, idx) =>
                Object.freeze({
                    id: `${idPrefix}-line-${idx}`,
                    title: line.replace(/\s*:\s*$/, "").trim(),
                    details: Object.freeze([]),
                })
            )
        );
    } catch (error) {
        logWarn("HSKY_HTML_LIST_PARSE_FALLBACK", "Failed to parse nested HTML list.", {
            message: error?.message || String(error),
        });
        return Object.freeze([]);
    }
};

/**
 * Normalizes a phone number into a readable display string and `tel:` link URI.
 * Supports 10-digit US numbers, 11-digit `1`-prefixed US numbers, and general strings.
 */
export const formatPhoneNumber = (rawPhone) => {
    const rawString =
        typeof rawPhone === "string" || typeof rawPhone === "number"
            ? String(rawPhone).trim()
            : "";

    if (!rawString) {
        return Object.freeze({ display: "", href: "", digits: "" });
    }

    const digits = rawString.replace(/\D/g, "");

    if (digits.length === 10) {
        return Object.freeze({
            display: `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`,
            href: `tel:+1${digits}`,
            digits,
        });
    }

    if (digits.length === 11 && digits.startsWith("1")) {
        const national = digits.slice(1);
        return Object.freeze({
            display: `(${national.slice(0, 3)}) ${national.slice(3, 6)}-${national.slice(6)}`,
            href: `tel:+${digits}`,
            digits,
        });
    }

    return Object.freeze({
        display: rawString,
        href: digits ? `tel:+${digits}` : `tel:${rawString}`,
        digits,
    });
};

/**
 * Builds a `mailto:` URI from a sanitized email address.
 */
export const formatEmailContact = (rawEmail) => {
    const email = cleanDisplayText(rawEmail);
    if (!email) {
        return Object.freeze({ email: "", href: "" });
    }

    return Object.freeze({
        email,
        href: `mailto:${email}`,
    });
};