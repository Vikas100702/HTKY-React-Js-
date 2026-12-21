import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { APP_STRINGS } from "@/constants/appTheme";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { cleanDisplayText, resolveAssetUrl } from "@/utils/formatters";
import { logError } from "@/utils/logger";

const GALLERY_QUERY_META = Object.freeze({
    moduleName: "School Gallery",
    aspectType: "schoolGallery",
    skip: 0,
    next: 1220,
});

const VIDEO_URL_PATTERN =
    /(?:youtube\.com|youtu\.be|vimeo\.com|\.(?:mp4|webm|ogg|mov)(?:\?|$))/i;

const YOUTUBE_ID_PATTERNS = Object.freeze([
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
]);

/**
 * Extracts a clean 11-character YouTube video ID from embed, watch, shorts, or youtu.be URLs.
 */
export const extractYouTubeVideoId = (rawUrl) => {
    if (!rawUrl || typeof rawUrl !== "string") return "";
    const trimmed = rawUrl.trim();
    if (!trimmed) return "";

    for (const regex of YOUTUBE_ID_PATTERNS) {
        const match = trimmed.match(regex);
        if (match && match[1]) {
            return match[1];
        }
    }

    return "";
};

/**
 * Converts an album title into a clean URL-safe slug.
 */
const toAlbumSlug = (rawTitle, fallbackId) => {
    const slug = cleanDisplayText(rawTitle)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    return slug || `album-${fallbackId}`;
};

/**
 * Parses sequence numbers cleanly for deterministic sorting.
 */
const parseSequence = (value, fallback) => {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }
    const parsed = Number.parseInt(String(value ?? ""), 10);
    return Number.isFinite(parsed) ? parsed : fallback;
};

const extractRawChildGrid = (item) => {
    if (Array.isArray(item["Child Grid"])) return item["Child Grid"];
    if (Array.isArray(item["child Grid"])) return item["child Grid"];
    if (Array.isArray(item.childGrid)) return item.childGrid;
    if (Array.isArray(item.mediaItems)) return item.mediaItems;
    if (Array.isArray(item.images)) return item.images;
    return [];
};

const normalizeChildGridMedia = (rawList, albumId, albumTitle) => {
    if (!Array.isArray(rawList) || rawList.length === 0) {
        return Object.freeze([]);
    }

    const validEntries = rawList
        .filter((entry) => {
            if (!entry || typeof entry !== "object") return false;
            const isDeleted = String(entry.delete || "").trim().toUpperCase() === "YES";
            if (isDeleted) return false;
            if (entry.status && String(entry.status).trim().toUpperCase() !== "ACTIVE") {
                return false;
            }

            const rawType = cleanDisplayText(
                entry.refDataName || entry.mediaType || entry.type || ""
            );
            const rawImage = cleanDisplayText(
                entry.eventImage || entry.image || entry.imageUrl || entry.thumbnail || ""
            );
            const rawLink = cleanDisplayText(
                entry.linkURL || entry.videoUrl || entry.youtubeUrl || entry.videoLink || ""
            );

            // Filter out empty trailing placeholder rows
            return Boolean(rawType || rawImage || rawLink);
        })
        .map((entry, idx) => ({
            entry,
            seq: parseSequence(entry.sequenceIdAsNumber ?? entry.sequenceId, idx + 1),
        }))
        .sort((a, b) => a.seq - b.seq);

    const normalized = validEntries
        .map(({ entry }, idx) => {
            const typeHint = cleanDisplayText(
                entry.refDataName || entry.mediaType || entry.type || ""
            ).toUpperCase();

            const rawLink = cleanDisplayText(
                entry.linkURL || entry.videoUrl || entry.youtubeUrl || entry.videoLink || ""
            );

            const rawImagePath = cleanDisplayText(
                entry.eventImage || entry.image || entry.imageUrl || entry.thumbnail || ""
            );

            const isVideo =
                typeHint === "VIDEO" ||
                (!typeHint && Boolean(rawLink)) ||
                Boolean(rawLink && VIDEO_URL_PATTERN.test(rawLink)) ||
                VIDEO_URL_PATTERN.test(rawImagePath);

            const resolvedThumbnail = resolveAssetUrl(rawImagePath);
            const videoSourceUrl = isVideo ? rawLink || rawImagePath : "";
            const youtubeId = isVideo ? extractYouTubeVideoId(videoSourceUrl) : "";

            const fallbackYtThumb = youtubeId
                ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
                : "";

            const watchUrl = youtubeId
                ? `https://www.youtube.com/watch?v=${youtubeId}`
                : resolveAssetUrl(videoSourceUrl);

            const embedUrl = youtubeId
                ? `https://www.youtube.com/embed/${youtubeId}?enablejsapi=1&rel=0&modestbranding=1`
                : resolveAssetUrl(videoSourceUrl);

            const altText =
                cleanDisplayText(entry.altImage || entry.altText || entry.altName) ||
                `${albumTitle} ${isVideo ? "Video" : "Photo"} ${idx + 1}`;

            const title =
                cleanDisplayText(entry.title || entry.caption || entry.altImage) ||
                `${albumTitle} ${isVideo ? "Video" : "Photo"} ${idx + 1}`;

            return Object.freeze({
                id: String(entry._id || entry.id || `${albumId}-media-${idx}`),
                mediaType: isVideo ? "VIDEO" : "IMAGE",
                title,
                altText,
                imageUrl: resolvedThumbnail || fallbackYtThumb,
                mediaUrl: isVideo ? watchUrl : resolvedThumbnail,
                linkURL: rawLink,
                youtubeId,
                watchUrl,
                embedUrl,
            });
        })
        .filter((media) => Boolean(media.imageUrl || media.mediaUrl || media.embedUrl));

    return Object.freeze(normalized);
};

