import {
  AlertCircle,
  BookOpen,
  Calendar,
  Clock,
  GraduationCap,
} from "lucide-react";
import { useGetSchoolClasses } from "@/hooks/queries/Home/useGetSchoolClasses";
import { APP_COLORS } from "@/constants/appColors";
import {
  APP_ELEVATION,
  APP_FONTS,
  APP_LAYOUT,
  APP_STRINGS,
} from "@/constants/appTheme";

const SECTION_STYLE = Object.freeze({
  backgroundColor: APP_COLORS.canvas,
  color: APP_COLORS.textPrimary,
  fontFamily: APP_FONTS.body,
});

const SchoolClassesSkeleton = () => {
  return (
    <section
      aria-busy="true"
      aria-label="Loading HSKY classes schedule"
      className="w-full py-12 sm:py-16 border-t border-amber-900/15"
      style={SECTION_STYLE}
    >
      <div className={`${APP_LAYOUT.containerClass} space-y-8 animate-pulse`}>
        <div className="flex flex-col items-center space-y-2.5">
          <div className="h-3.5 w-36 rounded-full bg-amber-200/80" />
          <div className="h-9 w-64 rounded-xl bg-amber-900/15" />
          <div className="h-2 w-28 rounded-full bg-amber-300/70" />
        </div>

        <div className="rounded-2xl border border-amber-900/15 bg-white p-6 space-y-4">
          <div className="h-10 w-full rounded-xl bg-amber-900/10" />
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="h-14 w-full rounded-xl bg-stone-100" />
          ))}
        </div>
      </div>
    </section>
  );
};

const SchoolClassesFallback = ({ onRetry }) => {
  return (
    <section
      role="alert"
      className="w-full py-12 sm:py-16 border-t border-amber-900/15"
      style={SECTION_STYLE}
    >
      <div className={APP_LAYOUT.containerClass}>
        <div className="mx-auto max-w-lg rounded-2xl border border-[#900000]/20 bg-white px-6 py-8 text-center shadow-xs">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#900000]/20 bg-[#FDF2F2] text-[#900000]">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2
            className="text-lg font-bold"
            style={{ color: APP_COLORS.primary, fontFamily: APP_FONTS.heading }}
          >
            Unable to Load HSKY Classes
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-stone-600 leading-relaxed">
            We couldn't load the {APP_STRINGS.schoolShortName} class schedule
            right now. Please try again.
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
      </div>
    </section>
  );
};

