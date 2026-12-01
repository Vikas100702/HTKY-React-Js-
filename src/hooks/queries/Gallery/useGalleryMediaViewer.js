/**
 * @file src/hooks/queries/Gallery/useGalleryMediaViewer.js
 * @description Controller hook isolating all Image Zoom/Fit/Pan, Fullscreen/Keyboard
 * listeners, and YouTube IFrame Player API orchestration away from presentational UI.
 *
 * Strict Tech Stack: Modern React JS (Pure ES6+ JavaScript, NO TypeScript).
 * React 19 Lint-Clean: Zero synchronous `setState` calls inside `useEffect`.
 * Aligns strictly with Critical Architectural Non-Negotiables #2, #3, #4, and #5.
 */

import { useCallback, useEffect, useRef, useState } from "react";

export const PLAYBACK_SPEEDS = Object.freeze([0.5, 0.75, 1, 1.25, 1.5, 2]);

export const QUALITY_LABELS = Object.freeze({
    highres: "4K / High",
    hd1080: "1080p HD",
    hd720: "720p HD",
    large: "480p",
    medium: "360p",
    small: "240p",
    tiny: "144p",
    auto: "Auto",
});

export const formatMediaSeconds = (totalSec) => {
    const safe = Number.isFinite(totalSec) && totalSec > 0 ? Math.floor(totalSec) : 0;
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${mins}:${secs < 10 ? `0${secs}` : secs}`;
};

const loadYouTubeIframeApi = () => {
    if (typeof window === "undefined") {
        return Promise.reject(new Error("Window unavailable"));
    }
    if (window.YT && typeof window.YT.Player === "function") {
        return Promise.resolve(window.YT);
    }
    if (window.__htkyYtApiPromise) {
        return window.__htkyYtApiPromise;
    }

    window.__htkyYtApiPromise = new Promise((resolve, reject) => {
        const existingScript = document.querySelector(
            'script[src="https://www.youtube.com/iframe_api"]'
        );

        const prevCallback = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
            if (typeof prevCallback === "function") prevCallback();
            resolve(window.YT);
        };

        if (!existingScript) {
            const script = document.createElement("script");
            script.src = "https://www.youtube.com/iframe_api";
            script.async = true;
            script.onerror = () => {
                window.__htkyYtApiPromise = null;
                reject(new Error("Failed to load YouTube IFrame API"));
            };
            document.head.appendChild(script);
        }
    });

    return window.__htkyYtApiPromise;
};

/**
 * Encapsulates all state, DOM listeners, and YouTube SDK lifecycle for the media viewer.
 *
 * @param {Object} params
 * @param {Array<Object>} params.items
 * @param {number} params.activeIndex
 * @param {Function} params.onClose
 * @param {Function} params.onSelectIndex
 */
export const useGalleryMediaViewer = ({
    items = [],
    activeIndex = -1,
    onClose,
    onSelectIndex,
}) => {
    const isOpen = activeIndex >= 0 && activeIndex < items.length;
    const currentItem = isOpen ? items[activeIndex] : null;
    const isVideo = currentItem?.mediaType === "VIDEO";

    const modalContainerRef = useRef(null);
    const ytContainerRef = useRef(null);
    const ytPlayerRef = useRef(null);
    const progressTimerRef = useRef(null);
    const dragOriginRef = useRef({ x: 0, y: 0 });

    // Image Zoom / Fit / Pan state
    const [zoomLevel, setZoomLevel] = useState(1);
    const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);

    // Fullscreen / Enlarge state
    const [isEnlarged, setIsEnlarged] = useState(false);

    // YouTube Player state
    const [ytReady, setYtReady] = useState(false);
    const [ytFallbackEmbed, setYtFallbackEmbed] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isMuted, setIsMuted] = useState(false);
    const [volume, setVolume] = useState(100);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [qualityLevels, setQualityLevels] = useState(["auto"]);
    const [selectedQuality, setSelectedQuality] = useState("auto");
    const [showSettingsMenu, setShowSettingsMenu] = useState(false);

    const hasPrev = activeIndex > 0;
    const hasNext = activeIndex < items.length - 1;

    const resetAllTransientState = useCallback(() => {
        setZoomLevel(1);
        setPanOffset({ x: 0, y: 0 });
        setYtReady(false);
        setYtFallbackEmbed(false);
        setIsPlaying(false);
        setCurrentTime(0);
        setDuration(0);
        setPlaybackRate(1);
        setQualityLevels(["auto"]);
        setSelectedQuality("auto");
        setShowSettingsMenu(false);
    }, []);

    const handleResetImageTransform = useCallback(() => {
        setZoomLevel(1);
        setPanOffset({ x: 0, y: 0 });
    }, []);

    const handleZoomIn = useCallback(() => {
        setZoomLevel((prev) => Math.min(4, Number((prev + 0.35).toFixed(2))));
    }, []);

    const handleZoomOut = useCallback(() => {
        setZoomLevel((prev) => {
            const next = Math.max(0.5, Number((prev - 0.35).toFixed(2)));
            if (next <= 1) setPanOffset({ x: 0, y: 0 });
            return next;
        });
    }, []);

    const handleDoubleClickImage = useCallback(() => {
        if (zoomLevel > 1) {
            handleResetImageTransform();
        } else {
            setZoomLevel(2);
        }
    }, [zoomLevel, handleResetImageTransform]);

    const handleWheelViewport = useCallback(
        (event) => {
            if (isVideo) return;
            if (event.deltaY < 0) handleZoomIn();
            else handleZoomOut();
        },
        [isVideo, handleZoomIn, handleZoomOut]
    );

    const handlePrev = useCallback(() => {
        if (!hasPrev) return;
        resetAllTransientState();
        onSelectIndex(activeIndex - 1);
    }, [hasPrev, activeIndex, onSelectIndex, resetAllTransientState]);

    const handleNext = useCallback(() => {
        if (!hasNext) return;
        resetAllTransientState();
        onSelectIndex(activeIndex + 1);
    }, [hasNext, activeIndex, onSelectIndex, resetAllTransientState]);

    const handleToggleEnlarge = useCallback(async () => {
        const targetEl = modalContainerRef.current;
        try {
            if (!document.fullscreenElement && targetEl?.requestFullscreen) {
                await targetEl.requestFullscreen();
                setIsEnlarged(true);
            } else if (document.fullscreenElement && document.exitFullscreen) {
                await document.exitFullscreen();
                setIsEnlarged(false);
            } else {
                setIsEnlarged((prev) => !prev);
            }
        } catch {
            setIsEnlarged((prev) => !prev);
        }
    }, []);

    // External DOM subscriptions only (Fullscreen & Keyboard) — no synchronous setState
    useEffect(() => {
        if (!isOpen) return undefined;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const onFullscreenChange = () => {
            setIsEnlarged(Boolean(document.fullscreenElement));
        };

        const onKeyDown = (event) => {
            if (event.key === "Escape" && !document.fullscreenElement) {
                onClose();
            } else if (event.key === "ArrowLeft") {
                handlePrev();
            } else if (event.key === "ArrowRight") {
                handleNext();
            } else if (!isVideo && (event.key === "+" || event.key === "=")) {
                handleZoomIn();
            } else if (!isVideo && event.key === "-") {
                handleZoomOut();
            } else if (!isVideo && event.key === "0") {
                handleResetImageTransform();
            }
        };

        document.addEventListener("fullscreenchange", onFullscreenChange);
        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            document.removeEventListener("fullscreenchange", onFullscreenChange);
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [
        isOpen,
        isVideo,
        onClose,
        handlePrev,
        handleNext,
        handleZoomIn,
        handleZoomOut,
        handleResetImageTransform,
    ]);

    // External YouTube IFrame Player API lifecycle subscription
    useEffect(() => {
        if (!isOpen || !isVideo || !currentItem?.youtubeId) return undefined;

        let isCancelled = false;

        const clearProgressTimer = () => {
            if (progressTimerRef.current) {
                clearInterval(progressTimerRef.current);
                progressTimerRef.current = null;
            }
        };

        const destroyPlayer = () => {
            clearProgressTimer();
            if (ytPlayerRef.current && typeof ytPlayerRef.current.destroy === "function") {
                try {
                    ytPlayerRef.current.destroy();
                } catch {
                    // Safe teardown
                }
            }
            ytPlayerRef.current = null;
        };

        loadYouTubeIframeApi()
            .then((YT) => {
                if (isCancelled || !ytContainerRef.current) return;

                destroyPlayer();
                ytContainerRef.current.innerHTML = "";
                const mountNode = document.createElement("div");
                ytContainerRef.current.appendChild(mountNode);

                ytPlayerRef.current = new YT.Player(mountNode, {
                    videoId: currentItem.youtubeId,
                    width: "100%",
                    height: "100%",
                    playerVars: {
                        autoplay: 1,
                        controls: 1,
                        rel: 0,
                        modestbranding: 1,
                        playsinline: 1,
                        enablejsapi: 1,
                    },
                    events: {
                        onReady: (event) => {
                            if (isCancelled) return;
                            setYtReady(true);
                            setDuration(Number(event.target.getDuration?.() || 0));
                            setVolume(Number(event.target.getVolume?.() ?? 100));
                            setIsMuted(Boolean(event.target.isMuted?.()));

                            const levels = event.target.getAvailableQualityLevels?.() || [];
                            if (Array.isArray(levels) && levels.length > 0) {
                                setQualityLevels(["auto", ...levels.filter((q) => q !== "auto")]);
                            }

                            progressTimerRef.current = setInterval(() => {
                                const player = ytPlayerRef.current;
                                if (!player || typeof player.getCurrentTime !== "function") return;
                                setCurrentTime(Number(player.getCurrentTime() || 0));
                                const liveDur = Number(player.getDuration?.() || 0);
                                if (liveDur > 0) setDuration(liveDur);
                            }, 300);
                        },
                        onStateChange: (event) => {
                            if (isCancelled) return;
                            setIsPlaying(event.data === YT.PlayerState.PLAYING);
                            const levels = event.target?.getAvailableQualityLevels?.() || [];
                            if (Array.isArray(levels) && levels.length > 0) {
                                setQualityLevels(["auto", ...levels.filter((q) => q !== "auto")]);
                            }
                        },
                        onError: () => {
                            if (!isCancelled) setYtFallbackEmbed(true);
                        },
                    },
                });
            })
            .catch(() => {
                if (!isCancelled) setYtFallbackEmbed(true);
            });

        return () => {
            isCancelled = true;
            destroyPlayer();
        };
    }, [isOpen, isVideo, currentItem?.youtubeId]);

    const handleTogglePlay = useCallback(() => {
        const player = ytPlayerRef.current;
        if (!player) return;
        if (isPlaying) player.pauseVideo?.();
        else player.playVideo?.();
    }, [isPlaying]);

    const handleSeekBy = useCallback(
        (deltaSeconds) => {
            const player = ytPlayerRef.current;
            if (!player || typeof player.getCurrentTime !== "function") return;
            const now = Number(player.getCurrentTime() || 0);
            const maxDur = Number(player.getDuration?.() || duration || 0);
            const target = Math.max(
                0,
                Math.min(maxDur || now + deltaSeconds, now + deltaSeconds)
            );
            player.seekTo?.(target, true);
            setCurrentTime(target);
        },
        [duration]
    );

    const handleSeekBarChange = useCallback((event) => {
        const nextSec = Number(event.target.value);
        setCurrentTime(nextSec);
        ytPlayerRef.current?.seekTo?.(nextSec, true);
    }, []);

    const handleToggleMute = useCallback(() => {
        const player = ytPlayerRef.current;
        if (!player) return;
        if (isMuted) {
            player.unMute?.();
            setIsMuted(false);
        } else {
            player.mute?.();
            setIsMuted(true);
        }
    }, [isMuted]);

    const handleVolumeChange = useCallback(
        (event) => {
            const nextVol = Number(event.target.value);
            setVolume(nextVol);
            const player = ytPlayerRef.current;
            if (!player) return;
            player.setVolume?.(nextVol);
            if (nextVol === 0) {
                player.mute?.();
                setIsMuted(true);
            } else if (isMuted) {
                player.unMute?.();
                setIsMuted(false);
            }
        },
        [isMuted]
    );

    const handleSpeedChange = useCallback((rate) => {
        setPlaybackRate(rate);
        ytPlayerRef.current?.setPlaybackRate?.(rate);
    }, []);

    const handleQualityChange = useCallback((quality) => {
        setSelectedQuality(quality);
        if (quality !== "auto") {
            ytPlayerRef.current?.setPlaybackQuality?.(quality);
        }
        setShowSettingsMenu(false);
    }, []);

    const handlePointerDown = useCallback(
        (event) => {
            if (isVideo || zoomLevel <= 1) return;
            setIsDragging(true);
            dragOriginRef.current = {
                x: event.clientX - panOffset.x,
                y: event.clientY - panOffset.y,
            };
        },
        [isVideo, zoomLevel, panOffset]
    );

    const handlePointerMove = useCallback(
        (event) => {
            if (!isDragging || zoomLevel <= 1) return;
            setPanOffset({
                x: event.clientX - dragOriginRef.current.x,
                y: event.clientY - dragOriginRef.current.y,
            });
        },
        [isDragging, zoomLevel]
    );

    const handlePointerUp = useCallback(() => {
        setIsDragging(false);
    }, []);

    return {
        isOpen,
        currentItem,
        isVideo,
        modalContainerRef,
        ytContainerRef,
        zoomLevel,
        zoomPercent: Math.round(zoomLevel * 100),
        panOffset,
        isEnlarged,
        ytReady,
        ytFallbackEmbed,
        isPlaying,
        currentTimeLabel: formatMediaSeconds(currentTime),
        durationLabel: formatMediaSeconds(duration),
        currentTime,
        maxDuration: Math.max(duration, 1),
        isMuted,
        volume,
        playbackRate,
        qualityLevels,
        selectedQuality,
        selectedQualityLabel: QUALITY_LABELS[selectedQuality] || selectedQuality,
        showSettingsMenu,
        hasPrev,
        hasNext,
        setShowSettingsMenu,
        handleZoomIn,
        handleZoomOut,
        handleResetImageTransform,
        handleDoubleClickImage,
        handleWheelViewport,
        handlePrev,
        handleNext,
        handleToggleEnlarge,
        handleTogglePlay,
        handleSeekBy,
        handleSeekBarChange,
        handleToggleMute,
        handleVolumeChange,
        handleSpeedChange,
        handleQualityChange,
        handlePointerDown,
        handlePointerMove,
        handlePointerUp,
    };
};

export default useGalleryMediaViewer;