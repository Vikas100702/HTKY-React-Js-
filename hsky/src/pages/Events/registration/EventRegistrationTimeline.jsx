/**
 * @file hsky/src/pages/Events/registration/EventRegistrationTimeline.jsx
 * @description 3-Step Event Registration modal orchestrator for HSKY.
 * Wires Step 3 ("Submit") to the reusable HSKY payment pipeline:
 * 1. `addTempCart` (`ENDPOINTS.ADD_SERVICE_CART_TEMP`, no `InvNumber` required).
 * 2. `<CommonPaymentModal />` (MPI / BridgePay card charge -> returns `batchNo` & `transactionId`).
 * 3. `api/school/registerStudentClass` (uses payment's `batchNo` as `mpiInvNumber`,
 *    1st checked student = `isSibling: "NO"`, subsequent = `isSibling: "YES"`).
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Check, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { APP_COLORS } from "@/constants/appColors";
import { APP_FONTS } from "@/constants/appTheme";
import { ENDPOINTS } from "@/constants/apiConstants";
import { ENV_CONFIG } from "@shared/config/envConfig";
import { useAuthStore } from "@/store/useAuthStore";
import { logError } from "@/utils/logger";
import { useStep1Verification } from "@/hooks/queries/Events/useStep1Verification";
import { useGetSchoolEvents } from "@/hooks/queries/Events/useGetSchoolEvents";
import { useCommonPayment } from "@/hooks/queries/Payment/useCommonPayment";
import { encodeBase64 } from "@/utils/base64";
import {
  getFormattedCartTimestamp,
  resolveParentAuth,
} from "@/utils/Payment/paymentUtils";
import { CommonPaymentModal } from "@/components/payment/CommonPaymentModal";
import { Step1StudentDetails } from "./components/Step1StudentDetails";
import { Step2ChooseEvents } from "./components/Step2ChooseEvents";
import { Step3ReviewConfirm } from "./components/Step3ReviewConfirm";
import { registerStudentsStep1 } from "@/hooks/queries/Events/eventRegistrationApi";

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
      isExisting: false,
    },
  ],
  consentFirstName: "",
  consentLastName: "",
  consentSignedDate: getTodayFormatted(),
  parentConsentAgreed: false,
  volunteerConsent: false,

  // Step 2: Choose Events
  selectedStudentIds: [],
  totalAmountToPay: 0,

  // Step 3
  parentName: "",
  parentEmail: "",
  parentPhone: "",
  emergencyContact: "",
  notes: "",
  agreedToGuidelines: false,
});

/**
 * Resolves active unit rates (base vs. replacement late fee) for an event.
 */
const resolveEventRates = (eventObj) => {
  const isLate = Boolean(eventObj?.isLateFeeActive);
  const baseStudent = Number(eventObj?.studentFeeAmount || 0);
  const baseSibling = Number(
    eventObj?.siblingFeeAmount > 0 ? eventObj.siblingFeeAmount : baseStudent,
  );
  const lateStudent = Number(
    eventObj?.lateStudentFeeAmount > 0
      ? eventObj.lateStudentFeeAmount
      : baseStudent,
  );
  const lateSibling = Number(
    eventObj?.lateSiblingFeeAmount > 0
      ? eventObj.lateSiblingFeeAmount
      : lateStudent,
  );

  const studentRate = isLate ? lateStudent : baseStudent;
  const siblingRate = isLate ? lateSibling : baseSibling;
  const isFree =
    Boolean(eventObj?.isFreeEvent) || (studentRate === 0 && siblingRate === 0);

  return {
    isLate,
    isFree,
    studentRate: isFree ? 0 : studentRate,
    siblingRate: isFree ? 0 : siblingRate,
  };
};

