import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../../../api/client";
import { BASE_URL, ENDPOINTS } from "../../../constants/apiConstants";
import { buildComponentConfigPayload } from "../../../utils/apiPayloadBuilder";

/**
 * Resolves a relative backend upload path (e.g., `/uploads/profile/image-...jpeg`)
 * into an absolute URL using `BASE_URL`, avoiding duplicate slashes.
 */
export const resolveGalleryAssetUrl = (rawPath) => {
    if (!rawPath || typeof rawPath !== "string") return "";
    const trimmed = rawPath.trim();
    if (!trimmed) return "";

    if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
        return trimmed;
    }

    const normalizedBase = String(BASE_URL || "").replace(/\/+$/, "");
    const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    return normalizedBase ? `${normalizedBase}${normalizedPath}` : normalizedPath;
};

/**
 * Extracts a clean 11-character YouTube video ID from embed, watch, or youtu.be URLs.
 */
export const extractYouTubeVideoId = (rawUrl) => {
    if (!rawUrl || typeof rawUrl !== "string") return "";
    const trimmed = rawUrl.trim();
    if (!trimmed) return "";

    const patterns = [
        /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
        /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
        /youtu\.be\/([a-zA-Z0-9_-]{11})/,
        /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
    ];

    for (const regex of patterns) {
        const match = trimmed.match(regex);
        if (match && match[1]) return match[1];
    }

    return "";
};

/**
 * Creates a clean URL slug from an album title (e.g. "KUMBHABHISHEKAM" -> "KUMBHABHISHEKAM").
 */
export const buildAlbumSlug = (title) => {
    const clean = String(title || "ALBUM")
        .trim()
        .replace(/[^a-zA-Z0-9\s-]/g, "")
        .replace(/\s+/g, "-");
    return clean || "ALBUM";
};

const parseSequence = (val, fallback = 999) => {
    const num = Number(val);
    return Number.isFinite(num) && val !== "" && val !== null ? num : fallback;
};

/**
 * Normalizes a single child media row (`IMAGE` or `VIDEO`).
 * Returns `null` for empty placeholder rows sent by the backend.
 */
const normalizeGalleryChild = (child, idx, albumId, albumTitle) => {
    if (!child || typeof child !== "object") return null;

    const rawType = String(child?.refDataName || "").trim().toUpperCase();
    const rawImage = String(child?.eventImage || "").trim();
    const rawLink = String(child?.linkURL || "").trim();

    // Filter out empty trailing rows (`eventImage: ""`, `refDataName: ""`, `linkURL: ""`)
    if (!rawType && !rawImage && !rawLink) return null;

    const mediaType =
        rawType === "VIDEO" || (!rawType && rawLink) ? "VIDEO" : "IMAGE";

    const resolvedThumbnail = resolveGalleryAssetUrl(rawImage);
    const youtubeId = mediaType === "VIDEO" ? extractYouTubeVideoId(rawLink) : "";

    const fallbackYtThumb = youtubeId
        ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
        : "";

    const watchUrl = youtubeId
        ? `https://www.youtube.com/watch?v=${youtubeId}`
        : rawLink;

    const embedUrl = youtubeId
        ? `https://www.youtube.com/embed/${youtubeId}?enablejsapi=1&rel=0&modestbranding=1`
        : rawLink;

    return {
        id: `${albumId}-media-${idx}`,
        mediaType,
        title:
            String(child?.altImage || "").trim() ||
            `${albumTitle} ${mediaType === "VIDEO" ? "Video" : "Photo"} ${idx + 1}`,
        altText: String(child?.altImage || albumTitle).trim(),
        imageUrl: resolvedThumbnail || fallbackYtThumb,
        linkURL: rawLink,
        youtubeId,
        watchUrl,
        embedUrl,
        sequence: parseSequence(child?.sequenceId, idx + 1),
    };
};

