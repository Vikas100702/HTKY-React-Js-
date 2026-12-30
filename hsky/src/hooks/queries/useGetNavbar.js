import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { ROUTES } from "@/constants/routes";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { cleanDisplayText, resolveAssetUrl } from "@/utils/formatters";
import { logError } from "@/utils/logger";

const NAVBAR_QUERY_META = Object.freeze({
    moduleName: "Header Menu",
    aspectType: "headerMenu",
});

export const DEFAULT_HSKY_NAV_ITEMS = Object.freeze([
    Object.freeze({
        id: "hsky-nav-home",
        refDataName: "home",
        label: "HOME",
        path: ROUTES.HOME,
        isExternal: false,
        iconUrl: "",
        children: Object.freeze([]),
    }),
    Object.freeze({
        id: "hsky-nav-events",
        refDataName: "events",
        label: "EVENTS",
        path: ROUTES.EVENTS,
        isExternal: false,
        iconUrl: "",
        children: Object.freeze([]),
    }),
    Object.freeze({
        id: "hsky-nav-gallery",
        refDataName: "gallery",
        label: "GALLERY",
        path: ROUTES.GALLERY,
        isExternal: false,
        iconUrl: "",
        children: Object.freeze([]),
    }),
    Object.freeze({
        id: "hsky-nav-registration",
        refDataName: "registrationForm",
        label: "REGISTRATION FORM",
        path: ROUTES.CLASS_REGISTRATION_BASE,
        isExternal: false,
        iconUrl: "",
        children: Object.freeze([]),
    }),
    Object.freeze({
        id: "hsky-nav-about",
        refDataName: "aboutHsky",
        label: "ABOUT HSKY",
        path: ROUTES.HSKY_TEAM,
        isExternal: false,
        iconUrl: "",
        children: Object.freeze([
            Object.freeze({
                id: "hsky-nav-team",
                refDataName: "hskyTeam",
                label: "HSKY TEAM",
                path: ROUTES.HSKY_TEAM,
                isExternal: false,
                iconUrl: "",
                children: Object.freeze([]),
            }),
            Object.freeze({
                id: "hsky-nav-guidelines",
                refDataName: "parentGuidelines",
                label: "PARENT GUIDELINES",
                path: ROUTES.PARENT_GUIDELINES,
                isExternal: false,
                iconUrl: "",
                children: Object.freeze([]),
            }),
            Object.freeze({
                id: "hsky-nav-calendar",
                refDataName: "schoolCalendar",
                label: "SCHOOL CALENDAR",
                path: ROUTES.SCHOOL_CALENDAR,
                isExternal: false,
                iconUrl: "",
                children: Object.freeze([]),
            }),
            Object.freeze({
                id: "hsky-nav-book",
                refDataName: "schoolBook",
                label: "SCHOOL BOOK",
                path: ROUTES.SCHOOL_BOOK,
                isExternal: false,
                iconUrl: "",
                children: Object.freeze([]),
            }),
        ]),
    }),
    Object.freeze({
        id: "hsky-nav-parent-login",
        refDataName: "parentLogin",
        label: "PARENT LOGIN",
        path: ROUTES.HOME,
        isExternal: false,
        iconUrl: "",
        children: Object.freeze([]),
    }),
]);

const parseSequence = (seqVal, fallback = 999) => {
    if (seqVal === "" || seqVal === null || seqVal === undefined) {
        return fallback;
    }
    const num = Number(seqVal);
    return Number.isFinite(num) ? num : fallback;
};

const resolveMenuDestination = (refName, redirectUrl) => {
    const cleanRedirect =
        typeof redirectUrl === "string" ? redirectUrl.trim() : "";
    if (cleanRedirect) {
        return {
            path: cleanRedirect,
            isExternal: /^https?:\/\//i.test(cleanRedirect),
        };
    }

    const mappedRoute = ROUTES[refName] || ROUTES.HOME;
    return {
        path: mappedRoute,
        isExternal: /^https?:\/\//i.test(mappedRoute),
    };
};