export const adaptGalleryData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data) ? rawResponse.data : [];

        const activeRecords = records
            .filter((item) => {
                if (!item || typeof item !== "object") return false;
                const parent =
                    item.Parent && typeof item.Parent === "object" ? item.Parent : item;
                const status = String(parent.status || item.status || "")
                    .trim()
                    .toUpperCase();
                const isDeleted =
                    String(parent.delete || item.delete || "").trim().toUpperCase() ===
                    "YES";

                if (isDeleted) return false;
                if (status && status !== "ACTIVE") return false;
                return true;
            })
            .map((item, idx) => {
                const parent =
                    item.Parent && typeof item.Parent === "object" ? item.Parent : item;
                return {
                    item,
                    parent,
                    seq: parseSequence(
                        parent.sequenceIdAsNumber ??
                        parent.sequenceId ??
                        item.sequenceIdAsNumber ??
                        item.sequenceId,
                        idx + 1
                    ),
                };
            })
            .sort((a, b) => a.seq - b.seq);

        const adapted = activeRecords.map(({ item, parent }, idx) => {
            const id = String(item._id || item.insertedId || `hsky-album-${idx}`);
            const title =
                cleanDisplayText(
                    parent.refDataName ||
                    parent.albumName ||
                    parent.title ||
                    item.refDataName ||
                    item.title
                ) || `${APP_STRINGS.schoolShortName} Album ${idx + 1}`;

            const eventYear = cleanDisplayText(
                parent.eventYear || parent.year || item.eventYear || item.year || ""
            );

            const rawChildGrid = extractRawChildGrid(item);
            const mediaItems = normalizeChildGridMedia(rawChildGrid, id, title);
            const images = Object.freeze(
                mediaItems.filter((m) => m.mediaType === "IMAGE")
            );
            const videos = Object.freeze(
                mediaItems.filter((m) => m.mediaType === "VIDEO")
            );

            const explicitCover = resolveAssetUrl(
                parent.coverImage ||
                parent.eventImage ||
                parent.image ||
                item.coverImage ||
                item.image ||
                ""
            );

            const coverImage =
                images[0]?.imageUrl || mediaItems[0]?.imageUrl || explicitCover || "";

            return Object.freeze({
                id,
                slug: toAlbumSlug(title, id),
                title,
                eventYear,
                coverImage,
                totalCount: mediaItems.length,
                imageCount: images.length,
                videoCount: videos.length,
                mediaItems,
                images,
                videos,
            });
        });

        return Object.freeze(adapted);
    } catch (error) {
        logError("HSKY_GALLERY_ADAPTER_ERROR", error);
        return Object.freeze([]);
    }
};

export const fetchGalleryData = async ({ signal } = {}) => {
    try {
        const payload = buildComponentConfigPayload({
            moduleName: GALLERY_QUERY_META.moduleName,
            aspectType: GALLERY_QUERY_META.aspectType,
            skip: GALLERY_QUERY_META.skip,
            next: GALLERY_QUERY_META.next,
            query: {
                aspectType: GALLERY_QUERY_META.aspectType,
            },
        });

        const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
            pre: true,
            signal,
        });

        return adaptGalleryData(response);
    } catch (error) {
        if (error?.isCanceled) {
            throw error;
        }

        logError("HSKY_GALLERY_FETCH_FAILED", error, {
            endpoint: ENDPOINTS.FILTER_API,
        });
        throw error;
    }
};

export const useGetGallery = () => {
    return useQuery({
        queryKey: QUERY_KEYS.GALLERY,
        queryFn: ({ signal }) => fetchGalleryData({ signal }),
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