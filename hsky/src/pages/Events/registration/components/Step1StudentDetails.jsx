import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Plus, Trash2 } from "lucide-react";
import { APP_COLORS } from "@/constants/appColors";
import { useGetConsentPolicies } from "@/hooks/queries/Events/useGetConsentPolicies";
import { ConsentPolicyModal } from "./ConsentPolicyModal";

const HEAR_ABOUT_OPTIONS = [
  "Existing Student",
  "Through Friends/Family",
  "Social Media",
  "Other",
];

const GRADE_OPTIONS = [
  "Pre-K",
  "Pre-K2",
  "Grade K",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
];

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
});

/**
 * Reusable parent details fieldset for Mother or Father.
 * Renders inline OTP controls only when `isPrimary === true`.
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

  const isEmailLocked = isPrimary && verification.isEmailVerified;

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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Email (+ OTP controls for Primary Parent) */}
        <div>
          <label htmlFor={`reg-${prefix}-email`} className={LABEL_CLASS}>
            Email {isPrimary && <span className="text-red-600">*</span>}
          </label>
          <div className="flex items-stretch gap-2">
            <input
              id={`reg-${prefix}-email`}
              type="email"
              value={emailValue}
              disabled={isEmailLocked}
              onChange={(e) => {
                onChange(`${prefix}Email`, e.target.value);
                if (
                  isPrimary &&
                  (verification.isOtpSent || verification.statusMessage?.text)
                ) {
                  verification.resetVerification();
                }
              }}
              placeholder="Enter Email"
              className={INPUT_CLASS}
            />

            {isPrimary && !verification.isEmailVerified && (
              <button
                type="button"
                onClick={verification.handleSendOtp}
                disabled={verification.isSendingOtp}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg text-white text-xs font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                {verification.isSendingOtp && (
                  <Loader2
                    className="w-3.5 h-3.5 animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span>{verification.isOtpSent ? "Resend" : "Verify"}</span>
              </button>
            )}

            {isPrimary && verification.isEmailVerified && (
              <span className="shrink-0 inline-flex items-center gap-1 px-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Verified</span>
              </span>
            )}
          </div>

          {/* Inline OTP Input (Primary Parent only) */}
          {isPrimary &&
            verification.isOtpSent &&
            !verification.isEmailVerified && (
              <div className="mt-2 flex items-stretch gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={verification.otpCode}
                  onChange={(e) =>
                    verification.setOtpCode(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="Enter 6-digit OTP"
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  onClick={verification.handleVerifyOtp}
                  disabled={verification.isVerifyingOtp}
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {verification.isVerifyingOtp && (
                    <Loader2
                      className="w-3.5 h-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  <span>Confirm OTP</span>
                </button>
              </div>
            )}

          {/* Verification Status Message */}
          {isPrimary && verification.statusMessage?.text && (
            <p
              role={
                verification.statusMessage.type === "error" ? "alert" : "status"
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

        {/* Phone Number */}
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

        {/* First Name */}
        <div>
          <label htmlFor={`reg-${prefix}-first-name`} className={LABEL_CLASS}>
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

        {/* Last Name */}
        <div>
          <label htmlFor={`reg-${prefix}-last-name`} className={LABEL_CLASS}>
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

      {/* WhatsApp Consent */}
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
                onChange={() => onChange(`${prefix}WhatsappConsent`, choice)}
                className="h-3.5 w-3.5 accent-[#900000] cursor-pointer"
              />
              <span>{choice}</span>
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
};

export const Step1StudentDetails = ({
  formData,
  onChange,
  onNext,
  onCancel,
  verification,
}) => {
  const [validationError, setValidationError] = useState("");
  const [activeConsentType, setActiveConsentType] = useState(null); // "parent" | "volunteer" | null
  const primaryColor = APP_COLORS?.primary || "#900000";

  const { data: consentPolicies } = useGetConsentPolicies();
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
    onChange("students", [
      ...students,
      createEmptyStudent(students.length + 1),
    ]);
  };

  const handleRemoveStudent = (studentId) => {
    if (students.length <= 1) return;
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

    // Parent consent is mandatory; volunteer consent is optional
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
        {validationError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}

        {/* How did you hear about Hindu School? + Conditional Other + Primary Parent */}
        <div className="space-y-3">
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
                <label htmlFor="reg-hear-about-other" className={LABEL_CLASS}>
                  Other <span className="text-red-600">*</span>
                </label>
                <input
                  id="reg-hear-about-other"
                  type="text"
                  value={formData.hearAboutOther || ""}
                  onChange={(e) => onChange("hearAboutOther", e.target.value)}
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
        </div>

        {/* Mother & Father Sections (Selected Primary Parent always renders on TOP) */}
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
            {students.map((student, idx) => (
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
                  className={
                    students.length > 1 ? "md:col-span-3" : "md:col-span-4"
                  }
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
                    onChange={(e) =>
                      handleStudentChange(student.id, "grade", e.target.value)
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">Select Grade</option>
                    {GRADE_OPTIONS.map((grade) => (
                      <option key={grade} value={grade}>
                        {grade}
                      </option>
                    ))}
                  </select>
                </div>

                {students.length > 1 && (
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
            ))}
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
              <input
                id="reg-consent-date"
                type="text"
                value={formData.consentSignedDate || ""}
                onChange={(e) => onChange("consentSignedDate", e.target.value)}
                placeholder="MM/DD/YYYY"
                className={INPUT_CLASS}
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
        <div className="pt-3 border-t border-stone-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-7 py-2 rounded-lg text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: primaryColor }}
          >
            Next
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
    </>
  );
};
