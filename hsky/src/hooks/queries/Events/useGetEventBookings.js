/**
 * @file hsky/src/hooks/queries/Events/useGetEventBookings.js
 * @description TanStack Query hook to fetch completed `schoolBooking` records
 * for a specific parent (`memberId`) and event (`sessionId`).
 * Used by Step 2 (Choose Events) to accurately determine which students are
 * truly "Already Registered" vs eligible for registration checkboxes.
 */

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/constants/apiConstants";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { logError } from "@/utils/logger";

const BOOKING_QUERY_META = Object.freeze({
    moduleName: "Calendar",
    aspectType: "Service Schedules",
    queryAspectType: "schoolBooking",
    serviceCategoryTypes: "SCHOOL EVENT",
    skip: 0,
    next: 1020,
});

/**
 * Fetches completed event bookings for a parent + event session.
 *
 * @param {{ memberId: string, sessionId: string, signal?: AbortSignal }} params
 * @returns {Promise<{ registeredStudentIds: string[], records: object[] }>}
 */
export const fetchEventBookings = async ({ memberId, sessionId, signal }) => {
    const cleanMemberId = String(memberId || "").trim();
    const cleanSessionId = String(sessionId || "").trim();

    if (!cleanMemberId || !cleanSessionId) {
        return { registeredStudentIds: [], records: [] };
    }

    try {
        const payload = buildComponentConfigPayload({
            moduleName: BOOKING_QUERY_META.moduleName,
            aspectType: BOOKING_QUERY_META.aspectType,
            userName: "",
            skip: BOOKING_QUERY_META.skip,
            next: BOOKING_QUERY_META.next,
            query: {
                aspectType: BOOKING_QUERY_META.queryAspectType,
                $or: [
                    {
                        paymentStatus: {
                            $in: ["COMPLETED"],
                        },
                    },
                ],
                serviceCategoryTypes: BOOKING_QUERY_META.serviceCategoryTypes,
                memberId: cleanMemberId,
                sessionId: cleanSessionId,
            },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        const records = Array.isArray(response?.data) ? response.data : [];
        const idSet = new Set();

        records.forEach((record) => {
            const studentId = String(record?.studentId || "").trim();
            if (studentId) {
                idSet.add(studentId);
            }
        });

        return {
            registeredStudentIds: Array.from(idSet),
            records,
        };
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_EVENT_BOOKINGS_FETCH_FAILED", error, {
            memberId: cleanMemberId,
            sessionId: cleanSessionId,
        });
        throw error;
    }
};

/**
 * TanStack Query hook returning completed registrations for a parent + event.
 *
 * @param {{ memberId?: string, sessionId?: string, enabled?: boolean }} params
 */
export const useGetEventBookings = ({
    memberId = "",
    sessionId = "",
    enabled = true,
} = {}) => {
    const cleanMemberId = String(memberId || "").trim();
    const cleanSessionId = String(sessionId || "").trim();

    return useQuery({
        queryKey: ["hsky", "eventBookings", cleanMemberId, cleanSessionId],
        queryFn: ({ signal }) =>
            fetchEventBookings({
                memberId: cleanMemberId,
                sessionId: cleanSessionId,
                signal,
            }),
        enabled: Boolean(enabled && cleanMemberId && cleanSessionId),
        staleTime: 2 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.isCanceled) {
                return false;
            }
            return failureCount < 1;
        },
    });
};