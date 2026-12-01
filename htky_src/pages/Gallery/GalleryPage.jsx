/**
 * @file src/pages/Gallery/GalleryPage.jsx
 * @description Presentational Gallery Albums page (`/gallery`) with Year bifurcation
 * (`ALL`, Current Year, Previous Year) and Parent Album cards.
 *
 * Strict Tech Stack: Modern React JS (Pure ES6+ JavaScript, NO TypeScript).
 * Aligns strictly with Critical Architectural Non-Negotiables #1, #2, #3, #4, and #5.
 */

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Film, Image as ImageIcon } from "lucide-react";
import { APP_FONTS } from "../../constants/appTheme";
import { useGetGallery } from "../../hooks/queries/Gallery/useGetGallery";

const CURRENT_YEAR = String(new Date().getFullYear());
const PREVIOUS_YEAR = String(new Date().getFullYear() - 1);

const YEAR_FILTER_TABS = [
  { key: "ALL", label: "ALL" },
  { key: CURRENT_YEAR, label: CURRENT_YEAR },
  { key: PREVIOUS_YEAR, label: PREVIOUS_YEAR },
];

export const GalleryPage = () => {
  const navigate = useNavigate();
  const [selectedYearTab, setSelectedYearTab] = useState("ALL");

  const {
    data: albums = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useGetGallery();

  const filteredAlbums = useMemo(() => {
    if (selectedYearTab === "ALL") return albums;
    return albums.filter(
      (album) => String(album.eventYear || "").trim() === selectedYearTab,
    );
  }, [albums, selectedYearTab]);

  const handleOpenAlbum = (album) => {
    if (!album?.id) return;
    navigate(
      `/gallery/${encodeURIComponent(album.slug)}/${encodeURIComponent(album.id)}`,
    );
  };

  return (
    <main
      aria-labelledby="gallery-page-heading"
      className="w-full bg-[#faf7f2] bg-[url('/src/assets/pattern-bg.jpg')] bg-fixed bg-cover bg-center bg-no-repeat pt-8 sm:pt-10 pb-12 sm:pb-14 px-4 sm:px-6 lg:px-10"
    >
      <div className="max-w-7xl mx-auto">
        {/* ================= PAGE HEADER ================= */}
        <header className="text-center mb-4">
          <h1
            id="gallery-page-heading"
            className="text-3xl sm:text-4xl font-bold text-[#900000] tracking-wide uppercase"
            style={{ fontFamily: APP_FONTS.heading }}
          >
            Temple Gallery
          </h1>
          <div className="w-24 h-1 bg-amber-500 mx-auto mt-3 rounded-full" />
        </header>

        {/* ================= YEAR BIFURCATION PILLS (ALL / CURRENT / PREV) ================= */}
        <nav
          aria-label="Filter gallery albums by year"
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-10"
        >
          {YEAR_FILTER_TABS.map((tab) => {
            const isActive = selectedYearTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedYearTab(tab.key)}
                className={`min-w-[6.75rem] px-7 py-2.5 rounded-full text-sm font-bold tracking-wider uppercase transition-all duration-200 shadow-sm cursor-pointer ${
                  isActive
                    ? "bg-[#900000] text-white shadow-md scale-[1.02]"
                    : "bg-white text-stone-800 border border-stone-200 hover:border-[#900000]/40 hover:text-[#900000]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* ================= LOADING SKELETONS ================= */}
        {isLoading && (
          <div
            role="status"
            aria-label="Loading gallery albums"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="bg-white rounded-md border-4 border-[#900000]/20 overflow-hidden shadow-md animate-pulse"
              >
                <div className="h-72 bg-stone-200" />
                <div className="h-12 bg-[#900000]/20" />
              </div>
            ))}
          </div>
        )}

        {/* ================= ERROR STATE ================= */}
        {!isLoading && isError && (
          <div
            role="alert"
            className="max-w-lg mx-auto bg-white border border-red-200 rounded-xl p-6 text-center shadow-sm"
          >
            <p className="text-red-700 font-semibold text-base">
              Unable to load Temple Gallery at the moment.
            </p>
            <p className="text-stone-500 text-sm mt-1">
              {error?.message || "Please check your connection and try again."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 px-5 py-2 rounded-lg bg-[#900000] hover:bg-[#740000] text-white text-sm font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* ================= EMPTY YEAR STATE ================= */}
        {!isLoading && !isError && filteredAlbums.length === 0 && (
          <div className="max-w-md mx-auto bg-white/95 border border-stone-200 rounded-2xl p-8 text-center shadow-sm">
            <ImageIcon className="w-10 h-10 text-[#900000]/60 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-stone-800">
              {selectedYearTab === "ALL"
                ? "No Gallery Albums Available"
                : `No Gallery Albums Found for ${selectedYearTab}`}
            </h2>
            <p className="text-sm text-stone-500 mt-1">
              {selectedYearTab !== "ALL"
                ? "Switch to ALL to view all temple events and celebrations."
                : "Please check back soon for upcoming temple photos and videos."}
            </p>
            {selectedYearTab !== "ALL" && (
              <button
                type="button"
                onClick={() => setSelectedYearTab("ALL")}
                className="mt-4 px-5 py-2 rounded-full bg-[#900000] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#740000] transition-colors cursor-pointer"
              >
                View All Albums
              </button>
            )}
          </div>
        )}

        {/* ================= PARENT ALBUMS GRID ================= */}
        {!isLoading && !isError && filteredAlbums.length > 0 && (
          <section
            aria-label="Gallery Albums"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {filteredAlbums.map((album) => (
              <article
                key={album.id}
                onClick={() => handleOpenAlbum(album)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenAlbum(album);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Open ${album.title} gallery album`}
                className="group bg-white border-[4px] border-[#900000] shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col cursor-pointer focus:outline-none focus:ring-4 focus:ring-amber-400"
              >
                {/* Album Cover Image */}
                <div className="relative h-72 sm:h-80 w-full bg-stone-100 overflow-hidden">
                  {album.coverImage ? (
                    <img
                      src={album.coverImage}
                      alt={album.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-stone-400">
                      <ImageIcon className="w-12 h-12 mb-2" />
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        No Preview
                      </span>
                    </div>
                  )}

                  {/* Subtle Media Count Pill */}
                  <div className="absolute top-3 right-3 flex items-center gap-2 bg-black/70 backdrop-blur-xs text-white px-2.5 py-1 rounded-full text-xs font-semibold">
                    {album.imageCount > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Camera className="w-3.5 h-3.5 text-amber-400" />
                        {album.imageCount}
                      </span>
                    )}
                    {album.videoCount > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Film className="w-3.5 h-3.5 text-amber-400" />
                        {album.videoCount}
                      </span>
                    )}
                  </div>
                </div>

                {/* Crimson Bottom Title Bar */}
                <div className="bg-[#900000] group-hover:bg-[#760000] transition-colors px-4 py-3 text-center">
                  <h2 className="text-white font-bold text-sm sm:text-base tracking-wide uppercase truncate">
                    {album.title}
                  </h2>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
};

export default GalleryPage;
