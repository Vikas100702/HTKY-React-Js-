/**
 * @file src/pages/About/AboutDeity.jsx
 * @description Uniform 3-column Heritage Maroon & Warm Saffron Gold UI for Temple Deities.
 * Strictly renders only the active API response fields (id, name, image, description),
 * justifies all description content, and opens full deity details in a smooth Darshan Modal.
 */

import { useState, useEffect, useCallback } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { useGetAboutDeity } from "../../hooks/queries/About/useGetAboutDeity";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

export const AboutDeity = () => {
  const { data: deities, isLoading, isError, refetch } = useGetAboutDeity();
  const [selectedIndex, setSelectedIndex] = useState(null);

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  const totalDeities = Array.isArray(deities) ? deities.length : 0;
  const activeDeity =
    selectedIndex !== null && selectedIndex >= 0 && selectedIndex < totalDeities
      ? deities[selectedIndex]
      : null;

  const closeModal = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const showPrevDeity = useCallback(() => {
    if (totalDeities <= 1) return;
    setSelectedIndex((prev) =>
      prev === null ? 0 : (prev - 1 + totalDeities) % totalDeities,
    );
  }, [totalDeities]);

  const showNextDeity = useCallback(() => {
    if (totalDeities <= 1) return;
    setSelectedIndex((prev) => (prev === null ? 0 : (prev + 1) % totalDeities));
  }, [totalDeities]);

  // Keyboard navigation (Escape, ArrowLeft, ArrowRight) & body scroll lock
  useEffect(() => {
    if (!activeDeity) return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeModal();
      if (event.key === "ArrowLeft") showPrevDeity();
      if (event.key === "ArrowRight") showNextDeity();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeDeity, closeModal, showPrevDeity, showNextDeity]);

  // 1. Loading State: Symmetrical 3-Column Skeleton
  if (isLoading) {
    return (
      <section
        className="relative w-full py-10 sm:py-12 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top"
        aria-busy="true"
        aria-label="Loading deity details"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
        />
        <div className="w-full max-w-7xl mx-auto relative z-10 space-y-8 animate-pulse">
          <div className="flex flex-col items-center space-y-2.5">
            <div className="h-3 w-36 bg-amber-200/80 rounded-full" />
            <div className="h-8 w-64 bg-amber-900/15 rounded-xl" />
            <div className="h-1.5 w-24 bg-amber-300/60 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="rounded-3xl border border-[#E9D8BA] bg-[#FFFDF9] p-5 flex gap-4 items-center shadow-xs h-48"
              >
                <div className="w-24 h-32 rounded-2xl bg-amber-100/80 shrink-0" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-5 w-40 rounded-lg bg-amber-900/15" />
                  <div className="h-3 w-full rounded bg-stone-200/80" />
                  <div className="h-3 w-5/6 rounded bg-stone-200/80" />
                  <div className="h-3 w-3/4 rounded bg-stone-200/80" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 2. Error State
  if (isError) {
    return (
      <section
        className="relative w-full min-h-[60vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top"
        role="alert"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
        />
        <div className="max-w-md mx-auto relative z-10 bg-white rounded-2xl border border-[#900000]/20 px-7 py-9 text-center shadow-sm">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#FDF2F2] border border-[#900000]/20 flex items-center justify-center text-[#900000]">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2
            className="text-lg font-bold"
            style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
          >
            Unable to Load Deity Details
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            Deity details could not be retrieved right now. Please try again.
          </p>
          {typeof refetch === "function" && (
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-white text-xs font-bold uppercase tracking-wider transition-opacity hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              Try Again
            </button>
          )}
        </div>
      </section>
    );
  }

  // 3. Empty State
  if (!deities || deities.length === 0) {
    return (
      <section className="relative w-full min-h-[60vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
        />
        <div className="max-w-md mx-auto relative z-10 bg-white rounded-2xl border border-amber-900/15 px-7 py-9 text-center shadow-sm">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#FEF3C7]/80 border border-amber-300/80 flex items-center justify-center text-[#900000]">
            <Sparkles className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2
            className="text-lg font-bold"
            style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
          >
            Deity Details Unavailable
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            Information about our temple deities is currently being updated.
            Please check back shortly.
          </p>
        </div>
      </section>
    );
  }

  // 4. Main Heritage Render (Strictly using id, name, image, description)
  return (
    <section
      aria-labelledby="about-deities-heading"
      className="relative w-full py-8 sm:py-11 px-4 sm:px-6 lg:px-8 pb-16 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-cover bg-top text-stone-900 antialiased selection:bg-[#FEF3C7] selection:text-[#900000]"
      style={{ fontFamily: APP_FONTS?.body }}
    >
      {/* Gentle Warm-Ivory Veil preserving the background motif */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
      />

      <div className="w-full max-w-7xl mx-auto relative z-10 space-y-7 sm:space-y-9">
        {/* Compact Heritage Header */}
        <header className="text-center max-w-3xl mx-auto">
          <span
            className="inline-block text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] mb-1.5"
            style={{ color: "#855300" }}
          >
            Sacred Deities & Darshan
          </span>

          <h1
            id="about-deities-heading"
            className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[0.04em] uppercase leading-tight"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            About Deities
          </h1>

          <div
            className="mt-3 flex items-center justify-center gap-2.5"
            aria-hidden="true"
          >
            <span className="h-[1.5px] w-12 sm:w-16 bg-gradient-to-r from-transparent to-[#F59E0B]" />
            <span
              className="h-2 w-2 rotate-45 ring-2 ring-[#FEF3C7]"
              style={{ backgroundColor: secondaryColor }}
            />
            <span className="h-[1.5px] w-12 sm:w-16 bg-gradient-to-l from-transparent to-[#F59E0B]" />
          </div>
        </header>

        {/* Strictly Uniform 3-Column Deity Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {deities.map((deity, index) => {
            const cardId = deity.id || index;
            const deityName = deity.name || deity.refDataName || "";
            const rawDescription = String(
              deity.description || deity.Description || "",
            );
            const firstParagraph = rawDescription
              .split("\n")
              .map((p) => p.trim())
              .find(Boolean);

            return (
              <article
                key={cardId}
                onClick={() => setSelectedIndex(index)}
                className="group rounded-3xl border border-[#E9D8BA]/90 bg-gradient-to-br from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_6px_22px_-10px_rgba(126,0,0,0.1)] hover:border-amber-400 hover:shadow-[0_14px_30px_-10px_rgba(126,0,0,0.16)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col cursor-pointer"
              >
                {/* Top Heritage Maroon & Saffron Accent Spine */}
                <span
                  aria-hidden="true"
                  className="h-1 w-full block shrink-0"
                  style={{
                    background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
                  }}
                />

                <div className="p-5 flex gap-4 items-stretch flex-1">
                  {/* Fixed-Size Framed Portrait */}
                  <div className="w-24 sm:w-28 shrink-0">
                    <div className="h-full min-h-[132px] rounded-2xl p-1 bg-gradient-to-b from-[#FEF3C7] via-[#F59E0B]/45 to-[#E9D8BA]/80 shadow-2xs">
                      <div className="w-full h-full rounded-xl overflow-hidden bg-[#FFFBF2] ring-1 ring-white">
                        {deity.image ? (
                          <img
                            src={deity.image}
                            alt={deityName}
                            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[#FAF6F0] text-stone-400 text-[10px] font-semibold text-center px-1.5">
                            No Image
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Uniform Card Content */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="space-y-2">
                      <h2
                        className="text-base sm:text-lg font-bold leading-snug line-clamp-2"
                        style={{
                          color: primaryColor,
                          fontFamily: APP_FONTS?.heading,
                        }}
                      >
                        {deityName}
                      </h2>

                      {firstParagraph && (
                        <p className="text-xs sm:text-[13px] text-stone-600 leading-relaxed font-medium text-justify line-clamp-4">
                          {firstParagraph}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 mt-2 border-t border-amber-900/10 flex items-center justify-between">
                      <span
                        className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider group-hover:gap-1.5 transition-all"
                        style={{ color: primaryColor }}
                      >
                        <span>Read More</span>
                        <ArrowRight
                          className="w-3.5 h-3.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Smooth Heritage Deity Detail Modal */}
      {activeDeity && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="deity-modal-title"
          onMouseDown={closeModal}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/65 backdrop-blur-xs p-4 sm:p-6"
        >
          <div
            onMouseDown={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[88vh] rounded-3xl border border-amber-200/90 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Top Heritage Maroon & Saffron Accent Bar */}
            <span
              aria-hidden="true"
              className="h-1.5 w-full block shrink-0"
              style={{
                background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
              }}
            />

            {/* Modal Header */}
            <div className="px-5 sm:px-7 py-4 bg-[#FAF6F0] border-b border-amber-900/15 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-900 bg-[#FEF3C7] border border-amber-300/80 px-2.5 py-0.5 rounded-full shrink-0 tabular-nums">
                  {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                  {String(totalDeities).padStart(2, "0")}
                </span>
                <h2
                  id="deity-modal-title"
                  className="text-lg sm:text-2xl font-bold truncate"
                  style={{
                    color: primaryColor,
                    fontFamily: APP_FONTS?.heading,
                  }}
                >
                  {activeDeity.name || activeDeity.refDataName}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close deity details"
                className="w-9 h-9 rounded-full border border-amber-200/90 bg-white text-stone-500 hover:text-[#900000] hover:bg-red-50 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-5 sm:p-7 overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              {/* Left 4 Cols: Framed Portrait */}
              <div className="sm:col-span-4 max-w-[220px] sm:max-w-none mx-auto w-full">
                <div className="rounded-2xl p-1.5 bg-gradient-to-b from-[#FEF3C7] via-[#F59E0B]/45 to-[#E9D8BA]/80 shadow-sm">
                  <div className="aspect-[3/4] w-full rounded-xl overflow-hidden bg-[#FFFBF2] ring-1 ring-white">
                    {activeDeity.image ? (
                      <img
                        src={activeDeity.image}
                        alt={activeDeity.name || activeDeity.refDataName}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#FAF6F0] text-stone-400 text-xs font-semibold">
                        No Image
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right 8 Cols: Justified Complete Description */}
              <div className="sm:col-span-8 space-y-3 text-sm sm:text-[15.5px] leading-[1.75] text-stone-700 font-medium text-justify">
                {String(
                  activeDeity.description || activeDeity.Description || "",
                )
                  .split("\n")
                  .map((p) => p.trim())
                  .filter(Boolean)
                  .map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
              </div>
            </div>

            {/* Modal Footer with Previous / Next Navigation */}
            <div className="px-5 sm:px-7 py-3.5 bg-[#FAF6F0] border-t border-amber-900/15 flex items-center justify-between gap-3 shrink-0">
              {totalDeities > 1 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={showPrevDeity}
                    className="h-9 px-3.5 rounded-xl border border-amber-900/20 bg-white hover:bg-[#FEF3C7]/70 text-stone-800 hover:text-[#900000] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={showNextDeity}
                    className="h-9 px-3.5 rounded-xl border border-amber-900/20 bg-white hover:bg-[#FEF3C7]/70 text-stone-800 hover:text-[#900000] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={closeModal}
                className="h-9 px-5 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
