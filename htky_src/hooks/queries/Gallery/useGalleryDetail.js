/**
 * @file src/hooks/queries/Gallery/useGalleryDetail.js
 * @description Controller hook for GalleryDetailPage (`/gallery/:albumSlug/:albumId`).
 * Isolates URL parameter decoding, active album lookup, media bifurcation
 * (`ALL`, `IMAGES`, `VIDEOS`), and lightbox viewer state away from presentational UI.
 *
 * Strict Tech Stack: Modern React JS (Pure ES6+ JavaScript, NO TypeScript).
 * Aligns strictly with Critical Architectural Non-Negotiables #3, #4, and #5.
 */

import { useCallback, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ROUTES } from "../../../constants/routes";
import { useGetGallery } from "./useGetGallery";

export const MEDIA_FILTER_TABS = Object.freeze([
    { key: "ALL", label: "ALL" },
    { key: "IMAGES", label: "IMAGES" },
    { key: "VIDEOS", label: "VIDEOS" },
]);

/**
 * Encapsulates album resolution, media tab filtering, and viewer index state.
 */
export const useGalleryDetail = () => {
    const navigate = useNavigate();
    const { albumSlug = "", albumId = "" } = useParams();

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
        const decodedId = decodeURIComponent(String(albumId || "")).trim();
        const decodedSlug = decodeURIComponent(String(albumSlug || "")).trim();

        return (
            albums.find((a) => a.id === decodedId) ||
            albums.find((a) => a.slug.toLowerCase() === decodedSlug.toLowerCase()) ||
            null
        );
    }, [albums, albumId, albumSlug]);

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
        navigate(ROUTES.gallery || "/gallery");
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