const normalizeMenuNode = (rawNode, fallbackId) => {
    if (!rawNode || typeof rawNode !== "object") {
        return null;
    }

    const refDataName = cleanDisplayText(rawNode.refDataName);
    const label = cleanDisplayText(
        rawNode.displayName || rawNode.dispalyName || rawNode.label || refDataName
    );

    if (!label) {
        return null;
    }

    const destination = resolveMenuDestination(refDataName, rawNode.redirectURL);

    return Object.freeze({
        id: String(rawNode._id || rawNode.id || fallbackId),
        refDataName,
        label,
        path: destination.path,
        isExternal: destination.isExternal,
        iconUrl: resolveAssetUrl(rawNode.iconUrl || rawNode.icon),
        children: Object.freeze([]),
    });
};

export const adaptNavbarData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];
        if (records.length === 0) {
            return DEFAULT_HSKY_NAV_ITEMS;
        }

        const activeParents = records
            .filter((entry) => {
                const parent = entry?.Parent;
                if (!parent || typeof parent !== "object") {
                    return false;
                }
                return String(parent.status || "").trim().toUpperCase() === "ACTIVE";
            })
            .sort(
                (a, b) =>
                    parseSequence(a?.Parent?.sequenceId, a?.sequenceIdAsNumber ?? 1) -
                    parseSequence(b?.Parent?.sequenceId, b?.sequenceIdAsNumber ?? 1)
            );

        if (activeParents.length === 0) {
            return DEFAULT_HSKY_NAV_ITEMS;
        }

        const mapped = activeParents
            .map((entry, idx) => {
                const parent = entry.Parent || {};
                const parentId = String(
                    entry._id || entry.insertedId || `hsky-nav-${idx}`
                );
                const baseParent = normalizeMenuNode(parent, parentId);

                if (!baseParent) {
                    return null;
                }

                const rawChildren = Array.isArray(entry["Child Grid"])
                    ? entry["Child Grid"]
                    : [];
                const children = Object.freeze(
                    rawChildren
                        .filter((child) => {
                            const status = String(child?.status || "").trim().toUpperCase();
                            const isDeleted =
                                String(child?.delete || "").trim().toUpperCase() === "YES";
                            return status === "ACTIVE" && !isDeleted;
                        })
                        .sort(
                            (a, b) =>
                                parseSequence(a?.sequenceId, 1) - parseSequence(b?.sequenceId, 1)
                        )
                        .map((child, subIdx) =>
                            normalizeMenuNode(child, `${parentId}-sub-${subIdx}`)
                        )
                        .filter(Boolean)
                );

                return Object.freeze({
                    ...baseParent,
                    id: parentId,
                    children,
                });
            })
            .filter(Boolean);

        return mapped.length > 0 ? Object.freeze(mapped) : DEFAULT_HSKY_NAV_ITEMS;
    } catch (error) {
        logError("HSKY_NAVBAR_ADAPTER_ERROR", error);
        return DEFAULT_HSKY_NAV_ITEMS;
    }
};

export const fetchNavbarData = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: NAVBAR_QUERY_META.moduleName,
            aspectType: NAVBAR_QUERY_META.aspectType,
            query: { aspectType: NAVBAR_QUERY_META.aspectType },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptNavbarData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_NAVBAR_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        return DEFAULT_HSKY_NAV_ITEMS;
    }
};

export const useGetNavbar = () => {
    return useQuery({
        queryKey: QUERY_KEYS.NAV_MENU,
        queryFn: ({ signal }) => fetchNavbarData({ signal }),
        placeholderData: DEFAULT_HSKY_NAV_ITEMS,
        staleTime: 10 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.isCanceled) {
                return false;
            }
            return failureCount < 1;
        },
    });
};