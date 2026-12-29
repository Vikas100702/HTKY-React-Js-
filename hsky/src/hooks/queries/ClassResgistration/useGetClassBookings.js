/**
 * @file hsky/src/hooks/queries/Registration/useGetClassBookings.js
 * @description TanStack Query hook to fetch completed `schoolBooking` records
 * for `serviceCategoryTypes: "CLASS"` under the active `CLASS REGISTRATION` session.
 * Used by Class Registration Step 1 (lock grade for registered students) and
 * Step 2 (mark already-registered students).
 */

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/constants/apiConstants";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { logError } from "@/utils/logger";

const CLASS_BOOKING_META = Object.freeze({
    moduleName: "Calendar",
    aspectType: "Service Schedules",
    queryAspectType: "schoolBooking",
    serviceCategoryTypes: "CLASS",
    skip: 0,
    next: 1024,
});

/**
 * Fetches completed CLASS bookings for a parent + class registration session.
 *
 * @param {{ memberId: string, sessionId: string, signal?: AbortSignal }} params
 * @returns {Promise<{ registeredStudentIds: string[], records: object[] }>}
 */
export const fetchClassBookings = async ({ memberId, sessionId, signal }) => {
    const cleanMemberId = String(memberId || "").trim();
    const cleanSessionId = String(sessionId || "").trim();

    if (!cleanMemberId || !cleanSessionId) {
        return { registeredStudentIds: [], records: [] };
    }

    try {
        const payload = buildComponentConfigPayload({
            moduleName: CLASS_BOOKING_META.moduleName,
            aspectType: CLASS_BOOKING_META.aspectType,
            skip: CLASS_BOOKING_META.skip,
            next: CLASS_BOOKING_META.next,
            memberId: cleanMemberId,
            serviceCategoryTypes: CLASS_BOOKING_META.serviceCategoryTypes,
            sessionId: cleanSessionId,
            query: {
                aspectType: CLASS_BOOKING_META.queryAspectType,
                memberId: cleanMemberId,
                serviceCategoryTypes: CLASS_BOOKING_META.serviceCategoryTypes,
                $or: [
                    {
                        paymentStatus: {
                            $in: ["COMPLETED"],
                        },
                    },
                ],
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

        logError("HSKY_CLASS_BOOKINGS_FETCH_FAILED", error, {
            memberId: cleanMemberId,
            sessionId: cleanSessionId,
        });
        throw error;
    }
};

/**
 * TanStack Query hook returning completed CLASS registrations for a parent + session.
 *
 * @param {{ memberId?: string, sessionId?: string, enabled?: boolean }} params
 */
export const useGetClassBookings = ({
    memberId = "",
    sessionId = "",
    enabled = true,
} = {}) => {
    const cleanMemberId = String(memberId || "").trim();
    const cleanSessionId = String(sessionId || "").trim();

    return useQuery({
        queryKey: ["hsky", "classBookings", cleanMemberId, cleanSessionId],
        queryFn: ({ signal }) =>
            fetchClassBookings({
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