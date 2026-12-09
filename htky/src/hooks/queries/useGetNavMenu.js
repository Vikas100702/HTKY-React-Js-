import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../../api/client";
import { BASE_URL, ENDPOINTS } from "../../constants/apiConstants";
import { ROUTES } from "../../constants/routes";
import { buildComponentConfigPayload } from "../../utils/apiPayloadBuilder";
import { APP_URLS } from "../../../../shared/config/envConfig";

const EXTERNAL_SCHOOL_KEYS = new Set(["HINDU SCHOOL", "HSKY", "hinduSchool"]);

const resolveNavDestination = (refKey, title, fallbackId = "menu") => {
    const cleanRef = String(refKey || "").trim();
    const cleanTitle = String(title || "").trim().toUpperCase();

    if (EXTERNAL_SCHOOL_KEYS.has(cleanRef) || EXTERNAL_SCHOOL_KEYS.has(cleanTitle)) {
        return { path: APP_URLS.HSKY_URL, isExternal: true };
    }

    if (cleanTitle === "GENERAL DONATION" || cleanTitle === "GENERAL DONATIONS") {
        return { path: ROUTES.generalDonations, isExternal: false };
    }
    if (cleanTitle === "RECURRING DONATION" || cleanTitle === "RECURRING DONATIONS") {
        return { path: ROUTES.recurringDonations, isExternal: false };
    }
    if (cleanTitle === "MY ACCOUNT" || cleanRef === "myAccount") {
        return { path: ROUTES.myAccount, isExternal: false };
    }
    if (cleanTitle === "MEMBERSHIP" || cleanRef === "membership") {
        return { path: ROUTES.membership, isExternal: false };
    }
    if (cleanTitle === "LOGOUT" || cleanRef === "logout") {
        return { path: "#logout", isExternal: false };
    }

    const mappedPath = ROUTES[cleanRef] || ROUTES.home;
    const isHome = cleanTitle === "HOME" || cleanRef === "home";

    if (mappedPath === ROUTES.home && !isHome) {
        return { path: `#${fallbackId}`, isExternal: false };
    }

    return { path: mappedPath, isExternal: false };
};

const parseSequence = (seqVal, fallback = 999) => {
    const num = Number(seqVal);
    return Number.isFinite(num) && seqVal !== "" && seqVal !== null ? num : fallback;
};

const adaptNavMenuData = (rawData) => {
    try {
        const records = Array.isArray(rawData?.data) ? rawData.data : [];
        if (records.length === 0) return [];

        const activeParents = records
            .filter((entry) => {
                const parent = entry?.Parent;
                if (!parent) return false;
                return String(parent.status || "").trim().toUpperCase() === "ACTIVE";
            })
            .sort(
                (a, b) =>
                    parseSequence(a?.Parent?.sequenceId, a?.sequenceIdAsNumber ?? 1) -
                    parseSequence(b?.Parent?.sequenceId, b?.sequenceIdAsNumber ?? 1)
            );

        return activeParents.map((entry, idx) => {
            const parent = entry.Parent || {};
            const refName = String(parent.refDataName || "").trim();
            const displayTitle = String(parent.displayName || refName || "MENU").trim();
            const parentId = entry._id || `nav-${idx}`;

            const childList = Array.isArray(entry["Child Grid"]) ? entry["Child Grid"] : [];
            const activeSubMenu = childList
                .filter((child) => {
                    const status = String(child?.status || "").trim().toUpperCase();
                    const isDeleted = String(child?.delete || "").trim().toUpperCase() === "YES";
                    return status === "ACTIVE" && !isDeleted;
                })
                .sort((a, b) => parseSequence(a?.sequenceId, 1) - parseSequence(b?.sequenceId, 1))
                .map((child, subIdx) => {
                    const childRef = String(child?.refDataName || "").trim();
                    const childTitle = String(
                        child?.displayName || child?.dispalyName || childRef || "SUB MENU"
                    ).trim();
                    const childId = `${parentId}-sub-${subIdx}`;

                    return {
                        id: childId,
                        refDataName: childRef,
                        title: childTitle,
                        ...resolveNavDestination(childRef, childTitle, childId),
                    };
                });

            return {
                id: parentId,
                refDataName: refName,
                title: displayTitle,
                ...resolveNavDestination(refName, displayTitle, parentId),
                subMenu: activeSubMenu,
            };
        });
    } catch (error) {
        console.error("[Adapter Error] Failed to map Header Menu Data:", error);
        return [];
    }
};

const fetchNavMenu = async ({ signal }) => {
    const payload = buildComponentConfigPayload({
        moduleName: "Header Menu",
        aspectType: "headerMenu",
        query: {
            aspectType: "headerMenu",
        },
        skip: 0,
        next: 20,
    });

    const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
        baseURL: BASE_URL,
        signal,
    });

    return adaptNavMenuData(response);
};

export const useGetNavMenu = () => {
    return useQuery({
        queryKey: ["navMenu", "headerMenu"],
        queryFn: fetchNavMenu,
        staleTime: 1000 * 60 * 60,
        retry: 2,
        refetchOnWindowFocus: false,
    });
};