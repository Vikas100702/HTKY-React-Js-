import { useMemo, useState } from "react";
import {
  CalendarDays,
  Download,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useGetSchoolCalendar } from "@/hooks/queries/About/useGetSchoolCalendar";
import { APP_COLORS } from "@/constants/appColors";
import { APP_ELEVATION, APP_FONTS, APP_LAYOUT } from "@/constants/appTheme";
import patternBg from "@/assets/pattern-bg.jpg";
import { downloadSchoolCalendarPdf } from "@/utils/schoolCalendarPdf";

const PAGE_BACKDROP_STYLE = Object.freeze({
  backgroundImage: `url(${patternBg})`,
  fontFamily: APP_FONTS.body,
});

const CalendarSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Loading school calendar"
    className="rounded-3xl border border-amber-900/15 bg-[#FFFDF9] p-5 sm:p-6 animate-pulse space-y-4 shadow-sm"
  >
    {[1, 2, 3, 4, 5, 6].map((row) => (
      <div
        key={row}
        className="grid grid-cols-1 md:grid-cols-12 gap-3 border-b border-amber-100/80 pb-3.5 last:border-b-0 last:pb-0"
      >
        <div className="md:col-span-2 h-6 w-20 rounded-full bg-amber-100/90" />
        <div className="md:col-span-2 h-6 w-24 rounded bg-stone-200/85" />
        <div className="md:col-span-5 h-6 w-full rounded bg-stone-200/75" />
        <div className="md:col-span-3 h-6 w-3/4 rounded-full bg-amber-100/70" />
      </div>
    ))}
  </div>
);