export const SchoolClassesSection = () => {
  const {
    data: classesList = [],
    isLoading,
    isError,
    refetch,
  } = useGetSchoolClasses();

  if (isLoading) {
    return <SchoolClassesSkeleton />;
  }

  if (isError) {
    return <SchoolClassesFallback onRetry={() => refetch()} />;
  }

  if (!Array.isArray(classesList) || classesList.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="hsky-classes-heading"
      className="w-full py-12 sm:py-16 border-t border-amber-900/15"
      style={SECTION_STYLE}
    >
      <div className={`${APP_LAYOUT.containerClass} space-y-8`}>
        {/* Centered Heritage Header */}
        <header className="text-center max-w-3xl mx-auto">
          <span
            className="inline-block text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] mb-1.5"
            style={{ color: APP_COLORS.secondaryDark }}
          >
            Weekly Curriculum & Grades
          </span>

          <h2
            id="hsky-classes-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-tight"
            style={{
              color: APP_COLORS.primary,
              fontFamily: APP_FONTS.heading,
            }}
          >
            {APP_STRINGS.schoolShortName} Classes
          </h2>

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

        {/* Desktop & Tablet Tabular View (`md:` and up) */}
        <div
          className={`hidden md:block overflow-hidden ${APP_ELEVATION.cardClass}`}
        >
          <div className="overflow-x-auto">
            <table
              role="table"
              aria-label="HSKY Classes Schedule"
              className="w-full border-collapse text-left"
            >
              <thead>
                <tr
                  className="border-b border-amber-300/40 text-xs font-bold uppercase tracking-wider text-white"
                  style={{
                    background: `linear-gradient(90deg, ${APP_COLORS.primaryDark} 0%, ${APP_COLORS.primary} 100%)`,
                  }}
                >
                  <th scope="col" className="py-3.5 pl-6 pr-3 w-16">
                    #
                  </th>
                  <th scope="col" className="py-3.5 px-4 min-w-[190px]">
                    Class
                  </th>
                  <th scope="col" className="py-3.5 px-4 min-w-[175px]">
                    Grades
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Curriculum
                  </th>
                  <th scope="col" className="py-3.5 pl-4 pr-6 min-w-[195px]">
                    Schedule
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-amber-900/10 text-sm">
                {classesList.map((item) => (
                  <tr
                    key={item.id}
                    className="group bg-white transition-colors duration-150 hover:bg-[#FFFBF2]"
                  >
                    {/* Sequence Badge */}
                    <td className="py-4 pl-6 pr-3 align-top font-bold tabular-nums text-stone-500">
                      <span
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold"
                        style={{
                          backgroundColor: item.badgeBg,
                          color: item.badgeText,
                          border: `1px solid ${item.badgeBorder}`,
                        }}
                      >
                        {item.sequenceNumber}
                      </span>
                    </td>

                    {/* Class Name with Color Swatch */}
                    <td className="py-4 px-4 align-top">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/15"
                          style={{ backgroundColor: item.swatchColor }}
                        />
                        <span
                          className="font-bold text-stone-900 group-hover:text-[#900000] transition-colors"
                          style={{ fontFamily: APP_FONTS.heading }}
                        >
                          {item.className}
                        </span>
                      </div>
                    </td>

                    {/* Grade Pills */}
                    <td className="py-4 px-4 align-top">
                      {item.grades.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {item.grades.map((gradeLabel, idx) => (
                            <span
                              key={`${item.id}-grade-${idx}`}
                              className="inline-flex items-center rounded-md border border-amber-300/75 bg-[#FEF3C7]/70 px-2 py-0.5 text-xs font-semibold text-stone-800"
                            >
                              {gradeLabel}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-stone-400">—</span>
                      )}
                    </td>

                    {/* Curriculum Description */}
                    <td className="py-4 px-4 align-top text-xs sm:text-sm text-stone-700 leading-relaxed">
                      {item.description}
                    </td>

                    {/* Day & Timing */}
                    <td className="py-4 pl-4 pr-6 align-top whitespace-nowrap">
                      <div className="inline-flex flex-col gap-1 rounded-xl border border-amber-900/10 bg-[#FAF8F5] px-3 py-2 text-xs">
                        {item.dayLabel && (
                          <span
                            className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider"
                            style={{ color: APP_COLORS.primary }}
                          >
                            <Calendar
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{item.dayLabel}</span>
                          </span>
                        )}
                        {item.timeLabel && (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-stone-700 tabular-nums">
                            <Clock
                              className="h-3.5 w-3.5 shrink-0"
                              style={{ color: APP_COLORS.secondaryDark }}
                              aria-hidden="true"
                            />
                            <span>{item.timeLabel}</span>
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Stacked Table Cards (`< md`) */}
        <div className="space-y-3.5 md:hidden">
          {classesList.map((item) => (
            <article
              key={item.id}
              className={`${APP_ELEVATION.cardClass} overflow-hidden`}
            >
              <div
                className="h-1 w-full"
                style={{
                  background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 100%)`,
                }}
              />
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold"
                      style={{
                        backgroundColor: item.badgeBg,
                        color: item.badgeText,
                        border: `1px solid ${item.badgeBorder}`,
                      }}
                    >
                      {item.sequenceNumber}
                    </span>
                    <h3
                      className="text-base font-bold text-stone-900 truncate"
                      style={{ fontFamily: APP_FONTS.heading }}
                    >
                      {item.className}
                    </h3>
                  </div>
                </div>

                {item.grades.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <GraduationCap
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: APP_COLORS.primary }}
                      aria-hidden="true"
                    />
                    {item.grades.map((gradeLabel, idx) => (
                      <span
                        key={`${item.id}-mgrade-${idx}`}
                        className="inline-flex items-center rounded-md border border-amber-300/75 bg-[#FEF3C7]/70 px-2 py-0.5 text-[11px] font-semibold text-stone-800"
                      >
                        {gradeLabel}
                      </span>
                    ))}
                  </div>
                )}

                {item.description && (
                  <p className="flex items-start gap-2 text-xs text-stone-700 leading-relaxed">
                    <BookOpen
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: APP_COLORS.secondaryDark }}
                      aria-hidden="true"
                    />
                    <span>{item.description}</span>
                  </p>
                )}

                {item.scheduleSummary && (
                  <div className="flex items-center gap-1.5 rounded-lg bg-[#FAF8F5] border border-amber-900/10 px-3 py-1.5 text-xs font-semibold text-stone-800 tabular-nums">
                    <Clock
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: APP_COLORS.primary }}
                      aria-hidden="true"
                    />
                    <span>{item.scheduleSummary}</span>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
