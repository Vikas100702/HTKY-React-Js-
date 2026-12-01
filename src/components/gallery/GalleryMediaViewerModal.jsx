/**
 * @file src/components/gallery/GalleryMediaViewerModal.jsx
 * @description 100% Dumb/Presentational Lightbox & Media Player Modal for Temple Gallery.
 * Delegates all zoom/pan, fullscreen/keyboard, and YouTube IFrame API logic
 * to `useGalleryMediaViewer`.
 *
 * Strict Tech Stack: Modern React JS (Pure ES6+ JavaScript, NO TypeScript).
 * Aligns strictly with Critical Architectural Non-Negotiables #1, #2, #3, #4, and #5.
 */

import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  PLAYBACK_SPEEDS,
  QUALITY_LABELS,
  useGalleryMediaViewer,
} from "../../hooks/queries/Gallery/useGalleryMediaViewer";

/**
 * @param {Object} props
 * @param {Array<Object>} props.items
 * @param {number} props.activeIndex
 * @param {Function} props.onClose
 * @param {Function} props.onSelectIndex
 */
export const GalleryMediaViewerModal = ({
  items = [],
  activeIndex = -1,
  onClose,
  onSelectIndex,
}) => {
  const {
    isOpen,
    currentItem,
    isVideo,
    modalContainerRef,
    ytContainerRef,
    zoomLevel,
    zoomPercent,
    panOffset,
    isEnlarged,
    ytReady,
    ytFallbackEmbed,
    isPlaying,
    isMuted,
    volume,
    playbackRate,
    qualityLevels,
    selectedQuality,
    selectedQualityLabel,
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
    handleToggleMute,
    handleVolumeChange,
    handleSpeedChange,
    handleQualityChange,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  } = useGalleryMediaViewer({
    items,
    activeIndex,
    onClose,
    onSelectIndex,
  });

  if (!isOpen || !currentItem) return null;

  return (
    <div
      ref={modalContainerRef}
      role="dialog"
      aria-modal="true"
      aria-label={currentItem.title}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex flex-col justify-between select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* ================= TOP ACTION TOOLBAR ================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-stone-950/90 border-b border-white/10 text-white z-20">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
            {currentItem.mediaType} • {activeIndex + 1} of {items.length}
          </p>
          <h2 className="text-sm sm:text-base font-semibold truncate">
            {currentItem.title}
          </h2>
        </div>

        {/* Media-Specific Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {!isVideo ? (
            <>
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoomLevel <= 0.5}
                title="Zoom Out (-)"
                aria-label="Zoom Out"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <span className="px-2 py-1 text-xs font-mono font-bold bg-white/10 rounded-md min-w-[3.4rem] text-center">
                {zoomPercent}%
              </span>

              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoomLevel >= 4}
                title="Zoom In (+)"
                aria-label="Zoom In"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleResetImageTransform}
                title="Fit to Screen (0)"
                aria-label="Fit to Screen"
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Fit
              </button>
            </>
          ) : (
            currentItem.watchUrl && (
              <a
                href={currentItem.watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#900000] hover:bg-[#740000] text-white text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <span>Open on YouTube</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )
          )}

          <button
            type="button"
            onClick={handleToggleEnlarge}
            title={isEnlarged ? "Exit Fullscreen" : "Enlarge / Fullscreen"}
            aria-label={isEnlarged ? "Exit Fullscreen" : "Enlarge"}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
          >
            {isEnlarged ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            title="Close Viewer (Esc)"
            aria-label="Close Viewer"
            className="p-2 rounded-lg bg-white/15 hover:bg-red-600 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* ================= CENTER MEDIA VIEWPORT ================= */}
      <div
        className="relative flex-1 flex items-center justify-center overflow-hidden px-3 sm:px-14 py-4"
        onWheel={handleWheelViewport}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {hasPrev && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous item"
            className="absolute left-2 sm:left-5 z-20 p-2.5 sm:p-3 rounded-full bg-black/65 hover:bg-[#900000] text-white border border-white/15 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}

        {!isVideo ? (
          <div className="w-full h-full flex items-center justify-center overflow-hidden">
            <img
              src={currentItem.imageUrl}
              alt={currentItem.altText || currentItem.title}
              draggable={false}
              style={{
                transform: `translate3d(${panOffset.x}px, ${panOffset.y}px, 0) scale(${zoomLevel})`,
              }}
              className={`max-h-[78vh] max-w-[90vw] object-contain rounded-lg shadow-2xl transition-transform duration-150 ${
                zoomLevel > 1
                  ? "cursor-grab active:cursor-grabbing"
                  : "cursor-zoom-in"
              }`}
              onDoubleClick={handleDoubleClickImage}
            />
          </div>
        ) : (
          <div className="w-full max-w-4xl aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-white/15 relative">
            {!ytFallbackEmbed && currentItem.youtubeId ? (
              <div ref={ytContainerRef} className="w-full h-full" />
            ) : (
              <iframe
                src={currentItem.embedUrl}
                title={currentItem.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            )}
          </div>
        )}

        {hasNext && (
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next item"
            className="absolute right-2 sm:right-5 z-20 p-2.5 sm:p-3 rounded-full bg-black/65 hover:bg-[#900000] text-white border border-white/15 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
      </div>

      {/* ================= BOTTOM PRO VIDEO CONTROLS BAR ================= */}
      {isVideo && ytReady && !ytFallbackEmbed && (
        <div className="bg-stone-950/95 border-t border-white/10 px-4 sm:px-6 py-3 text-white z-20">
          <div className="max-w-4xl mx-auto space-y-2.5">
            {/* Playback, Skip -10s/+10s, Volume, Speed & Quality Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSeekBy(-10)}
                  title="Backward 10 seconds"
                  aria-label="Backward 10 seconds"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>10s</span>
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? "Pause" : "Play"}
                  className="p-2 rounded-full bg-[#900000] hover:bg-[#740000] text-white cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSeekBy(10)}
                  title="Forward 10 seconds"
                  aria-label="Forward 10 seconds"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                >
                  <span>10s</span>
                  <RotateCw className="w-3.5 h-3.5" />
                </button>

                {/* Volume / Mute */}
                <div className="hidden sm:flex items-center gap-2 ml-2">
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-label={isMuted ? "Unmute" : "Mute"}
                    className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="w-4 h-4 text-red-400" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    aria-label="Volume"
                    className="w-20 h-1 bg-white/20 rounded-lg accent-amber-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* Speed & Quality Selectors */}
              <div className="relative flex items-center gap-2">
                <select
                  aria-label="Playback Speed"
                  value={playbackRate}
                  onChange={(e) => handleSpeedChange(Number(e.target.value))}
                  className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-lg px-2.5 py-1.5 border border-white/15 focus:outline-none cursor-pointer"
                >
                  {PLAYBACK_SPEEDS.map((rate) => (
                    <option
                      key={rate}
                      value={rate}
                      className="bg-stone-900 text-white"
                    >
                      {rate}x Speed
                    </option>
                  ))}
                </select>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowSettingsMenu((prev) => !prev)}
                    aria-label="Video Quality Settings"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold border border-white/15 cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>{selectedQualityLabel}</span>
                  </button>

                  {showSettingsMenu && (
                    <div className="absolute right-0 bottom-full mb-2 w-36 bg-stone-900 border border-white/15 rounded-xl shadow-xl py-1.5 z-30">
                      <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                        Quality
                      </p>
                      {qualityLevels.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => handleQualityChange(q)}
                          className={`w-full text-left px-3 py-1.5 text-xs font-medium hover:bg-white/10 cursor-pointer ${
                            selectedQuality === q
                              ? "text-amber-400 font-bold"
                              : "text-white"
                          }`}
                        >
                          {QUALITY_LABELS[q] || q}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GalleryMediaViewerModal;
