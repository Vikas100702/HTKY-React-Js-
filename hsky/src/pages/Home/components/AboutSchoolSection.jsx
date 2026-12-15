import { useState } from "react";
import { AlertCircle, Sparkles } from "lucide-react";
import { useGetAboutSchool } from "@/hooks/queries/Home/useGetAboutSchool";
import { APP_COLORS } from "@/constants/appColors";
import { APP_FONTS, APP_STRINGS } from "@/constants/appTheme";
import patternBg from "@/assets/pattern-bg.jpg";

const SECTION_PATTERN_STYLE = Object.freeze({
  backgroundImage: `url(${patternBg})`,
  fontFamily: APP_FONTS.body,
});

/**
 * Pure presentational skeleton matching the Alternating Horizontal Editorial Showcase geometry.
 *
 * @returns {JSX.Element}
 */
const AboutSchoolSkeleton = () => {
  return (
    <section
      className="relative w-full py-10 sm:py-12 px-4 sm:px-6 lg:px-8 bg-repeat bg-top"
      style={SECTION_PATTERN_STYLE}
      aria-busy="true"
      aria-label="Loading school overview"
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
              <div className="h-5 w-32 rounded-full bg-amber-200/70" />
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
};

/**
 * Pure presentational fallback when HSKY overview data fails to load.
 *
 * @param {{ onRetry?: () => void }} props
 * @returns {JSX.Element}
 */
const AboutSchoolFallback = ({ onRetry }) => {
  return (
    <section
      className="relative w-full min-h-[60vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-repeat bg-top"
      style={SECTION_PATTERN_STYLE}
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
        <h2
          className="text-lg font-bold"
          style={{ color: APP_COLORS.primary, fontFamily: APP_FONTS.heading }}
        >
          Unable to Load School Details
        </h2>
        <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
          We couldn't retrieve the {APP_STRINGS.schoolName} overview right now.
          Please try again.
        </p>
        {typeof onRetry === "function" && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-white text-xs font-bold uppercase tracking-wider transition-opacity hover:opacity-95 cursor-pointer"
            style={{ backgroundColor: APP_COLORS.primary }}
          >
            Try Again
          </button>
        )}
      </div>
    </section>
  );
};

/**
 * HSKY Home Page Alternating Horizontal Editorial Showcase section.
 *
 * @returns {JSX.Element}
 */
export const AboutSchoolSection = () => {
  const {
    data: pillars = [],
    isLoading,
    isError,
    refetch,
  } = useGetAboutSchool();
  const [failedImages, setFailedImages] = useState({});

  const handleImageError = (id) => {
    if (!id) return;
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  if (isLoading) {
    return <AboutSchoolSkeleton />;
  }

  if (isError) {
    return <AboutSchoolFallback onRetry={() => refetch()} />;
  }

  if (!Array.isArray(pillars) || pillars.length === 0) {
    return (
      <section
        className="relative w-full min-h-[60vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-repeat bg-top"
        style={SECTION_PATTERN_STYLE}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/90 via-[#FAF4E8]/88 to-[#F6EDE0]/92 pointer-events-none"
        />
        <div className="max-w-lg mx-auto relative z-10 bg-white rounded-2xl border border-amber-900/15 px-8 py-10 text-center shadow-sm">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#FEF3C7]/80 border border-amber-300/80 flex items-center justify-center text-[#900000]">
            <Sparkles className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2
            className="text-lg font-bold"
            style={{ color: APP_COLORS.primary, fontFamily: APP_FONTS.heading }}
          >
            School Details Unavailable
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            About information for {APP_STRINGS.schoolName} is currently being
            updated. Please check back shortly.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="about-hsky-heading"
      className="relative w-full py-9 sm:py-12 px-4 sm:px-6 lg:px-8 pb-16 bg-repeat bg-top text-stone-900 antialiased selection:bg-[#FEF3C7] selection:text-[#900000]"
      style={SECTION_PATTERN_STYLE}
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
            id="about-hsky-heading"
            className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[0.04em] uppercase leading-tight"
            style={{
              color: APP_COLORS.primary,
              fontFamily: APP_FONTS.heading,
            }}
          >
            About {APP_STRINGS.schoolName}
          </h1>

          <div
            className="mt-3 flex items-center justify-center gap-2.5"
            aria-hidden="true"
          >
            <span className="h-[1.5px] w-12 sm:w-16 bg-gradient-to-r from-transparent to-[#F59E0B]" />
            <span
              className="h-2 w-2 rotate-45 ring-2 ring-[#FEF3C7]"
              style={{ backgroundColor: APP_COLORS.secondary }}
            />
            <span className="h-[1.5px] w-12 sm:w-16 bg-gradient-to-l from-transparent to-[#F59E0B]" />
          </div>
        </header>

        {/* Alternating Horizontal Sanctum Showcase Rows */}
        <div className="space-y-6">
          {pillars.map((item, index) => {
            const isReversed = index % 2 === 1;
            const hasHighlights =
              Array.isArray(item.highlights) && item.highlights.length > 0;
            const showImage = Boolean(item.imageUrl && !failedImages[item.id]);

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
                    background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 50%, ${APP_COLORS.primary} 100%)`,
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
                      <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#FFFBF2] ring-1 ring-white flex items-center justify-center">
                        {showImage ? (
                          <img
                            src={item.imageUrl}
                            alt={item.imageAlt || item.title}
                            onError={() => handleImageError(item.id)}
                            className="w-full h-full object-contain p-2 transition-transform duration-500 group-hover:scale-105 select-none"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <span
                            className="text-xs font-bold uppercase tracking-widest text-stone-400"
                            style={{ fontFamily: APP_FONTS.heading }}
                          >
                            {APP_STRINGS.schoolShortName}
                          </span>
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
                        {String(index + 1).padStart(2, "0")} · School Pillar
                      </span>
                    </div>

                    <div>
                      <h2
                        className="text-xl sm:text-2xl lg:text-[26px] font-bold uppercase tracking-wide"
                        style={{
                          color: APP_COLORS.primary,
                          fontFamily: APP_FONTS.heading,
                        }}
                      >
                        {item.title}
                      </h2>
                      <div
                        aria-hidden="true"
                        className="w-12 h-[2px] rounded-full mt-2"
                        style={{ backgroundColor: APP_COLORS.secondary }}
                      />
                    </div>

                    <div className="space-y-4">
                      <p className="text-sm sm:text-[15.5px] leading-[1.75] text-stone-700">
                        {item.description}
                      </p>

                      {hasHighlights && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                          {item.highlights.map((highlight) => (
                            <div
                              key={highlight.id}
                              className="rounded-xl bg-[#FAF6F0]/90 border border-amber-900/12 p-3.5 sm:p-4 hover:border-amber-400/70 transition-colors"
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <span
                                  aria-hidden="true"
                                  className="w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{
                                    backgroundColor: APP_COLORS.secondary,
                                  }}
                                />
                                <h3
                                  className="text-xs sm:text-sm font-bold tracking-wide"
                                  style={{ color: APP_COLORS.primary }}
                                >
                                  {highlight.label}
                                </h3>
                              </div>
                              <p className="text-xs sm:text-[13.5px] leading-relaxed text-stone-600 pl-3.5">
                                {highlight.detail}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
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
