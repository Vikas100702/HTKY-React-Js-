/**
 * @file hsky/src/pages/Home/components/SchoolSessionSection.jsx
 * @description Split Editorial Showcase UI for HSKY Class Registration (`sessionSettings`),
 * pairing a framed warm-ivory Heritage Medallion Stage (circular diya artwork inside
 * concentric gold rings) on the left with the Heritage Maroon heading, decorative border,
 * compact fee breakdown cards, and registration CTA on the right.
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { useGetSchoolSession } from "@/hooks/queries/Home/useGetSchoolSession";
import { APP_COLORS } from "@/constants/appColors";
import { APP_ELEVATION, APP_FONTS, APP_STRINGS } from "@/constants/appTheme";
import borderImg from "@/assets/border.png";
import patternBg from "@/assets/pattern-bg.jpg";

const SECTION_BG_STYLE = Object.freeze({
  background: "linear-gradient(180deg, #FFFDF9 0%, #FAF3E8 50%, #FFFDF9 100%)",
  color: APP_COLORS.textPrimary,
  fontFamily: APP_FONTS.body,
});

const MEDALLION_STAGE_PATTERN_STYLE = Object.freeze({
  backgroundImage: `url(${patternBg})`,
});

/**
 * Pure presentational skeleton matching the framed circular medallion + editorial layout.
 *
 * @returns {JSX.Element}
 */
