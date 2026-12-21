import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { cleanDisplayText, sanitizeRichHtml } from "@/utils/formatters";
import { logError } from "@/utils/logger";

const CONSENT_POLICIES_QUERY_META = Object.freeze({
    moduleName: "School Session",
    aspectType: "consentPolicies",
});

export const DEFAULT_CONSENT_POLICIES = Object.freeze({
    parent: Object.freeze({
        id: "parent-consent",
        title: "Parent / Guardian Consent",
        checkboxLabel: "I, AS A PARENT/GUARDIAN, GIVE MY CONSENT.",
        isRequired: true,
        contentHtml: sanitizeRichHtml(`
      <p>By electronically signing this form below, I the undersigned, state that I am the parent/legal guardian of the student(s) named above. I/We on behalf of, the student(s) registered herein, and, ourselves, do hereby agree to the following:</p>
      <p>I/We hold, the Hindu School of Kentucky, its staff and volunteers, harmless from any responsibility or liability, for bodily injury claims, property loss or costs arising from any act, or occurrence while attending classes or during participation in any programs or activities conducted under the auspices of the Hindu School of Kentucky.</p>
      <p>I/We agree to indemnify Hindu School of Kentucky and its representatives, staff and volunteers for costs or liabilities which they may incur as a result of my child/children’s participation in any of its programs.</p>
      <p>I/We hereby consent to the use of my child/children’s photographs and videos taken during Hindu School events and activities, and waive any rights to privacy in photographs and videos and to compensation related to the use of photographs and videos that may be displayed on websites, promotional material, and social media.</p>
      <p>I/We fully understand and assume full responsibility for our and our child/children’s actions while entering into this agreement with the Hindu School of Kentucky.</p>
    `),
    }),
    volunteer: Object.freeze({
        id: "volunteer-consent",
        title: "Volunteer Terms & Conditions",
        checkboxLabel: "I HAVE READ AND AGREE TO THE VOLUNTEER CODE OF CONDUCT.",
        isRequired: false,
        contentHtml: sanitizeRichHtml(`
      <p>I would like to express my interest in volunteering as part of the HSkY program to provide support for the Hindu School and/or Classroom activities as needed.</p>
      <p>I understand that my involvement may include assisting with educational activities, cultural events, and other school-related tasks as requested by the administration or teachers.</p>
      <p>I agree to comply with all guidelines set forth by the school and maintain a safe, respectful, and supportive environment for all students and staff.</p>
    `),
    }),
});

export const adaptConsentPoliciesData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];
        if (records.length === 0) {
            return DEFAULT_CONSENT_POLICIES;
        }

        const parentRecord = records.find((item) =>
            cleanDisplayText(item?.policyType || item?.refDataName)
                .toUpperCase()
                .includes("PARENT")
        );
        const volunteerRecord = records.find((item) =>
            cleanDisplayText(item?.policyType || item?.refDataName)
                .toUpperCase()
                .includes("VOLUNTEER")
        );

        return Object.freeze({
            parent: parentRecord
                ? Object.freeze({
                    ...DEFAULT_CONSENT_POLICIES.parent,
                    title:
                        cleanDisplayText(parentRecord.title) ||
                        DEFAULT_CONSENT_POLICIES.parent.title,
                    contentHtml:
                        sanitizeRichHtml(parentRecord.description || parentRecord.content) ||
                        DEFAULT_CONSENT_POLICIES.parent.contentHtml,
                })
                : DEFAULT_CONSENT_POLICIES.parent,
            volunteer: volunteerRecord
                ? Object.freeze({
                    ...DEFAULT_CONSENT_POLICIES.volunteer,
                    title:
                        cleanDisplayText(volunteerRecord.title) ||
                        DEFAULT_CONSENT_POLICIES.volunteer.title,
                    contentHtml:
                        sanitizeRichHtml(
                            volunteerRecord.description || volunteerRecord.content
                        ) || DEFAULT_CONSENT_POLICIES.volunteer.contentHtml,
                })
                : DEFAULT_CONSENT_POLICIES.volunteer,
        });
    } catch (error) {
        logError("HSKY_CONSENT_POLICIES_ADAPTER_ERROR", error);
        return DEFAULT_CONSENT_POLICIES;
    }
};

export const fetchConsentPoliciesData = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: CONSENT_POLICIES_QUERY_META.moduleName,
            aspectType: CONSENT_POLICIES_QUERY_META.aspectType,
            query: { aspectType: CONSENT_POLICIES_QUERY_META.aspectType },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptConsentPoliciesData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_CONSENT_POLICIES_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        return DEFAULT_CONSENT_POLICIES;
    }
};

export const useGetConsentPolicies = () => {
    return useQuery({
        queryKey: QUERY_KEYS.CONSENT_POLICIES || Object.freeze(["hsky", "consentPolicies"]),
        queryFn: ({ signal }) => fetchConsentPoliciesData({ signal }),
        placeholderData: DEFAULT_CONSENT_POLICIES,
        staleTime: 30 * 60 * 1000,
        gcTime: 60 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.isCanceled) return false;
            return failureCount < 1;
        },
    });
};