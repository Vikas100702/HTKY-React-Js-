/**
 * @file src/pages/About/AboutPriest.jsx
 * @description Compact, respectful Heritage Maroon & Warm Saffron Gold UI for Temple Priests.
 * Preserves the temple pattern background with a warm-ivory veil, frames priest portraits
 * with `object-top` alignment, and displays clickable phone badges, spoken languages,
 * and clean biography paragraphs from `useGetAboutPriest`.
 */

import { Phone, Languages, Sparkles, AlertCircle, User } from "lucide-react";
import { useGetAboutPriest } from "../../hooks/queries/About/useGetAboutPriest";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

export const AboutPriest = () => {
  const { data: priests, isLoading, isError, refetch } = useGetAboutPriest();

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  // 1. Loading State: Matched Horizontal Priest Skeletons
  if (isLoading) {
    return (
      <section
        className="relative w-full py-10 sm:py-12 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top"
        aria-busy="true"
        aria-label="Loading priest details"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
        />
        <div className="w-full max-w-7xl mx-auto relative z-10 space-y-6 animate-pulse">
          <div className="flex flex-col items-center mb-8 space-y-2.5">
            <div className="h-3 w-36 bg-amber-200/80 rounded-full" />
            <div className="h-8 w-72 bg-amber-900/15 rounded-xl" />
            <div className="h-1.5 w-24 bg-amber-300/60 rounded-full" />
          </div>

          {[1, 2].map((i) => (
            <div
              key={i}
              className="rounded-3xl border border-[#E9D8BA]/85 bg-[#FFFDF9] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start shadow-xs"
            >
              <div className="md:col-span-4 lg:col-span-3 h-72 rounded-2xl bg-amber-100/75" />
              <div className="md:col-span-8 lg:col-span-9 space-y-4 py-1">
                <div className="h-7 w-56 rounded-lg bg-amber-900/15" />
                <div className="flex gap-3">
                  <div className="h-8 w-36 rounded-full bg-amber-100/80" />
                  <div className="h-8 w-44 rounded-full bg-amber-100/80" />
                </div>
                <div className="space-y-2.5 pt-2">
                  <div className="h-3.5 w-full rounded bg-stone-200/80" />
                  <div className="h-3.5 w-11/12 rounded bg-stone-200/80" />
                  <div className="h-3.5 w-4/5 rounded bg-stone-200/80" />
                </div>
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
            Unable to Load Priest Details
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            Priest profiles could not be retrieved right now. Please try again.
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
  if (!priests || priests.length === 0) {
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
            Priest Details Unavailable
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            Information about our temple priests is currently being updated.
            Please check back shortly.
          </p>
        </div>
      </section>
    );
  }

  // 4. Main Heritage Render
  return (
    <section
      aria-labelledby="about-priests-heading"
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
            Vedic Guidance & Seva
          </span>

          <h1
            id="about-priests-heading"
            className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[0.04em] uppercase leading-tight"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            Our Respected Priests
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

        {/* Priest Profile Cards */}
        <div className="space-y-6">
          {priests.map((priest, index) => {
            const paragraphs = String(priest.description || "")
              .split("\n")
              .map((p) => p.trim())
              .filter(Boolean);

            const cleanPhoneHref = priest.phone
              ? `tel:${String(priest.phone).replace(/[^0-9+]/g, "")}`
              : null;

            return (
              <article
                key={priest.id || index}
                className="group rounded-3xl border border-[#E9D8BA]/90 bg-gradient-to-br from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_8px_28px_-10px_rgba(126,0,0,0.11)] hover:border-amber-400/80 transition-all duration-200 overflow-hidden"
              >
                {/* Top Heritage Maroon & Saffron Accent Spine */}
                <span
                  aria-hidden="true"
                  className="h-1.5 w-full block"
                  style={{
                    background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
                  }}
                />

                <div className="p-5 sm:p-7 lg:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">
                  {/* Left: Framed Portrait */}
                  <div className="md:col-span-4 lg:col-span-3">
                    <div className="rounded-2xl p-1.5 bg-gradient-to-b from-[#FEF3C7] via-[#F59E0B]/40 to-[#E9D8BA]/75 shadow-sm max-w-xs mx-auto md:max-w-none">
                      <div className="aspect-[3/4] w-full rounded-xl overflow-hidden bg-[#FFFBF2] ring-1 ring-white">
                        {priest.image ? (
                          <img
                            src={priest.image}
                            alt={priest.name}
                            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-stone-400 bg-[#FAF6F0]">
                            <User className="w-10 h-10 opacity-40" />
                            <span className="text-xs font-semibold">
                              Image Not Available
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Priest Biography & Contact Metadata */}
                  <div className="md:col-span-8 lg:col-span-9 flex flex-col space-y-4">
                    <div>
                      <span className="inline-block text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-900 bg-[#FEF3C7] border border-amber-300/80 px-3 py-0.5 rounded-full mb-2">
                        Temple Acharya
                      </span>

                      <h2
                        className="text-2xl sm:text-3xl font-bold tracking-tight"
                        style={{
                          color: primaryColor,
                          fontFamily: APP_FONTS?.heading,
                        }}
                      >
                        {priest.name}
                      </h2>

                      <div
                        aria-hidden="true"
                        className="w-12 h-[2px] rounded-full mt-2"
                        style={{ backgroundColor: secondaryColor }}
                      />
                    </div>

                    {/* Phone & Spoken Languages Chips */}
                    {(priest.phone || priest.spokenLanguages) && (
                      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                        {priest.phone && (
                          <a
                            href={cleanPhoneHref}
                            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF6F0] hover:bg-[#FEF3C7]/80 border border-amber-900/15 text-xs sm:text-sm font-bold text-stone-800 tabular-nums transition-colors"
                          >
                            <Phone
                              className="w-3.5 h-3.5 shrink-0"
                              style={{ color: primaryColor }}
                              aria-hidden="true"
                            />
                            <span>{priest.phone}</span>
                          </a>
                        )}

                        {priest.spokenLanguages && (
                          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FEF3C7]/75 border border-amber-300/80 text-xs sm:text-sm font-bold text-amber-950">
                            <Languages
                              className="w-3.5 h-3.5 text-[#B45309] shrink-0"
                              aria-hidden="true"
                            />
                            <span>{priest.spokenLanguages}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Biography Paragraphs */}
                    {paragraphs.length > 0 && (
                      <div className="pt-2 border-t border-amber-900/10 space-y-3 text-sm sm:text-[15.5px] leading-[1.75] text-stone-700">
                        {paragraphs.map((paragraph, idx) => (
                          <p key={idx}>{paragraph}</p>
                        ))}
                      </div>
                    )}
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
