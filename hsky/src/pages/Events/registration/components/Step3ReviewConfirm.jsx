import { useState } from "react";
import { AlertCircle, Calendar, Clock } from "lucide-react";
import { APP_COLORS } from "@/constants/appColors";

const SummaryRow = ({ label, value }) => {
  if (!value) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 py-2 border-b border-stone-100 last:border-b-0 text-sm">
      <span className="text-stone-500 text-xs font-medium">{label}</span>
      <span className="font-semibold text-stone-900 sm:text-right break-words">
        {value}
      </span>
    </div>
  );
};

export const Step3ReviewConfirm = ({
  eventItem,
  formData,
  onChange,
  onBack,
  onConfirm,
}) => {
  const [validationError, setValidationError] = useState("");
  const primaryColor = APP_COLORS?.primary || "#900000";

  const fullStudentName = [formData.studentFirstName, formData.studentLastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.agreedToGuidelines) {
      setValidationError(
        "Please confirm that the details are accurate and that you agree to the event guidelines.",
      );
      return;
    }

    setValidationError("");
    onConfirm();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-stone-900">Review & Confirm</h3>
        <p className="text-xs text-stone-600 mt-0.5">
          Please verify all details before completing your registration.
        </p>
      </div>

      {validationError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Event Summary */}
      <div className="rounded-lg border border-stone-200 bg-[#FAF8F5] p-4 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <h4 className="text-sm font-bold text-stone-900 leading-snug">
            {eventItem.title}
          </h4>
          {!eventItem.isFreeEvent && eventItem.studentFeeLabel && (
            <span
              className="text-base font-bold tabular-nums shrink-0"
              style={{ color: primaryColor }}
            >
              {eventItem.studentFeeLabel}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 tabular-nums">
          {eventItem.dateRange && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              {eventItem.dateRange}
            </span>
          )}
          {eventItem.timeRange && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {eventItem.timeRange}
            </span>
          )}
        </div>
      </div>

      {/* Student & Parent Summaries */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-lg border border-stone-200 bg-white p-4">
          <h4
            className="text-xs font-bold uppercase tracking-wider mb-2"
            style={{ color: primaryColor }}
          >
            Student Details
          </h4>
          <SummaryRow label="Name" value={fullStudentName} />
          <SummaryRow label="Age" value={formData.studentAge} />
          <SummaryRow label="Grade" value={formData.studentGrade} />
          <SummaryRow label="T-Shirt Size" value={formData.tShirtSize} />
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-4">
          <h4
            className="text-xs font-bold uppercase tracking-wider mb-2"
            style={{ color: primaryColor }}
          >
            Parent / Guardian
          </h4>
          <SummaryRow label="Name" value={formData.parentName} />
          <SummaryRow label="Email" value={formData.parentEmail} />
          <SummaryRow label="Phone" value={formData.parentPhone} />
          <SummaryRow
            label="Emergency Contact"
            value={formData.emergencyContact}
          />
        </div>
      </div>

      {formData.notes?.trim() && (
        <div className="rounded-lg border border-stone-200 bg-white p-4">
          <h4
            className="text-xs font-bold uppercase tracking-wider mb-1"
            style={{ color: primaryColor }}
          >
            Additional Notes
          </h4>
          <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
            {formData.notes.trim()}
          </p>
        </div>
      )}

      {/* Confirmation Checkbox */}
      <label className="flex items-start gap-2.5 cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={Boolean(formData.agreedToGuidelines)}
          onChange={(e) => onChange("agreedToGuidelines", e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-stone-300 accent-[#900000] cursor-pointer"
        />
        <span className="text-xs text-stone-700 leading-relaxed">
          I confirm that the above details are accurate and agree to follow the
          HSKY event guidelines.
        </span>
      </label>

      {/* Footer Actions */}
      <div className="pt-4 border-t border-stone-200 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2 rounded-full border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
        >
          Back
        </button>

        <button
          type="submit"
          className="px-6 py-2 rounded-full text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
          style={{ backgroundColor: primaryColor }}
        >
          Confirm Registration
        </button>
      </div>
    </form>
  );
};
