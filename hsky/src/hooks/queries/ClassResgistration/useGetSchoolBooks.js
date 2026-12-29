/**
 * @file hsky/src/hooks/queries/Registration/useGetSchoolBooks.js
 * @description TanStack Query hook to fetch active school books
 * (`moduleName: "Books"`, `aspectType: "schoolBooks"`, `status: "ACTIVE"`).
 */

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { cleanDisplayText, resolveAssetUrl } from "@/utils/formatters";
import { logError } from "@/utils/logger";

const BOOKS_QUERY_META = Object.freeze({
    moduleName: "Books",
    aspectType: "schoolBooks",
    skip: 0,
    next: 11,
});

/**
 * Normalizes raw `schoolBooks` records into immutable book items.
 *
 * @param {object} rawResponse
 * @returns {readonly Array<{ id: string, name: string, amount: number, imageUrl: string, sequence: number }>}
 */
export const adaptSchoolBooksData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];

        const active = records.filter((item) => {
            if (!item || typeof item !== "object") return false;
            if (!item.status) return true;
            return String(item.status).trim().toUpperCase() === "ACTIVE";
        });

        const mapped = active
            .map((item, idx) => {
                const name = cleanDisplayText(item.refDataName);
                if (!name) return null;

                const amount = Number(item.amount ?? 0);
                const seq =
                    typeof item.sequenceIdAsNumber === "number" &&
                        Number.isFinite(item.sequenceIdAsNumber)
                        ? item.sequenceIdAsNumber
                        : Number.parseInt(String(item.sequenceId ?? ""), 10) || idx + 1;

                return Object.freeze({
                    id: String(item._id || item.insertedId || `book-${idx}`),
                    name,
                    amount: Number.isFinite(amount) ? amount : 0,
                    imageUrl: resolveAssetUrl(item.image || ""),
                    sequence: seq,
                });
            })
            .filter(Boolean);

        mapped.sort((a, b) => a.sequence - b.sequence);
        return Object.freeze(mapped);
    } catch (error) {
        logError("HSKY_SCHOOL_BOOKS_ADAPTER_ERROR", error);
        return Object.freeze([]);
    }
};

/**
 * Fetches active school books with `AbortController` support.
 *
 * @param {{ signal?: AbortSignal }} [context]
 */
export const fetchSchoolBooksData = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: BOOKS_QUERY_META.moduleName,
            aspectType: BOOKS_QUERY_META.aspectType,
            skip: BOOKS_QUERY_META.skip,
            next: BOOKS_QUERY_META.next,
            query: {
                aspectType: BOOKS_QUERY_META.aspectType,
                status: "ACTIVE",
            },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptSchoolBooksData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_SCHOOL_BOOKS_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        throw error;
    }
};

/**
 * TanStack Query hook providing cached, abort-safe HSKY school books.
 */
export const useGetSchoolBooks = () => {
    return useQuery({
        queryKey: QUERY_KEYS.SCHOOL_BOOKS,
        queryFn: ({ signal }) => fetchSchoolBooksData({ signal }),
        staleTime: 10 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.isCanceled) return false;
            return failureCount < 1;
        },
    });
};