const SectionErrorCard = ({ onRetry }) => (
  <div
    role="alert"
    className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-red-200 bg-white/95 px-5 py-4 text-center sm:text-left shadow-sm"
  >
    <div>
      <p
        className="text-sm font-bold"
        style={{ color: APP_COLORS.primaryDark }}
      >
        School Calendar is temporarily unavailable.
      </p>
      <p className="text-xs text-stone-600 mt-0.5">
        Please check your connection and try again.
      </p>
    </div>
    <button
      type="button"
      onClick={onRetry}
      className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer ${APP_ELEVATION.focusRingClass}`}
      style={{
        backgroundColor: APP_COLORS.primary,
        borderColor: APP_COLORS.secondary,
        color: APP_COLORS.textInverse,
      }}
    >
      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Retry</span>
    </button>
  </div>
);

export const SchoolCalendarPage = () => {
  const {
    data: calendarEntries = [],
    isLoading,
    isError,
    refetch,
  } = useGetSchoolCalendar();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("ALL");

  const monthOptions = useMemo(() => {
    const seen = new Set();
    const list = [];
    calendarEntries.forEach((entry) => {
      if (
        entry.monthKey &&
        entry.monthKey !== "Other" &&
        !seen.has(entry.monthKey)
      ) {
        seen.add(entry.monthKey);
        list.push(entry.monthKey);
      }
    });
    return list;
  }, [calendarEntries]);

  const filteredEntries = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();

    return calendarEntries.filter((entry) => {
      const matchesMonth =
        selectedMonth === "ALL" || entry.monthKey === selectedMonth;

      if (!matchesMonth) return false;
      if (!needle) return true;

      return (
        entry.weekLabel.toLowerCase().includes(needle) ||
        entry.displayDate.toLowerCase().includes(needle) ||
        entry.rawDate.toLowerCase().includes(needle) ||
        entry.activity.toLowerCase().includes(needle) ||
        entry.specialDays.toLowerCase().includes(needle) ||
        entry.dayLabel.toLowerCase().includes(needle)
      );
    });
  }, [calendarEntries, searchQuery, selectedMonth]);

  const hasActiveFilters = searchQuery.trim() !== "" || selectedMonth !== "ALL";

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedMonth("ALL");
  };

  const handleDownloadPdf = () => {
    const filterParts = [];
    if (selectedMonth !== "ALL") filterParts.push(selectedMonth);
    if (searchQuery.trim()) filterParts.push(`"${searchQuery.trim()}"`);

    downloadSchoolCalendarPdf(filteredEntries, {
      filterLabel: filterParts.length > 0 ? filterParts.join(" · ") : "",
    });
  };

  return (
    <div
      className="relative w-full py-10 sm:py-12 lg:py-14 bg-repeat bg-top"
      style={PAGE_BACKDROP_STYLE}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/90 via-[#FAF4E8]/88 to-[#F5EBDC]/92"
      />

      <div
        className={`${APP_LAYOUT.containerClass} relative z-10 space-y-6 sm:space-y-8`}
      >
        {/* Section Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2">
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border shadow-sm"
                style={{
                  background:
                    "linear-gradient(135deg, #FEF3C7 0%, #FFFBEB 100%)",
                  borderColor: "rgba(245, 158, 11, 0.45)",
                  color: APP_COLORS.primary,
                }}
              >
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span
                className="text-[11px] font-extrabold uppercase tracking-[0.18em]"
                style={{ color: "#855300" }}
              >
                Academic Schedule
              </span>
            </div>

            <h1
              className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-wide"
              style={{
                color: APP_COLORS.primary,
                fontFamily: APP_FONTS.heading,
              }}
            >
              School Calendar
            </h1>

            <div className="flex items-center gap-2 pt-0.5" aria-hidden="true">
              <span
                className="h-[2px] w-12 rounded-full"
                style={{ backgroundColor: APP_COLORS.secondary }}
              />
              <span
                className="h-1.5 w-1.5 rotate-45"
                style={{ backgroundColor: APP_COLORS.primary }}
              />
              <span
                className="h-[1px] w-6 rounded-full"
                style={{ backgroundColor: APP_COLORS.secondary }}
              />
            </div>
          </div>

          {!isLoading && !isError && calendarEntries.length > 0 && (
            <div className="self-start sm:self-end flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center rounded-full border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider shadow-sm"
                style={{
                  backgroundColor: "#FFFDF9",
                  borderColor: "rgba(245, 158, 11, 0.4)",
                  color: APP_COLORS.primaryDark,
                }}
              >
                {filteredEntries.length}{" "}
                {filteredEntries.length === 1 ? "Session" : "Sessions"}
              </span>

              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={filteredEntries.length === 0}
                aria-label="Download School Calendar as PDF"
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider shadow-sm transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${APP_ELEVATION.focusRingClass}`}
                style={{
                  backgroundColor: APP_COLORS.primary,
                  borderColor: APP_COLORS.secondary,
                  color: APP_COLORS.textInverse,
                }}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download PDF</span>
              </button>
            </div>
          )}
        </header>

        {/* Search & Month Filter Toolbar */}
        {!isLoading && !isError && calendarEntries.length > 0 && (
          <div className="rounded-2xl border border-amber-900/15 bg-[#FFFDF9]/95 p-4 shadow-[0_6px_20px_-10px_rgba(126,0,0,0.1)] space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search week, date, class activity, or festival..."
                  aria-label="Search school calendar"
                  className={`w-full rounded-xl border border-amber-900/15 bg-white pl-10 pr-9 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 ${APP_ELEVATION.focusRingClass}`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {monthOptions.length > 1 && (
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  aria-label="Filter calendar by month"
                  className={`sm:w-52 rounded-xl border border-amber-900/15 bg-white px-3.5 py-2.5 text-sm font-medium text-stone-800 focus:border-amber-500 cursor-pointer ${APP_ELEVATION.focusRingClass}`}
                >
                  <option value="ALL">All Months</option>
                  {monthOptions.map((month) => (
                    <option key={month} value={month}>
                      {month}
                    </option>
                  ))}
                </select>
              )}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300/80 bg-[#FEF3C7]/70 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-amber-950 transition-colors hover:bg-[#FEF3C7] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Calendar Content States */}
        {isLoading ? (
          <CalendarSkeleton />
        ) : isError ? (
          <SectionErrorCard onRetry={() => refetch()} />
        ) : filteredEntries.length === 0 ? (
          <div className="rounded-3xl border border-amber-900/15 bg-[#FFFDF9] p-10 text-center shadow-sm space-y-3">
            <p className="text-sm font-semibold text-stone-700">
              {hasActiveFilters
                ? "No calendar sessions match your current filter."
                : "School calendar details will be updated soon."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
                style={{
                  backgroundColor: APP_COLORS.primary,
                  borderColor: APP_COLORS.secondary,
                  color: APP_COLORS.textInverse,
                }}
              >
                Show All Sessions
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop & Tablet Table */}
            <div className="hidden md:block overflow-hidden rounded-3xl border border-amber-900/15 bg-[#FFFDF9] shadow-[0_12px_36px_-14px_rgba(126,0,0,0.16)]">
              <span
                aria-hidden="true"
                className="block h-1 w-full"
                style={{
                  background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 50%, ${APP_COLORS.primary} 100%)`,
                }}
              />

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr
                      className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-amber-50"
                      style={{
                        background: `linear-gradient(90deg, #5C0000 0%, ${APP_COLORS.primary} 55%, #7E0000 100%)`,
                      }}
                    >
                      <th scope="col" className="px-6 py-4 whitespace-nowrap">
                        Week
                      </th>
                      <th scope="col" className="px-5 py-4 whitespace-nowrap">
                        Date & Day
                      </th>
                      <th scope="col" className="px-5 py-4">
                        Class / Activity
                      </th>
                      <th scope="col" className="px-6 py-4">
                        Festivals / Special Days
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-amber-200/50 text-sm">
                    {filteredEntries.map((entry, idx) => (
                      <tr
                        key={entry.id}
                        className={`transition-colors duration-150 hover:bg-[#FEF3C7]/30 ${
                          entry.isToday
                            ? "bg-[#FEF3C7]/40"
                            : idx % 2 === 1
                              ? "bg-[#FAF6EE]/65"
                              : "bg-[#FFFDF9]"
                        } ${entry.isPast ? "opacity-75" : ""}`}
                      >
                        <td className="px-6 py-4 align-top whitespace-nowrap">
                          {entry.weekLabel ? (
                            <span
                              className="inline-flex items-center rounded-full border px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider"
                              style={{
                                backgroundColor: entry.isToday
                                  ? APP_COLORS.secondary
                                  : "#FEF3C7",
                                borderColor: "rgba(245, 158, 11, 0.45)",
                                color: entry.isToday ? "#2A1700" : "#7C4A00",
                              }}
                            >
                              {entry.weekLabel}
                            </span>
                          ) : (
                            <span className="text-stone-400">—</span>
                          )}
                        </td>

                        <td className="px-5 py-4 align-top whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            {entry.shortMonth && entry.dayNumber && (
                              <div
                                className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border text-center leading-none shadow-2xs"
                                style={{
                                  backgroundColor: APP_COLORS.primary,
                                  borderColor: APP_COLORS.secondary,
                                  color: "#FFFDF9",
                                }}
                              >
                                <span className="text-[9px] font-bold uppercase tracking-wider text-amber-200">
                                  {entry.shortMonth}
                                </span>
                                <span className="text-sm font-extrabold mt-0.5">
                                  {entry.dayNumber}
                                </span>
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-stone-900 tabular-nums">
                                {entry.displayDate}
                              </p>
                              {entry.dayLabel && (
                                <p className="text-xs font-medium text-stone-500">
                                  {entry.dayLabel}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 align-top text-stone-800 leading-relaxed font-medium">
                          {entry.activity || "—"}
                        </td>

                        <td className="px-6 py-4 align-top">
                          {entry.specialDays ? (
                            <span
                              className="inline-flex items-start gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold leading-snug"
                              style={{
                                backgroundColor: "rgba(245, 158, 11, 0.14)",
                                borderColor: "rgba(245, 158, 11, 0.4)",
                                color: "#7C4A00",
                              }}
                            >
                              <Sparkles
                                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{entry.specialDays}</span>
                            </span>
                          ) : (
                            <span className="text-stone-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="grid grid-cols-1 gap-4 md:hidden">
              {filteredEntries.map((entry) => (
                <article
                  key={entry.id}
                  className={`overflow-hidden rounded-2xl border bg-[#FFFDF9] shadow-[0_6px_20px_-8px_rgba(126,0,0,0.12)] ${
                    entry.isToday ? "border-amber-400" : "border-amber-900/15"
                  } ${entry.isPast ? "opacity-80" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className="block h-1 w-full"
                    style={{
                      background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 100%)`,
                    }}
                  />
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {entry.shortMonth && entry.dayNumber && (
                          <div
                            className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border text-center leading-none"
                            style={{
                              backgroundColor: APP_COLORS.primary,
                              borderColor: APP_COLORS.secondary,
                              color: "#FFFDF9",
                            }}
                          >
                            <span className="text-[9px] font-bold uppercase tracking-wider text-amber-200">
                              {entry.shortMonth}
                            </span>
                            <span className="text-sm font-extrabold mt-0.5">
                              {entry.dayNumber}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-bold text-stone-900 tabular-nums">
                            {entry.displayDate}
                          </p>
                          {entry.dayLabel && (
                            <p className="text-xs text-stone-500 font-medium">
                              {entry.dayLabel}
                            </p>
                          )}
                        </div>
                      </div>

                      {entry.weekLabel && (
                        <span
                          className="shrink-0 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider"
                          style={{
                            backgroundColor: "#FEF3C7",
                            borderColor: "rgba(245, 158, 11, 0.45)",
                            color: "#7C4A00",
                          }}
                        >
                          {entry.weekLabel}
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-medium text-stone-800 leading-relaxed pt-2 border-t border-amber-100">
                      {entry.activity || "—"}
                    </p>

                    {entry.specialDays && (
                      <div
                        className="inline-flex items-start gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold leading-snug"
                        style={{
                          backgroundColor: "rgba(245, 158, 11, 0.14)",
                          borderColor: "rgba(245, 158, 11, 0.4)",
                          color: "#7C4A00",
                        }}
                      >
                        <Sparkles
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{entry.specialDays}</span>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SchoolCalendarPage;
