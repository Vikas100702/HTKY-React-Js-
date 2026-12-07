/**
 * @file htky/src/components/services/ServiceDatePickerModal.jsx
 * @description Dynamic Heritage Calendar & Slot Picker Modal for HTKY Services.
 * Features a rich maroon-and-gold visual hierarchy, interactive date preview,
 * color-coded available vs. unavailable dates, and enhanced slot availability cards
 * while preserving all existing props and date-selection contracts.
 */

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
} from "lucide-react";
import { formatSlashDate } from "../../utils/serviceDateUtils";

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
const WEEKDAY_NAMES = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

// Standard Month-by-Month Calendar Picker View (bookingLimitPerDay == 0)
const CalendarPickerView = ({ availableDates = [], onSelectDate }) => {
  const [viewDate, setViewDate] = useState(() => {
    if (availableDates.length > 0 && availableDates[0] instanceof Date) {
      return new Date(availableDates[0]);
    }
    return new Date();
  });

  const [hoveredDate, setHoveredDate] = useState(null);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const todayMidnight = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  }, []);

  const availableDateTimestamps = useMemo(() => {
    return new Set(
      availableDates
        .filter((d) => d instanceof Date && !isNaN(d.getTime()))
        .map((d) =>
          new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(),
        ),
    );
  }, [availableDates]);

  const availableCountInMonth = useMemo(() => {
    let count = 0;
    availableDateTimestamps.forEach((ts) => {
      const d = new Date(ts);
      if (d.getFullYear() === year && d.getMonth() === month) count += 1;
    });
    return count;
  }, [availableDateTimestamps, year, month]);

  const daysCount = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const days = Array.from({ length: daysCount }, (_, i) => i + 1);
  const blankDays = Array.from({ length: firstDayIndex }, (_, i) => i);

  const handlePrevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setViewDate(new Date(year, month + 1, 1));

  return (
    <div className="w-full">
      {/* Month Navigation Bar */}
      <div className="flex items-center justify-between mb-4 px-2 py-2 rounded-2xl bg-gradient-to-r from-[#FFF8EB] via-[#FFFDF9] to-[#FFF8EB] border border-amber-900/15 shadow-2xs">
        <button
          type="button"
          onClick={handlePrevMonth}
          className="h-9 w-9 rounded-xl bg-white border border-amber-900/15 hover:border-[#900000] hover:bg-[#900000] text-[#900000] hover:text-white flex items-center justify-center transition-all shadow-2xs cursor-pointer active:scale-95"
          aria-label="Previous Month"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="text-center">
          <span className="block font-serif text-base sm:text-lg font-bold text-[#900000] tracking-tight">
            {MONTH_NAMES[month]} {year}
          </span>
          <span className="text-[11px] font-semibold text-amber-800">
            {availableCountInMonth > 0
              ? `${availableCountInMonth} auspicious date${availableCountInMonth > 1 ? "s" : ""} available`
              : "No slots in this month"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleNextMonth}
          className="h-9 w-9 rounded-xl bg-white border border-amber-900/15 hover:border-[#900000] hover:bg-[#900000] text-[#900000] hover:text-white flex items-center justify-center transition-all shadow-2xs cursor-pointer active:scale-95"
          aria-label="Next Month"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Weekday Header Row */}
      <div className="grid grid-cols-7 mb-2 text-center">
        {WEEKDAY_NAMES.map((d, idx) => (
          <div
            key={d}
            className={`py-1.5 text-[11px] font-extrabold uppercase tracking-wider ${
              idx === 0 || idx === 6 ? "text-[#900000]/80" : "text-stone-500"
            }`}
          >
            {d}
          </div>
        ))}
      </div>

      {/* Day Cells Grid */}
      <div className="grid grid-cols-7 gap-1.5 p-2 rounded-2xl bg-[#FAF6F0]/70 border border-amber-900/10">
        {blankDays.map((_, idx) => (
          <div key={`blank-${idx}`} className="h-10 w-10" />
        ))}
        {days.map((day) => {
          const cellDate = new Date(year, month, day);
          const currentMidnight = cellDate.getTime();
          const isSelectable = availableDateTimestamps.has(currentMidnight);
          const isToday = currentMidnight === todayMidnight;

          return (
            <button
              key={`day-${day}`}
              type="button"
              disabled={!isSelectable}
              onMouseEnter={() => isSelectable && setHoveredDate(cellDate)}
              onMouseLeave={() => setHoveredDate(null)}
              onClick={() => onSelectDate(cellDate)}
              className={`relative h-10 w-10 mx-auto rounded-xl flex flex-col items-center justify-center text-xs sm:text-sm font-bold transition-all duration-150 ${
                isSelectable
                  ? "bg-gradient-to-b from-amber-50 to-amber-100/80 text-[#900000] border border-amber-400/70 shadow-2xs hover:from-[#900000] hover:to-[#6d0000] hover:text-amber-200 hover:border-[#900000] hover:scale-105 cursor-pointer active:scale-95"
                  : "text-stone-300 bg-transparent cursor-not-allowed select-none"
              }`}
            >
              <span>{day}</span>
              {isToday && (
                <span
                  className={`absolute bottom-1 h-1 w-1 rounded-full ${
                    isSelectable ? "bg-[#900000]" : "bg-stone-300"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend & Live Hover Preview Strip */}
      <div className="mt-3.5 px-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-semibold text-stone-700">
            <span className="h-3 w-3 rounded-sm bg-amber-100 border border-amber-400" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-stone-400">
            <span className="h-3 w-3 rounded-sm bg-stone-200/70" />
            Unavailable
          </span>
        </div>

        <span className="font-bold text-[#900000]">
          {hoveredDate
            ? `Click to book: ${hoveredDate.toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}`
            : "Tap a highlighted date"}
        </span>
      </div>
    </div>
  );
};

export const ServiceDatePickerModal = ({
  isOpen,
  onClose,
  serviceTitle,
  availableDates = [],
  bookingLimitPerDay = 0,
  availabilityMap = {},
  serviceOccurrencesNo = 1,
  onSelectDate,
}) => {
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const isCustomSlot = Number(bookingLimitPerDay) > 0;

  // Consecutive occurrences notice
  const occurrencesNotice = useMemo(() => {
    const occ = parseInt(serviceOccurrencesNo, 10) || 1;
    if (occ > 1) {
      return `Selecting a date will automatically book ${occ} consecutive recurring occurrences.`;
    }
    return null;
  }, [serviceOccurrencesNo]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 50);

      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-date-picker-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 animate-in fade-in duration-200"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 -z-10"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        className="bg-[#FFFDF9] w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] border border-amber-400/50 animate-in zoom-in-95 duration-200"
      >
        {/* Heritage Maroon & Gold Header */}
        <div className="bg-gradient-to-r from-[#900000] via-[#780000] to-[#5c0000] px-5 py-4 text-white flex items-center justify-between border-b-2 border-amber-400/70">
          <div className="flex items-center gap-3 pr-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-amber-400/15 border border-amber-300/40 flex items-center justify-center shrink-0">
              <CalendarIcon className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300">
                {isCustomSlot ? "Service Availability" : "Select Service Date"}
              </p>
              <h3
                id="service-date-picker-title"
                className="font-serif text-base sm:text-lg font-bold text-white truncate"
              >
                {serviceTitle || "Temple Service"}
              </h3>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close date picker"
            className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 text-amber-200 hover:text-white flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-amber-300 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Occurrences Banner */}
        {occurrencesNotice && (
          <div className="mx-5 mt-3.5 p-2.5 bg-amber-50 border border-amber-300/80 rounded-xl text-amber-950 text-xs font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{occurrencesNotice}</span>
          </div>
        )}

        {/* Content Area */}
        <div className="p-5 flex-1 overflow-y-auto min-h-[180px]">
          {!availableDates || availableDates.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center bg-[#FAF6F0] rounded-2xl border border-amber-900/10 px-4">
              <div className="h-12 w-12 rounded-full bg-amber-100 text-[#900000] flex items-center justify-center mb-3">
                <CalendarIcon className="w-6 h-6" />
              </div>
              <p className="text-gray-800 text-sm font-bold">
                No available slots right now.
              </p>
              <p className="text-stone-500 text-xs mt-1">
                Please check back later or contact the temple desk.
              </p>
            </div>
          ) : isCustomSlot ? (
            /* Custom Slot List View (when bookingLimitPerDay > 0) */
            <ul
              className="flex flex-col gap-2.5 p-0 m-0 list-none"
              role="listbox"
            >
              {availableDates.map((date, idx) => {
                if (!(date instanceof Date) || isNaN(date.getTime()))
                  return null;

                const formatted = formatSlashDate(date);
                const dayName = (() => {
                  try {
                    return date.toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                  } catch {
                    return formatted;
                  }
                })();

                const booked = availabilityMap[formatted] || 0;
                const remaining = Math.max(
                  0,
                  Number(bookingLimitPerDay) - booked,
                );
                const isBookable = remaining > 0;

                return (
                  <li key={`${formatted}-${idx}`}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      disabled={!isBookable}
                      onClick={() => onSelectDate(date)}
                      className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all text-left focus:outline-none focus:ring-2 focus:ring-[#900000] ${
                        isBookable
                          ? "bg-gradient-to-r from-[#FFF8EB] to-white border-amber-900/15 hover:border-[#900000] hover:shadow-md cursor-pointer active:scale-[0.99]"
                          : "border-stone-200 bg-stone-100/70 opacity-50 cursor-not-allowed select-none"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                            isBookable
                              ? "bg-amber-100 text-[#900000]"
                              : "bg-stone-200 text-stone-500"
                          }`}
                        >
                          <CalendarIcon className="w-4 h-4" />
                        </span>
                        <span className="font-bold text-gray-900 text-sm">
                          {dayName}
                        </span>
                      </div>

                      <span
                        className={`text-xs px-3 py-1 rounded-full font-extrabold tracking-wide ${
                          isBookable
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-300"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        {isBookable
                          ? `${remaining} Slots Left`
                          : "Fully Booked"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            /* Standard Month Calendar View (bookingLimitPerDay == 0) */
            <CalendarPickerView
              availableDates={availableDates}
              onSelectDate={onSelectDate}
            />
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[#FAF6F0] border-t border-amber-900/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white border border-stone-300 hover:border-[#900000] hover:text-[#900000] text-stone-700 text-xs sm:text-sm font-bold transition-colors focus:outline-none cursor-pointer shadow-2xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
