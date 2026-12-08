/**
 * @file src/pages/About/AboutShirdiSaiSatsang.jsx
 * @description Heritage Maroon & Warm Saffron Gold UI for Shirdi Sai Satsang.
 * Consumes `useGetAboutShirdiSaiSatsang` and renders a balanced hero portrait with
 * caption footer, structured Puja Schedule card with plain-text venue label,
 * About & Purpose split cards, and a 2-column Mission & Objectives grid.
 */

import {
  Calendar,
  MapPin,
  BookOpen,
  Heart,
  Target,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { useGetAboutShirdiSaiSatsang } from "../../hooks/queries/About/useGetAboutShirdiSaiSatsang";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

export const AboutShirdiSaiSatsang = () => {
  const { data, isLoading, isError, refetch } = useGetAboutShirdiSaiSatsang();
  const primaryColor = APP_COLORS?.primary || "#900000";

  // 1. Loading State: Matched Hero + Cards Skeleton
  if (isLoading) {
    return (
      <section
        className="relative w-full py-8 sm:py-10 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top"
        aria-busy="true"
        aria-label="Loading Shirdi Sai Satsang details"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
        />
        <div className="w-full max-w-7xl mx-auto relative z-10 space-y-5 animate-pulse">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 h-80 sm:h-96 rounded-2xl bg-amber-100/75 border border-amber-900/15" />
            <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="h-5 w-36 rounded-full bg-amber-200/80" />
                <div className="h-10 w-72 rounded-xl bg-amber-900/15" />
                <div className="h-4 w-80 rounded bg-stone-200/80" />
              </div>
              <div className="h-56 rounded-2xl bg-[#FFFDF9] border border-amber-900/15 p-5 space-y-3">
                <div className="h-5 w-40 rounded bg-amber-900/15" />
                <div className="h-3.5 w-64 rounded bg-stone-200/80" />
                <div className="h-10 w-full rounded-xl bg-amber-50" />
                <div className="h-10 w-full rounded-xl bg-amber-50" />
                <div className="h-10 w-full rounded-xl bg-amber-50" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="h-40 rounded-2xl bg-[#FFFDF9] border border-amber-900/15" />
            <div className="h-40 rounded-2xl bg-[#FFFDF9] border border-amber-900/15" />
          </div>

          <div className="h-44 rounded-2xl bg-[#FFFDF9] border border-amber-900/15" />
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
            Unable to Load Satsang Details
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            Shirdi Sai Satsang details could not be retrieved right now. Please
            try again.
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
  if (!data) {
    return (
      <section className="relative w-full min-h-[60vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
        />
        <div className="max-w-md mx-auto relative z-10 bg-white rounded-2xl border border-amber-900/15 px-7 py-9 text-center shadow-sm">
          <p className="text-base font-semibold text-stone-700">
            Shirdi Sai Satsang details are currently unavailable.
          </p>
        </div>
      </section>
    );
  }

  const { headerInfo, aboutSection, purposeSection, missionSection } = data;

  return (
    <section
      aria-labelledby="shirdi-sai-satsang-heading"
      className="relative w-full py-7 sm:py-9 lg:py-10 px-4 sm:px-6 lg:px-8 pb-14 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-cover bg-top text-stone-900 antialiased selection:bg-[#FEF3C7] selection:text-[#900000]"
      style={{ fontFamily: APP_FONTS?.body }}
    >
      {/* Gentle Warm-Ivory Veil preserving the background motif */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
      />

      <div className="w-full max-w-7xl mx-auto relative z-10 space-y-5">
        {/* 1. HERO ROW: Framed Sacred Portrait + Title & Puja Schedule */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
          {/* Left 5 Cols: Sacred Portrait Card with Heritage Caption Footer */}
          <div className="lg:col-span-5 flex">
            <figure className="w-full rounded-2xl border border-[#E9D8BA] bg-[#3E1608] shadow-[0_10px_28px_-10px_rgba(92,0,0,0.22)] overflow-hidden flex flex-col justify-between group">
              <div className="relative flex-1 min-h-[280px] sm:min-h-[330px] overflow-hidden bg-[#2C0E04]">
                {headerInfo?.image ? (
                  <img
                    src={headerInfo.image}
                    alt={headerInfo?.imageCaption || headerInfo?.title}
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-amber-200/70 text-sm font-medium">
                    Shri Shirdi Sai Baba
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#3E1608] via-[#3E1608]/55 to-transparent pointer-events-none"
                />
              </div>

              <figcaption
                className="px-4 py-2.5 bg-gradient-to-r from-[#461808] via-[#591F0B] to-[#461808] border-t border-amber-400/25 flex items-center justify-center gap-2.5 text-center text-xs sm:text-[13px] font-semibold tracking-wide text-[#FDE68A]"
                style={{ fontFamily: APP_FONTS?.heading }}
              >
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rotate-45 bg-[#F59E0B] shrink-0"
                />
                <span>
                  {headerInfo?.imageCaption || "Shri Shirdi Sai Baba"}
                </span>
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rotate-45 bg-[#F59E0B] shrink-0"
                />
              </figcaption>
            </figure>
          </div>

          {/* Right 7 Cols: Gathering Header + Structured Puja Schedule Card */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            <header className="space-y-1.5">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7]/90 border border-amber-300/80 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.14em]"
                style={{ color: "#855300" }}
              >
                <Sparkles
                  className="w-3 h-3 text-[#B45309]"
                  aria-hidden="true"
                />
                <span>{headerInfo?.eyebrow || "Divine Gatherings"}</span>
              </span>

              <h1
                id="shirdi-sai-satsang-heading"
                className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.12]"
                style={{
                  color: primaryColor,
                  fontFamily: APP_FONTS?.heading,
                }}
              >
                {headerInfo?.title}
              </h1>

              {headerInfo?.subtitle && (
                <p className="text-xs sm:text-sm text-stone-600 font-medium">
                  {headerInfo.subtitle}
                </p>
              )}
            </header>

            {/* Puja Schedule Card */}
            <div className="rounded-2xl border border-[#E9D8BA]/90 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] p-5 sm:p-6 shadow-[0_6px_22px_-8px_rgba(126,0,0,0.09)] space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2
                    className="text-lg sm:text-xl font-bold flex items-center gap-2"
                    style={{
                      color: primaryColor,
                      fontFamily: APP_FONTS?.heading,
                    }}
                  >
                    <Calendar
                      className="w-4 h-4 text-[#B45309] shrink-0"
                      aria-hidden="true"
                    />
                    <span>Puja Schedule</span>
                  </h2>
                  {headerInfo?.scheduleNote && (
                    <p className="text-xs text-stone-500 font-medium mt-0.5">
                      {headerInfo.scheduleNote}
                    </p>
                  )}
                </div>

                <span className="text-[11px] font-semibold text-stone-600 bg-[#FAF6F0] border border-[#E9D8BA] px-2.5 py-1 rounded-full">
                  {headerInfo?.scheduleTag || "Illustrative schedule"}
                </span>
              </div>

              {headerInfo?.venue && (
                <p className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-medium text-stone-700">
                  <MapPin
                    className="w-3.5 h-3.5 text-[#B45309] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    <strong
                      className="font-bold"
                      style={{ color: primaryColor }}
                    >
                      Venue:
                    </strong>{" "}
                    {headerInfo.venue}
                  </span>
                </p>
              )}

              {/* Schedule Rows */}
              <ul className="rounded-xl border border-[#E9D8BA]/80 bg-white divide-y divide-[#E9D8BA]/60 overflow-hidden">
                {headerInfo?.schedule?.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-3.5 sm:gap-5 px-3.5 py-2.5 hover:bg-[#FFFBF2] transition-colors"
                  >
                    <span
                      className="inline-flex items-center justify-center min-w-[78px] px-2.5 py-1 rounded-lg bg-[#FEF3C7]/85 border border-amber-300/70 text-[11px] sm:text-xs font-extrabold tabular-nums shrink-0"
                      style={{ color: primaryColor }}
                    >
                      {item.time}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-stone-800">
                      {item.activity}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* 2. ABOUT & PURPOSE SPLIT ROW */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {aboutSection && (
            <article className="rounded-2xl border border-[#E9D8BA]/90 bg-gradient-to-b from-[#FFFDF9] to-white p-5 sm:p-6 shadow-[0_4px_18px_-6px_rgba(126,0,0,0.07)] hover:border-amber-400/75 transition-colors flex flex-col">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-8 h-8 rounded-lg bg-[#FEF3C7]/85 border border-amber-300/80 flex items-center justify-center text-[#B45309] shrink-0">
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                </span>
                <h2
                  className="text-xl sm:text-2xl font-bold"
                  style={{
                    color: primaryColor,
                    fontFamily: APP_FONTS?.heading,
                  }}
                >
                  {aboutSection.title}
                </h2>
              </div>
              <p className="text-xs sm:text-sm md:text-[15px] text-stone-700 leading-relaxed font-medium">
                {aboutSection.content}
              </p>
            </article>
          )}

          {purposeSection && (
            <article className="rounded-2xl border border-[#E9D8BA]/90 bg-gradient-to-b from-[#FFFDF9] to-white p-5 sm:p-6 shadow-[0_4px_18px_-6px_rgba(126,0,0,0.07)] hover:border-amber-400/75 transition-colors flex flex-col">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-8 h-8 rounded-lg bg-[#FEF3C7]/85 border border-amber-300/80 flex items-center justify-center text-[#B45309] shrink-0">
                  <Heart className="w-4 h-4" aria-hidden="true" />
                </span>
                <h2
                  className="text-xl sm:text-2xl font-bold"
                  style={{
                    color: primaryColor,
                    fontFamily: APP_FONTS?.heading,
                  }}
                >
                  {purposeSection.title}
                </h2>
              </div>
              <p className="text-xs sm:text-sm md:text-[15px] text-stone-700 leading-relaxed font-medium">
                {purposeSection.content}
              </p>
            </article>
          )}
        </div>

        {/* 3. MISSION & OBJECTIVES CARD */}
        {missionSection && (
          <article className="rounded-2xl border border-[#E9D8BA]/90 bg-gradient-to-b from-[#FFFDF9] to-white p-5 sm:p-6 lg:p-7 shadow-[0_6px_22px_-8px_rgba(126,0,0,0.08)]">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-8 h-8 rounded-lg bg-[#FEF3C7]/85 border border-amber-300/80 flex items-center justify-center text-[#B45309] shrink-0">
                <Target className="w-4 h-4" aria-hidden="true" />
              </span>
              <h2
                className="text-xl sm:text-2xl font-bold"
                style={{
                  color: primaryColor,
                  fontFamily: APP_FONTS?.heading,
                }}
              >
                {missionSection.title}
              </h2>
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
              {missionSection.points?.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FAF6F0]/75 border border-amber-900/10"
                >
                  <span
                    className="w-6 h-6 rounded-full bg-[#FEF3C7] border border-amber-400/80 flex items-center justify-center text-xs font-extrabold shrink-0"
                    style={{ color: primaryColor }}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm text-stone-800 font-medium leading-snug">
                    {point}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        )}
      </div>
    </section>
  );
};
