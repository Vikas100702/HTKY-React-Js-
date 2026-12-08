/**
 * @file src/pages/About/AboutTemple.jsx
 * @description Alternating Horizontal Editorial Showcase UI for About Hindu Temple of Kentucky.
 * Replaces narrow vertical columns with wide, full-bleed horizontal sanctum rows where
 * framed square-arch portraits alternate left/right beside wide typography and a 2-column
 * offering grid—eliminating tall scrolling, text truncation, and uneven card heights.
 */

import { Sparkles, AlertCircle } from "lucide-react";
import { useGetAboutTemple } from "../../hooks/queries/About/useGetAboutTemple";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

export const AboutTemple = () => {
  const { data: templeData, isLoading, isError, refetch } = useGetAboutTemple();

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  // 1. Loading State: Horizontal Editorial Skeletons
  if (isLoading) {
    return (
      <section
        className="relative w-full py-10 sm:py-12 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top"
        aria-busy="true"
        aria-label="Loading temple details"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/90 via-[#FAF4E8]/88 to-[#F6EDE0]/92 pointer-events-none"
        />
        <div className="w-full max-w-7xl mx-auto relative z-10 space-y-6 animate-pulse">
          <div className="flex flex-col items-center mb-8 space-y-2.5">
            <div className="h-3 w-36 bg-amber-200/80 rounded-full" />
            <div className="h-8 w-80 bg-amber-900/15 rounded-xl" />
            <div className="h-1.5 w-24 bg-amber-300/60 rounded-full" />
          </div>

          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-3xl border border-amber-900/15 bg-[#FFFDF9] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
            >
              <div className="lg:col-span-4 h-56 rounded-2xl bg-amber-100/75" />
              <div className="lg:col-span-8 space-y-3">
                <div className="h-5 w-28 rounded-full bg-amber-200/70" />
                <div className="h-7 w-48 rounded bg-amber-900/15" />
                <div className="h-4 w-full rounded bg-stone-200/80" />
                <div className="h-4 w-11/12 rounded bg-stone-200/80" />
                <div className="h-4 w-4/5 rounded bg-stone-200/80" />
              </div>
            </div>
          ))}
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
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/90 via-[#FAF4E8]/88 to-[#F6EDE0]/92 pointer-events-none"
        />
        <div className="max-w-lg mx-auto relative z-10 bg-white rounded-2xl border border-[#900000]/20 px-8 py-10 text-center shadow-sm">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#FDF2F2] border border-[#900000]/20 flex items-center justify-center text-[#900000]">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3
            className="text-lg font-bold"
            style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
          >
            Unable to Load Temple Details
          </h3>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            We couldn't retrieve the temple overview right now. Please try
            again.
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
  if (!templeData || templeData.length === 0) {
    return (
      <section className="relative w-full min-h-[60vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/90 via-[#FAF4E8]/88 to-[#F6EDE0]/92 pointer-events-none"
        />
        <div className="max-w-lg mx-auto relative z-10 bg-white rounded-2xl border border-amber-900/15 px-8 py-10 text-center shadow-sm">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#FEF3C7]/80 border border-amber-300/80 flex items-center justify-center text-[#900000]">
            <Sparkles className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3
            className="text-lg font-bold"
            style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
          >
            Temple Details Unavailable
          </h3>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            About information for Hindu Temple of Kentucky is currently being
            updated. Please check back shortly.
          </p>
        </div>
      </section>
    );
  }

  // Separates narrative paragraphs from "Label: Description" offering blocks
  const renderEditorialContent = (text = "") => {
    const rawParagraphs = text
      .split("\n")
      .map((p) => p.trim())
      .filter(Boolean);

    const narrativeBlocks = [];
    const highlightItems = [];

    rawParagraphs.forEach((paragraph) => {
      const colonIdx = paragraph.indexOf(":");
      const hasLeadLabel =
        colonIdx > 0 &&
        colonIdx <= 34 &&
        !paragraph.slice(0, colonIdx).includes(".") &&
        paragraph.slice(colonIdx + 1).trim().length > 0;

      if (hasLeadLabel) {
        highlightItems.push({
          label: paragraph.slice(0, colonIdx).trim(),
          body: paragraph.slice(colonIdx + 1).trim(),
        });
      } else {
        narrativeBlocks.push(paragraph);
      }
    });

    return (
      <div className="space-y-4">
        {narrativeBlocks.length > 0 && (
          <div className="space-y-3 text-sm sm:text-[15.5px] leading-[1.75] text-stone-700">
            {narrativeBlocks.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        )}

        {highlightItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {highlightItems.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#FAF6F0]/90 border border-amber-900/12 p-3.5 sm:p-4 hover:border-amber-400/70 transition-colors"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: secondaryColor }}
                  />
                  <h3
                    className="text-xs sm:text-sm font-bold tracking-wide"
                    style={{ color: primaryColor }}
                  >
                    {item.label}
                  </h3>
                </div>
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-stone-600 pl-3.5">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      aria-labelledby="about-htky-heading"
      className="relative w-full py-9 sm:py-12 px-4 sm:px-6 lg:px-8 pb-16 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top text-stone-900 antialiased selection:bg-[#FEF3C7] selection:text-[#900000]"
      style={{ fontFamily: APP_FONTS?.body }}
    >
      {/* Gentle Warm-Ivory Veil preserving the background motif */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/90 via-[#FAF4E8]/88 to-[#F6EDE0]/92 pointer-events-none"
      />

      <div className="w-full max-w-7xl mx-auto relative z-10 space-y-7 sm:space-y-9">
        {/* Compact Heritage Header */}
        <header className="text-center max-w-3xl mx-auto">
          <span
            className="inline-block text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] mb-1.5"
            style={{ color: "#855300" }}
          >
            Heritage & Devotion
          </span>

          <h1
            id="about-htky-heading"
            className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[0.04em] uppercase leading-tight"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            About Hindu Temple of Kentucky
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

        {/* Alternating Horizontal Sanctum Showcase Rows */}
        <div className="space-y-6">
          {templeData.map((item, index) => {
            const isReversed = index % 2 === 1;

            return (
              <article
                key={item.id || index}
                className="group rounded-3xl border border-amber-900/15 bg-gradient-to-br from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_8px_28px_-10px_rgba(126,0,0,0.11)] hover:border-amber-400/75 transition-all duration-200 overflow-hidden"
              >
                {/* Top Heritage Maroon & Saffron Accent Spine */}
                <span
                  aria-hidden="true"
                  className="h-1 w-full block"
                  style={{
                    background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
                  }}
                />

                <div className="p-5 sm:p-7 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                  {/* Framed Sanctum Portrait (Alternates Left / Right on Desktop) */}
                  <div
                    className={`lg:col-span-4 ${
                      isReversed ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <div className="relative rounded-2xl p-1.5 bg-gradient-to-br from-[#FEF3C7] via-[#F59E0B]/40 to-[#E9D8BA]/75 shadow-sm">
                      <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#FFFBF2] ring-1 ring-white">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-stone-400">
                            No Image
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Wide Editorial Copy & Offering Grid */}
                  <div
                    className={`lg:col-span-8 space-y-3.5 ${
                      isReversed ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-block text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-900 bg-[#FEF3C7] border border-amber-300/80 px-3 py-0.5 rounded-full">
                        {String(index + 1).padStart(2, "0")} · Temple Pillar
                      </span>
                    </div>

                    <div>
                      <h2
                        className="text-xl sm:text-2xl lg:text-[26px] font-bold uppercase tracking-wide"
                        style={{
                          color: primaryColor,
                          fontFamily: APP_FONTS?.heading,
                        }}
                      >
                        {item.title}
                      </h2>
                      <div
                        aria-hidden="true"
                        className="w-12 h-[2px] rounded-full mt-2"
                        style={{ backgroundColor: secondaryColor }}
                      />
                    </div>

                    {renderEditorialContent(item.description)}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
