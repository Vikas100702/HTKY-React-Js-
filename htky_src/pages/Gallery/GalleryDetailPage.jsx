import {
  Film,
  Image as ImageIcon,
  Maximize2,
  Play,
} from "lucide-react";
import { APP_FONTS } from "../../constants/appTheme";
import { useGalleryDetail } from "../../hooks/queries/Gallery/useGalleryDetail";
import { GalleryMediaViewerModal } from "../../components/gallery/GalleryMediaViewerModal";

export const GalleryDetailPage = () => {
  const {
    activeAlbum,
    tabsWithCounts,
    selectedMediaTab,
    visibleMediaItems,
    viewerIndex,
    activeViewerItem,
    isLoading,
    isError,
    errorMessage,
    refetch,
    handleSelectMediaTab,
    handleBackToGallery,
    handleOpenViewer,
    handleCloseViewer,
    setViewerIndex,
  } = useGalleryDetail();

  return (
    <main
      aria-labelledby="gallery-detail-heading"
      className="w-full bg-[#faf7f2] bg-[url('/src/assets/pattern-bg.jpg')] bg-fixed bg-cover bg-center bg-no-repeat pt-8 sm:pt-10 pb-12 sm:pb-14 px-4 sm:px-6 lg:px-10"
    >
      <div className="max-w-7xl mx-auto">
        {/* ================= CENTERED ALBUM HEADER ================= */}
        {activeAlbum && (
          <header className="text-center mb-6">
            <h1
              id="gallery-detail-heading"
              className="text-3xl sm:text-4xl font-bold text-[#900000] uppercase tracking-wide"
              style={{ fontFamily: APP_FONTS.heading }}
            >
              {activeAlbum.title}
            </h1>
            <div className="w-24 h-1 bg-amber-500 mx-auto mt-3 rounded-full" />
            {activeAlbum.eventYear && (
              <p className="text-xs font-bold uppercase tracking-widest text-stone-500 mt-2">
                Year {activeAlbum.eventYear}
              </p>
            )}
          </header>
        )}

        {/* ================= MEDIA BIFURCATION PILLS (ALL / IMAGES / VIDEOS) ================= */}
        <nav
          aria-label="Filter album media by type"
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-10"
        >
          {tabsWithCounts.map((tab) => {
            const isActive = selectedMediaTab === tab.key;

            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleSelectMediaTab(tab.key)}
                className={`min-w-[7.25rem] px-7 py-2.5 rounded-full text-sm font-bold tracking-wider uppercase transition-all duration-200 shadow-sm cursor-pointer ${
                  isActive
                    ? "bg-[#900000] text-white shadow-md scale-[1.02]"
                    : "bg-white text-stone-800 border border-stone-200 hover:border-[#900000]/40 hover:text-[#900000]"
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span
                    className={`ml-1.5 text-xs ${
                      isActive ? "text-amber-200" : "text-stone-400"
                    }`}
                  >
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ================= LOADING SKELETONS ================= */}
        {isLoading && (
          <div
            role="status"
            aria-label="Loading album media"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
          >
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="h-64 bg-white border-4 border-[#900000]/20 animate-pulse shadow-sm"
              />
            ))}
          </div>
        )}

        {/* ================= ERROR STATE ================= */}
        {!isLoading && isError && (
          <div
            role="alert"
            className="max-w-lg mx-auto bg-white border border-red-200 rounded-xl p-6 text-center shadow-sm"
          >
            <p className="text-red-700 font-semibold">
              Unable to load album media.
            </p>
            <p className="text-stone-500 text-sm mt-1">{errorMessage}</p>
            <button
              type="button"
              onClick={refetch}
              className="mt-4 px-5 py-2 rounded-lg bg-[#900000] hover:bg-[#740000] text-white text-sm font-bold uppercase tracking-wider cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* ================= ALBUM NOT FOUND STATE ================= */}
        {!isLoading && !isError && !activeAlbum && (
          <div className="max-w-md mx-auto bg-white border border-stone-200 rounded-2xl p-8 text-center shadow-sm">
            <ImageIcon className="w-10 h-10 text-[#900000]/60 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-stone-800">
              Gallery Album Not Found
            </h2>
            <p className="text-sm text-stone-500 mt-1">
              The requested album could not be found or is no longer active.
            </p>
            <button
              type="button"
              onClick={handleBackToGallery}
              className="mt-4 px-5 py-2 rounded-full bg-[#900000] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#740000] cursor-pointer"
            >
              Return to Gallery
            </button>
          </div>
        )}

        {/* ================= EMPTY FILTER STATE ================= */}
        {!isLoading &&
          !isError &&
          activeAlbum &&
          visibleMediaItems.length === 0 && (
            <div className="max-w-md mx-auto bg-white/95 border border-stone-200 rounded-2xl p-8 text-center shadow-sm">
              {selectedMediaTab === "VIDEOS" ? (
                <Film className="w-10 h-10 text-[#900000]/60 mx-auto mb-3" />
              ) : (
                <ImageIcon className="w-10 h-10 text-[#900000]/60 mx-auto mb-3" />
              )}
              <h2 className="text-lg font-bold text-stone-800">
                No {selectedMediaTab.toLowerCase()} in this album
              </h2>
              <p className="text-sm text-stone-500 mt-1">
                Switch to ALL to view all available media for{" "}
                {activeAlbum.title}.
              </p>
              <button
                type="button"
                onClick={() => handleSelectMediaTab("ALL")}
                className="mt-4 px-5 py-2 rounded-full bg-[#900000] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#740000] cursor-pointer"
              >
                Show All Media
              </button>
            </div>
          )}

        {/* ================= CHILD MEDIA GRID (IMAGES & VIDEOS) ================= */}
        {!isLoading &&
          !isError &&
          activeAlbum &&
          visibleMediaItems.length > 0 && (
            <section
              aria-label={`${activeAlbum.title} media items`}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
            >
              {visibleMediaItems.map((media, idx) => {
                const isVideo = media.mediaType === "VIDEO";

                return (
                  <article
                    key={media.id}
                    onClick={() => handleOpenViewer(idx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleOpenViewer(idx);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={
                      isVideo
                        ? `Play video: ${media.title}`
                        : `View photo: ${media.title}`
                    }
                    className="group relative h-64 sm:h-72 bg-stone-900 border-[4px] border-[#900000] shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer focus:outline-none focus:ring-4 focus:ring-amber-400"
                  >
                    {media.imageUrl ? (
                      <img
                        src={media.imageUrl}
                        alt={media.altText || media.title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-stone-200 text-stone-500">
                        {isVideo ? (
                          <Film className="w-12 h-12" />
                        ) : (
                          <ImageIcon className="w-12 h-12" />
                        )}
                      </div>
                    )}

                    {/* Hover & Video Center Overlay */}
                    {isVideo ? (
                      <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                        <div className="w-14 h-10 rounded-xl bg-[#FF0000] group-hover:scale-110 transition-transform shadow-lg flex items-center justify-center">
                          <Play className="w-6 h-6 text-white fill-white ml-0.5" />
                        </div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-end justify-end p-3">
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/75 text-white text-xs font-bold uppercase tracking-wider">
                          <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                          <span>Zoom / View</span>
                        </span>
                      </div>
                    )}
                  </article>
                );
              })}
            </section>
          )}
      </div>

      {/* ================= PRO IMAGE & YOUTUBE LIGHTBOX VIEWER ================= */}
      {viewerIndex >= 0 && (
        <GalleryMediaViewerModal
          key={`${selectedMediaTab}-${activeViewerItem?.id || viewerIndex}`}
          items={visibleMediaItems}
          activeIndex={viewerIndex}
          onClose={handleCloseViewer}
          onSelectIndex={setViewerIndex}
        />
      )}
    </main>
  );
};

export default GalleryDetailPage;
