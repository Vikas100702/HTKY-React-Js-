/**
 * @file src/pages/About/AboutJainSangh.jsx
 * @description Compact, cohesive Heritage Maroon & Warm Saffron Gold UI for Jain Sangh.
 * Consumes `useGetJainSangh`, aligns with the site's `max-w-7xl` grid, preserves the
 * temple pattern background with a warm-ivory veil, and presents the sacred portrait,
 * weekly schedule, ethical vows, philosophical pillars, community programs, and contacts.
 */

import {
  Calendar,
  Sparkles,
  BookOpen,
  Compass,
  Users,
  ArrowUpRight,
  Phone,
  AlertCircle,
} from "lucide-react";
import { useGetJainSangh } from "../../hooks/queries/About/useGetAboutJainSangh";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

export const AboutJainSangh = () => {
  const { data, isLoading, isError, refetch } = useGetJainSangh();

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  // 1. Loading State: Matched Heritage Skeleton
  if (isLoading) {
    return (
      <section
        className="relative w-full py-10 sm:py-12 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top"
        aria-busy="true"
        aria-label="Loading Jain Sangh details"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
        />
        <div className="w-full max-w-7xl mx-auto relative z-10 space-y-6 animate-pulse">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 h-80 sm:h-96 rounded-2xl bg-amber-100/75 border border-amber-900/15" />
            <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="h-5 w-36 rounded-full bg-amber-200/80" />
                <div className="h-10 w-72 rounded-xl bg-amber-900/15" />
              </div>
              <div className="h-56 rounded-2xl bg-[#FFFDF9] border border-amber-900/15 p-5 space-y-3">
                <div className="h-5 w-44 rounded bg-amber-900/15" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="h-16 rounded-xl bg-amber-50" />
                  <div className="h-16 rounded-xl bg-amber-50" />
                  <div className="h-16 rounded-xl bg-amber-50" />
                  <div className="h-16 rounded-xl bg-amber-50" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-40 rounded-2xl bg-[#FFFDF9] border border-amber-900/15"
              />
            ))}
          </div>

          <div className="h-56 rounded-2xl bg-[#FFFDF9] border border-amber-900/15" />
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
            Unable to Load Jain Sangh Details
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            Jain Sangh information could not be retrieved right now. Please try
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
  if (!data) {
    return (
      <section className="relative w-full min-h-[60vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
        />
        <div className="max-w-md mx-auto relative z-10 bg-white rounded-2xl border border-amber-900/15 px-7 py-9 text-center shadow-sm">
          <p className="text-base font-semibold text-stone-700">
            Jain Sangh details are currently unavailable.
          </p>
        </div>
      </section>
    );
  }

  const { headerInfo, aboutSection, communitySection, contactSection } = data;

  // 4. Main Heritage Render
  return (
    <section
      aria-labelledby="about-jain-sangh-heading"
      className="relative w-full py-8 sm:py-11 px-4 sm:px-6 lg:px-8 pb-16 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-cover bg-top text-stone-900 antialiased selection:bg-[#FEF3C7] selection:text-[#900000]"
      style={{ fontFamily: APP_FONTS?.body }}
    >
      {/* Gentle Warm-Ivory Veil preserving the background motif */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
      />

      <div className="w-full max-w-7xl mx-auto relative z-10 space-y-6 sm:space-y-8">
        {/* 1. HERO ROW: Framed Sacred Portrait + Title & Weekly Schedule */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left 5 Cols: Sacred Portrait Card with Heritage Caption Footer */}
          <div className="lg:col-span-5 flex">
            <figure className="w-full rounded-2xl border border-[#E9D8BA] bg-[#3E1608] shadow-[0_10px_28px_-10px_rgba(92,0,0,0.22)] overflow-hidden flex flex-col justify-between group">
              <div className="relative flex-1 min-h-[280px] sm:min-h-[340px] overflow-hidden bg-[#2C0E04]">
                {headerInfo?.image ? (
                  <img
                    src={headerInfo.image}
                    alt={headerInfo?.imageCaption || "Bhagwan Mahavir Swami"}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-amber-200/70 text-sm font-medium">
                    Bhagwan Mahavir Swami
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
                  {headerInfo?.imageCaption || "Bhagwan Mahavir Swami"}
                </span>
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rotate-45 bg-[#F59E0B] shrink-0"
                />
              </figcaption>
            </figure>
          </div>

          {/* Right 7 Cols: Title & Weekly Schedule Card */}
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
                <span>Spiritual Heritage</span>
              </span>

              <h1
                id="about-jain-sangh-heading"
                className="text-3xl sm:text-4xl lg:text-[40px] font-bold tracking-tight leading-[1.14]"
                style={{
                  color: primaryColor,
                  fontFamily: APP_FONTS?.heading,
                }}
              >
                {headerInfo?.title}
              </h1>

              <div
                aria-hidden="true"
                className="w-14 h-[2px] rounded-full pt-0.5"
                style={{ backgroundColor: secondaryColor }}
              />
            </header>

            {/* Weekly Schedule & Rituals Box */}
            {headerInfo?.schedule?.length > 0 && (
              <div className="rounded-2xl border border-[#E9D8BA]/90 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] p-5 sm:p-6 shadow-[0_6px_22px_-8px_rgba(126,0,0,0.09)] space-y-3.5">
                <h2
                  className="text-base sm:text-lg font-bold flex items-center gap-2"
                  style={{
                    color: primaryColor,
                    fontFamily: APP_FONTS?.heading,
                  }}
                >
                  <Calendar
                    className="w-4 h-4 text-[#B45309] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Weekly Schedule & Rituals</span>
                </h2>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {headerInfo.schedule.map((item, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl bg-[#FAF6F0]/90 border border-[#E9D8BA]/85 hover:border-amber-400/80 p-3.5 transition-colors flex flex-col justify-center"
                    >
                      <span
                        className="text-xs sm:text-sm font-extrabold"
                        style={{ color: primaryColor }}
                      >
                        {item.label}
                      </span>
                      {item.value && (
                        <span className="text-xs sm:text-[13px] text-stone-700 font-medium mt-0.5 leading-snug">
                          {item.value}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* 2. OVERVIEW & CORE ETHICAL VOWS */}
        <div className="space-y-6">
          {aboutSection?.intro && (
            <article className="rounded-2xl border border-[#E9D8BA]/90 bg-gradient-to-b from-[#FFFDF9] to-white p-5 sm:p-6 shadow-xs overflow-hidden relative">
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1"
                style={{ backgroundColor: primaryColor }}
              />
              <p className="text-sm sm:text-base md:text-[17px] text-stone-700 leading-relaxed font-medium pl-2">
                {aboutSection.intro}
              </p>
            </article>
          )}

          {/* Core Ethical Vows Grid */}
          {aboutSection?.vows?.length > 0 && (
            <div className="space-y-3.5">
              <div className="flex items-center gap-2">
                <BookOpen
                  className="w-4 h-4 text-[#B45309]"
                  aria-hidden="true"
                />
                <h2
                  className="text-lg sm:text-xl font-bold"
                  style={{
                    color: primaryColor,
                    fontFamily: APP_FONTS?.heading,
                  }}
                >
                  Core Ethical Vows
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
                {aboutSection.vows.map((vow, idx) => (
                  <article
                    key={idx}
                    className="rounded-2xl border border-[#E9D8BA]/90 bg-gradient-to-b from-[#FFFDF9] to-white p-4 sm:p-5 shadow-2xs hover:border-amber-400/80 hover:shadow-md transition-all duration-200 flex flex-col"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span
                        className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FEF3C7] border border-amber-300/80 tabular-nums"
                        style={{ color: primaryColor }}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rotate-45"
                        style={{ backgroundColor: secondaryColor }}
                      />
                    </div>

                    <h3
                      className="text-base font-bold mb-1.5"
                      style={{
                        color: primaryColor,
                        fontFamily: APP_FONTS?.heading,
                      }}
                    >
                      {vow.bold}
                    </h3>

                    <p className="text-xs sm:text-[13px] text-stone-600 leading-relaxed font-medium">
                      {vow.text}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Philosophical Pillars Split Panel */}
          {(aboutSection?.philosophyIntro ||
            aboutSection?.philosophyPoints?.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-5 bg-gradient-to-br from-amber-900 to-amber-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col justify-center space-y-3.5 border border-amber-800/40">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-300/90">
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Foundational Wisdom</span>
                </span>
                <h2
                  className="text-xl sm:text-2xl font-bold text-amber-200"
                  style={{ fontFamily: APP_FONTS?.heading }}
                >
                  Philosophical Pillars
                </h2>
                {aboutSection.philosophyIntro && (
                  <p className="text-sm sm:text-base md:text-[17px] text-amber-100/90 leading-relaxed font-normal">
                    {aboutSection.philosophyIntro}
                  </p>
                )}
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-[#E9D8BA]/90 bg-gradient-to-b from-[#FFFDF9] to-white p-5 sm:p-7 shadow-xs flex flex-col justify-center">
                <ul className="space-y-3">
                  {aboutSection.philosophyPoints?.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 p-2.5 rounded-xl bg-[#FAF6F0]/80 border border-amber-900/10"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: primaryColor }}
                      />
                      <span className="text-xs sm:text-sm md:text-[15px] text-stone-800 font-medium leading-relaxed">
                        {point}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Additional Heritage Paragraphs */}
          {aboutSection?.paragraphs?.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {aboutSection.paragraphs.map((para, idx) => (
                <article
                  key={idx}
                  className="rounded-2xl border border-[#E9D8BA]/85 bg-[#FFFDF9]/95 p-5 sm:p-6 shadow-2xs"
                >
                  <p className="text-xs sm:text-sm md:text-[15px] text-stone-700 leading-relaxed font-medium">
                    {para}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* 3. COMMUNITY & PATHSHALA SECTION */}
        {communitySection && (
          <article className="rounded-3xl border border-[#E9D8BA]/90 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_8px_28px_-10px_rgba(126,0,0,0.1)] overflow-hidden">
            <span
              aria-hidden="true"
              className="h-1 w-full block"
              style={{
                background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
              }}
            />

            <div className="p-5 sm:p-7 lg:p-8 space-y-6">
              <div className="space-y-2 max-w-4xl">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-800">
                  <Users className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sangh Fellowship</span>
                </span>
                <h2
                  className="text-xl sm:text-2xl lg:text-[26px] font-bold"
                  style={{
                    color: primaryColor,
                    fontFamily: APP_FONTS?.heading,
                  }}
                >
                  {communitySection.title}
                </h2>
                {communitySection.intro && (
                  <p className="text-xs sm:text-sm md:text-[15px] text-stone-700 font-medium leading-relaxed">
                    {communitySection.intro}
                  </p>
                )}
                {communitySection.pathshalaIntro && (
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {communitySection.pathshalaIntro}
                  </p>
                )}
              </div>

              {/* Activities Grid */}
              {communitySection.activities?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {communitySection.activities.map((activity, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[#FAF6F0]/85 border border-[#E9D8BA] hover:border-amber-400/80 transition-colors flex items-center gap-3"
                    >
                      <span
                        className="w-7 h-7 rounded-lg bg-[#FEF3C7] border border-amber-300/80 flex items-center justify-center text-xs font-extrabold shrink-0"
                        style={{ color: primaryColor }}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-xs sm:text-sm text-stone-800 font-semibold leading-snug">
                        {activity}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Involvement CTA */}
              {communitySection.involvement?.link && (
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#FFF8EB] to-[#FEF3C7]/75 border border-amber-300/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <span className="font-bold text-stone-900 text-sm sm:text-base">
                    {communitySection.involvement.label}
                  </span>
                  <a
                    href={communitySection.involvement.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider text-white shadow-xs hover:opacity-95 transition-all shrink-0"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <span>Get Involved</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </article>
        )}

        {/* 4. POINTS OF CONTACT SECTION */}
        {contactSection?.contacts?.length > 0 && (
          <div className="rounded-2xl border border-[#E9D8BA]/90 bg-[#FFFDF9] p-5 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
              <h2
                className="text-lg sm:text-xl font-bold"
                style={{
                  color: primaryColor,
                  fontFamily: APP_FONTS?.heading,
                }}
              >
                {contactSection.title}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {contactSection.contacts.map((contact, idx) => (
                <div
                  key={idx}
                  className="p-3.5 sm:p-4 rounded-xl bg-[#FAF6F0]/85 border border-amber-900/10 flex items-center gap-3"
                >
                  <span
                    className="w-7 h-7 rounded-lg bg-[#FEF3C7] border border-amber-300/80 flex items-center justify-center shrink-0"
                    style={{ color: primaryColor }}
                  >
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-stone-800">
                    {contact}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
