import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { cleanDisplayText, resolveAssetUrl } from "@/utils/formatters";
import { logError } from "@/utils/logger";
import ganeshaImg from "@/assets/ganesha.jpeg";
import saraswatiImg from "@/assets/saraswati.jpeg";
import krishnaImg from "@/assets/krishna.jpeg";
import borderImg from "@/assets/border.png";

const ABOUT_SCHOOL_QUERY_META = Object.freeze({
    moduleName: "Home",
    aspectType: "aboutSchool",
});

export const DEFAULT_ABOUT_SCHOOL_PILLARS = Object.freeze([
    Object.freeze({
        id: "hsky-pillar-who-we-are",
        title: "WHO WE ARE?",
        imageUrl: ganeshaImg,
        imageAlt: "Lord Ganesha — Hindu School of Kentucky",
        dividerUrl: borderImg,
        description:
            "Founded in early 2000, the Hindu School of KY (HSKY) offers weekly Hindu religion classes for children and youth in the greater Kentucky and Indiana area. We are a 100% volunteer-driven organization that is affiliated to and operates under the auspices of the Hindu Temple of Kentucky, located in Louisville, Kentucky. We offer weekly classes for children on Sundays, at the Hindu Temple of KY to learn about our rich culture, spiritual wisdom and core values in a fun and immersive environment.",
        highlights: Object.freeze([]),
    }),
    Object.freeze({
        id: "hsky-pillar-how-we-work",
        title: "HOW DO WE WORK?",
        imageUrl: saraswatiImg,
        imageAlt: "Goddess Saraswati — Hindu School of Kentucky",
        dividerUrl: borderImg,
        description:
            "Our mission is to educate children and youth of our community, on the culture, spiritual values and heritage of Hindu religion and practices. Our goals are to orient the children of today to the basic tenets of Sanatana Dharma; to empower our children to be proud of their identity and inspire the next generation to become positive contributors to society. Our classes are organized into various grade levels from pre-K to Grade 12, conducted by a dedicated team of volunteer teachers.",
        highlights: Object.freeze([]),
    }),
    Object.freeze({
        id: "hsky-pillar-why-hsky",
        title: "WHY HSKY?",
        imageUrl: krishnaImg,
        imageAlt: "Lord Krishna — Hindu School of Kentucky",
        dividerUrl: borderImg,
        description:
            "HSKY offers a vibrant, secure space where children explore culture, values, and self-growth through an integrated curriculum. Our program includes:",
        highlights: Object.freeze([
            Object.freeze({
                id: "why-spiritual",
                label: "Spiritual Learning",
                detail: "Shlokas, Bhajans, scriptures, and stories.",
            }),
            Object.freeze({
                id: "why-creative",
                label: "Creative Expression",
                detail: "Theater, art, and yoga.",
            }),
            Object.freeze({
                id: "why-interactive",
                label: "Interactive Engagement",
                detail: "Quizzes, peer bonding, and temple activities.",
            }),
            Object.freeze({
                id: "why-character",
                label: "Character Building",
                detail: "Fostering moral values, confidence, and self-esteem.",
            }),
            Object.freeze({
                id: "why-cultural",
                label: "Cultural Awareness",
                detail: "Celebrating heritage, festivals, and traditions.",
            }),
        ]),
    }),
]);

export const adaptAboutSchoolData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];
        if (records.length === 0) {
            return DEFAULT_ABOUT_SCHOOL_PILLARS;
        }

        const mapped = records
            .map((item, idx) => {
                if (!item || typeof item !== "object") {
                    return null;
                }

                const fallbackPillar =
                    DEFAULT_ABOUT_SCHOOL_PILLARS[idx] || DEFAULT_ABOUT_SCHOOL_PILLARS[0];
                const title = cleanDisplayText(item.title || item.heading) || fallbackPillar.title;
                const description =
                    cleanDisplayText(item.description || item.content) || fallbackPillar.description;
                const resolvedRemoteImg = resolveAssetUrl(item.image || item.imageUrl);

                return Object.freeze({
                    id: String(item._id || item.insertedId || `hsky-pillar-${idx}`),
                    title,
                    imageUrl: resolvedRemoteImg || fallbackPillar.imageUrl,
                    imageAlt: title,
                    dividerUrl: borderImg,
                    description,
                    highlights: fallbackPillar.highlights,
                });
            })
            .filter(Boolean);

        return mapped.length > 0 ? Object.freeze(mapped) : DEFAULT_ABOUT_SCHOOL_PILLARS;
    } catch (error) {
        logError("HSKY_ABOUT_SCHOOL_ADAPTER_ERROR", error);
        return DEFAULT_ABOUT_SCHOOL_PILLARS;
    }
};

export const fetchAboutSchoolData = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: ABOUT_SCHOOL_QUERY_META.moduleName,
            aspectType: ABOUT_SCHOOL_QUERY_META.aspectType,
            query: { aspectType: ABOUT_SCHOOL_QUERY_META.aspectType },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptAboutSchoolData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_ABOUT_SCHOOL_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        return DEFAULT_ABOUT_SCHOOL_PILLARS;
    }
};

export const useGetAboutSchool = () => {
    return useQuery({
        queryKey: QUERY_KEYS.HOME_CONTENT,
        queryFn: ({ signal }) => fetchAboutSchoolData({ signal }),
        placeholderData: DEFAULT_ABOUT_SCHOOL_PILLARS,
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