/**
 * @file htky/src/components/services/ServiceTimePickerModal.jsx
 * @description Interactive Heritage Analog Clock Time Picker Modal for HTKY Services.
 * Features a tactile SVG analog clock dial (click or drag hour/minute hands),
 * synchronized digital readout, AM/PM toggle pills, and quick temple darshan presets
 * while enforcing 09:00 AM – 09:00 PM operating hours and past-time validation.
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { Clock, X } from "lucide-react";

const CLOCK_NUMBERS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTE_TICKS = Array.from({ length: 60 }, (_, i) => i);
const QUICK_PRESETS = [
  { label: "09:00 AM", hour12: 9, minute: 0, period: "AM" },
  { label: "10:30 AM", hour12: 10, minute: 30, period: "AM" },
  { label: "06:00 PM", hour12: 6, minute: 0, period: "PM" },
  { label: "07:30 PM", hour12: 7, minute: 30, period: "PM" },
];

/**
 * Converts 12-hour clock components to 24-hour integer (0–23).
 */
const to24Hour = (hour12, period) => {
  const normalized = hour12 % 12;
  return period === "PM" ? normalized + 12 : normalized;
};

export const ServiceTimePickerModal = ({
  isOpen,
  onClose,
  serviceTitle,
  selectedDate,
  onSelectTime,
}) => {
  // Default to 09:00 AM
  const [hour12, setHour12] = useState(9);
  const [minute, setMinute] = useState(0);
  const [period, setPeriod] = useState("AM");
  const [dialMode, setDialMode] = useState("HOUR"); // 'HOUR' | 'MINUTE'
  const [errorMsg, setErrorMsg] = useState("");

  const dialogRef = useRef(null);
  const clockRef = useRef(null);
  const isDraggingRef = useRef(false);

  const handleClose = useCallback(() => {
    setErrorMsg("");
    setDialMode("HOUR");
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      const handleKeyDown = (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          handleClose();
        }
      };
      document.addEventListener("keydown", handleKeyDown);
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen, handleClose]);

  // Calculates angle from pointer coordinates relative to analog dial center
  const updateFromPointer = useCallback(
    (clientX, clientY, autoAdvance = false) => {
      const el = clockRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;

      let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      if (deg < 0) deg += 360;

      setErrorMsg("");

      if (dialMode === "HOUR") {
        const rawHour = Math.round(deg / 30) % 12;
        const nextHour12 = rawHour === 0 ? 12 : rawHour;
        setHour12(nextHour12);
        if (autoAdvance) {
          setDialMode("MINUTE");
        }
      } else {
        const rawMin = Math.round(deg / 6) % 60;
        setMinute(rawMin);
      }
    },
    [dialMode],
  );

  const handlePointerDown = (e) => {
    e.preventDefault();
    isDraggingRef.current = true;
    updateFromPointer(e.clientX, e.clientY, false);
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;
    updateFromPointer(e.clientX, e.clientY, false);
  };

  const handlePointerUp = (e) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    updateFromPointer(e.clientX, e.clientY, true);
  };

  if (!isOpen) return null;

  const handleConfirm = () => {
    setErrorMsg("");

    const hour24 = to24Hour(hour12, period);

    // Operating hours between 9:00 AM (09:00) and 9:00 PM (21:00)
    if (hour24 < 9 || hour24 > 21 || (hour24 === 21 && minute > 0)) {
      setErrorMsg("Please select a time between 9:00 AM and 9:00 PM.");
      return;
    }

    // Past time check if selected date is today
    const now = new Date();
    const isToday =
      selectedDate instanceof Date &&
      !isNaN(selectedDate.getTime()) &&
      selectedDate.getFullYear() === now.getFullYear() &&
      selectedDate.getMonth() === now.getMonth() &&
      selectedDate.getDate() === now.getDate();

    if (isToday) {
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const pickedMinutes = hour24 * 60 + minute;
      if (pickedMinutes < currentMinutes) {
        setErrorMsg("You cannot select a past time for today.");
        return;
      }
    }

    const formattedDisplay = `${String(hour12).padStart(2, "0")}:${String(
      minute,
    ).padStart(2, "0")} ${period}`;

    onSelectTime(formattedDisplay);
    handleClose();
  };

  // Compute hand angles for SVG clock face
  const activeAngle = dialMode === "HOUR" ? (hour12 % 12) * 30 : minute * 6;
  const activeRad = ((activeAngle - 90) * Math.PI) / 180;
  const handRadius = 86;
  const handX = 120 + handRadius * Math.cos(activeRad);
  const handY = 120 + handRadius * Math.sin(activeRad);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="time-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 animate-in fade-in duration-200"
    >
      <div
        className="fixed inset-0 -z-10"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        className="bg-[#FFFDF9] w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-amber-400/50 animate-in zoom-in-95 duration-200"
      >
        {/* Heritage Maroon & Gold Header */}
        <div className="bg-gradient-to-r from-[#900000] via-[#780000] to-[#5c0000] px-5 py-4 text-white flex items-center justify-between border-b-2 border-amber-400/70">
          <div className="flex items-center gap-3 pr-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-amber-400/15 border border-amber-300/40 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300">
                Select Service Time
              </p>
              <h3
                id="time-modal-title"
                className="font-serif text-base font-bold text-white truncate"
              >
                {serviceTitle || "Temple Seva Timing"}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close time picker"
            className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 text-amber-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Synchronized Digital Readout & AM/PM Switcher */}
        <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-3 bg-gradient-to-b from-[#FFF8EB] to-[#FFFDF9] border-b border-amber-900/10">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDialMode("HOUR")}
              className={`px-3 py-1.5 rounded-xl font-serif text-2xl font-extrabold transition-all cursor-pointer ${
                dialMode === "HOUR"
                  ? "bg-[#900000] text-amber-200 shadow-xs ring-2 ring-amber-400/50"
                  : "bg-white text-stone-700 border border-amber-900/15 hover:border-amber-400"
              }`}
              aria-label="Select Hour"
            >
              {String(hour12).padStart(2, "0")}
            </button>

            <span className="text-2xl font-extrabold text-[#900000] select-none">
              :
            </span>

            <button
              type="button"
              onClick={() => setDialMode("MINUTE")}
              className={`px-3 py-1.5 rounded-xl font-serif text-2xl font-extrabold transition-all cursor-pointer ${
                dialMode === "MINUTE"
                  ? "bg-[#900000] text-amber-200 shadow-xs ring-2 ring-amber-400/50"
                  : "bg-white text-stone-700 border border-amber-900/15 hover:border-amber-400"
              }`}
              aria-label="Select Minute"
            >
              {String(minute).padStart(2, "0")}
            </button>
          </div>

          {/* AM / PM Pill Toggle */}
          <div className="inline-flex rounded-xl bg-amber-100/80 p-1 border border-amber-300/70">
            {["AM", "PM"].map((meridiem) => {
              const isActive = period === meridiem;
              return (
                <button
                  key={meridiem}
                  type="button"
                  onClick={() => {
                    setPeriod(meridiem);
                    setErrorMsg("");
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold tracking-wider transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#900000] text-amber-200 shadow-2xs"
                      : "text-amber-900 hover:bg-amber-200/50"
                  }`}
                >
                  {meridiem}
                </button>
              );
            })}
          </div>
        </div>

        {/* Operating Hours Banner */}
        <p className="px-5 pt-2.5 text-center text-[11px] font-medium text-stone-500">
          Operating Hours:{" "}
          <span className="font-bold text-[#900000]">09:00 AM – 09:00 PM</span>{" "}
          • {dialMode === "HOUR" ? "Tap or drag hour" : "Tap or drag minute"}
        </p>

        {/* Interactive Analog Clock Dial (SVG) */}
        <div className="py-3 flex justify-center items-center select-none">
          <div
            ref={clockRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              isDraggingRef.current = false;
            }}
            className="relative w-[240px] h-[240px] rounded-full bg-gradient-to-b from-[#FFF9EE] to-[#F7EFE1] border-4 border-amber-400/70 shadow-[inset_0_2px_10px_rgba(144,0,0,0.08),0_8px_20px_-6px_rgba(144,0,0,0.2)] cursor-pointer touch-none"
            role="slider"
            aria-label={
              dialMode === "HOUR" ? "Analog Hour Dial" : "Analog Minute Dial"
            }
            aria-valuemin={dialMode === "HOUR" ? 1 : 0}
            aria-valuemax={dialMode === "HOUR" ? 12 : 59}
            aria-valuenow={dialMode === "HOUR" ? hour12 : minute}
          >
            <svg viewBox="0 0 240 240" className="w-full h-full">
              {/* Outer Decorative Gold Ring */}
              <circle
                cx="120"
                cy="120"
                r="112"
                fill="none"
                stroke="#D97706"
                strokeOpacity="0.25"
                strokeWidth="1.5"
              />

              {/* 60 Subtle Tick Marks */}
              {MINUTE_TICKS.map((tick) => {
                const rad = ((tick * 6 - 90) * Math.PI) / 180;
                const isMajor = tick % 5 === 0;
                const r1 = isMajor ? 102 : 106;
                const r2 = 110;
                return (
                  <line
                    key={tick}
                    x1={120 + r1 * Math.cos(rad)}
                    y1={120 + r1 * Math.sin(rad)}
                    x2={120 + r2 * Math.cos(rad)}
                    y2={120 + r2 * Math.sin(rad)}
                    stroke={isMajor ? "#900000" : "#B45309"}
                    strokeOpacity={isMajor ? "0.45" : "0.2"}
                    strokeWidth={isMajor ? "2" : "1"}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Clock Hand Line */}
              <line
                x1="120"
                y1="120"
                x2={handX}
                y2={handY}
                stroke="#900000"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Active Selection Knob */}
              <circle
                cx={handX}
                cy={handY}
                r="18"
                fill="#900000"
                stroke="#FBBF24"
                strokeWidth="2.5"
              />

              {/* Dial Numbers (1–12 in HOUR mode, 00–55 in MINUTE mode) */}
              {CLOCK_NUMBERS.map((num, idx) => {
                const displayVal =
                  dialMode === "HOUR"
                    ? num
                    : String((idx * 5) % 60).padStart(2, "0");
                const isSelected =
                  dialMode === "HOUR"
                    ? hour12 === num
                    : minute === (idx * 5) % 60;

                const rad = ((idx * 30 - 90) * Math.PI) / 180;
                const textR = 86;
                const tx = 120 + textR * Math.cos(rad);
                const ty = 120 + textR * Math.sin(rad);

                return (
                  <text
                    key={num}
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isSelected ? "#FDE68A" : "#44403C"}
                    fontSize={dialMode === "HOUR" ? "13" : "12"}
                    fontWeight="800"
                    className="pointer-events-none"
                  >
                    {displayVal}
                  </text>
                );
              })}

              {/* Center Sacred Om / Maroon Pivot */}
              <circle
                cx="120"
                cy="120"
                r="6"
                fill="#900000"
                stroke="#FBBF24"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        {/* Quick Temple Darshan Time Presets */}
        <div className="px-5 pb-3">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {QUICK_PRESETS.map((preset) => {
              const isPresetActive =
                hour12 === preset.hour12 &&
                minute === preset.minute &&
                period === preset.period;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setHour12(preset.hour12);
                    setMinute(preset.minute);
                    setPeriod(preset.period);
                    setErrorMsg("");
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                    isPresetActive
                      ? "bg-amber-100 border-amber-500 text-[#900000]"
                      : "bg-[#FAF6F0] border-amber-900/15 text-stone-600 hover:border-amber-400 hover:text-[#900000]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <div className="mx-5 mb-3 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            ⚠️ {errorMsg}
          </div>
        )}

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-[#FAF6F0] border-t border-amber-900/10 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-xs sm:text-sm font-bold text-stone-600 bg-white border border-stone-300 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-5 py-2 text-xs sm:text-sm font-bold text-amber-200 bg-gradient-to-r from-[#900000] to-[#6d0000] hover:from-[#7a0000] hover:to-[#580000] border border-amber-400/50 rounded-xl shadow-sm transition-all cursor-pointer active:scale-95"
          >
            Confirm Time
          </button>
        </div>
      </div>
    </div>
  );
};