/**
 * Adapts raw MongoDB `gallerySettings` records into clean album objects.
 *
 * @param {Object} rawResponse
 * @returns {Array<Object>}
 */
const adaptGalleryData = (rawResponse) => {
    try {
        const records = Array.isArray(rawResponse?.data?.data)
            ? rawResponse.data.data
            : Array.isArray(rawResponse?.data)
                ? rawResponse.data
                : Array.isArray(rawResponse)
                    ? rawResponse
                    : [];

        if (records.length === 0) return [];

        return records
            .filter((entry) => {
                const parent = entry?.Parent;
                if (!parent) return false;
                const status = String(parent?.status || "ACTIVE").trim().toUpperCase();
                return status === "ACTIVE" && Boolean(String(parent?.refDataName || "").trim());
            })
            .sort(
                (a, b) =>
                    parseSequence(a?.Parent?.sequenceId, a?.sequenceIdAsNumber ?? 1) -
                    parseSequence(b?.Parent?.sequenceId, b?.sequenceIdAsNumber ?? 1)
            )
            .map((entry, idx) => {
                const parent = entry.Parent || {};
                const albumId = String(entry?._id || entry?.insertedId || `album-${idx}`);
                const title = String(parent.refDataName || "GALLERY ALBUM").trim();
                const eventYear = String(parent.eventYear || "").trim();

                const rawChildren = Array.isArray(entry["Child Grid"])
                    ? entry["Child Grid"]
                    : [];

                const mediaItems = rawChildren
                    .map((child, childIdx) =>
                        normalizeGalleryChild(child, childIdx, albumId, title)
                    )
                    .filter(Boolean)
                    .sort((a, b) => a.sequence - b.sequence);

                const images = mediaItems.filter((m) => m.mediaType === "IMAGE");
                const videos = mediaItems.filter((m) => m.mediaType === "VIDEO");

                const coverImage =
                    images[0]?.imageUrl || mediaItems[0]?.imageUrl || "";

                return {
                    id: albumId,
                    slug: buildAlbumSlug(title),
                    title,
                    eventYear,
                    coverImage,
                    sequence: parseSequence(
                        parent.sequenceId,
                        entry?.sequenceIdAsNumber ?? idx + 1
                    ),
                    totalCount: mediaItems.length,
                    imageCount: images.length,
                    videoCount: videos.length,
                    mediaItems,
                    images,
                    videos,
                };
            });
    } catch (error) {
        console.error("[HTKY_APM][GALLERY_ADAPTER_ERROR]", {
            timestamp: new Date().toISOString(),
            message: error?.message || "Failed to adapt gallerySettings response",
        });
        return [];
    }
};

/**
 * Fetches Gallery Settings albums from MongoDB `filterAPI` with AbortSignal support.
 *
 * @param {Object} context
 * @param {AbortSignal} [context.signal]
 * @returns {Promise<Array<Object>>}
 */
const fetchGalleryAlbums = async ({ signal }) => {
    const basePayload = buildComponentConfigPayload({
        moduleName: "Gallery Settings",
        aspectType: "gallerySettings",
        query: {
            aspectType: "gallerySettings",
        },
        skip: 0,
        next: 1220,
    });

    const payload = {
        ...basePayload,
        componentConfig: {
            ...basePayload.componentConfig,
            moduleName: "Gallery Settings",
            aspectType: "gallerySettings",
            query: {
                aspectType: "gallerySettings",
            },
            skip: 0,
            next: 1220,
        },
    };

    const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
        signal,
    });

    return adaptGalleryData(response);
};

/**
 * Custom TanStack Query hook exposing normalized Gallery albums and lookup helper.
 */
export const useGetGallery = () => {
    return useQuery({
        queryKey: ["gallery", "gallerySettings"],
        queryFn: fetchGalleryAlbums,
        staleTime: 1000 * 60 * 10,
        gcTime: 1000 * 60 * 30,
        retry: 2,
        refetchOnWindowFocus: false,
    });
};

export default useGetGallery;