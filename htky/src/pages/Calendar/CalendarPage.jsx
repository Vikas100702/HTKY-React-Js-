/**
 * @file htky/src/pages/Calendar/CalendarPage.jsx
 * @description Pure presentational Heritage Maroon & Warm Saffron Gold UI for the
 * Temple Festival & Panchangam Calendar. Consumes all state, grid data, past-date
 * guards, and user-confirmed single-slot cart actions from `useCalendarController`.
 */

import { useEffect } from "react";
import {
  Calendar as CalendarIcon,
  BookOpen,
  Download,
  ChevronLeft,
  ChevronRight,
  Sun,
  Clock,
  Sparkles,
  Search,
  Compass,
  CalendarCheck2,
  Flame,
  ShieldAlert,
  ShoppingBag,
  Check,
  Tag,
  AlertTriangle,
  X,
} from "lucide-react";
import { useCalendarController } from "./hooks/useCalendarController";
import { toMidnightKey } from "../../hooks/queries/Calendar/useCalendar";
import { CommonCartFooter } from "../../components/shared/CommonCartFooter";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

export const CalendarPage = () => {
  const {
    activeTab,
    setActiveTab,
    viewMode,
    setViewMode,
    currentDate,
    selectedDate,
    searchQuery,
    setSearchQuery,
    currentYear,
    currentMonth,
    monthDays,
    weekDays,
    selectedEvents,
    selectedPanchangam,
    isPastSelectedDate,
    isEventsLoading,
    isPanchangamLoading,
    goToToday,
    goToPrevious,
    goToNext,
    selectDate,
    isEventInCart,
    handleToggleEventInCart,
    pendingCartAction,
    confirmCartAction,
    cancelCartAction,
  } = useCalendarController();

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  // Escape key & body scroll lock for confirmation modal
  useEffect(() => {
    if (!pendingCartAction) return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        cancelCartAction();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [pendingCartAction, cancelCartAction]);

  const isTodayDate = (date) =>
    toMidnightKey(date) === toMidnightKey(new Date());
  const isSelectedDate = (date) =>
    toMidnightKey(date) === toMidnightKey(selectedDate);

  const getHeaderDateTitle = () => {
    if (viewMode === "day") {
      return currentDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
    if (viewMode === "week") {
      const first = weekDays[0]?.date;
      const last = weekDays[6]?.date;
      if (!first || !last) return `${MONTH_NAMES[currentMonth]} ${currentYear}`;
      return `${first.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })} – ${last.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })}`;
    }
    return `${MONTH_NAMES[currentMonth]} ${currentYear}`;
  };

  const isActiveViewLoading =
    activeTab === "calendar" ? isEventsLoading : isPanchangamLoading;

  return (
    <section
      className="w-full min-h-screen py-6 sm:py-8 px-4 sm:px-6 lg:px-8 pb-28 text-stone-900 antialiased selection:bg-[#FEF3C7] selection:text-[#900000]"
      style={{
        background:
          "linear-gradient(180deg, #F7EFE4 0%, #FBF7F0 45%, #F6EDE0 100%)",
        fontFamily: APP_FONTS?.body,
      }}
      aria-labelledby="temple-calendar-heading"
    >
      <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
        {/* 1. TOP HERITAGE TOOLBAR: Brand, Yearly PDF & Events/Panchangam Switcher */}
        <header className="relative rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_8px_28px_-10px_rgba(126,0,0,0.14)] overflow-hidden">
          <div
            className="h-1.5 w-full"
            style={{
              background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
            }}
          />

          <div className="p-4 sm:p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className="w-12 h-12 rounded-2xl border border-amber-300/80 bg-[#FEF3C7]/85 flex items-center justify-center shrink-0 shadow-2xs"
                style={{ color: primaryColor }}
              >
                <CalendarIcon className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-800 block">
                  Temple Almanac
                </span>
                <h1
                  id="temple-calendar-heading"
                  className="text-2xl sm:text-3xl font-bold tracking-tight"
                  style={{
                    color: primaryColor,
                    fontFamily: APP_FONTS?.heading,
                  }}
                >
                  Festival & Panchangam Calendar
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full lg:w-auto justify-start lg:justify-end">
              <a
                href="/Atlanta_Hanuman_Mandir_2026_Final_R4.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-amber-400/80 bg-[#FEF3C7]/80 hover:bg-[#FEF3C7] text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all shadow-2xs active:scale-[0.99] cursor-pointer"
                style={{ color: primaryColor }}
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Yearly PDF</span>
              </a>

              <div
                role="tablist"
                aria-label="Calendar mode"
                className="bg-[#FAF6F0] border border-amber-900/15 p-1 rounded-xl inline-flex items-center gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "calendar"}
                  onClick={() => setActiveTab("calendar")}
                  className={`flex items-center gap-2 h-9 px-3.5 sm:px-4 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    activeTab === "calendar"
                      ? "text-white shadow-xs"
                      : "text-stone-700 hover:text-[#900000] hover:bg-amber-50/70"
                  }`}
                  style={
                    activeTab === "calendar"
                      ? { backgroundColor: primaryColor }
                      : undefined
                  }
                >
                  <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
                  <span>Events</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "panchangam"}
                  onClick={() => setActiveTab("panchangam")}
                  className={`flex items-center gap-2 h-9 px-3.5 sm:px-4 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    activeTab === "panchangam"
                      ? "text-white shadow-xs"
                      : "text-stone-700 hover:text-[#900000] hover:bg-amber-50/70"
                  }`}
                  style={
                    activeTab === "panchangam"
                      ? { backgroundColor: primaryColor }
                      : undefined
                  }
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Panchangam</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* 2. NAVIGATION & VIEW SWITCHER (Month | Week | Day) */}
        <div className="rounded-2xl border border-amber-900/15 bg-[#FFFDF9] p-3.5 sm:px-5 sm:py-4 shadow-xs flex flex-wrap items-center justify-between gap-3.5">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={goToPrevious}
              aria-label="Previous"
              className="h-9 w-9 rounded-xl border border-amber-900/15 bg-[#FAF6F0] hover:bg-[#FEF3C7]/70 hover:border-amber-400 text-stone-700 hover:text-[#900000] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={goToNext}
              aria-label="Next"
              className="h-9 w-9 rounded-xl border border-amber-900/15 bg-[#FAF6F0] hover:bg-[#FEF3C7]/70 hover:border-amber-400 text-stone-700 hover:text-[#900000] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={goToToday}
              className="h-9 px-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-[#FEF3C7]/80 hover:bg-[#FEF3C7] border border-amber-400/70 transition-all cursor-pointer"
              style={{ color: primaryColor }}
            >
              Today
            </button>

            <h2
              className="text-lg sm:text-xl font-bold ml-1.5"
              style={{
                color: primaryColor,
                fontFamily: APP_FONTS?.heading,
              }}
            >
              {getHeaderDateTitle()}
            </h2>
          </div>

          <div
            role="group"
            aria-label="Calendar grid view mode"
            className="bg-[#FAF6F0] border border-amber-900/15 p-1 rounded-xl inline-flex items-center gap-1"
          >
            {["month", "week", "day"].map((mode) => {
              const isModeActive = viewMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={isModeActive}
                  onClick={() => setViewMode(mode)}
                  className={`h-8 px-3.5 sm:px-4 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                    isModeActive
                      ? "text-white shadow-2xs"
                      : "text-stone-600 hover:text-[#900000] hover:bg-amber-50/70"
                  }`}
                  style={
                    isModeActive ? { backgroundColor: primaryColor } : undefined
                  }
                >
                  {mode}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. MAIN STAGE: Split 8/4 Grid View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT 8 COLS: CALENDAR GRID CONTAINER */}
          <div className="lg:col-span-8 rounded-2xl border border-amber-900/15 bg-[#FFFDF9] p-4 sm:p-6 shadow-[0_6px_22px_-8px_rgba(126,0,0,0.1)] space-y-4">
            {isActiveViewLoading ? (
              <div
                aria-busy="true"
                aria-label="Loading calendar schedule"
                className="grid grid-cols-7 gap-2 animate-pulse"
              >
                {Array.from({ length: 35 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-20 sm:h-24 rounded-xl bg-amber-100/45 border border-amber-900/10"
                  />
                ))}
              </div>
            ) : (
              <>
                {/* ===================== MONTH VIEW ===================== */}
                {viewMode === "month" && (
                  <div>
                    <div className="grid grid-cols-7 text-center mb-2 pb-2 border-b border-amber-900/10">
                      {WEEKDAYS.map((day) => (
                        <div
                          key={day}
                          className={`py-1 text-[11px] font-extrabold tracking-widest ${
                            day === "SUN" ? "text-[#900000]" : "text-stone-500"
                          }`}
                        >
                          {day}
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                      {monthDays.map((cell) => {
                        const isSelected = isSelectedDate(cell.date);
                        const isToday = isTodayDate(cell.date);

                        return (
                          <button
                            key={cell.key}
                            type="button"
                            onClick={() => selectDate(cell.date)}
                            aria-pressed={isSelected}
                            className={`min-h-[76px] sm:min-h-[96px] p-1.5 sm:p-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between relative group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#900000] ${
                              isSelected
                                ? "border-[#900000] ring-2 ring-[#900000]/20 bg-[#FFF8EB] shadow-sm"
                                : isToday
                                  ? "border-amber-400 bg-[#FEF3C7]/45 hover:border-amber-500"
                                  : cell.isCurrentMonth
                                    ? "border-amber-900/10 bg-white hover:border-amber-400/70 hover:bg-[#FFFDF9]"
                                    : "border-transparent bg-[#FAF6F0]/55 text-stone-400 hover:bg-[#FAF6F0]"
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span
                                className={`text-xs sm:text-sm font-extrabold w-6 h-6 flex items-center justify-center rounded-full transition-colors ${
                                  isSelected
                                    ? "bg-[#900000] text-amber-200"
                                    : isToday
                                      ? "bg-amber-500 text-stone-950"
                                      : cell.isCurrentMonth
                                        ? "text-stone-800"
                                        : "text-stone-400"
                                }`}
                              >
                                {cell.dayNumber}
                              </span>

                              {cell.events.length > 0 && (
                                <span
                                  className="sm:hidden w-2 h-2 rounded-full"
                                  style={{ backgroundColor: primaryColor }}
                                />
                              )}
                            </div>

                            <div className="hidden sm:flex flex-col gap-1 my-1 overflow-hidden w-full">
                              {activeTab === "calendar" ? (
                                cell.events.slice(0, 2).map((ev, evIdx) => (
                                  <div
                                    key={evIdx}
                                    className="text-[10px] font-bold truncate px-1.5 py-0.5 rounded-md text-white shadow-2xs"
                                    style={{
                                      backgroundColor:
                                        ev.colour || primaryColor,
                                    }}
                                  >
                                    {ev.refDataName}
                                  </div>
                                ))
                              ) : cell.panchangam?.tithi &&
                                cell.panchangam.tithi !== "-" ? (
                                <div className="text-[10px] font-semibold text-amber-950 bg-[#FEF3C7]/80 border border-amber-300/60 rounded px-1.5 py-0.5 truncate">
                                  {cell.panchangam.tithi}
                                </div>
                              ) : null}

                              {activeTab === "calendar" &&
                                cell.events.length > 2 && (
                                  <span className="text-[9px] font-extrabold text-amber-800 pl-1">
                                    +{cell.events.length - 2} more
                                  </span>
                                )}
                            </div>

                            {activeTab === "panchangam" &&
                              cell.panchangam?.paksha &&
                              cell.panchangam.paksha !== "-" && (
                                <span className="text-[8px] font-extrabold text-stone-500 uppercase tracking-tight truncate w-full">
                                  {cell.panchangam.paksha
                                    .replace("Paksha", "")
                                    .trim()}
                                </span>
                              )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ===================== WEEK VIEW ===================== */}
                {viewMode === "week" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-7 gap-2">
                      {weekDays.map((cell) => {
                        const isSelected = isSelectedDate(cell.date);
                        const isToday = isTodayDate(cell.date);
                        const dayName = WEEKDAYS[cell.date.getDay()];

                        return (
                          <button
                            key={cell.key}
                            type="button"
                            onClick={() => selectDate(cell.date)}
                            aria-pressed={isSelected}
                            className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                              isSelected
                                ? "border-[#900000] bg-[#900000] text-white shadow-sm"
                                : isToday
                                  ? "border-amber-400 bg-[#FEF3C7]/60 text-stone-900"
                                  : "border-amber-900/10 bg-[#FAF6F0]/60 hover:border-amber-400 text-stone-800"
                            }`}
                          >
                            <p
                              className={`text-[10px] font-extrabold uppercase ${
                                isSelected ? "text-amber-200" : "text-stone-500"
                              }`}
                            >
                              {dayName}
                            </p>
                            <p className="text-base font-extrabold mt-0.5">
                              {cell.dayNumber}
                            </p>
                            <p
                              className={`text-[9px] font-bold mt-1 truncate ${
                                isSelected
                                  ? "text-amber-100/90"
                                  : "text-amber-800"
                              }`}
                            >
                              {cell.events.length} Events
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-2 pt-3 border-t border-amber-900/10 max-h-[460px] overflow-y-auto pr-1">
                      {weekDays.map((cell) => (
                        <button
                          key={`week-card-${cell.key}`}
                          type="button"
                          onClick={() => selectDate(cell.date)}
                          className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                            isSelectedDate(cell.date)
                              ? "border-[#900000] bg-[#FFF8EB] ring-1 ring-[#900000]/15"
                              : "border-amber-900/10 bg-white hover:bg-[#FAF6F0]/70 hover:border-amber-400/70"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7]/80 border border-amber-300/70 flex flex-col items-center justify-center shrink-0">
                              <span className="text-[9px] font-extrabold text-amber-800 uppercase">
                                {WEEKDAYS[cell.date.getDay()]}
                              </span>
                              <span
                                className="text-xs font-extrabold"
                                style={{ color: primaryColor }}
                              >
                                {cell.dayNumber}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold text-stone-900">
                                {cell.date.toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </p>
                              <p className="text-[11px] text-stone-600 truncate max-w-xs sm:max-w-md mt-0.5">
                                {cell.events.length > 0
                                  ? cell.events
                                      .map((e) => e.refDataName)
                                      .join(", ")
                                  : "No Scheduled Events"}
                              </p>
                            </div>
                          </div>
                          <span
                            className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#FEF3C7] border border-amber-300/80 shrink-0"
                            style={{ color: primaryColor }}
                          >
                            {cell.events.length}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* ===================== DAY VIEW ===================== */}
                {viewMode === "day" && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-gradient-to-r from-[#FFF8EB] to-[#FEF3C7]/60 border border-amber-300/80 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-widest block">
                          Active Day View
                        </span>
                        <h3
                          className="text-lg sm:text-xl font-bold mt-0.5"
                          style={{
                            color: primaryColor,
                            fontFamily: APP_FONTS?.heading,
                          }}
                        >
                          {selectedDate.toLocaleDateString("en-US", {
                            weekday: "long",
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </h3>
                      </div>
                      <span
                        className="px-3 py-1 bg-white rounded-full text-xs font-extrabold border border-amber-300/80"
                        style={{ color: primaryColor }}
                      >
                        {selectedEvents.length} Events Today
                      </span>
                    </div>

                    {selectedEvents.length === 0 ? (
                      <div className="py-12 text-center flex flex-col items-center justify-center bg-[#FAF6F0]/60 rounded-xl border border-dashed border-amber-900/20">
                        <CalendarCheck2
                          className="w-10 h-10 text-amber-700/40 mb-2"
                          aria-hidden="true"
                        />
                        <p className="text-sm font-bold text-stone-800">
                          No Events Scheduled
                        </p>
                        <p className="text-xs text-stone-500 mt-1">
                          There are no pooja or special events for this single
                          day.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {selectedEvents.map((ev, idx) => (
                          <div
                            key={`day-ev-${idx}`}
                            className="p-4 rounded-xl bg-white border border-amber-900/15 hover:border-amber-400 shadow-2xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className="w-3.5 h-3.5 rounded-full shrink-0"
                                style={{
                                  backgroundColor: ev.colour || primaryColor,
                                }}
                              />
                              <div className="min-w-0">
                                <h4
                                  className="text-sm sm:text-base font-bold truncate"
                                  style={{
                                    color: primaryColor,
                                    fontFamily: APP_FONTS?.heading,
                                  }}
                                >
                                  {ev.refDataName}
                                </h4>
                                <p className="text-[11px] text-amber-800 font-semibold">
                                  {ev.dayTypes}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-700 bg-[#FAF6F0] px-3 py-1.5 rounded-xl border border-amber-900/15">
                                <Clock
                                  className="w-3.5 h-3.5"
                                  style={{ color: primaryColor }}
                                  aria-hidden="true"
                                />
                                <span>
                                  {ev.startTime} – {ev.endTime}
                                </span>
                              </div>

                              {ev.isServiceItem &&
                                Number(ev.serviceAmount) > 0 && (
                                  <span
                                    className="px-3 py-1.5 rounded-xl bg-[#FEF3C7] border border-amber-400/70 text-xs font-extrabold"
                                    style={{ color: primaryColor }}
                                  >
                                    ${Number(ev.serviceAmount).toFixed(2)}
                                  </span>
                                )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* RIGHT 4 COLS: SELECTED DATE INSPECTOR & BOOKING */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_8px_28px_-10px_rgba(126,0,0,0.12)] overflow-hidden">
              <div
                className="h-1 w-full"
                style={{
                  background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                }}
              />

              <div className="p-5">
                <div className="flex items-center justify-between border-b border-amber-900/10 pb-3.5 mb-4">
                  <div>
                    <span className="text-[10px] font-extrabold text-amber-800 tracking-[0.14em] uppercase block">
                      Selected Date
                    </span>
                    <h3
                      className="text-base sm:text-lg font-bold mt-0.5"
                      style={{
                        color: primaryColor,
                        fontFamily: APP_FONTS?.heading,
                      }}
                    >
                      {selectedDate.toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </h3>
                  </div>
                  <div
                    className="w-9 h-9 rounded-xl bg-[#FEF3C7]/85 border border-amber-300/80 flex items-center justify-center shrink-0"
                    style={{ color: primaryColor }}
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                  </div>
                </div>

                {activeTab === "calendar" && (
                  <div className="relative mb-3.5">
                    <Search
                      className="w-3.5 h-3.5 text-[#900000]/70 absolute left-3 top-2.5"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      placeholder="Filter events on this day..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-label="Filter events on selected date"
                      className="w-full h-9 pl-8 pr-3 text-xs bg-[#FAF6F0] border border-amber-900/15 rounded-xl text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#900000]/20 focus:border-[#900000] focus:bg-white transition-all"
                    />
                  </div>
                )}

                {/* EVENTS & BOOKABLE SERVICES LIST */}
                {activeTab === "calendar" ? (
                  selectedEvents.length === 0 ? (
                    <div className="py-10 text-center flex flex-col items-center">
                      <CalendarCheck2
                        className="w-10 h-10 text-amber-700/40 mb-2"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-bold text-stone-800">
                        No Events Scheduled
                      </p>
                      <p className="text-xs text-stone-500 mt-1">
                        No special festivals or offerings for this day.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                      {selectedEvents.map((ev, idx) => {
                        const inCart = isEventInCart(ev);
                        const hasPrice =
                          ev.isServiceItem && Number(ev.serviceAmount) > 0;

                        return (
                          <article
                            key={`${ev.id || ev.refDataName}-${idx}`}
                            className={`p-3.5 rounded-xl border transition-all flex flex-col gap-2.5 ${
                              inCart
                                ? "bg-[#FFF8EB] border-amber-500 ring-1 ring-amber-400/40"
                                : "bg-white border-amber-900/15 hover:border-amber-400"
                            }`}
                          >
                            {/* Top Title + Price Pill */}
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                <span
                                  className="w-3 h-3 rounded-full shrink-0 mt-1"
                                  style={{
                                    backgroundColor: ev.colour || primaryColor,
                                  }}
                                />
                                <div className="min-w-0 flex-1">
                                  <h4
                                    className="text-sm font-bold leading-snug"
                                    style={{
                                      color: primaryColor,
                                      fontFamily: APP_FONTS?.heading,
                                    }}
                                  >
                                    {ev.refDataName}
                                  </h4>
                                  {ev.dayTypes && (
                                    <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                                      <Tag
                                        className="w-2.5 h-2.5"
                                        aria-hidden="true"
                                      />
                                      <span>{ev.dayTypes}</span>
                                    </span>
                                  )}
                                </div>
                              </div>

                              {hasPrice && (
                                <span
                                  className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                                    inCart
                                      ? "bg-[#900000] text-amber-200 border-amber-400/60"
                                      : "bg-[#FEF3C7] text-[#900000] border-amber-400/70"
                                  }`}
                                >
                                  ${Number(ev.serviceAmount).toFixed(2)}
                                </span>
                              )}
                            </div>

                            {/* Optional Service Description */}
                            {ev.description && (
                              <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
                                {ev.description}
                              </p>
                            )}

                            {/* Timing Box */}
                            <div className="grid grid-cols-2 gap-1.5 text-[11px] text-stone-700 bg-[#FAF6F0] p-2 rounded-lg border border-amber-900/10">
                              <div>
                                <span className="text-stone-400 font-bold uppercase block text-[9px]">
                                  Start Time
                                </span>
                                <span className="font-bold text-stone-800">
                                  {ev.startTime}
                                </span>
                              </div>
                              <div>
                                <span className="text-stone-400 font-bold uppercase block text-[9px]">
                                  End Time
                                </span>
                                <span className="font-bold text-stone-800">
                                  {ev.endTime}
                                </span>
                              </div>
                            </div>

                            {/* Add-to-Cart / Status Action for Service Items */}
                            {ev.isServiceItem && (
                              <div className="pt-0.5">
                                {isPastSelectedDate ? (
                                  <span className="w-full h-9 rounded-xl bg-stone-100 border border-stone-200 text-stone-500 text-xs font-extrabold uppercase tracking-wider flex items-center justify-center">
                                    Date Passed
                                  </span>
                                ) : ev.isAvailable === false ? (
                                  <span className="w-full h-9 rounded-xl bg-stone-100 border border-stone-200 text-stone-500 text-xs font-extrabold uppercase tracking-wider flex items-center justify-center">
                                    Currently Unavailable
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleEventInCart(ev)}
                                    aria-pressed={inCart}
                                    className={`w-full h-9 px-4 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                      inCart
                                        ? "bg-[#FEF3C7] border border-amber-500 text-[#900000] hover:bg-amber-200/70"
                                        : "text-white shadow-xs hover:opacity-95"
                                    }`}
                                    style={
                                      !inCart
                                        ? { backgroundColor: primaryColor }
                                        : undefined
                                    }
                                  >
                                    {inCart ? (
                                      <>
                                        <Check
                                          className="w-3.5 h-3.5 stroke-[3]"
                                          aria-hidden="true"
                                        />
                                        <span>Added to Cart</span>
                                      </>
                                    ) : (
                                      <>
                                        <ShoppingBag
                                          className="w-3.5 h-3.5"
                                          aria-hidden="true"
                                        />
                                        <span>Add to Cart</span>
                                      </>
                                    )}
                                  </button>
                                )}
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )
                ) : !selectedPanchangam ? (
                  <div className="py-10 text-center flex flex-col items-center">
                    <BookOpen
                      className="w-10 h-10 text-amber-700/40 mb-2"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-bold text-stone-800">
                      No Panchangam Found
                    </p>
                    <p className="text-xs text-stone-500 mt-1">
                      Panchangam data is not available for this date.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[540px] overflow-y-auto pr-1">
                    <div className="p-3.5 bg-gradient-to-r from-[#FFF8EB] to-[#FEF3C7]/70 rounded-xl border border-amber-300/80">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-widest">
                          {selectedPanchangam.paksha}
                        </span>
                        <span className="text-xs font-bold text-amber-950">
                          {selectedPanchangam.weekday}
                        </span>
                      </div>
                      <h4
                        className="text-base font-extrabold"
                        style={{
                          color: primaryColor,
                          fontFamily: APP_FONTS?.heading,
                        }}
                      >
                        {selectedPanchangam.tithi}
                      </h4>
                      <p className="text-xs text-stone-700 mt-1">
                        Nakshatra:{" "}
                        <span className="font-bold text-stone-900">
                          {selectedPanchangam.nakshatra}
                        </span>
                      </p>
                    </div>

                    <div>
                      <h5 className="text-[11px] font-extrabold text-amber-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Sun
                          className="w-3.5 h-3.5 text-amber-600"
                          aria-hidden="true"
                        />
                        <span>Celestial Coordinates</span>
                      </h5>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2.5 rounded-xl bg-[#FAF6F0] border border-amber-900/10">
                          <span className="text-stone-400 font-bold uppercase block text-[9px]">
                            Sunrise
                          </span>
                          <span className="font-extrabold text-stone-900">
                            {selectedPanchangam.sunRise}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#FAF6F0] border border-amber-900/10">
                          <span className="text-stone-400 font-bold uppercase block text-[9px]">
                            Sunset
                          </span>
                          <span className="font-extrabold text-stone-900">
                            {selectedPanchangam.sunSet}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#FAF6F0] border border-amber-900/10">
                          <span className="text-stone-400 font-bold uppercase block text-[9px]">
                            Moonrise
                          </span>
                          <span className="font-extrabold text-stone-900">
                            {selectedPanchangam.moonRise}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#FAF6F0] border border-amber-900/10">
                          <span className="text-stone-400 font-bold uppercase block text-[9px]">
                            Moonset
                          </span>
                          <span className="font-extrabold text-stone-900">
                            {selectedPanchangam.moonSet}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h5 className="text-[11px] font-extrabold text-amber-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Compass
                          className="w-3.5 h-3.5 text-amber-700"
                          aria-hidden="true"
                        />
                        <span>Samvat & Vedic Details</span>
                      </h5>
                      <div className="p-3 rounded-xl bg-[#FAF6F0] border border-amber-900/10 space-y-2 text-xs">
                        <div className="flex justify-between gap-2">
                          <span className="text-stone-500">Shaka Samvat</span>
                          <span className="font-bold text-stone-900 text-right">
                            {selectedPanchangam.shakaSamvat}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-stone-500">Amanta Month</span>
                          <span className="font-bold text-stone-900 text-right">
                            {selectedPanchangam.amantaMonth}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-stone-500">
                            Purnimanta Month
                          </span>
                          <span className="font-bold text-stone-900 text-right">
                            {selectedPanchangam.purnimantaMonth}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-stone-500">Yoga / Karana</span>
                          <span className="font-bold text-stone-900 text-right">
                            {selectedPanchangam.yoga} /{" "}
                            {selectedPanchangam.karana}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-stone-500">Sun Sign</span>
                          <span className="font-bold text-stone-900 text-right">
                            {selectedPanchangam.sunsign}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h5 className="text-[11px] font-extrabold text-amber-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Clock
                          className="w-3.5 h-3.5"
                          style={{ color: primaryColor }}
                          aria-hidden="true"
                        />
                        <span>Muhurtas & Kalam</span>
                      </h5>
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-rose-50/75 border border-rose-200/80">
                          <span className="text-rose-950 font-bold flex items-center gap-1.5">
                            <ShieldAlert
                              className="w-3.5 h-3.5 text-rose-700"
                              aria-hidden="true"
                            />
                            <span>Rahu Kalam</span>
                          </span>
                          <span className="font-extrabold text-rose-950">
                            {selectedPanchangam.rahuKalam}
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/75 border border-emerald-200/80">
                          <span className="text-emerald-950 font-bold flex items-center gap-1.5">
                            <Flame
                              className="w-3.5 h-3.5 text-emerald-700"
                              aria-hidden="true"
                            />
                            <span>Amrit Kalam</span>
                          </span>
                          <span className="font-extrabold text-emerald-950">
                            {selectedPanchangam.amritKalam}
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF6F0] border border-amber-900/10 text-stone-800">
                          <span className="text-stone-500 font-medium">
                            Yamaganda
                          </span>
                          <span className="font-bold">
                            {selectedPanchangam.yamaganda}
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF6F0] border border-amber-900/10 text-stone-800">
                          <span className="text-stone-500 font-medium">
                            Dur Muhurtam
                          </span>
                          <span className="font-bold">
                            {selectedPanchangam.durMuhurtam}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Confirmation Modal for Service Replacement or Removal */}
      {pendingCartAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="calendar-cart-confirm-title"
          onMouseDown={cancelCartAction}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/65 backdrop-blur-xs p-4"
        >
          <div
            onMouseDown={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-amber-200/90 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-2xl overflow-hidden"
          >
            {/* Top Heritage Maroon & Saffron Accent Bar */}
            <div
              className="h-1.5 w-full"
              style={{
                background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
              }}
            />

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-[#FAF6F0] border-b border-amber-900/15">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl bg-[#FEF3C7] border border-amber-300/80 flex items-center justify-center shrink-0"
                  style={{ color: primaryColor }}
                >
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                </div>
                <h2
                  id="calendar-cart-confirm-title"
                  className="text-base sm:text-lg font-bold"
                  style={{
                    color: primaryColor,
                    fontFamily: APP_FONTS?.heading,
                  }}
                >
                  {pendingCartAction.type === "replace"
                    ? "Replace Existing Cart Item?"
                    : "Remove Service from Cart?"}
                </h2>
              </div>

              <button
                type="button"
                onClick={cancelCartAction}
                aria-label="Close confirmation dialog"
                className="w-8 h-8 rounded-full border border-amber-200/80 bg-white text-stone-500 hover:text-[#900000] hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-3.5 text-xs sm:text-sm text-stone-700 leading-relaxed">
              {pendingCartAction.type === "replace" ? (
                <>
                  <p>
                    You already have{" "}
                    {pendingCartAction.existingItems.map((item, i) => (
                      <span key={item.id || i}>
                        <strong className="font-bold text-stone-900">
                          {item.title}
                        </strong>
                        {item.dateLabel && (
                          <span className="text-amber-900 font-semibold">
                            {" "}
                            (for {item.dateLabel})
                          </span>
                        )}
                        {i < pendingCartAction.existingItems.length - 1
                          ? ", "
                          : ""}
                      </span>
                    ))}{" "}
                    in your cart.
                  </p>
                  <div className="p-3 rounded-xl bg-[#FEF3C7]/60 border border-amber-300/80 text-stone-800">
                    Adding{" "}
                    <strong style={{ color: primaryColor }}>
                      {pendingCartAction.targetEvent?.refDataName}
                    </strong>{" "}
                    (for{" "}
                    <span className="font-bold">
                      {pendingCartAction.targetDateLabel}
                    </span>
                    ) will remove your previous item. Are you sure you want to
                    continue?
                  </div>
                </>
              ) : (
                <p>
                  Are you sure you want to remove{" "}
                  <strong className="font-bold text-stone-900">
                    {pendingCartAction.targetEvent?.refDataName}
                  </strong>{" "}
                  (scheduled for{" "}
                  <span className="font-bold text-amber-900">
                    {pendingCartAction.targetDateLabel}
                  </span>
                  ) from your cart?
                </p>
              )}
            </div>

            {/* Footer Actions */}
            <div className="px-5 py-3.5 bg-[#FAF6F0] border-t border-amber-900/15 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={cancelCartAction}
                className="h-9 px-4 rounded-xl border border-amber-900/20 bg-white hover:bg-stone-100 text-stone-700 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmCartAction}
                className="h-9 px-5 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider shadow-xs transition-all hover:opacity-95 cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                {pendingCartAction.type === "replace"
                  ? "Yes, Replace"
                  : "Yes, Remove"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Checkout Bar */}
      <CommonCartFooter checkoutPath="/checkout" />
    </section>
  );
};
