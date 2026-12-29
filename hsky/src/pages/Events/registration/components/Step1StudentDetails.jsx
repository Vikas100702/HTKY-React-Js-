import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { APP_COLORS } from "@/constants/appColors";
import { useGetConsentPolicies } from "@/hooks/queries/Events/useGetConsentPolicies";
import { useGetSchoolGrades } from "../../../../hooks/queries/ClassResgistration/useGetSchoolGrades";
import { ParentLoginModal } from "@/components/auth/ParentLoginModal";
import { ConsentPolicyModal } from "./ConsentPolicyModal";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants/routes";

const HEAR_ABOUT_OPTIONS = [
  "Existing Student",
  "Through Friends/Family",
  "Social Media",
  "Other",
];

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
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const INPUT_CLASS =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#900000] focus:outline-none focus:ring-2 focus:ring-[#900000]/15 transition-colors disabled:bg-stone-100 disabled:text-stone-500";

const LABEL_CLASS = "block text-xs font-semibold text-stone-700 mb-1";

const SECTION_BOX_CLASS =
  "rounded-lg border border-stone-300 bg-white p-3.5 sm:p-4 space-y-3";

const createEmptyStudent = (index = 1) => ({
  id: `student-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
  firstName: "",
  lastName: "",
  grade: "",
  isExisting: false,
});

const parseSlashDate = (value) => {
  if (!value || typeof value !== "string") return null;
  const parts = value.trim().split("/");
  if (parts.length !== 3) return null;
  const [mm, dd, yyyy] = parts.map((p) => parseInt(p, 10));
  if (!mm || !dd || !yyyy || mm < 1 || mm > 12 || dd < 1 || dd > 31) {
    return null;
  }
  const date = new Date(yyyy, mm - 1, dd);
  return isNaN(date.getTime()) ? null : date;
};

const formatToSlashDate = (year, monthIndex, day) => {
  const mm = String(monthIndex + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${mm}/${dd}/${year}`;
};

/**
 * Heritage Calendar Popover for Consent Signed Date.
 * Allows selecting ONLY Today and Future dates in `MM/DD/YYYY` format.
 * Past dates, past months, and past years are disabled.
 */
const ConsentDatePicker = ({ value, onChange, primaryColor }) => {
  const todayMidnight = (() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  })();

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();

  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => {
    const parsed = parseSlashDate(value);
    if (parsed && parsed.getTime() >= todayMidnight) return parsed;
    return new Date();
  });
  const calendarRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const daysCount = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const days = Array.from({ length: daysCount }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDay }, (_, i) => i);

  // Only current year through next 20 years
  const yearOptions = Array.from({ length: 21 }, (_, i) => currentYear + i);

  const isPrevMonthDisabled =
    year < currentYear || (year === currentYear && month <= currentMonth);

  const handleToggle = () => {
    if (!isOpen) {
      const parsed = parseSlashDate(value);
      setViewDate(
        parsed && parsed.getTime() >= todayMidnight ? parsed : new Date(),
      );
    }
    setIsOpen((prev) => !prev);
  };

  const handleDaySelect = (day) => {
    const cellMidnight = new Date(year, month, day).getTime();
    if (cellMidnight < todayMidnight) return;
    onChange(formatToSlashDate(year, month, day));
    setIsOpen(false);
  };

  const handleYearChange = (selectedYear) => {
    const nextMonth =
      selectedYear === currentYear && month < currentMonth
        ? currentMonth
        : month;
    setViewDate(new Date(selectedYear, nextMonth, 1));
  };

  return (
    <div className="relative w-full" ref={calendarRef}>
      <button
        id="reg-consent-date"
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={`${INPUT_CLASS} flex items-center justify-between gap-2 text-left cursor-pointer`}
      >
        <span className={value ? "text-stone-900" : "text-stone-400"}>
          {value || "MM/DD/YYYY"}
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
          aria-label="Choose Consent Signed Date"
          className="absolute bottom-[calc(100%+8px)] right-0 sm:left-0 sm:right-auto p-3.5 bg-[#FFFDF9] rounded-xl shadow-[0_16px_40px_-10px_rgba(41,0,0,0.28)] border border-amber-200/90 z-50 w-[280px] sm:w-[300px]"
        >
          {/* Month / Year Navigation */}
          <div className="flex justify-between items-center mb-3 pb-2 border-b border-amber-900/10">
            <button
              type="button"
              disabled={isPrevMonthDisabled}
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              aria-label="Previous month"
              className={`p-1.5 rounded-full transition-colors ${
                isPrevMonthDisabled
                  ? "text-stone-300 cursor-not-allowed"
                  : "text-stone-600 hover:bg-[#FEF3C7]/70 hover:text-[#900000] cursor-pointer"
              }`}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-1.5 font-bold text-stone-900 text-xs sm:text-sm">
              <span>{MONTHS[month]}</span>
              <select
                value={year}
                aria-label="Select year"
                onChange={(e) => handleYearChange(Number(e.target.value))}
                className="bg-[#FAF6F0] border border-amber-900/15 rounded-md px-1.5 py-0.5 text-xs font-bold cursor-pointer outline-none"
                style={{ color: primaryColor }}
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="p-1.5 hover:bg-[#FEF3C7]/70 rounded-full text-stone-600 hover:text-[#900000] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Weekday Row */}
          <div className="grid grid-cols-7 mb-1.5">
            {WEEKDAYS.map((d) => (
              <div
                key={d}
                className="text-center text-[10px] font-extrabold uppercase text-amber-800/80 pb-1"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Day Grid (Only Today & Future selectable) */}
          <div className="grid grid-cols-7 gap-y-1 gap-x-0.5">
            {blanks.map((_, i) => (
              <div key={`blank-${i}`} className="w-8 h-8" />
            ))}
            {days.map((day) => {
              const cellMidnight = new Date(year, month, day).getTime();
              const isPast = cellMidnight < todayMidnight;
              const isToday = cellMidnight === todayMidnight;
              const dateStr = formatToSlashDate(year, month, day);
              const isSelected = value === dateStr;

              return (
                <button
                  key={day}
                  type="button"
                  disabled={isPast}
                  onClick={() => handleDaySelect(day)}
                  className={`relative w-8 h-8 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    isPast
                      ? "text-stone-300 cursor-not-allowed select-none"
                      : isSelected
                        ? "text-white shadow-xs cursor-pointer"
                        : "text-stone-700 hover:bg-[#FEF3C7]/80 hover:text-[#900000] cursor-pointer"
                  }`}
                  style={
                    !isPast && isSelected
                      ? { backgroundColor: primaryColor }
                      : undefined
                  }
                >
                  <span>{day}</span>
                  {isToday && !isSelected && (
                    <span
                      className="absolute bottom-1 h-1 w-1 rounded-full"
                      style={{ backgroundColor: primaryColor }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Compact read-only key-value display item for autofilled/verified data.
 */
const ReadOnlyField = ({ label, value, badge = null }) => (
  <div className="rounded-md bg-stone-50 border border-stone-200/80 px-3 py-2">
    <div className="flex items-center justify-between gap-2 mb-0.5">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
        {label}
      </span>
      {badge}
    </div>
    <p className="text-sm font-medium text-stone-900 break-words">
      {value && String(value).trim() ? value : "—"}
    </p>
  </div>
);

/**
 * Reusable parent details fieldset for Mother or Father.
 */
const ParentDetailsSection = ({
  role,
  isPrimary,
  formData,
  onChange,
  primaryColor,
  verification,
}) => {
  const isMother = role === "Mother";
  const prefix = isMother ? "mother" : "father";
  const title = isMother ? "Mother's Details" : "Father's Details";

  const emailValue = formData[`${prefix}Email`] || "";
  const phoneValue = formData[`${prefix}Phone`] || "";
  const firstNameValue = formData[`${prefix}FirstName`] || "";
  const lastNameValue = formData[`${prefix}LastName`] || "";
  const whatsappValue = formData[`${prefix}WhatsappConsent`] || "";

  const isLockedReadOnly = verification.isEmailVerified;

  return (
    <fieldset
      className={`${SECTION_BOX_CLASS} ${
        isPrimary ? "border-[#900000]/40 bg-[#FFFDFB]" : ""
      }`}
    >
      <legend className="px-1.5 text-sm font-bold text-stone-900 inline-flex items-center gap-2">
        <span>{title}</span>
        {isPrimary && (
          <span
            className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white"
            style={{ backgroundColor: primaryColor }}
          >
            Primary
          </span>
        )}
      </legend>

      {isLockedReadOnly ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <ReadOnlyField
              label="Email"
              value={emailValue}
              badge={
                isPrimary ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                    <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                    Verified
                  </span>
                ) : null
              }
            />
            <ReadOnlyField
              label="Phone Number"
              value={phoneValue ? `+1 ${phoneValue}` : ""}
            />
            <ReadOnlyField label="First Name" value={firstNameValue} />
            <ReadOnlyField label="Last Name" value={lastNameValue} />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-700 pt-0.5">
            <span className="font-semibold">
              Hindu School WhatsApp group consent:
            </span>
            <span className="font-bold text-stone-900">
              {whatsappValue || "—"}
            </span>
          </div>

          {isPrimary && verification.statusMessage?.text && (
            <p
              role={
                verification.statusMessage.type === "error" ? "alert" : "status"
              }
              className={`text-xs font-medium ${
                verification.statusMessage.type === "error"
                  ? "text-red-600"
                  : "text-emerald-700"
              }`}
            >
              {verification.statusMessage.text}
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor={`reg-${prefix}-email`} className={LABEL_CLASS}>
                Email {isPrimary && <span className="text-red-600">*</span>}
              </label>
              <div className="flex items-stretch gap-2">
                <input
                  id={`reg-${prefix}-email`}
                  type="email"
                  value={emailValue}
                  disabled={isPrimary && verification.isLoadingDetails}
                  onChange={(e) => {
                    onChange(`${prefix}Email`, e.target.value);
                    if (isPrimary && verification.statusMessage?.text) {
                      verification.resetVerification();
                    }
                  }}
                  placeholder="Enter Email"
                  className={INPUT_CLASS}
                />

                {isPrimary && (
                  <button
                    type="button"
                    onClick={verification.handleOpenVerifyModal}
                    disabled={verification.isLoadingDetails}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg text-white text-xs font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {verification.isLoadingDetails && (
                      <Loader2
                        className="w-3.5 h-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>Verify</span>
                  </button>
                )}
              </div>

              {isPrimary && verification.statusMessage?.text && (
                <p
                  role={
                    verification.statusMessage.type === "error"
                      ? "alert"
                      : "status"
                  }
                  className={`mt-1.5 text-xs font-medium ${
                    verification.statusMessage.type === "error"
                      ? "text-red-600"
                      : "text-emerald-700"
                  }`}
                >
                  {verification.statusMessage.text}
                </p>
              )}
            </div>

            <div>
              <label htmlFor={`reg-${prefix}-phone`} className={LABEL_CLASS}>
                Phone number
              </label>
              <div className="flex rounded-lg border border-stone-300 bg-white overflow-hidden focus-within:border-[#900000] focus-within:ring-2 focus-within:ring-[#900000]/15">
                <span className="inline-flex items-center px-3 bg-stone-50 border-r border-stone-200 text-xs font-semibold text-stone-700 shrink-0">
                  +1
                </span>
                <input
                  id={`reg-${prefix}-phone`}
                  type="tel"
                  value={phoneValue}
                  onChange={(e) => onChange(`${prefix}Phone`, e.target.value)}
                  placeholder="Enter Phone Number"
                  className="w-full px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={`reg-${prefix}-first-name`}
                className={LABEL_CLASS}
              >
                First Name
              </label>
              <input
                id={`reg-${prefix}-first-name`}
                type="text"
                value={firstNameValue}
                onChange={(e) => onChange(`${prefix}FirstName`, e.target.value)}
                placeholder="Enter First Name"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor={`reg-${prefix}-last-name`}
                className={LABEL_CLASS}
              >
                Last Name
              </label>
              <input
                id={`reg-${prefix}-last-name`}
                type="text"
                value={lastNameValue}
                onChange={(e) => onChange(`${prefix}LastName`, e.target.value)}
                placeholder="Enter Last Name"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="pt-0.5 flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="text-xs font-semibold text-stone-800">
              Consent to add my cell number to Hindu School WhatsApp group
            </span>
            <div className="flex items-center gap-4">
              {["Yes", "No"].map((choice) => (
                <label
                  key={choice}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-800 cursor-pointer"
                >
                  <input
                    type="radio"
                    name={`${prefix}WhatsappConsent`}
                    checked={whatsappValue === choice}
                    onChange={() =>
                      onChange(`${prefix}WhatsappConsent`, choice)
                    }
                    className="h-3.5 w-3.5 accent-[#900000] cursor-pointer"
                  />
                  <span>{choice}</span>
                </label>
              ))}
            </div>
          </div>
        </>
      )}
    </fieldset>
  );
};

export const Step1StudentDetails = ({
  formData,
  onChange,
  onNext,
  onCancel,
  verification,
  isSubmitting = false,
  allowEditExistingGrade = false,
  lockedGradeStudentIds = [],
}) => {
  const [validationError, setValidationError] = useState("");
  const [activeConsentType, setActiveConsentType] = useState(null);
  const primaryColor = APP_COLORS?.primary || "#900000";
  const navigate = useNavigate();

  const { data: consentPolicies } = useGetConsentPolicies();
  const { data: gradeOptions = [], isLoading: isGradesLoading } =
    useGetSchoolGrades();

  const lockedGradeSet = useMemo(
    () =>
      new Set(
        (Array.isArray(lockedGradeStudentIds) ? lockedGradeStudentIds : []).map(
          (id) => String(id).trim(),
        ),
      ),
    [lockedGradeStudentIds],
  );

  const activePolicy = activeConsentType
    ? consentPolicies?.[activeConsentType] || null
    : null;

  const students =
    Array.isArray(formData.students) && formData.students.length > 0
      ? formData.students
      : [createEmptyStudent(1)];

  const parentOrder =
    formData.primaryParent === "Father"
      ? ["Father", "Mother"]
      : ["Mother", "Father"];

  const handleStudentChange = (studentId, field, value) => {
    const updated = students.map((student) =>
      student.id === studentId ? { ...student, [field]: value } : student,
    );
    onChange("students", updated);
  };

  const handleAddStudent = () => {
    const hasIncompleteStudent = students.some(
      (s) => !String(s.firstName || "").trim() || !String(s.grade || "").trim(),
    );

    if (hasIncompleteStudent) {
      setValidationError(
        "Please fill in First Name and Current School Grade for the existing student row before adding another.",
      );
      return;
    }

    setValidationError("");
    onChange("students", [
      ...students,
      createEmptyStudent(students.length + 1),
    ]);
  };

  const handleRemoveStudent = (studentId) => {
    const target = students.find((s) => s.id === studentId);
    if (!target || target.isExisting || students.length <= 1) return;
    onChange(
      "students",
      students.filter((student) => student.id !== studentId),
    );
  };

  const handleConsentCheckboxClick = (type) => {
    const fieldName =
      type === "parent" ? "parentConsentAgreed" : "volunteerConsent";

    if (formData[fieldName]) {
      onChange(fieldName, false);
      return;
    }

    setActiveConsentType(type);
  };

  const handleAcceptPolicy = () => {
    if (activeConsentType === "parent") {
      onChange("parentConsentAgreed", true);
    } else if (activeConsentType === "volunteer") {
      onChange("volunteerConsent", true);
    }
    setActiveConsentType(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.hearAbout) {
      setValidationError("Please select how you heard about Hindu School.");
      return;
    }

    if (
      formData.hearAbout === "Other" &&
      !String(formData.hearAboutOther || "").trim()
    ) {
      setValidationError("Please specify how you heard about Hindu School.");
      return;
    }

    if (!formData.primaryParent) {
      setValidationError(
        "Please select the Primary Parent (Mother or Father).",
      );
      return;
    }

    if (!verification.isEmailVerified) {
      setValidationError(
        `Please verify ${formData.primaryParent}'s email address via OTP before continuing.`,
      );
      return;
    }

    const firstInvalidStudent = students.find(
      (s) => !String(s.firstName || "").trim() || !String(s.grade || "").trim(),
    );
    if (firstInvalidStudent) {
      setValidationError(
        "Please enter First Name and Current School Grade for every student.",
      );
      return;
    }

    if (!String(formData.consentFirstName || "").trim()) {
      setValidationError(
        "Please enter First Name in the Consent/Disclaimer Signature section.",
      );
      return;
    }

    if (!String(formData.consentSignedDate || "").trim()) {
      setValidationError("Please enter Consent Signed Date.");
      return;
    }

    if (!formData.parentConsentAgreed) {
      setValidationError(
        "Please read and accept the Parent / Guardian Consent to proceed.",
      );
      return;
    }

    setValidationError("");
    onNext();
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        {verification.isLoadingDetails && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800"
          >
            <Loader2
              className="w-4 h-4 animate-spin shrink-0"
              aria-hidden="true"
            />
            <span>Loading your saved parent & student details...</span>
          </div>
        )}

        {validationError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}

        {/* How did you hear about Hindu School? + Primary Parent */}
        <div className="space-y-3">
          {verification.isEmailVerified ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <ReadOnlyField
                label="How did you hear about Hindu School?"
                value={
                  formData.hearAbout === "Other" && formData.hearAboutOther
                    ? `Other — ${formData.hearAboutOther}`
                    : formData.hearAbout
                }
              />
              <ReadOnlyField
                label="Primary Parent"
                value={formData.primaryParent}
              />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-end">
                <div>
                  <label htmlFor="reg-hear-about" className={LABEL_CLASS}>
                    How did you hear about Hindu School?{" "}
                    <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="reg-hear-about"
                    value={formData.hearAbout || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      onChange("hearAbout", value);
                      if (value !== "Other") {
                        onChange("hearAboutOther", "");
                      }
                    }}
                    className={INPUT_CLASS}
                  >
                    <option value="">--select--</option>
                    {HEAR_ABOUT_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                {formData.hearAbout === "Other" && (
                  <div>
                    <label
                      htmlFor="reg-hear-about-other"
                      className={LABEL_CLASS}
                    >
                      Other <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="reg-hear-about-other"
                      type="text"
                      value={formData.hearAboutOther || ""}
                      onChange={(e) =>
                        onChange("hearAboutOther", e.target.value)
                      }
                      placeholder="Other"
                      className={INPUT_CLASS}
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                <span className="text-xs font-semibold text-stone-700">
                  Is Primary Parent <span className="text-red-600">*</span>
                </span>
                <div className="flex items-center gap-5">
                  {["Mother", "Father"].map((parentRole) => (
                    <label
                      key={parentRole}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-800 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="primaryParent"
                        checked={formData.primaryParent === parentRole}
                        onChange={() => {
                          onChange("primaryParent", parentRole);
                          verification.resetVerification();
                        }}
                        className="h-4 w-4 accent-[#900000] cursor-pointer"
                      />
                      <span>{parentRole}</span>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Mother & Father Sections */}
        {parentOrder.map((role) => (
          <ParentDetailsSection
            key={role}
            role={role}
            isPrimary={formData.primaryParent === role}
            formData={formData}
            onChange={onChange}
            primaryColor={primaryColor}
            verification={verification}
          />
        ))}

        {/* Students Detail */}
        <fieldset className={SECTION_BOX_CLASS}>
          <legend className="px-1.5 text-sm font-bold text-stone-900">
            Students Detail
          </legend>

          <div className="space-y-3">
            {students.map((student, idx) => {
              const isExisting = Boolean(student.isExisting);
              const isGradeLocked =
                !allowEditExistingGrade ||
                lockedGradeSet.has(String(student.id));
              const canRemove = !isExisting && students.length > 1;

              if (isExisting) {
                return (
                  <div
                    key={student.id}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center rounded-md bg-stone-50 border border-stone-200/80 px-3 py-2"
                  >
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                        Student-{idx + 1} First Name
                      </span>
                      <p className="text-sm font-medium text-stone-900">
                        {student.firstName || "—"}
                      </p>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                        Last Name
                      </span>
                      <p className="text-sm font-medium text-stone-900">
                        {student.lastName || "—"}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      {isGradeLocked ? (
                        <div>
                          <span className="block text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                            Current School Grade
                          </span>
                          <p className="text-sm font-medium text-stone-900">
                            {student.grade || "—"}
                          </p>
                        </div>
                      ) : (
                        <div className="flex-1 min-w-0">
                          <label
                            htmlFor={`reg-student-${idx}-grade`}
                            className="block text-[11px] font-semibold uppercase tracking-wide text-stone-500 mb-0.5"
                          >
                            Current School Grade
                          </label>
                          <select
                            id={`reg-student-${idx}-grade`}
                            value={student.grade}
                            disabled={isGradesLoading}
                            onChange={(e) =>
                              handleStudentChange(
                                student.id,
                                "grade",
                                e.target.value,
                              )
                            }
                            className={INPUT_CLASS}
                          >
                            <option value="">
                              {isGradesLoading
                                ? "Loading grades..."
                                : "Select Grade"}
                            </option>
                            {gradeOptions.map((g) => (
                              <option key={g.id} value={g.value}>
                                {g.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-stone-200/80 text-stone-700">
                        {isGradeLocked && lockedGradeSet.has(String(student.id))
                          ? "Registered"
                          : "Saved"}
                      </span>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={student.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                >
                  <div className="md:col-span-4">
                    <label
                      htmlFor={`reg-student-${idx}-first`}
                      className={LABEL_CLASS}
                    >
                      Student-{idx + 1} First Name{" "}
                      <span className="text-red-600">*</span>
                    </label>
                    <input
                      id={`reg-student-${idx}-first`}
                      type="text"
                      value={student.firstName}
                      onChange={(e) =>
                        handleStudentChange(
                          student.id,
                          "firstName",
                          e.target.value,
                        )
                      }
                      placeholder="Enter first name"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="md:col-span-4">
                    <label
                      htmlFor={`reg-student-${idx}-last`}
                      className={LABEL_CLASS}
                    >
                      Student-{idx + 1} Last Name
                    </label>
                    <input
                      id={`reg-student-${idx}-last`}
                      type="text"
                      value={student.lastName}
                      onChange={(e) =>
                        handleStudentChange(
                          student.id,
                          "lastName",
                          e.target.value,
                        )
                      }
                      placeholder="Enter last name"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div
                    className={canRemove ? "md:col-span-3" : "md:col-span-4"}
                  >
                    <label
                      htmlFor={`reg-student-${idx}-grade`}
                      className={LABEL_CLASS}
                    >
                      Student-{idx + 1} Current School Grade{" "}
                      <span className="text-red-600">*</span>
                    </label>
                    <select
                      id={`reg-student-${idx}-grade`}
                      value={student.grade}
                      disabled={isGradesLoading}
                      onChange={(e) =>
                        handleStudentChange(student.id, "grade", e.target.value)
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="">
                        {isGradesLoading ? "Loading grades..." : "Select Grade"}
                      </option>
                      {gradeOptions.map((g) => (
                        <option key={g.id} value={g.value}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {canRemove && (
                    <div className="md:col-span-1 flex md:justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveStudent(student.id)}
                        aria-label={`Remove Student-${idx + 1}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleAddStudent}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add More</span>
            </button>
          </div>
        </fieldset>

        {/* Consent/Disclaimer Signature */}
        <fieldset className={SECTION_BOX_CLASS}>
          <legend className="px-1.5 text-sm font-bold text-stone-900">
            Consent/Disclaimer Signature
          </legend>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label htmlFor="reg-consent-first-name" className={LABEL_CLASS}>
                First Name <span className="text-red-600">*</span>
              </label>
              <input
                id="reg-consent-first-name"
                type="text"
                value={formData.consentFirstName || ""}
                onChange={(e) => onChange("consentFirstName", e.target.value)}
                placeholder="Enter first name"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="reg-consent-last-name" className={LABEL_CLASS}>
                Last Name
              </label>
              <input
                id="reg-consent-last-name"
                type="text"
                value={formData.consentLastName || ""}
                onChange={(e) => onChange("consentLastName", e.target.value)}
                placeholder="Enter last name"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="reg-consent-date" className={LABEL_CLASS}>
                Consent Signed Date <span className="text-red-600">*</span>
              </label>
              <ConsentDatePicker
                value={formData.consentSignedDate || ""}
                onChange={(dateStr) => onChange("consentSignedDate", dateStr)}
                primaryColor={primaryColor}
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(formData.parentConsentAgreed)}
              onChange={() => handleConsentCheckboxClick("parent")}
              className="h-4 w-4 rounded border-stone-300 accent-[#900000] cursor-pointer"
            />
            <span>
              I, as a parent/guardian, give my consent.{" "}
              <span className="text-red-600">*</span>
            </span>
          </label>
        </fieldset>

        {/* Volunteer Consent */}
        <fieldset className={SECTION_BOX_CLASS}>
          <legend className="px-1.5 text-sm font-bold text-stone-900">
            Volunteer Consent
          </legend>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(formData.volunteerConsent)}
              onChange={() => handleConsentCheckboxClick("volunteer")}
              className="h-4 w-4 rounded border-stone-300 accent-[#900000] cursor-pointer"
            />
            <span>I would like to sign up as a volunteer. (Optional)</span>
          </label>
        </fieldset>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-stone-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-60 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-lg text-white text-xs font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
            style={{ backgroundColor: primaryColor }}
          >
            {isSubmitting && (
              <Loader2
                className="w-3.5 h-3.5 animate-spin"
                aria-hidden="true"
              />
            )}
            <span>{isSubmitting ? "Saving..." : "Next"}</span>
          </button>
        </div>
      </form>

      {/* Scroll-to-Accept Consent Modal */}
      <ConsentPolicyModal
        isOpen={Boolean(activeConsentType && activePolicy)}
        policy={activePolicy}
        onAccept={handleAcceptPolicy}
        onCancel={() => setActiveConsentType(null)}
      />

      {/* Shared Parent Login Modal */}
      <ParentLoginModal
        isOpen={verification.isLoginModalOpen}
        onClose={() => verification.setIsLoginModalOpen(false)}
        onSuccess={verification.handleLoginSuccess}
        initialEmail={
          formData.primaryParent === "Father"
            ? formData.fatherEmail || ""
            : formData.motherEmail || ""
        }
        initialMethod="email"
        autoSendOtp
        onRegisterClick={() => {
          verification.setIsLoginModalOpen(false);
          navigate(ROUTES.CLASS_REGISTRATION_BASE);
        }}
      />
    </>
  );
};
