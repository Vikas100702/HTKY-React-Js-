import { useState, useRef, useEffect } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Upload,
  Check,
  X,
  HeartHandshake,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";
import dividerImg from "../../assets/border.png";
import { useVolunteerForm } from "../../hooks/queries/Seva/VolunteerSignup/useVolunteerForm";

// --- Reusable Pure UI Primitives ---
const baseFieldClasses =
  "w-full bg-[#FAF6F0]/80 border border-amber-900/15 rounded-xl px-4 py-3 text-sm sm:text-[15px] font-medium text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#900000]/20 focus:border-[#900000] transition-all placeholder:text-stone-400 disabled:opacity-50 disabled:cursor-not-allowed";

const FormInput = (props) => <input className={baseFieldClasses} {...props} />;

const FormSelect = ({ children, ...props }) => (
  <select
    className={`${baseFieldClasses} ${
      !props.disabled ? "cursor-pointer text-stone-800" : "text-stone-400"
    }`}
    {...props}
  >
    {children}
  </select>
);

const FormTextarea = (props) => (
  <textarea className={`${baseFieldClasses} resize-none`} {...props} />
);

const labelClasses =
  "block text-[11px] font-extrabold uppercase tracking-wider text-stone-700 mb-1.5 pl-0.5";

// --- Extracted Pure UI DatePicker ---
const MONTHS = [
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
const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const CustomDatePicker = ({ name, value, onChange, primaryColor }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(
    value
      ? new Date(value)
      : new Date(new Date().setFullYear(new Date().getFullYear() - 25)),
  );
  const calendarRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysCount = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const days = Array.from({ length: daysCount }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDay }, (_, i) => i);

  const handleDayClick = (day) => {
    try {
      const selected = new Date(year, month, day);
      const y = selected.getFullYear();
      const m = String(selected.getMonth() + 1).padStart(2, "0");
      const d = String(selected.getDate()).padStart(2, "0");
      onChange({ target: { name, value: `${y}-${m}-${d}` } });
      setIsOpen(false);
    } catch (error) {
      console.error(`[DatePicker UI Error] ${new Date().toISOString()}`, error);
    }
  };

  const displayValue = value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <div className="relative w-full" ref={calendarRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={`w-full bg-[#FAF6F0]/80 border rounded-xl px-4 py-3 text-sm sm:text-[15px] font-medium cursor-pointer transition-all flex items-center justify-between focus:outline-none ${
          isOpen
            ? "bg-white border-[#900000] ring-2 ring-[#900000]/20"
            : "border-amber-900/15 hover:border-amber-400"
        }`}
      >
        <span className={displayValue ? "text-stone-800" : "text-stone-400"}>
          {displayValue || "DD / MM / YYYY"}
        </span>
        <Calendar
          className="w-4 h-4 shrink-0"
          style={{ color: primaryColor }}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Choose Date of Birth"
          className="absolute top-[calc(100%+8px)] left-0 p-4 sm:p-5 bg-[#FFFDF9] rounded-2xl shadow-[0_16px_40px_-10px_rgba(41,0,0,0.28)] border border-amber-200/90 z-50 w-[300px] sm:w-[320px] animate-in fade-in zoom-in-95 duration-200"
        >
          <div className="flex justify-between items-center mb-4 pb-2.5 border-b border-amber-900/10">
            <button
              type="button"
              onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
              aria-label="Previous month"
              className="p-1.5 hover:bg-[#FEF3C7]/70 rounded-full text-stone-600 hover:text-[#900000] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-1.5 font-bold text-stone-900 text-sm">
              <span style={{ fontFamily: APP_FONTS?.heading }}>
                {MONTHS[month]}
              </span>
              <select
                value={year}
                aria-label="Select year"
                onChange={(e) =>
                  setCurrentDate(new Date(Number(e.target.value), month, 1))
                }
                className="bg-[#FAF6F0] border border-amber-900/15 rounded-lg px-2 py-1 text-xs font-extrabold cursor-pointer outline-none hover:border-amber-400 transition-colors"
                style={{ color: primaryColor }}
              >
                {Array.from(
                  { length: 100 },
                  (_, i) => new Date().getFullYear() - i,
                ).map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="p-1.5 hover:bg-[#FEF3C7]/70 rounded-full text-stone-600 hover:text-[#900000] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-7 mb-2">
            {DAYS.map((d) => (
              <div
                key={d}
                className="text-center text-[11px] font-extrabold uppercase text-amber-800/80 pb-1"
              >
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1.5 gap-x-1">
            {blanks.map((_, i) => (
              <div key={`blank-${i}`} className="w-9 h-9" />
            ))}
            {days.map((day) => {
              const currentDateStr = `${year}-${String(month + 1).padStart(
                2,
                "0",
              )}-${String(day).padStart(2, "0")}`;
              const isSelected = value === currentDateStr;
              return (
                <button
                  type="button"
                  key={day}
                  onClick={() => handleDayClick(day)}
                  className={`w-9 h-9 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "text-white shadow-sm scale-105"
                      : "text-stone-700 hover:bg-[#FEF3C7]/80 hover:text-[#900000]"
                  }`}
                  style={{
                    backgroundColor: isSelected ? primaryColor : undefined,
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const VOLUNTEER_AREAS = [
  "FRONT DESK",
  "OTHERS",
  "GARDEN",
  "FLOWERS ( GARLAND MAKING )",
  "RELIGIOUS",
  "INFORMATION TECHNOLOGY",
  "YOUTH (AAKAAR)",
  "PUBLICATIONS",
  "DECORATIONS",
  "HUNDI COLLECTION",
  "ENGINEERING",
  "CULTURAL",
];

// --- Main Presentational Component ---
export const VolunteerSignUp = () => {
  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  // 1. Hook encapsulates ALL business logic, state, and API handling
  const {
    state: {
      formData,
      isUploading,
      isSubmitting,
      uploadError,
      uploadedFileMeta,
      isTermsAccepted,
      isTermsModalOpen,
      statesList,
      citiesList,
      isCitiesLoading,
    },
    handlers: {
      handleInputChange,
      handleNumericKeyDown,
      handleFileChange,
      handleClearForm,
      handleTermsClick,
      handleSubmit,
      setIsTermsModalOpen,
      setIsTermsAccepted,
    },
  } = useVolunteerForm();

  // Escape key & scroll lock cleanup for Terms modal
  useEffect(() => {
    if (!isTermsModalOpen) return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsTermsModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isTermsModalOpen, setIsTermsModalOpen]);

  return (
    <section
      className="w-full min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8 pb-20 text-stone-900 antialiased selection:bg-[#FEF3C7] selection:text-[#900000]"
      style={{
        background:
          "linear-gradient(180deg, #F7EFE4 0%, #FBF7F0 45%, #F6EDE0 100%)",
        fontFamily: APP_FONTS?.body,
      }}
      aria-labelledby="volunteer-signup-heading"
    >
      <div className="max-w-5xl mx-auto">
        <div className="rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_12px_36px_-12px_rgba(126,0,0,0.16)] overflow-hidden">
          {/* Top Heritage Maroon & Saffron Gold Accent Spine */}
          <div
            className="h-1.5 w-full"
            style={{
              background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
            }}
          />

          <div className="p-6 sm:p-10 md:p-12">
            {/* Header */}
            <div className="text-center mb-8 sm:mb-10 flex flex-col items-center">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-[#FEF3C7]/85 px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] mb-2.5"
                style={{ color: primaryColor }}
              >
                <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Selfless Service · Seva</span>
              </span>

              <h1
                id="volunteer-signup-heading"
                className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight"
                style={{
                  color: primaryColor,
                  fontFamily: APP_FONTS?.heading,
                }}
              >
                Volunteer Registration Form
              </h1>

              <img
                src={dividerImg}
                alt=""
                aria-hidden="true"
                className="mt-3 sm:mt-4 w-48 sm:w-72 md:w-80 h-auto opacity-85 pointer-events-none"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* Photo Upload + First & Last Name */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                <fieldset
                  className={`rounded-xl border px-4 pb-3.5 pt-2 bg-[#FAF6F0]/60 transition-colors ${
                    uploadError
                      ? "border-red-400 bg-red-50/40"
                      : "border-amber-900/15"
                  }`}
                >
                  <legend className="text-[11px] font-extrabold uppercase tracking-wider text-stone-700 px-2 bg-[#FFFDF9] rounded border border-amber-900/10 flex items-center gap-1">
                    <Upload
                      className="w-3 h-3 text-[#900000]"
                      aria-hidden="true"
                    />
                    <span>Upload Photo</span>
                  </legend>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    disabled={isUploading}
                    className="block w-full text-xs text-stone-600 file:mr-3 file:py-1.5 file:px-3.5 file:rounded-lg file:border file:border-amber-300/80 file:text-xs file:font-extrabold file:bg-[#FEF3C7]/80 file:text-[#900000] hover:file:bg-[#FEF3C7] file:cursor-pointer disabled:opacity-50 mt-1.5"
                  />
                  {isUploading && (
                    <p className="text-xs font-semibold text-amber-800 mt-2 animate-pulse">
                      Uploading...
                    </p>
                  )}
                  {uploadError && (
                    <p
                      role="alert"
                      className="text-xs font-semibold text-red-600 mt-2"
                    >
                      {uploadError}
                    </p>
                  )}
                  {uploadedFileMeta?.extractedFilename && !isUploading && (
                    <p className="text-xs font-semibold text-emerald-700 mt-2 truncate">
                      Uploaded: {uploadedFileMeta.extractedFilename}
                    </p>
                  )}
                </fieldset>

                <div className="flex flex-col justify-end">
                  <label htmlFor="vol-first-name" className={labelClasses}>
                    First Name <span className="text-red-600">*</span>
                  </label>
                  <FormInput
                    id="vol-first-name"
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                    placeholder="First Name"
                  />
                </div>

                <div className="flex flex-col justify-end">
                  <label htmlFor="vol-last-name" className={labelClasses}>
                    Last Name <span className="text-red-600">*</span>
                  </label>
                  <FormInput
                    id="vol-last-name"
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                    placeholder="Last Name"
                  />
                </div>
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                <div>
                  <label htmlFor="vol-email" className={labelClasses}>
                    Email <span className="text-red-600">*</span>
                  </label>
                  <FormInput
                    id="vol-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    placeholder="Email"
                  />
                </div>
                <div>
                  <label htmlFor="vol-mobile" className={labelClasses}>
                    Phone Number <span className="text-red-600">*</span>
                  </label>
                  <FormInput
                    id="vol-mobile"
                    type="tel"
                    inputMode="numeric"
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleInputChange}
                    onKeyDown={handleNumericKeyDown}
                    required
                    placeholder="Phone Number"
                  />
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                <div>
                  <label htmlFor="vol-emrg-name" className={labelClasses}>
                    Emergency Contact Name
                  </label>
                  <FormInput
                    id="vol-emrg-name"
                    type="text"
                    name="emrgContactName"
                    value={formData.emrgContactName}
                    onChange={handleInputChange}
                    placeholder="Emergency Contact Name"
                  />
                </div>
                <div>
                  <label htmlFor="vol-emrg-number" className={labelClasses}>
                    Emergency Contact Number
                  </label>
                  <FormInput
                    id="vol-emrg-number"
                    type="tel"
                    inputMode="numeric"
                    name="emrgContactNumber"
                    value={formData.emrgContactNumber}
                    onChange={handleInputChange}
                    onKeyDown={handleNumericKeyDown}
                    placeholder="Emergency Contact Number"
                  />
                </div>
              </div>

              {/* Date of Birth & Gender */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                <div>
                  <span className={labelClasses}>Date of Birth</span>
                  <CustomDatePicker
                    name="dob"
                    value={formData.dob}
                    onChange={handleInputChange}
                    primaryColor={primaryColor}
                  />
                </div>

                <div>
                  <span className={labelClasses}>Select Gender</span>
                  <div className="grid grid-cols-2 gap-3">
                    {["Male", "Female"].map((genderOption) => {
                      const isChecked = formData.gender === genderOption;
                      return (
                        <label
                          key={genderOption}
                          className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl border text-sm font-bold cursor-pointer transition-all ${
                            isChecked
                              ? "bg-[#FEF3C7]/75 border-amber-400 text-[#900000] shadow-2xs"
                              : "bg-[#FAF6F0]/80 border-amber-900/15 text-stone-700 hover:bg-amber-50/60"
                          }`}
                        >
                          <input
                            type="radio"
                            name="gender"
                            value={genderOption}
                            checked={isChecked}
                            onChange={handleInputChange}
                            className="w-4 h-4 cursor-pointer"
                            style={{ accentColor: primaryColor }}
                          />
                          <span>{genderOption}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Address & County */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                <div>
                  <label htmlFor="vol-address" className={labelClasses}>
                    Address
                  </label>
                  <FormInput
                    id="vol-address"
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Address"
                  />
                </div>
                <div>
                  <label htmlFor="vol-country" className={labelClasses}>
                    County
                  </label>
                  <FormInput
                    id="vol-country"
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    placeholder="County"
                  />
                </div>
              </div>

              {/* State, City & Zipcode */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                <div>
                  <label htmlFor="vol-state" className={labelClasses}>
                    State
                  </label>
                  <FormSelect
                    id="vol-state"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                  >
                    <option value="" disabled className="text-stone-400">
                      Select State
                    </option>
                    {statesList?.map((state) => (
                      <option key={state.code} value={state.code}>
                        {state.name}
                      </option>
                    ))}
                  </FormSelect>
                </div>

                <div>
                  <label htmlFor="vol-city" className={labelClasses}>
                    City
                  </label>
                  <FormSelect
                    id="vol-city"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    disabled={!formData.state || isCitiesLoading}
                  >
                    <option value="" disabled className="text-stone-400">
                      {isCitiesLoading ? "Loading cities..." : "Select City"}
                    </option>
                    {citiesList?.map((city) => (
                      <option key={city.name} value={city.name}>
                        {city.name}
                      </option>
                    ))}
                  </FormSelect>
                </div>

                <div>
                  <label htmlFor="vol-zip" className={labelClasses}>
                    Zipcode
                  </label>
                  <FormInput
                    id="vol-zip"
                    type="text"
                    inputMode="numeric"
                    name="zip"
                    value={formData.zip}
                    onChange={handleInputChange}
                    onKeyDown={handleNumericKeyDown}
                    placeholder="Zipcode"
                  />
                </div>
              </div>

              {/* Volunteer Area Multi-Select Fieldset */}
              <fieldset className="rounded-2xl border border-amber-900/15 bg-[#FAF6F0]/55 p-5 sm:p-6 mt-2">
                <legend
                  className="text-xs sm:text-sm font-extrabold uppercase tracking-wider px-3.5 py-1 rounded-full bg-[#FEF3C7] border border-amber-300/80 shadow-2xs"
                  style={{ color: primaryColor }}
                >
                  Volunteer Area
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mt-3">
                  {VOLUNTEER_AREAS.map((area) => {
                    const isSelected = formData.volunteerArea.includes(area);
                    return (
                      <label
                        key={area}
                        className={`flex items-center gap-3 cursor-pointer p-3 rounded-xl border transition-all duration-150 ${
                          isSelected
                            ? "bg-gradient-to-r from-[#FFF8EB] to-[#FEF3C7]/70 border-amber-400 shadow-2xs"
                            : "bg-white border-amber-900/10 hover:border-amber-400/70 hover:bg-amber-50/40"
                        }`}
                      >
                        <span
                          className={`w-5 h-5 shrink-0 rounded-md border-2 flex items-center justify-center transition-colors ${
                            isSelected
                              ? "border-[#900000] text-amber-200"
                              : "bg-white border-[#900000]/40"
                          }`}
                          style={{
                            backgroundColor: isSelected
                              ? primaryColor
                              : undefined,
                          }}
                        >
                          {isSelected && (
                            <Check
                              className="w-3 h-3 stroke-[3]"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <input
                          type="checkbox"
                          name={area}
                          value={area}
                          checked={isSelected}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <span
                          className={`text-xs font-bold text-left leading-snug flex-1 ${
                            isSelected ? "" : "text-stone-700"
                          }`}
                          style={{
                            color: isSelected ? primaryColor : undefined,
                          }}
                        >
                          {area}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {/* Weekly Commitment Hours */}
              <div>
                <label htmlFor="vol-hours" className={labelClasses}>
                  How many hours per week are you committed to volunteer?
                </label>
                <FormInput
                  id="vol-hours"
                  type="text"
                  inputMode="numeric"
                  name="workingHours"
                  value={formData.workingHours}
                  onChange={handleInputChange}
                  onKeyDown={handleNumericKeyDown}
                  placeholder="Hrs Per Week"
                />
              </div>

              {/* Notes */}
              <div>
                <label htmlFor="vol-notes" className={labelClasses}>
                  Notes
                </label>
                <FormTextarea
                  id="vol-notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows="5"
                  placeholder="Notes"
                />
              </div>

              {/* Terms & Conditions Acceptance Banner */}
              <div
                className={`p-4 rounded-xl border transition-colors flex items-center gap-3 ${
                  isTermsAccepted
                    ? "bg-emerald-50/70 border-emerald-200"
                    : "bg-[#FEF3C7]/55 border-amber-300/80"
                }`}
              >
                <input
                  type="checkbox"
                  id="terms"
                  name="terms"
                  checked={isTermsAccepted}
                  readOnly
                  onClick={handleTermsClick}
                  className="w-5 h-5 rounded border-amber-400 cursor-pointer shrink-0"
                  style={{ accentColor: primaryColor }}
                />
                <label
                  htmlFor="terms"
                  onClick={handleTermsClick}
                  className={`text-xs sm:text-sm font-bold cursor-pointer select-none ${
                    isTermsAccepted ? "text-emerald-900" : ""
                  }`}
                  style={!isTermsAccepted ? { color: primaryColor } : undefined}
                >
                  Please Accept Our Terms and Conditions.
                </label>
              </div>

              {/* Submit & Cancel Actions */}
              <div className="flex flex-wrap justify-center gap-3.5 pt-5 border-t border-amber-900/10">
                <button
                  type="submit"
                  disabled={isSubmitting || isUploading}
                  className="inline-flex items-center justify-center gap-2 min-w-[160px] h-11 px-8 text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider rounded-xl shadow-md transition-all hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="w-4 h-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>SUBMITTING...</span>
                    </>
                  ) : (
                    "SUBMIT"
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleClearForm}
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center min-w-[140px] h-11 px-8 rounded-xl border border-amber-900/20 bg-white hover:bg-stone-100 text-stone-700 text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
                >
                  CANCEL
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Render Code of Conduct Modal */}
      {isTermsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="volunteer-terms-modal-title"
          onMouseDown={() => setIsTermsModalOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/70 backdrop-blur-xs p-4 sm:p-6 animate-in fade-in duration-200"
        >
          <div
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] rounded-2xl border border-amber-200/90 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
          >
            {/* Top Heritage Maroon & Gold Accent Spine */}
            <div
              className="h-1.5 w-full shrink-0"
              style={{
                background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
              }}
            />

            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 bg-[#FAF6F0] border-b border-amber-900/15 shrink-0">
              <div className="flex items-center gap-2.5">
                <ShieldCheck
                  className="w-5 h-5 shrink-0"
                  style={{ color: primaryColor }}
                  aria-hidden="true"
                />
                <h2
                  id="volunteer-terms-modal-title"
                  className="text-lg sm:text-xl font-bold uppercase tracking-tight"
                  style={{
                    color: primaryColor,
                    fontFamily: APP_FONTS?.heading,
                  }}
                >
                  HTKY VOLUNTEER CODE OF CONDUCT
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsTermsModalOpen(false)}
                aria-label="Close Volunteer Code of Conduct"
                className="w-8 h-8 rounded-full border border-amber-200/80 bg-white text-stone-500 hover:text-[#900000] hover:bg-red-50 flex items-center justify-center transition-colors focus:outline-none cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-stone-700 text-xs sm:text-sm leading-relaxed">
              <p>
                Volunteers are at the heart of htky. Outstanding Volunteerism is
                what makes htky a temple that is loved by all devotees. htky’s
                volunteers exemplify the sentiments in Bhagavad Gita 5.8 that
                talks about humble and selfless Karma Yogi. htky appreciates the
                time volunteers put in to serve the temple and acknowledges that
                their selfless service has sustained the temple operations and
                makes it one of the leading temples in the region. We thank you
                for your great service. We request the volunteers to abide by
                the temple code of conduct and sign this form for our record.
              </p>

              <p className="font-bold text-stone-900 bg-[#FEF3C7]/45 border border-amber-300/60 rounded-xl p-4">
                I, {formData.firstName} {formData.lastName}, want to serve the
                Devatas at htky, and the devotee community at htky as a Seva. I
                recognize that my primary responsibility is to project a
                positive, professional image and provide the best possible
                assistance and information to the devotees, public, staff and
                other volunteers at all times (including through verbal and
                electronic communications). I understand that I will be held to
                each of the following:
              </p>

              <div className="space-y-4">
                <div>
                  <h3
                    className="font-bold text-base"
                    style={{
                      color: primaryColor,
                      fontFamily: APP_FONTS?.heading,
                    }}
                  >
                    1. Mutual Respect, Integrity and Courtesy
                  </h3>
                  <ul className="list-disc pl-5 mt-1.5 space-y-1">
                    <li>
                      As a Volunteer, I will treat each other, devotees and
                      employees (staff & Priests) of htky with respect, trust,
                      integrity and dignity.
                    </li>
                    <li>
                      I will abide by the following creed, "
                      <span className="font-bold">CARE</span> -{" "}
                      <span className="font-bold">
                        C(Courteous) A(Attentive) R(Responsive) and
                        E(Empathetic)
                      </span>
                      " while working with devotees, other volunteers, and
                      employees
                    </li>
                    <li>
                      I understand anger, outbursts, and abusive behavior are a
                      poison for spirituality; such unbecoming behavior will not
                      be tolerated in the temple, and by the Board of Trustees
                    </li>
                  </ul>
                </div>

                <div>
                  <h3
                    className="font-bold text-base"
                    style={{
                      color: primaryColor,
                      fontFamily: APP_FONTS?.heading,
                    }}
                  >
                    2. Use of Respectful Language
                  </h3>
                  <ul className="list-disc pl-5 mt-1.5 space-y-1">
                    <li>
                      I will abide by the following creed, "
                      <span className="font-bold">CARE</span> -{" "}
                      <span className="font-bold">
                        C(Courteous) A(Attentive) R(Responsive) and
                        E(Empathetic)
                      </span>
                      " while working with devotees, other volunteers, and
                      employees
                    </li>
                    <li>
                      I understand anger, outbursts, and abusive behavior are a
                      poison for spirituality; such unbecoming behavior will not
                      be tolerated in the temple, and by the Board of Trustees
                    </li>
                  </ul>
                </div>

                <div>
                  <h3
                    className="font-bold text-base"
                    style={{
                      color: primaryColor,
                      fontFamily: APP_FONTS?.heading,
                    }}
                  >
                    3. Reporting Protocols
                  </h3>
                  <ul className="list-disc pl-5 mt-1.5 space-y-1">
                    <li>
                      Differences of opinion shall be resolved with mutual and
                      cordial discussions and by following appropriate reporting
                      protocols.
                    </li>
                    <li>
                      If the differences cannot be resolved with mutual
                      discussions, then I will escalate the issue to the General
                      Manager or Vice Chair of Operations.
                    </li>
                    <li>
                      Any violation of the code of conduct by the volunteer will
                      result in a warning notice that will be sent by the Vice
                      Chair of Operations to the volunteer.
                    </li>
                    <li>
                      Second such incident will result in a referral of the
                      incident to the Ombudsperson by the Chairperson.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-amber-900/15">
                <p className="font-bold text-stone-900 mb-3">
                  I have read the htky Volunteer Code of Conduct and understand
                  that I will be held accountable for my actions.
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-12 text-xs sm:text-sm">
                  <p>
                    Accepted:{" "}
                    <span
                      className="underline font-bold px-2"
                      style={{ color: primaryColor }}
                    >
                      {`${formData.firstName} ${formData.lastName}`.trim() ||
                        "___________________"}
                    </span>
                  </p>
                  <p>
                    Date:{" "}
                    <span className="font-bold text-stone-900">
                      {new Date().toLocaleDateString("en-GB")}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-amber-900/15 bg-[#FAF6F0] flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsTermsModalOpen(false)}
                className="px-5 py-2.5 rounded-xl border border-amber-900/20 bg-white hover:bg-stone-100 text-stone-700 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsTermsAccepted(true);
                  setIsTermsModalOpen(false);
                }}
                className="px-7 py-2.5 text-white text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all hover:opacity-95 shadow-sm cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
