import { useCallback, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { useGetGallery } from "@/hooks/queries/Gallery/useGetGallery";

export const MEDIA_FILTER_TABS = Object.freeze([
    Object.freeze({ key: "ALL", label: "ALL" }),
    Object.freeze({ key: "IMAGES", label: "IMAGES" }),
    Object.freeze({ key: "VIDEOS", label: "VIDEOS" }),
]);

/**
 * Safe URI component decoder that returns trimmed raw text on malformed escape sequences.
 */
const safeDecodeParam = (raw) => {
    const value = String(raw || "").trim();
    if (!value) return "";
    try {
        return decodeURIComponent(value).trim();
    } catch {
        return value;
    }
};

/**
 * Encapsulates album resolution, media tab filtering, and viewer index state.
 *
 * @returns {object} View model and event handlers for `GalleryDetailPage`.
 */
export const useGalleryDetail = () => {
    const navigate = useNavigate();
    const { slug = "", id = "" } = useParams();

    const [selectedMediaTab, setSelectedMediaTab] = useState("ALL");
    const [viewerIndex, setViewerIndex] = useState(-1);

    const {
        data: albums = [],
        isLoading,
        isError,
        error,
        refetch,
    } = useGetGallery();

    const activeAlbum = useMemo(() => {
        if (!Array.isArray(albums) || albums.length === 0) return null;
        const decodedId = safeDecodeParam(id);
        const decodedSlug = safeDecodeParam(slug);

        return (
            albums.find((album) => String(album.id) === decodedId) ||
            albums.find(
                (album) =>
                    String(album.slug || "").toLowerCase() === decodedSlug.toLowerCase()
            ) ||
            null
        );
    }, [albums, id, slug]);

    const visibleMediaItems = useMemo(() => {
        if (!activeAlbum) return [];
        if (selectedMediaTab === "IMAGES") return activeAlbum.images || [];
        if (selectedMediaTab === "VIDEOS") return activeAlbum.videos || [];
        return activeAlbum.mediaItems || [];
    }, [activeAlbum, selectedMediaTab]);

    const tabsWithCounts = useMemo(
        () =>
            MEDIA_FILTER_TABS.map((tab) => ({
                ...tab,
                count:
                    tab.key === "ALL"
                        ? activeAlbum?.totalCount
                        : tab.key === "IMAGES"
                            ? activeAlbum?.imageCount
                            : activeAlbum?.videoCount,
            })),
        [activeAlbum]
    );

    const handleSelectMediaTab = useCallback((tabKey) => {
        setViewerIndex(-1);
        setSelectedMediaTab(tabKey);
    }, []);

    const handleBackToGallery = useCallback(() => {
        navigate(ROUTES.GALLERY || "/gallery");
    }, [navigate]);

    const handleOpenViewer = useCallback((index) => {
        setViewerIndex(index);
    }, []);

    const handleCloseViewer = useCallback(() => {
        setViewerIndex(-1);
    }, []);

    return {
        activeAlbum,
        tabsWithCounts,
        selectedMediaTab,
        visibleMediaItems,
        viewerIndex,
        activeViewerItem: viewerIndex >= 0 ? visibleMediaItems[viewerIndex] : null,
        isLoading,
        isError,
        errorMessage: error?.message || "Please try again.",
        refetch,
        handleSelectMediaTab,
        handleBackToGallery,
        handleOpenViewer,
        handleCloseViewer,
        setViewerIndex,
    };
};

export default useGalleryDetail;