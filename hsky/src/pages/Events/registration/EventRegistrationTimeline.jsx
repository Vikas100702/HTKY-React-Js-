import { useCallback, useEffect, useState } from "react";
import { X, Check } from "lucide-react";
import { APP_COLORS } from "@/constants/appColors";
import { APP_FONTS } from "@/constants/appTheme";
import { useStep1Verification } from "@/hooks/queries/Events/useStep1Verification";
import { Step1StudentDetails } from "./components/Step1StudentDetails";
import { Step2ParentDetails } from "./components/Step2ParentDetails";
import { Step3ReviewConfirm } from "./components/Step3ReviewConfirm";

const TIMELINE_STEPS = [
  { number: 1, title: "Student Details" },
  { number: 2, title: "Choose Events" },
  { number: 3, title: "Submit" },
];

const getTodayFormatted = () => {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const yyyy = now.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
};

const createInitialFormState = () => ({
  // Step 1: Exact HSKY Registration Fields
  hearAbout: "",
  hearAboutOther: "",
  primaryParent: "Mother",
  motherEmail: "",
  motherPhone: "",
  motherFirstName: "",
  motherLastName: "",
  motherWhatsappConsent: "",
  fatherEmail: "",
  fatherPhone: "",
  fatherFirstName: "",
  fatherLastName: "",
  fatherWhatsappConsent: "",
  students: [
    {
      id: "student-1",
      firstName: "",
      lastName: "",
      grade: "",
    },
  ],
  consentFirstName: "",
  consentLastName: "",
  consentSignedDate: getTodayFormatted(),
  parentConsentAgreed: false,
  volunteerConsent: false,

  // Step 2 / Step 3
  parentName: "",
  parentEmail: "",
  parentPhone: "",
  emergencyContact: "",
  notes: "",
  agreedToGuidelines: false,
});

const EventRegistrationTimelineContent = ({ eventItem, onClose }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(() => createInitialFormState());
  const [isSubmitted, setIsSubmitted] = useState(false);

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  const handleFieldChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleAutofill = useCallback((patch) => {
    if (!patch || typeof patch !== "object") return;
    setFormData((prev) => ({ ...prev, ...patch }));
  }, []);

  const primaryEmail =
    formData.primaryParent === "Father"
      ? formData.fatherEmail
      : formData.motherEmail;

  const verification = useStep1Verification({
    primaryParent: formData.primaryParent,
    primaryEmail,
    onAutofill: handleAutofill,
  });

  // Escape key & body scroll lock cleanup
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handleNext = () => {
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleConfirm = () => {
    // UI-only phase for Step 3: API integration will be added next
    setIsSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-reg-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
      style={{ fontFamily: APP_FONTS?.body }}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      {/* Wide responsive modal container */}
      <div className="relative z-10 w-full max-w-5xl rounded-xl border border-stone-300 bg-white overflow-hidden shadow-2xl my-4 flex flex-col max-h-[92vh]">
        {/* Top Heritage Maroon & Gold Accent Line */}
        <div
          className="h-1.5 w-full shrink-0"
          style={{
            background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
          }}
          aria-hidden="true"
        />

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-3.5 border-b border-stone-200 bg-[#FAF8F5] shrink-0">
          <div className="min-w-0">
            <h2
              id="event-reg-modal-title"
              className="text-lg sm:text-2xl font-bold truncate"
              style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
            >
              Event Registration
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 truncate mt-0.5">
              {eventItem.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close registration form"
            className="w-8 h-8 rounded-full border border-stone-300 bg-white text-stone-600 hover:text-stone-900 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* 3-Step Timeline Stepper */}
        {!isSubmitted && (
          <nav
            aria-label="Registration progress"
            className="px-5 sm:px-7 py-3.5 border-b border-stone-200 bg-white shrink-0"
          >
            <ol className="flex items-center justify-between gap-2 max-w-3xl mx-auto">
              {TIMELINE_STEPS.map((step, index) => {
                const isCompleted = currentStep > step.number;
                const isActive = currentStep === step.number;

                return (
                  <li
                    key={step.number}
                    className={`flex items-center ${
                      index < TIMELINE_STEPS.length - 1 ? "flex-1" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                          isCompleted
                            ? "text-white border-transparent"
                            : isActive
                              ? "text-white border-transparent"
                              : "bg-white text-stone-500 border-stone-300"
                        }`}
                        style={
                          isCompleted || isActive
                            ? { backgroundColor: primaryColor }
                            : undefined
                        }
                      >
                        {isCompleted ? (
                          <Check
                            className="w-3.5 h-3.5 stroke-[3]"
                            aria-hidden="true"
                          />
                        ) : (
                          step.number
                        )}
                      </span>
                      <span
                        className={`text-xs sm:text-sm font-semibold hidden sm:inline ${
                          isActive || isCompleted
                            ? "text-stone-900"
                            : "text-stone-500"
                        }`}
                      >
                        {step.title}
                      </span>
                    </div>

                    {index < TIMELINE_STEPS.length - 1 && (
                      <div
                        className="flex-1 h-0.5 mx-3 bg-stone-200 rounded"
                        aria-hidden="true"
                      >
                        <div
                          className="h-full rounded transition-all duration-200"
                          style={{
                            width: currentStep > step.number ? "100%" : "0%",
                            backgroundColor: primaryColor,
                          }}
                        />
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        {/* Active Step Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {isSubmitted ? (
            <div className="text-center py-10 space-y-3">
              <div
                className="w-12 h-12 rounded-full text-white flex items-center justify-center mx-auto"
                style={{ backgroundColor: primaryColor }}
              >
                <Check className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-stone-900">
                Registration Preview Complete
              </h3>
              <p className="text-sm text-stone-600 max-w-md mx-auto">
                UI flow completed for <strong>{eventItem.title}</strong>. API
                submission will be connected in the next phase.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 inline-flex items-center justify-center px-6 py-2 rounded-full text-white text-xs font-semibold cursor-pointer hover:opacity-90"
                style={{ backgroundColor: primaryColor }}
              >
                Close
              </button>
            </div>
          ) : currentStep === 1 ? (
            <Step1StudentDetails
              formData={formData}
              onChange={handleFieldChange}
              onNext={handleNext}
              onCancel={onClose}
              verification={verification}
            />
          ) : currentStep === 2 ? (
            <Step2ParentDetails
              formData={formData}
              onChange={handleFieldChange}
              onNext={handleNext}
              onBack={handleBack}
            />
          ) : (
            <Step3ReviewConfirm
              eventItem={eventItem}
              formData={formData}
              onChange={handleFieldChange}
              onBack={handleBack}
              onConfirm={handleConfirm}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export const EventRegistrationTimeline = ({ isOpen, eventItem, onClose }) => {
  if (!isOpen || !eventItem) return null;

  return (
    <EventRegistrationTimelineContent
      key={eventItem.id}
      eventItem={eventItem}
      onClose={onClose}
    />
  );
};

export default EventRegistrationTimeline;
