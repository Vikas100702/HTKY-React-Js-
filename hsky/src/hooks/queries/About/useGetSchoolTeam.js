import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { cleanDisplayText } from "@/utils/formatters";
import { logError } from "@/utils/logger";

const TEACHING_TEAM_META = Object.freeze({
    moduleName: "schoolTeam",
    aspectType: "schoolTeam",
    groupName: "Teaching Team",
    skip: 0,
    next: 50,
});

const SUPPORT_TEAM_META = Object.freeze({
    moduleName: "schoolSupportTeam",
    aspectType: "schoolSupportTeam",
    skip: 0,
    next: 50,
});

const parseGradeList = (rawGrade) => {
    if (Array.isArray(rawGrade)) {
        return Object.freeze(
            rawGrade.map((g) => cleanDisplayText(String(g || ""))).filter(Boolean)
        );
    }

    const trimmed = String(rawGrade || "").trim();
    if (!trimmed) {
        return Object.freeze([]);
    }

    try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
            return Object.freeze(
                parsed.map((g) => cleanDisplayText(String(g || ""))).filter(Boolean)
            );
        }
    } catch {
        // Fallback for plain non-JSON grade strings
    }

    return Object.freeze([cleanDisplayText(trimmed)].filter(Boolean));
};

export const adaptTeachingTeamData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];

        return Object.freeze(
            records
                .filter((item) => item && typeof item === "object")
                .map((item, idx) => {
                    const grades = parseGradeList(item.grade);
                    const className = cleanDisplayText(item.class || "");
                    const symbolism = cleanDisplayText(item.Symbolism || "");
                    const leadTeacher = cleanDisplayText(item.refDataName || "");
                    const teachingAssistants = cleanDisplayText(
                        item.teachingAssistants || ""
                    );

                    return Object.freeze({
                        id: String(item._id || item.insertedId || `teaching-team-${idx}`),
                        className,
                        symbolism,
                        grades,
                        gradesLabel: grades.join(" & "),
                        leadTeacher,
                        teachingAssistants,
                        groupName: cleanDisplayText(item.groupName || "Teaching Team"),
                    });
                })
        );
    } catch (error) {
        logError("HSKY_TEACHING_TEAM_ADAPTER_ERROR", error);
        return Object.freeze([]);
    }
};

export const adaptSupportTeamData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];

        const normalized = records
            .filter((item) => {
                if (!item || typeof item !== "object") return false;
                const status = cleanDisplayText(item.status || "").toUpperCase();
                return !status || status === "ACTIVE";
            })
            .map((item, idx) => {
                const role = cleanDisplayText(item.role || "");
                const names = cleanDisplayText(item.refDataName || "");
                const seqNum = Number(
                    item.sequenceIdAsNumber ?? item.sequenceId ?? idx + 1
                );

                return Object.freeze({
                    id: String(item._id || item.insertedId || `support-team-${idx}`),
                    role,
                    names,
                    needsVolunteer: /need\s+volunteer/i.test(names),
                    sequence: Number.isFinite(seqNum) ? seqNum : idx + 1,
                });
            });

        normalized.sort((a, b) => a.sequence - b.sequence);
        return Object.freeze(normalized);
    } catch (error) {
        logError("HSKY_SUPPORT_TEAM_ADAPTER_ERROR", error);
        return Object.freeze([]);
    }
};

export const fetchTeachingTeam = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: TEACHING_TEAM_META.moduleName,
            aspectType: TEACHING_TEAM_META.aspectType,
            skip: TEACHING_TEAM_META.skip,
            next: TEACHING_TEAM_META.next,
            query: {
                aspectType: TEACHING_TEAM_META.aspectType,
                groupName: TEACHING_TEAM_META.groupName,
            },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptTeachingTeamData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_TEACHING_TEAM_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        throw error;
    }
};

export const fetchSupportTeam = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: SUPPORT_TEAM_META.moduleName,
            aspectType: SUPPORT_TEAM_META.aspectType,
            skip: SUPPORT_TEAM_META.skip,
            next: SUPPORT_TEAM_META.next,
            query: {
                aspectType: SUPPORT_TEAM_META.aspectType,
            },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptSupportTeamData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_SUPPORT_TEAM_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        throw error;
    }
};

export const useGetTeachingTeam = () => {
    return useQuery({
        queryKey: QUERY_KEYS.SCHOOL_TEAM ?? ["hsky", "schoolTeam"],
        queryFn: ({ signal }) => fetchTeachingTeam({ signal }),
        staleTime: 10 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.isCanceled) return false;
            return failureCount < 1;
        },
    });
};

export const useGetSupportTeam = () => {
    return useQuery({
        queryKey: QUERY_KEYS.SCHOOL_SUPPORT_TEAM ?? ["hsky", "schoolSupportTeam"],
        queryFn: ({ signal }) => fetchSupportTeam({ signal }),
        staleTime: 10 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.isCanceled) return false;
            return failureCount < 1;
        },
    });
};