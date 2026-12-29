/**
 * @file hsky/src/hooks/queries/Registration/useGetSchoolGrades.js
 * @description Shared TanStack Query hook to fetch active school grades
 * (`moduleName: "Master Data Management"`, `aspectType: "schoolGradeTypes"`).
 * Reused across both Event Registration and Class Registration forms.
 */

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { cleanDisplayText } from "@/utils/formatters";
import { logError } from "@/utils/logger";

const GRADES_QUERY_META = Object.freeze({
    moduleName: "Master Data Management",
    aspectType: "schoolGradeTypes",
    skip: 0,
    next: 1000,
});

/**
 * Normalizes raw `schoolGradeTypes` records into a clean, sorted array.
 * Sorts `sequenceIdAsNumber` descending so dropdown reads PreK -> Grade 12.
 *
 * @param {object} rawResponse
 * @returns {readonly Array<{ id: string, label: string, value: string, sequence: number }>}
 */
export const adaptSchoolGradesData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];

        const active = records.filter((item) => {
            if (!item || typeof item !== "object") return false;
            if (!item.status) return true;
            return String(item.status).trim().toUpperCase() === "ACTIVE";
        });

        const mapped = active
            .map((item, idx) => {
                const label = cleanDisplayText(item.refDataName);
                if (!label) return null;

                const seq =
                    typeof item.sequenceIdAsNumber === "number" &&
                        Number.isFinite(item.sequenceIdAsNumber)
                        ? item.sequenceIdAsNumber
                        : Number.parseInt(String(item.sequenceId ?? ""), 10) || idx + 1;

                return Object.freeze({
                    id: String(item._id || item.insertedId || `grade-${idx}`),
                    label,
                    value: label,
                    sequence: seq,
                });
            })
            .filter(Boolean);

        // PreK (18) -> Pre K2 (17) -> Grade K (16) -> Grade 1 (15) ... -> Grade 12 (1)
        mapped.sort((a, b) => b.sequence - a.sequence);

        return Object.freeze(mapped);
    } catch (error) {
        logError("HSKY_SCHOOL_GRADES_ADAPTER_ERROR", error);
        return Object.freeze([]);
    }
};

/**
 * Fetches dynamic school grades with `AbortController` support.
 *
 * @param {{ signal?: AbortSignal }} [context]
 */
export const fetchSchoolGradesData = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: GRADES_QUERY_META.moduleName,
            aspectType: GRADES_QUERY_META.aspectType,
            skip: GRADES_QUERY_META.skip,
            next: GRADES_QUERY_META.next,
            query: {
                aspectType: GRADES_QUERY_META.aspectType,
            },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptSchoolGradesData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_SCHOOL_GRADES_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        throw error;
    }
};

/**
 * TanStack Query hook providing cached, abort-safe HSKY school grades.
 */
export const useGetSchoolGrades = () => {
    return useQuery({
        queryKey: QUERY_KEYS.SCHOOL_GRADES,
        queryFn: ({ signal }) => fetchSchoolGradesData({ signal }),
        staleTime: 30 * 60 * 1000,
        gcTime: 60 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.isCanceled) return false;
            return failureCount < 1;
        },
    });
};