const EventRegistrationTimelineContent = ({ eventItem, onClose }) => {
  const queryClient = useQueryClient();
  const authUser = useAuthStore((state) => state.user);
  const authUserId = useAuthStore((state) => state.userId);
  const { data: schoolEvents = [] } = useGetSchoolEvents();
  const { addTempCart } = useCommonPayment();
  const [isStep1Submitting, setIsStep1Submitting] = useState(false);

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(() => createInitialFormState());
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [receiptInfo, setReceiptInfo] = useState(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  const resolvedEvent = useMemo(() => {
    if (!eventItem?.id) return eventItem || {};
    const matched = schoolEvents.find(
      (ev) => String(ev.id) === String(eventItem.id),
    );
    return matched || eventItem;
  }, [schoolEvents, eventItem]);

  // Build selected student billing rows in exact check order
  const { selectedStudents, computedTotal } = useMemo(() => {
    const students = Array.isArray(formData.students) ? formData.students : [];
    const selectedIds = Array.isArray(formData.selectedStudentIds)
      ? formData.selectedStudentIds
      : [];
    const studentById = new Map(
      students.map((student) => [String(student.id), student]),
    );

    const { isFree, studentRate, siblingRate } =
      resolveEventRates(resolvedEvent);

    const rows = [];
    let total = 0;

    selectedIds.forEach((id) => {
      const student = studentById.get(String(id));
      if (!student) return;

      const isFirstStudent = rows.length === 0;
      const amount = isFree ? 0 : isFirstStudent ? studentRate : siblingRate;
      total += amount;

      rows.push({
        id: String(student.id),
        fullName: `${student.firstName || ""} ${student.lastName || ""}`.trim(),
        grade: String(student.grade || "").trim(),
        isSibling: !isFirstStudent,
        amount,
      });
    });

    return { selectedStudents: rows, computedTotal: total };
  }, [formData.students, formData.selectedStudentIds, resolvedEvent]);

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
      if (e.key === "Escape" && !isPaymentModalOpen && !isFinalizing) {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, isPaymentModalOpen, isFinalizing]);

 const handleStep1Next = async () => {
    setSubmitError("");
    setIsStep1Submitting(true);

    try {
      const { cartCreDate, cartCreTime } = getFormattedCartTimestamp();
      const students = Array.isArray(formData.students)
        ? formData.students
        : [];

      const studentDetails = students.map((student) => {
        const firstName = String(student.firstName || "").trim();
        const lastName = String(student.lastName || "").trim();
        const refDataName = `${firstName} ${lastName}`.trim();

        return {
          refDataName,
          firstName,
          lastName,
          stuId: student.isExisting ? String(student.id || "") : "",
          grade: String(student.grade || "").trim(),
          gender: student.gender ?? null,
        };
      });

      const payload = {
        hear_about: String(formData.hearAbout || "").trim(),
        hearAboutOther: String(formData.hearAboutOther || "").trim(),
        asAVolunteer: formData.volunteerConsent ? "YES" : "NO",
        asAParent: formData.parentConsentAgreed ? "YES" : "NO",
        fatherFirstName: String(formData.fatherFirstName || "").trim(),
        fatherLastName: String(formData.fatherLastName || "").trim(),
        fatherEmail: String(formData.fatherEmail || "").trim(),
        fatherPhone: String(formData.fatherPhone || "").trim(),
        fatherDevoteeId: String(
          authUser?.fatherDevoteeId ||
            (formData.primaryParent === "Father"
              ? authUser?.parentDevoteeId || ""
              : "")
        ).trim(),
        fatherCountryCode: "+1",
        fatherAllowWhatsAppGroup:
          String(formData.fatherWhatsappConsent || "").toUpperCase() === "YES"
            ? "YES"
            : "NO",
        motherFirstName: String(formData.motherFirstName || "").trim(),
        motherLastName: String(formData.motherLastName || "").trim(),
        motherCountryCode: "+1",
        motherEmail: String(formData.motherEmail || "").trim(),
        motherPhone: String(formData.motherPhone || "").trim(),
        motherDevoteeId: String(
          authUser?.motherDevoteeId ||
            (formData.primaryParent === "Mother"
              ? authUser?.parentDevoteeId || ""
              : "")
        ).trim(),
        motherAllowWhatsAppGroup:
          String(formData.motherWhatsappConsent || "").toUpperCase() === "YES"
            ? "YES"
            : "NO",
        studentDetails,
        consentDisclaimerSignature: {
          consentFirstName: String(formData.consentFirstName || "").trim(),
          consentLastName: String(formData.consentLastName || "").trim(),
          consentSignedDate: String(formData.consentSignedDate || "").trim(),
        },
        clientId: ENV_CONFIG.CLIENT_ID,
        productId: ENV_CONFIG.PRODUCT_ID,
        cartCreDate,
        cartCreTime,
        NoOfBooks: "0",
        source: "WEBSITE",
        primary: String(formData.primaryParent || "Mother").toUpperCase(),
      };

      const result = await registerStudentsStep1({ payload });

      if (!result.ok) {
        setSubmitError(
          result.message || "Unable to save student registration details."
        );
        return;
      }

      setCurrentStep(2);
    } catch (error) {
      setSubmitError(
        error?.message || "Unable to save student registration details."
      );
    } finally {
      setIsStep1Submitting(false);
    }
  };

  const handleBack = () => {
    setSubmitError("");
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  /**
   * Executes final registration via `api/school/registerStudentClass`
   * using the `batchNo` returned from the MPI payment response as `mpiInvNumber`.
   */
  const executeRegisterStudentClass = useCallback(
    async ({
      batchNo = "",
      transactionId = "",
      paymentSource = "MPI_CARD_NOT_PRESENT",
      cartCreDate,
      cartCreTime,
    } = {}) => {
      setIsFinalizing(true);
      setSubmitError("");

      const fallbackTs = getFormattedCartTimestamp();
      const finalDate = cartCreDate || fallbackTs.cartCreDate;
      const finalTime = cartCreTime || fallbackTs.cartCreTime;

      const { memberId, memberName, prsnEmail, prsnPhone } = resolveParentAuth(
        authUser,
        authUserId,
      );
      const encodedEmail = encodeBase64(prsnEmail);
      const encodedPhone = encodeBase64(prsnPhone);

      const parentDetail = {
        parentId: memberId,
        parentName: memberName,
        parentEmail: encodedEmail,
        parentPhone: encodedPhone,
      };

      const data = selectedStudents.map((row) => ({
        isSibling: row.isSibling ? "YES" : "NO",
        paymentStatus: "COMPLETED",
        paymentType: "CREDIT CARD",
        cartCreDate: finalDate,
        cartCreTime: finalTime,
        parentId: memberId,
        parentDetail,
        sessionId: String(resolvedEvent?.id || ""),
        sessionName: String(resolvedEvent?.title || ""),
        sessionStartDate: String(resolvedEvent?.startDateRaw || ""),
        sessionEndDate: String(resolvedEvent?.endDateRaw || ""),
        classId: "",
        className: "",
        serviceCategoryTypes: "SCHOOL EVENT",
        serviceTypes: String(resolvedEvent?.title || ""),
        studentGrade: row.grade,
        description: "",
        day: "",
        serviceAmount: Number(row.amount || 0),
        studentId: row.id,
        studentName: row.fullName,
        startTime: "",
        endTime: "",
      }));

      const payload = {
        memberId,
        memberName,
        prsnEmail: encodedEmail,
        prsnPhone: encodedPhone,
        paymentType: "CREDIT CARD",
        bankName: "",
        chequeNo: "",
        chequeAmount: "",
        chequeDate: "",
        tenderAmount: "0",
        mpiInvNumber: String(batchNo || ""),
        totalAmount: Number(computedTotal || 0),
        acharyasanbhavana: 0,
        generaldonations: 0,
        transactionId: String(transactionId || ""),
        paymentSource,
        paymentStatus: "COMPLETED",
        source: "WEBSITE",
        deliveryDate: "",
        delivery: "",
        etKitchenTIp: "",
        pickupTime: "",
        sessionType: "SCHOOL EVENT",
        data,
        eventDetail: {},
        paymentDescription: {},
        deliveryDetails: {},
        deliveryTime: "",
        stationName: "",
        stationId: "",
        userId: memberId,
        userName: memberName,
        cashRemark: "",
        creditCardRemark: "",
        clientId: ENV_CONFIG.CLIENT_ID,
        productId: ENV_CONFIG.PRODUCT_ID,
        studentDetails: [],
        aspectType: "schoolPayments",
        serviceImage: "",
        serviceName: "",
        serviceCategory: "",
        serviceType: "",
        qty: "",
        startTime: "",
        endTime: "",
        uniteType: "",
        costPerUnitType: "",
        serviceAmount: "",
        beneName: "",
        consentDisclaimerSignature: {
          consentFirstName: String(formData.consentFirstName || "").trim(),
          consentLastName: String(formData.consentLastName || "").trim(),
          consentSignedDate: String(formData.consentSignedDate || "").trim(),
        },
        asAVolunteer: formData.volunteerConsent ? "YES" : "NO",
        asAParent: formData.parentConsentAgreed ? "YES" : "NO",
        cartCreDate: finalDate,
        cartCreTime: finalTime,
      };

      try {
        await apiClient.post(ENDPOINTS.REGISTER_STUDENT_CLASS, payload, {
          pre: true,
        });

        queryClient.invalidateQueries({ queryKey: ["hsky", "eventBookings"] });

        setReceiptInfo({
          batchNo: String(batchNo || ""),
          transactionId: String(transactionId || ""),
          totalAmount: Number(computedTotal || 0),
          studentCount: selectedStudents.length,
        });
        setIsPaymentModalOpen(false);
        setIsSubmitted(true);
      } catch (error) {
        logError("HSKY_REGISTER_STUDENT_CLASS_FAILED", error, {
          sessionId: resolvedEvent?.id,
          batchNo,
        });
        setSubmitError(
          error?.message ||
            "Payment succeeded, but saving the registration failed. Please contact the school office with your receipt number.",
        );
      } finally {
        setIsFinalizing(false);
      }
    },
    [
      authUser,
      authUserId,
      selectedStudents,
      resolvedEvent,
      computedTotal,
      formData.consentFirstName,
      formData.consentLastName,
      formData.consentSignedDate,
      formData.volunteerConsent,
      formData.parentConsentAgreed,
      queryClient,
    ],
  );

  /**
   * Step 3 Submit Handler:
   * - Free event (`computedTotal === 0`): registers directly.
   * - Paid event (`computedTotal > 0`): calls `addTempCart` -> opens `<CommonPaymentModal />`.
   */
  const handleConfirm = async () => {
    setSubmitError("");

    if (selectedStudents.length === 0) {
      setSubmitError("Please select at least one student to register.");
      return;
    }

    if (computedTotal <= 0) {
      await executeRegisterStudentClass({
        batchNo: "",
        transactionId: "FREE_EVENT",
        paymentSource: "FREE",
      });
      return;
    }

    try {
      setIsFinalizing(true);
      const { cartCreDate, cartCreTime } = getFormattedCartTimestamp();

      const cardData = selectedStudents.map((row) => ({
        _id: String(resolvedEvent?.id || ""),
        ServiceId: String(resolvedEvent?.id || ""),
        serviceName: String(resolvedEvent?.title || "HSKY School Event"),
        serviceCategory: "SCHOOL EVENT",
        serviceType: String(resolvedEvent?.title || "HSKY School Event"),
        serviceAmount: Number(row.amount || 0),
        startDate: String(resolvedEvent?.startDateRaw || ""),
        qty: 1,
        time: String(resolvedEvent?.timeRange || ""),
        startTime: "",
        endTime: "",
        bookingType: row.isSibling ? "SIBLING" : "STUDENT",
        serviceAddress: "",
        day: "",
        cartCreDate,
        cartCreTime,
        isServicePaid: 1,
        serviceDesc: "",
        serviceOccurrencesNo: 1,
        oldServiceAmount: Number(row.amount || 0),
        discountedAmount: 0,
        fullPackage: 0,
        BookingLimitPerDay: 0,
        studentId: row.id,
        studentName: row.fullName,
      }));

      const tempCartResponse = await addTempCart({
        totalAmount: computedTotal,
        cardData,
        eventDetail: {
          sessionId: String(resolvedEvent?.id || ""),
          sessionName: String(resolvedEvent?.title || ""),
        },
      });

      if (
        tempCartResponse?.statusCode === 2 ||
        tempCartResponse?.statusCode === "2"
      ) {
        setSubmitError(
          tempCartResponse?.Message ||
            tempCartResponse?.message ||
            "This event is currently unavailable for registration.",
        );
        return;
      }

      setIsPaymentModalOpen(true);
    } catch (error) {
      setSubmitError(
        error?.message || "Unable to initiate registration. Please try again.",
      );
    } finally {
      setIsFinalizing(false);
    }
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-reg-modal-title"
        className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
        style={{ fontFamily: APP_FONTS?.body }}
      >
        <div
          className="fixed inset-0"
          onClick={() => !isFinalizing && onClose?.()}
          aria-hidden="true"
        />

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
                {resolvedEvent?.title || eventItem.title}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isFinalizing}
              aria-label="Close registration form"
              className="w-8 h-8 rounded-full border border-stone-300 bg-white text-stone-600 hover:text-stone-900 flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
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
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
            {submitError && !isSubmitted && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            {isSubmitted ? (
              <div className="text-center py-10 space-y-3">
                <div
                  className="w-12 h-12 rounded-full text-white flex items-center justify-center mx-auto"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Check className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-bold text-stone-900">
                  Registration Completed!
                </h3>
                <p className="text-sm text-stone-600 max-w-md mx-auto">
                  Successfully registered{" "}
                  <strong>{receiptInfo?.studentCount || 0}</strong> student(s)
                  for <strong>{resolvedEvent?.title || eventItem.title}</strong>
                  .
                </p>
                {receiptInfo?.batchNo && (
                  <p className="text-xs font-semibold text-stone-700">
                    Receipt / Batch #{" "}
                    <span
                      className="font-mono font-bold"
                      style={{ color: primaryColor }}
                    >
                      {receiptInfo.batchNo}
                    </span>
                  </p>
                )}
                {receiptInfo?.totalAmount > 0 && (
                  <p className="text-xs text-stone-600 tabular-nums">
                    Total Paid: $ {receiptInfo.totalAmount.toFixed(2)}
                  </p>
                )}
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
                onNext={handleStep1Next}
                onCancel={onClose}
                verification={verification}
                isSubmitting={isStep1Submitting}
              />
            ) : currentStep === 2 ? (
              <Step2ChooseEvents
                eventItem={resolvedEvent}
                formData={formData}
                onChange={handleFieldChange}
                onNext={handleStep1Next}
                onBack={handleBack}
              />
            ) : (
              <Step3ReviewConfirm
                eventItem={resolvedEvent}
                formData={formData}
                onBack={handleBack}
                onConfirm={handleConfirm}
              />
            )}
          </div>
        </div>
      </div>

      {/* Reusable Common MPI Payment Modal */}
      <CommonPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        amount={computedTotal}
        title="Event Registration Payment"
        subtitle={resolvedEvent?.title || eventItem.title}
        forceTestMode={import.meta.env.DEV}
        onPaymentSuccess={executeRegisterStudentClass}
      />
    </>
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
