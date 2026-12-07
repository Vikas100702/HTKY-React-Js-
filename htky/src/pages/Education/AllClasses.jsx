import {
  Clock,
  Mail,
  Globe,
  User,
  Phone,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import { useGetAllClasses } from "../../hooks/queries/Education/useGetAllClasses";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

export const AllClasses = () => {
  const { data, isLoading, isError } = useGetAllClasses();
  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  if (isLoading) {
    return (
      <section
        className="w-full min-h-screen py-10 sm:py-14 px-4 sm:px-6 lg:px-8"
        style={{
          background:
            "linear-gradient(180deg, #F7EFE4 0%, #FBF7F0 45%, #F6EDE0 100%)",
        }}
        aria-busy="true"
        aria-label="Loading Classes and Activities"
      >
        <div className="max-w-7xl mx-auto space-y-10">
          {/* Header Skeleton */}
          <div className="flex flex-col items-center space-y-3 animate-pulse">
            <div className="h-3 bg-amber-200/80 rounded-full w-36" />
            <div className="h-9 bg-amber-900/15 rounded-xl w-72" />
            <div className="h-3.5 bg-stone-200 rounded w-80 max-w-full" />
          </div>

          {/* Grid Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="animate-pulse rounded-2xl border border-amber-900/15 bg-[#FFFDF9] overflow-hidden shadow-xs flex flex-col h-80"
              >
                <div className="h-1.5 w-full bg-amber-300/70" />
                <div className="p-6 space-y-5 flex-1">
                  <div className="h-7 bg-amber-900/15 rounded-lg w-2/3" />
                  <div className="space-y-3">
                    <div className="h-10 bg-amber-50 rounded-xl w-full" />
                    <div className="h-12 bg-stone-100 rounded-xl w-full" />
                    <div className="h-5 bg-stone-100 rounded w-4/5" />
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <div className="h-10 bg-amber-100/70 rounded-xl w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ERROR / EMPTY STATE
  if (isError || !data || data.length === 0) {
    return (
      <section
        className="w-full min-h-[70vh] py-20 px-4 flex justify-center items-center"
        style={{
          background:
            "linear-gradient(180deg, #F7EFE4 0%, #FBF7F0 45%, #F6EDE0 100%)",
          fontFamily: APP_FONTS?.body,
        }}
      >
        <div className="p-8 rounded-2xl border border-amber-900/15 bg-[#FFFDF9] max-w-md w-full text-center shadow-[0_8px_28px_-10px_rgba(126,0,0,0.12)] space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#FEF3C7] border border-amber-300/80 text-[#900000] flex items-center justify-center mx-auto">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2
            className="text-xl font-bold"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            Schedules Coming Soon
          </h2>
          <p className="text-xs sm:text-sm font-medium text-stone-600 leading-relaxed">
            Class schedules are currently unavailable. Please check back later.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="w-full min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8 pb-20 text-stone-900 antialiased selection:bg-[#FEF3C7] selection:text-[#900000]"
      style={{
        background:
          "linear-gradient(180deg, #F7EFE4 0%, #FBF7F0 45%, #F6EDE0 100%)",
        fontFamily: APP_FONTS?.body,
      }}
      aria-labelledby="all-classes-heading"
    >
      <div className="max-w-7xl mx-auto space-y-10">
        {/* 1. Heritage Page Header */}
        <header className="text-center max-w-3xl mx-auto">
          <span
            className="inline-block text-[11px] font-extrabold uppercase tracking-[0.18em] mb-2"
            style={{ color: "#855300" }}
          >
            Education & Heritage
          </span>

          <h1
            id="all-classes-heading"
            className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            Classes & Activities
          </h1>

          {/* Sacred Ornamental Divider */}
          <div
            className="inline-flex items-center justify-center gap-2.5 mt-4"
            aria-hidden="true"
          >
            <span className="h-[1.5px] w-12 bg-gradient-to-r from-transparent to-amber-500 rounded-full" />
            <span
              className="w-2 h-2 rotate-45 border"
              style={{
                backgroundColor: secondaryColor,
                borderColor: primaryColor,
              }}
            />
            <span className="h-[1.5px] w-12 bg-gradient-to-l from-transparent to-amber-500 rounded-full" />
          </div>
        </header>

        {/* 2. Responsive Heritage Class Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {data.map((item) => (
            <article
              key={item.id}
              className="group relative rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_6px_22px_-8px_rgba(126,0,0,0.12)] hover:border-amber-500/65 hover:shadow-[0_14px_32px_-10px_rgba(126,0,0,0.2)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between overflow-hidden"
            >
              {/* Top Heritage Maroon & Saffron Accent Bar */}
              <span
                aria-hidden="true"
                className="h-1.5 w-full block"
                style={{
                  background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
                }}
              />

              {/* Upper Card Content */}
              <div className="p-5 sm:p-6 flex-1 flex flex-col">
                {/* Class Header */}
                <div className="flex items-start gap-3 pb-4 mb-4 border-b border-amber-900/10">
                  <span
                    aria-hidden="true"
                    className="h-10 w-10 rounded-xl bg-[#FEF3C7]/85 border border-amber-300/80 flex items-center justify-center shrink-0 mt-0.5"
                    style={{ color: primaryColor }}
                  >
                    <BookOpen className="w-4 h-4" />
                  </span>
                  <h2
                    className="text-xl sm:text-[22px] font-bold leading-snug"
                    style={{
                      color: primaryColor,
                      fontFamily: APP_FONTS?.heading,
                    }}
                  >
                    {item.class}
                  </h2>
                </div>

                {/* Info Rows */}
                <div className="space-y-4 text-stone-700 flex-1">
                  {/* Timings Block */}
                  {item.timings && item.timings.length > 0 && (
                    <div className="rounded-xl bg-[#FEF3C7]/45 border border-amber-300/60 p-3 flex items-start gap-2.5">
                      <Clock
                        className="w-4 h-4 mt-0.5 shrink-0"
                        style={{ color: primaryColor }}
                        aria-hidden="true"
                      />
                      <ul className="space-y-1 text-xs sm:text-[13px] font-bold text-stone-800 leading-snug">
                        {item.timings.map((time, idx) => (
                          <li key={idx}>{time}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Contacts List */}
                  {item.contactPhone && item.contactPhone.length > 0 && (
                    <div className="space-y-2">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                        <User className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Coordinators</span>
                      </span>
                      <ul className="space-y-2">
                        {item.contactPhone.map((cp, idx) => (
                          <li
                            key={idx}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF6F0] border border-amber-900/10 px-3.5 py-2.5"
                          >
                            <span className="font-bold text-stone-900 text-xs sm:text-sm">
                              {cp.contact}
                            </span>
                            <a
                              href={`tel:${cp.phoneNumber.replace(/[^0-9]/g, "")}`}
                              className="inline-flex items-center gap-1.5 text-xs font-extrabold hover:underline tabular-nums transition-colors"
                              style={{ color: primaryColor }}
                            >
                              <Phone
                                className="w-3 h-3 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{cp.phoneNumber}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Email Row */}
                  {item.email && (
                    <div className="pt-1">
                      <a
                        href={`mailto:${item.email}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#FAF6F0] hover:bg-[#FEF3C7]/60 border border-amber-900/10 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:text-[#900000] break-all transition-colors w-full"
                      >
                        <Mail
                          className="w-4 h-4 shrink-0"
                          style={{ color: primaryColor }}
                          aria-hidden="true"
                        />
                        <span>{item.email}</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer (Action Buttons) */}
              {(item.website || item.facebook) && (
                <div className="px-5 sm:px-6 py-4 bg-[#FAF6F0]/60 border-t border-amber-900/10 flex flex-wrap gap-2.5">
                  {item.website && (
                    <a
                      href={item.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[120px] h-10 inline-flex items-center justify-center gap-1.5 px-4 text-xs font-extrabold uppercase tracking-wider rounded-xl border border-amber-400/70 bg-[#FFFDF9] hover:bg-[#FEF3C7]/70 transition-all shadow-2xs"
                      style={{ color: primaryColor }}
                    >
                      <Globe
                        className="w-3.5 h-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Website</span>
                      <ExternalLink
                        className="w-3 h-3 opacity-70 shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  )}
                  {item.facebook && (
                    <a
                      href={item.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[120px] h-10 inline-flex items-center justify-center gap-1.5 px-4 text-xs font-extrabold uppercase tracking-wider rounded-xl text-white transition-all shadow-xs hover:opacity-95"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <span>Facebook</span>
                      <ExternalLink
                        className="w-3 h-3 opacity-80 shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
