import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../../../api/client";
import { BASE_URL, ENDPOINTS } from "../../../constants/apiConstants";
import { ENV_CONFIG } from "../../../config/envConfig";
import { adaptServiceSetupData } from "../Services/Book_Services/useGetServices";
import { formatEventHeroDateRange } from "../Home/useEventsData";

const resolveImageUrl = (rawPath) => {
    if (!rawPath || typeof rawPath !== "string") return "";
    const trimmed = rawPath.trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
        return trimmed;
    }
    const base = String(BASE_URL || "").replace(/\/+$/, "");
    const path = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    return base ? `${base}${path}` : path;
};

const extractRecordsList = (rawResponse) => {
    if (Array.isArray(rawResponse)) return rawResponse;
    if (Array.isArray(rawResponse?.data)) return rawResponse.data;
    if (Array.isArray(rawResponse?.data?.data)) return rawResponse.data.data;
    if (Array.isArray(rawResponse?.result?.data)) return rawResponse.result.data;
    return [];
};

export const useGetServiceDetailById = (serviceId) => {
    const normalizedId = typeof serviceId === "string" ? serviceId.trim() : "";

    return useQuery({
        queryKey: [
            "makePaymentServiceDetail",
            ENV_CONFIG.PRODUCT_ID,
            ENV_CONFIG.CLIENT_ID,
            normalizedId,
        ],
        enabled: Boolean(normalizedId),
        queryFn: async ({ signal }) => {
            const detailEndpoint =
                ENDPOINTS.GET_SERVICE_DETAIL_BY_ID;

            const detailResponse = await apiClient.post(
                detailEndpoint,
                {
                    productId: ENV_CONFIG.PRODUCT_ID,
                    clientId: ENV_CONFIG.CLIENT_ID,
                    _id: normalizedId,
                },
                { signal, pre: true }
            );

            const records = extractRecordsList(detailResponse);
            const rawRecord = records[0] || null;
            if (!rawRecord) return null;

            const defaultCategory =
                String(rawRecord?.serviceCategoryTypes || "EVENTS").trim() || "EVENTS";
            const refDataName = String(rawRecord?.refDataName || "").trim();
            const parentServiceName = String(rawRecord?.parentService || "").trim();
            const parsedAmount =
                parseFloat(
                    String(rawRecord?.serviceAmount ?? "0").replace(/[^0-9.]/g, "")
                ) || 0;

            const [cardService] = adaptServiceSetupData([rawRecord], defaultCategory);

            const normalizedRecord = {
                id: rawRecord?._id || rawRecord?.insertedId || normalizedId,
                title: refDataName || parentServiceName || "Temple Offering",
                refDataName: refDataName || parentServiceName || "Temple Offering",
                parentService: parentServiceName,
                serviceTypes: String(rawRecord?.serviceTypes || "").trim(),
                serviceCategoryTypes: defaultCategory,
                imageUrl: resolveImageUrl(
                    rawRecord?.Image || rawRecord?.thumbnailImage
                ),
                dateRangeLabel: formatEventHeroDateRange(
                    rawRecord?.startDate,
                    rawRecord?.endDate
                ),
                startDate: rawRecord?.startDate || "",
                endDate: rawRecord?.endDate || "",
                startTime: rawRecord?.startTime || "",
                endTime: rawRecord?.endTime || "",
                description: rawRecord?.description || "",
                amount: parsedAmount,
                includeSankalpam: rawRecord?.includeSankalpam || "",
                cardService: cardService || null,
                rawItem: rawRecord,
            };

            // Check whether this record can have child offerings:
            // Must be a top-level record (`parentService` empty) with no direct fixed `serviceAmount`
            // and a valid `refDataName` to query child `ServiceSetup` documents.
            const canHaveChildren =
                !parentServiceName && parsedAmount <= 0 && Boolean(refDataName);

            if (!canHaveChildren) {
                return {
                    ...normalizedRecord,
                    hasChildOfferings: false,
                    groupedSections: [],
                    ungroupedItems: [],
                };
            }

            const resolvedModuleName =
                String(rawRecord?.moduleName || "").trim() ||
                (defaultCategory.toUpperCase() === "EVENTS"
                    ? "Temple Events"
                    : "Temple Services");

            const childQuery = {
                sourceTypes: "WEBSITE",
                aspectType: "ServiceSetup",
                parentService: refDataName,
            };

            if (rawRecord?.serviceCategoryTypes) {
                childQuery.serviceCategoryTypes = String(
                    rawRecord.serviceCategoryTypes
                ).trim();
            }

            const childPayload = {
                componentConfig: {
                    moduleName: resolvedModuleName,
                    productID: ENV_CONFIG.PRODUCT_ID,
                    clientID: ENV_CONFIG.CLIENT_ID,
                    aspectType: "ServiceSetup",
                    query: childQuery,
                    userName: "",
                    skip: 0,
                    next: 1024,
                },
            };

            const childResponse = await apiClient.post(
                ENDPOINTS.FILTER_API,
                childPayload,
                { signal }
            );

            const rawChildren = extractRecordsList(childResponse);
            const activeChildren = adaptServiceSetupData(
                rawChildren,
                defaultCategory
            ).map((normalizedChild) => ({
                ...normalizedChild,
                eventDisplayGroup: String(
                    normalizedChild.rawItem?.EventDispay ||
                    normalizedChild.rawItem?.EventDisplay ||
                    ""
                ).trim(),
            }));

            if (activeChildren.length === 0) {
                return {
                    ...normalizedRecord,
                    hasChildOfferings: false,
                    groupedSections: [],
                    ungroupedItems: [],
                };
            }

            // Partition into Grouped (`EventDispay` non-empty) vs Ungrouped Grid (`EventDispay` empty)
            const groupMap = new Map();
            const ungroupedItems = [];

            activeChildren.forEach((child) => {
                if (child.eventDisplayGroup) {
                    if (!groupMap.has(child.eventDisplayGroup)) {
                        groupMap.set(child.eventDisplayGroup, []);
                    }
                    groupMap.get(child.eventDisplayGroup).push(child);
                } else {
                    ungroupedItems.push(child);
                }
            });

            const groupedSections = Array.from(groupMap.entries()).map(
                ([groupTitle, items]) => ({
                    groupTitle,
                    items,
                })
            );

            return {
                ...normalizedRecord,
                hasChildOfferings: true,
                groupedSections,
                ungroupedItems,
            };
        },
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: false,
        retry: 1,
    });
};

export default useGetServiceDetailById;