import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { APP_COLORS } from "@/constants/appColors";

const INPUT_CLASS =
  "w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#900000] focus:outline-none focus:ring-2 focus:ring-[#900000]/15 transition-colors";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const Step2ParentDetails = ({ formData, onChange, onNext, onBack }) => {
  const [validationError, setValidationError] = useState("");
  const primaryColor = APP_COLORS?.primary || "#900000";

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.parentName.trim()) {
      setValidationError("Please enter the parent or guardian's full name.");
      return;
    }

    if (
      !formData.parentEmail.trim() ||
      !EMAIL_PATTERN.test(formData.parentEmail.trim())
    ) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    const digitsOnly = formData.parentPhone.replace(/\D/g, "");
    if (digitsOnly.length < 10) {
      setValidationError("Please enter a valid 10-digit phone number.");
      return;
    }

    setValidationError("");
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-stone-900">
          Parent / Guardian Information
        </h3>
        <p className="text-xs text-stone-600 mt-0.5">
          We will use these details for event updates and confirmation.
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

      <div>
        <label
          htmlFor="reg-parent-name"
          className="block text-xs font-semibold text-stone-700 mb-1"
        >
          Parent / Guardian Name <span className="text-red-600">*</span>
        </label>
        <input
          id="reg-parent-name"
          type="text"
          value={formData.parentName}
          onChange={(e) => onChange("parentName", e.target.value)}
          placeholder="Enter full name"
          className={INPUT_CLASS}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="reg-parent-email"
            className="block text-xs font-semibold text-stone-700 mb-1"
          >
            Email Address <span className="text-red-600">*</span>
          </label>
          <input
            id="reg-parent-email"
            type="email"
            value={formData.parentEmail}
            onChange={(e) => onChange("parentEmail", e.target.value)}
            placeholder="parent@example.com"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="reg-parent-phone"
            className="block text-xs font-semibold text-stone-700 mb-1"
          >
            Phone Number <span className="text-red-600">*</span>
          </label>
          <input
            id="reg-parent-phone"
            type="tel"
            value={formData.parentPhone}
            onChange={(e) => onChange("parentPhone", e.target.value)}
            placeholder="(502) 555-0199"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="reg-emergency-contact"
          className="block text-xs font-semibold text-stone-700 mb-1"
        >
          Emergency Contact (Optional)
        </label>
        <input
          id="reg-emergency-contact"
          type="text"
          value={formData.emergencyContact}
          onChange={(e) => onChange("emergencyContact", e.target.value)}
          placeholder="Name & phone number"
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <label
          htmlFor="reg-notes"
          className="block text-xs font-semibold text-stone-700 mb-1"
        >
          Additional Notes (Optional)
        </label>
        <textarea
          id="reg-notes"
          rows={3}
          value={formData.notes}
          onChange={(e) => onChange("notes", e.target.value)}
          placeholder="Allergies, special instructions, or questions..."
          className={INPUT_CLASS}
        />
      </div>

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
          Next: Review & Confirm
        </button>
      </div>
    </form>
  );
};