const SchoolSessionSkeleton = () => {
  return (
    <section
      aria-busy="true"
      aria-label="Loading school registration session"
      className="w-full py-10 sm:py-12 border-t border-amber-900/15"
      style={{ backgroundColor: APP_COLORS.surfaceIvory }}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="animate-pulse grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-4">
            <div className="rounded-3xl border border-amber-900/10 bg-white/80 p-6 flex items-center justify-center">
              <div className="h-56 w-56 sm:h-60 sm:w-60 bg-amber-900/10 rounded-full" />
            </div>
          </div>
          <div className="lg:col-span-8 space-y-4">
            <div className="h-4 w-36 bg-amber-900/10 rounded-full" />
            <div className="h-9 bg-amber-900/15 rounded w-3/4" />
            <div className="h-20 bg-amber-900/10 rounded-xl w-full" />
            <div className="h-20 bg-amber-900/10 rounded-xl w-full" />
            <div className="h-11 w-56 bg-amber-900/15 rounded-lg pt-2" />
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * Pure presentational fallback when session settings fail to load.
 *
 * @param {{ onRetry?: () => void }} props
 * @returns {JSX.Element}
 */
const SchoolSessionFallback = ({ onRetry }) => {
  return (
    <section
      role="alert"
      className="w-full py-10 px-4 sm:px-6 lg:px-10 border-t border-amber-900/15"
      style={SECTION_BG_STYLE}
    >
      <div className="max-w-lg mx-auto rounded-2xl border border-[#900000]/20 bg-white px-6 py-8 text-center shadow-xs">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#FDF2F2] border border-[#900000]/20 text-[#900000]">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2
          className="text-lg font-bold"
          style={{ color: APP_COLORS.primary, fontFamily: APP_FONTS.heading }}
        >
          Unable to Load Class Registration Details
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-stone-600 leading-relaxed">
          We couldn't retrieve the active {APP_STRINGS.schoolShortName}{" "}
          registration session right now. Please try again.
        </p>
        {typeof onRetry === "function" && (
          <button
            type="button"
            onClick={onRetry}
            className={`mt-4 inline-flex items-center gap-1.5 rounded-lg px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition-opacity hover:opacity-95 cursor-pointer ${APP_ELEVATION.focusRingClass}`}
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
 * HSKY Home Page Class Registration section (`2026-27 School Year`) with a
 * framed warm-ivory circular medallion stage on the left and fee breakdown + CTA on the right.
 *
 * @returns {JSX.Element|null}
 */
export const SchoolSessionSection = () => {
  const navigate = useNavigate();
  const {
    data: sessionData,
    isLoading,
    isError,
    refetch,
  } = useGetSchoolSession();
  const [hasArtworkError, setHasArtworkError] = useState(false);

  if (isLoading) {
    return <SchoolSessionSkeleton />;
  }

  if (isError) {
    return <SchoolSessionFallback onRetry={() => refetch()} />;
  }

  if (!sessionData) {
    return null;
  }

  const {
    sessionTitle,
    sessionYear,
    sessionSubtitle,
    imageUrl,
    feeGroups,
    ctaLabel,
    ctaPath,
  } = sessionData;

  const showArtwork = Boolean(imageUrl && !hasArtworkError);

  return (
    <section
      aria-labelledby="hsky-school-session-heading"
      className="w-full py-10 sm:py-12 border-t border-amber-900/15"
      style={SECTION_BG_STYLE}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Framed Heritage Medallion Stage (Eliminates Empty Side Whitespace) */}
          <div className="lg:col-span-4 flex items-center justify-center">
            <div className="relative group w-full max-w-sm lg:max-w-none overflow-hidden rounded-3xl border border-amber-900/15 bg-gradient-to-br from-[#FFFDF9] via-[#FFFBF2] to-[#FEF3C7]/60 p-6 sm:p-7 shadow-[0_12px_32px_-12px_rgba(126,0,0,0.16)]">
              {/* Subtle Heritage Pattern Backdrop inside the Card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-repeat bg-center opacity-[0.07]"
                style={MEDALLION_STAGE_PATTERN_STYLE}
              />

              {/* Top Heritage Maroon & Saffron Accent Bar */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 block"
                style={{
                  background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 50%, ${APP_COLORS.primary} 100%)`,
                }}
              />

              {/* Concentric Gold Halo + Circular Artwork Medallion */}
              <div className="relative z-10 flex items-center justify-center">
                <div
                  className="rounded-full border border-dashed p-2.5 transition-transform duration-300 group-hover:scale-[1.02]"
                  style={{ borderColor: "rgba(217, 119, 6, 0.45)" }}
                >
                  <div
                    className="relative flex h-56 w-56 sm:h-60 sm:w-60 xl:h-64 xl:w-64 items-center justify-center overflow-hidden rounded-full border-[3px] bg-white p-1.5 shadow-[0_12px_28px_-8px_rgba(126,0,0,0.25)]"
                    style={{ borderColor: APP_COLORS.secondary }}
                  >
                    {showArtwork ? (
                      <img
                        src={imageUrl}
                        alt={sessionTitle || "HSKY School Session"}
                        onError={() => setHasArtworkError(true)}
                        className="h-full w-full rounded-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105 select-none"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#FAF6F0] px-6 text-center">
                        <span
                          className="text-2xl font-bold"
                          style={{
                            color: APP_COLORS.primary,
                            fontFamily: APP_FONTS.heading,
                          }}
                        >
                          {APP_STRINGS.schoolShortName}
                        </span>
                        <span className="mt-1 text-xs font-bold uppercase tracking-widest text-amber-800">
                          {sessionYear || sessionTitle}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Heritage Content, Fee Breakdown & CTA */}
          <div className="lg:col-span-8 flex flex-col justify-center space-y-4">
            <div className="text-center lg:text-left">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-[#FEF3C7]/80 px-3 py-0.5 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.16em] mb-2"
                style={{ color: APP_COLORS.primary }}
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>
                  {sessionYear
                    ? `Class Registration • ${sessionYear}`
                    : "Class Registration Open"}
                </span>
              </span>

              <h2
                id="hsky-school-session-heading"
                className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-tight"
                style={{
                  color: APP_COLORS.primary,
                  fontFamily: APP_FONTS.heading,
                }}
              >
                {sessionTitle}
              </h2>

              {sessionSubtitle && (
                <p className="mt-1 text-xs sm:text-sm text-stone-600">
                  {sessionSubtitle}
                </p>
              )}

              <div className="mt-2.5 flex justify-center lg:justify-start">
                <img
                  src={borderImg}
                  alt=""
                  aria-hidden="true"
                  className="w-44 sm:w-56 h-auto opacity-80 pointer-events-none select-none"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            {/* Structured Fee Cards */}
            {Array.isArray(feeGroups) && feeGroups.length > 0 && (
              <div className="space-y-2.5">
                {feeGroups.map((group) => {
                  const hasDetails =
                    Array.isArray(group.details) && group.details.length > 0;

                  return (
                    <div
                      key={group.id}
                      className="rounded-xl border border-amber-900/15 bg-white/95 px-4 py-3 shadow-2xs transition-colors duration-200 hover:border-amber-400/80"
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: APP_COLORS.secondary }}
                        />
                        <div className="min-w-0 flex-1">
                          <h3
                            className="text-sm sm:text-base font-bold leading-snug"
                            style={{ color: APP_COLORS.primary }}
                          >
                            {group.title}
                          </h3>

                          {hasDetails && (
                            <ul className="mt-1.5 space-y-1">
                              {group.details.map((detailLine, idx) => (
                                <li
                                  key={`${group.id}-detail-${idx}`}
                                  className="flex items-start gap-2 text-xs sm:text-sm font-medium text-stone-700 leading-relaxed"
                                >
                                  <CheckCircle2
                                    className="mt-0.5 h-4 w-4 shrink-0"
                                    style={{ color: APP_COLORS.secondaryDark }}
                                    aria-hidden="true"
                                  />
                                  <span>{detailLine}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Primary CTA Button */}
            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <button
                type="button"
                onClick={() => navigate(ctaPath)}
                className={`group inline-flex h-11 items-center justify-center gap-2 px-6 sm:px-7 rounded-lg text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-200 shadow-sm hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] cursor-pointer ${APP_ELEVATION.focusRingClass}`}
                style={{
                  backgroundColor: APP_COLORS.primary,
                  color: APP_COLORS.textInverse,
                  border: `1px solid ${APP_COLORS.secondary}`,
                }}
              >
                <span>{ctaLabel}</span>
                <ArrowRight
                  className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
