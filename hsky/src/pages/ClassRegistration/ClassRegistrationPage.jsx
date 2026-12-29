/**
 * @file hsky/src/pages/Registration/ClassRegistrationPage.jsx
 * @description 3-Step Class Registration page orchestrator for HSKY.
 * Wires Step 1 (Dynamic Grades + Grade Lock for Registered Students) ->
 * Step 2 (Choose Classes) -> Step 3 (Books + Donation + Review) ->
 * Reusable Payment Pipeline (`addTempCart` -> `<CommonPaymentModal />` -> `registerStudentClass`).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { APP_COLORS } from "@/constants/appColors";
import { APP_FONTS } from "@/constants/appTheme";
import { ENDPOINTS, QUERY_KEYS } from "@/constants/apiConstants";
import { ENV_CONFIG } from "@shared/config/envConfig";
import { buildComponentConfigPayload } from "@/utils/apiPayloadBuilder";
import { useAuthStore } from "@/store/useAuthStore";
import { logError } from "@/utils/logger";
import { encodeBase64 } from "@/utils/base64";
import {
  getFormattedCartTimestamp,
  resolveParentAuth,
} from "@/utils/Payment/paymentUtils";
import { useStep1Verification } from "@/hooks/queries/Events/useStep1Verification";
import { studentRegistration } from "@/hooks/queries/Events/eventRegistrationApi";
import { useGetClassBookings } from "../../hooks/queries/ClassResgistration/useGetClassBookings";
import { useCommonPayment } from "@/hooks/queries/Payment/useCommonPayment";
import { CommonPaymentModal } from "@/components/payment/CommonPaymentModal";
import { Step1StudentDetails } from "@/pages/Events/registration/components/Step1StudentDetails";
import { Step2ChooseClasses } from "./components/Step2ChooseClasses";
import { Step3ClassReview } from "./components/Step3ClassReview";

const TIMELINE_STEPS = [
  { number: 1, title: "Student Details" },
  { number: 2, title: "Choose Classes" },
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
  // Step 1
  hearAbout: "",
  hearAboutOther: "",
  primaryParent: "Mother",
  parentDevoteeId: "",
  motherDevoteeId: "",
  fatherDevoteeId: "",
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

  // Step 2
  selectedStudentIds: [],
  totalAmountToPay: 0,

  // Step 3
  needBook: "NO",
  bookQuantities: {},
  additionalDonation: "",
});

const parseSlashDateMidnight = (value) => {
  if (!value || typeof value !== "string") return null;
  const parts = value.trim().split("/");
  if (parts.length !== 3) return null;
  const [mm, dd, yyyy] = parts.map((p) => parseInt(p, 10));
  if (!mm || !dd || !yyyy) return null;
  const dt = new Date(yyyy, mm - 1, dd);
  return Number.isNaN(dt.getTime()) ? null : dt.getTime();
};

const parseClassGrades = (rawGrade) => {
  if (Array.isArray(rawGrade)) {
    return rawGrade
      .map((g) =>
        String(g || "")
          .trim()
          .toLowerCase(),
      )
      .filter(Boolean);
  }
  if (typeof rawGrade === "string" && rawGrade.trim()) {
    try {
      const parsed = JSON.parse(rawGrade);
      if (Array.isArray(parsed)) {
        return parsed
          .map((g) =>
            String(g || "")
              .trim()
              .toLowerCase(),
          )
          .filter(Boolean);
      }
    } catch {
      return rawGrade
        .split(",")
        .map((g) =>
          String(g || "")
            .trim()
            .toLowerCase(),
        )
        .filter(Boolean);
    }
  }
  return [];
};

const normalizeGradeKey = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "");

const resolveSessionRates = (sessionObj) => {
  const isLate = Boolean(sessionObj?.isLateFeeActive);
  const baseStudent = Number(sessionObj?.studentRegistrationAmount ?? 0);
  const baseSibling = Number(
    Number(sessionObj?.siblingRegistrationAmount) > 0
      ? sessionObj.siblingRegistrationAmount
      : baseStudent,
  );
  const lateStudent = Number(
    Number(sessionObj?.lateFeeStudent) > 0
      ? sessionObj.lateFeeStudent
      : baseStudent,
  );
  const lateSibling = Number(
    Number(sessionObj?.lateFeeSibling) > 0
      ? sessionObj.lateFeeSibling
      : lateStudent,
  );

  const studentRate = isLate ? lateStudent : baseStudent;
  const siblingRate = isLate ? lateSibling : baseSibling;
  const isFree = studentRate === 0 && siblingRate === 0;

  return {
    isFree,
    studentRate: isFree ? 0 : studentRate,
    siblingRate: isFree ? 0 : siblingRate,
  };
};

export const ClassRegistrationPage = () => {
  const { sessionId: routeSessionId = "" } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const authUser = useAuthStore((state) => state.user);
  const authUserId = useAuthStore((state) => state.userId);
  const { addTempCart } = useCommonPayment();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(() => createInitialFormState());
  const [isStep1Submitting, setIsStep1Submitting] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [receiptInfo, setReceiptInfo] = useState(null);

  // Reusable CommonPaymentModal state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [activeInvoiceNumber, setActiveInvoiceNumber] = useState("");
  const [pendingCartItems, setPendingCartItems] = useState([]);
  const [pendingEventDetail, setPendingEventDetail] = useState({});
  const [pendingCheckoutMeta, setPendingCheckoutMeta] = useState({
    selectedBooks: [],
    additionalDonation: 0,
    grandTotal: 0,
  });

  const step1AbortRef = useRef(null);
  const step3AbortRef = useRef(null);

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  // 1. Fetch active CLASS REGISTRATION session
  const { data: sessionList = [], isLoading: isSessionLoading } = useQuery({
    queryKey: ["hsky", "classRegistrationSession", routeSessionId],
    queryFn: async ({ signal }) => {
      const payload = buildComponentConfigPayload({
        moduleName: "School Session",
        aspectType: "sessionSettings",
        skip: 0,
        next: 11,
        query: {
          aspectType: "sessionSettings",
          status: "ACTIVE",
          sessionType: "CLASS REGISTRATION",
        },
      });
      const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
        pre: true,
        signal,
      });
      return Array.isArray(response?.data) ? response.data : [];
    },
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const sessionInfo = useMemo(() => {
    const matched =
      (routeSessionId
        ? sessionList.find((s) => String(s?._id) === String(routeSessionId))
        : null) ||
      sessionList[0] ||
      null;

    if (!matched) return null;

    const lateMidnight = parseSlashDateMidnight(matched.lateDate);
    const todayMidnight = (() => {
      const now = new Date();
      return new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
      ).getTime();
    })();

    return {
      ...matched,
      id: String(matched._id || matched.insertedId || ""),
      isLateFeeActive: lateMidnight !== null && todayMidnight > lateMidnight,
    };
  }, [sessionList, routeSessionId]);

  // 2. Fetch active school classes
  const { data: schoolClasses = [] } = useQuery({
    queryKey: QUERY_KEYS.CLASSES,
    queryFn: async ({ signal }) => {
      const payload = buildComponentConfigPayload({
        moduleName: "Classes",
        aspectType: "schoolClasses",
        skip: 0,
        next: 1220,
        query: {
          aspectType: "schoolClasses",
          status: "ACTIVE",
        },
      });
      const response = await apiClient.post(ENDPOINTS.FILTER_API, payload, {
        pre: true,
        signal,
      });
      return Array.isArray(response?.data) ? response.data : [];
    },
    staleTime: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const activeMemberId = String(
    formData.parentDevoteeId ||
      authUser?.parentId ||
      authUser?._id ||
      authUser?.id ||
      authUserId ||
      "",
  ).trim();

  // 3. Fetch already-registered CLASS bookings for this parent + session
  const { data: classBookings } = useGetClassBookings({
    memberId: activeMemberId,
    sessionId: sessionInfo?.id || routeSessionId,
    enabled: Boolean(activeMemberId && (sessionInfo?.id || routeSessionId)),
  });

  const registeredStudentIds = classBookings?.registeredStudentIds || [];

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

  useEffect(() => {
    return () => {
      if (step1AbortRef.current) {
        step1AbortRef.current.abort();
        step1AbortRef.current = null;
      }
      if (step3AbortRef.current) {
        step3AbortRef.current.abort();
        step3AbortRef.current = null;
      }
    };
  }, []);

  // Build grade -> class lookup & selected student class billing rows
  const classByGradeKey = useMemo(() => {
    const map = new Map();
    schoolClasses.forEach((cls) => {
      parseClassGrades(cls?.Grade ?? cls?.grades).forEach((g) => {
        map.set(normalizeGradeKey(g), cls);
      });
    });
    return map;
  }, [schoolClasses]);

  const selectedClassRows = useMemo(() => {
    const students = Array.isArray(formData.students) ? formData.students : [];
    const selectedIds = Array.isArray(formData.selectedStudentIds)
      ? formData.selectedStudentIds
      : [];
    const byId = new Map(students.map((s) => [String(s.id), s]));
    const { isFree, studentRate, siblingRate } =
      resolveSessionRates(sessionInfo);

    const rows = [];
    selectedIds.forEach((id) => {
      const student = byId.get(String(id));
      if (!student) return;

      const isFirst = rows.length === 0;
      const amount = isFree ? 0 : isFirst ? studentRate : siblingRate;
      const matchedClass =
        classByGradeKey.get(normalizeGradeKey(student.grade)) || null;

      rows.push({
        id: String(student.id),
        fullName: `${student.firstName || ""} ${student.lastName || ""}`.trim(),
        grade: String(student.grade || "").trim(),
        isSibling: !isFirst,
        amount,
        classId: String(matchedClass?._id || ""),
        className: String(matchedClass?.refDataName || ""),
        classDesc: String(matchedClass?.classDesc || ""),
        day: String(matchedClass?.day || ""),
        startTime: String(matchedClass?.startTime || ""),
        endTime: String(matchedClass?.endTime || ""),
      });
    });

    return rows;
  }, [
    formData.students,
    formData.selectedStudentIds,
    sessionInfo,
    classByGradeKey,
  ]);

  const handleStep1Next = async () => {
    setSubmitError("");
    setIsStep1Submitting(true);

    if (step1AbortRef.current) {
      step1AbortRef.current.abort();
    }
    step1AbortRef.current = new AbortController();

    try {
      const result = await studentRegistration({
        formData,
        loggedInDevoteeId: activeMemberId,
        authUser,
        signal: step1AbortRef.current.signal,
      });

      if (!result.ok) {
        setSubmitError(
          result.message || "Unable to save student registration details.",
        );
        return;
      }

      setCurrentStep(2);
    } catch (error) {
      if (error?.isCanceled) return;
      setSubmitError(
        error?.message || "Unable to save student registration details.",
      );
    } finally {
      setIsStep1Submitting(false);
    }
  };

  /**
   * Finalizes Class Registration via `api/school/registerStudentClass`
   * including both `CLASS` items and `BOOK` items in `data[]`.
   */
  const executeRegisterStudentClass = useCallback(
    async ({
      batchNo = "",
      invoiceNo = "",
      transactionId = "",
      paymentSource = "MPI_CARD_NOT_PRESENT",
      cartCreDate,
      cartCreTime,
    } = {}) => {
      setIsFinalizing(true);
      setSubmitError("");

      if (step3AbortRef.current) {
        step3AbortRef.current.abort();
      }
      step3AbortRef.current = new AbortController();

      const fallbackTs = getFormattedCartTimestamp();
      const finalDate = cartCreDate || fallbackTs.cartCreDate;
      const finalTime = cartCreTime || fallbackTs.cartCreTime;
      const resolvedReceiptNo = String(
        batchNo || invoiceNo || activeInvoiceNumber || "",
      ).trim();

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

      const isFreePayment = paymentSource === "FREE";

      // 1. Class rows
      const classDataItems = selectedClassRows.map((row) => ({
        isSibling: row.isSibling ? "YES" : "NO",
        paymentStatus: "COMPLETED",
        paymentType: isFreePayment ? "FREE" : "CREDIT CARD",
        cartCreDate: finalDate,
        cartCreTime: finalTime,
        parentId: memberId,
        parentDetail,
        sessionId: String(sessionInfo?.id || ""),
        sessionName: String(sessionInfo?.refDataName || ""),
        sessionStartDate: String(sessionInfo?.sessionStartDate || ""),
        sessionEndDate: String(sessionInfo?.sessionEndDate || ""),
        classId: row.classId,
        className: row.className,
        serviceCategoryTypes: "CLASS",
        serviceTypes: row.className,
        studentGrade: row.grade,
        description: row.classDesc,
        day: row.day,
        serviceAmount: isFreePayment ? 0 : Number(row.amount || 0),
        studentId: row.id,
        studentName: row.fullName,
        startTime: row.startTime,
        endTime: row.endTime,
      }));

      // 2. Book rows (mirrors senior dev's PHP `books_cart_session` structure)
      const bookDataItems = (pendingCheckoutMeta.selectedBooks || []).map(
        (book) => ({
          parentId: memberId,
          parentDetail,
          classId: "",
          className: "",
          serviceCategoryTypes: "BOOK",
          serviceTypes: String(book.name || ""),
          studentGrade: "",
          studentId: "",
          studentName: "",
          startTime: "",
          endTime: "",
          bookId: String(book.id || ""),
          bookName: String(book.name || ""),
          serviceAmount: isFreePayment ? 0 : Number(book.unitPrice || 0),
          qty: String(book.qty || 1),
        }),
      );

      const payload = {
        memberId,
        memberName,
        prsnEmail: encodedEmail,
        prsnPhone: encodedPhone,
        paymentType: isFreePayment ? "FREE" : "CREDIT CARD",
        bankName: "",
        chequeNo: "",
        chequeAmount: "",
        chequeDate: "",
        tenderAmount: "0",
        mpiInvNumber: resolvedReceiptNo,
        totalAmount: Number(pendingCheckoutMeta.grandTotal || 0),
        acharyasanbhavana: 0,
        generaldonations: Number(pendingCheckoutMeta.additionalDonation || 0),
        transactionId: String(transactionId || ""),
        paymentSource,
        paymentStatus: "COMPLETED",
        source: "WEBSITE",
        deliveryDate: "",
        delivery: "",
        etKitchenTIp: "",
        pickupTime: "",
        sessionType: "CLASS",
        data: [...classDataItems, ...bookDataItems],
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
          signal: step3AbortRef.current.signal,
        });

        queryClient.invalidateQueries({ queryKey: ["hsky", "classBookings"] });

        setReceiptInfo({
          batchNo: resolvedReceiptNo,
          transactionId: String(transactionId || ""),
          totalAmount: Number(pendingCheckoutMeta.grandTotal || 0),
          studentCount: selectedClassRows.length,
          bookCount: (pendingCheckoutMeta.selectedBooks || []).reduce(
            (sum, b) => sum + Number(b.qty || 0),
            0,
          ),
        });
        setIsPaymentModalOpen(false);
        setIsSubmitted(true);
      } catch (error) {
        if (error?.isCanceled) return;
        logError("HSKY_CLASS_REGISTER_FAILED", error, {
          sessionId: sessionInfo?.id,
          batchNo: resolvedReceiptNo,
        });
        setSubmitError(
          error?.message ||
            "Payment succeeded, but saving the class registration failed. Please contact the school office with your receipt number.",
        );
      } finally {
        setIsFinalizing(false);
      }
    },
    [
      authUser,
      authUserId,
      activeInvoiceNumber,
      selectedClassRows,
      sessionInfo,
      pendingCheckoutMeta,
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
   * Builds `cardData` (classes + books), calls `addTempCart`, and opens `<CommonPaymentModal />`.
   */
  const handleStep3Confirm = async ({
    selectedBooks = [],
    additionalDonation = 0,
    grandTotal = 0,
  }) => {
    setSubmitError("");
    setPendingCheckoutMeta({
      selectedBooks,
      additionalDonation,
      grandTotal,
    });

    if (grandTotal <= 0) {
      await executeRegisterStudentClass({
        batchNo: "",
        transactionId: "FREE_CLASS",
        paymentSource: "FREE",
      });
      return;
    }

    if (step3AbortRef.current) {
      step3AbortRef.current.abort();
    }
    step3AbortRef.current = new AbortController();

    try {
      setIsFinalizing(true);
      const { cartCreDate, cartCreTime } = getFormattedCartTimestamp();
      const invoiceNumber = String(Date.now());

      const classCardItems = selectedClassRows.map((row) => ({
        _id: row.classId || String(sessionInfo?.id || ""),
        ServiceId: row.classId || String(sessionInfo?.id || ""),
        serviceName: row.className || "HSKY Class",
        serviceCategory: "CLASS",
        serviceType: row.className || "HSKY Class",
        serviceAmount: Number(row.amount || 0),
        startDate: String(sessionInfo?.sessionStartDate || ""),
        qty: 1,
        time: `${row.startTime} - ${row.endTime}`.trim(),
        startTime: row.startTime,
        endTime: row.endTime,
        bookingType: row.isSibling ? "SIBLING" : "STUDENT",
        serviceAddress: "",
        day: row.day,
        cartCreDate,
        cartCreTime,
        isServicePaid: 1,
        serviceDesc: row.classDesc,
        serviceOccurrencesNo: 1,
        oldServiceAmount: Number(row.amount || 0),
        discountedAmount: 0,
        fullPackage: 0,
        BookingLimitPerDay: 0,
        studentId: row.id,
        studentName: row.fullName,
      }));

      const bookCardItems = selectedBooks.map((book) => ({
        _id: String(book.id || ""),
        ServiceId: String(book.id || ""),
        serviceName: String(book.name || "HSKY Book"),
        serviceCategory: "BOOK",
        serviceType: String(book.name || "HSKY Book"),
        serviceAmount: Number(book.unitPrice || 0),
        startDate: "",
        qty: Number(book.qty || 1),
        time: "",
        startTime: "",
        endTime: "",
        bookingType: "BOOK",
        serviceAddress: "",
        day: "",
        cartCreDate,
        cartCreTime,
        isServicePaid: 1,
        serviceDesc: "",
        serviceOccurrencesNo: 1,
        oldServiceAmount: Number(book.unitPrice || 0),
        discountedAmount: 0,
        fullPackage: 0,
        BookingLimitPerDay: 0,
      }));

      const cardData = [...classCardItems, ...bookCardItems];
      const eventDetail = {
        sessionId: String(sessionInfo?.id || ""),
        sessionName: String(sessionInfo?.refDataName || ""),
      };

      const tempCartResponse = await addTempCart({
        invoiceNum: invoiceNumber,
        totalAmount: grandTotal,
        cardData,
        eventDetail,
        signal: step3AbortRef.current.signal,
      });

      if (
        tempCartResponse?.statusCode === 2 ||
        tempCartResponse?.statusCode === "2"
      ) {
        setSubmitError(
          tempCartResponse?.Message ||
            tempCartResponse?.message ||
            "Selected classes or books are currently unavailable.",
        );
        return;
      }

      setActiveInvoiceNumber(invoiceNumber);
      setPendingCartItems(cardData);
      setPendingEventDetail(eventDetail);
      setIsPaymentModalOpen(true);
    } catch (error) {
      if (error?.isCanceled) return;
      setSubmitError(
        error?.message || "Unable to initiate registration. Please try again.",
      );
    } finally {
      setIsFinalizing(false);
    }
  };

  if (isSessionLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center gap-2 text-stone-600 text-sm">
        <Loader2
          className="w-5 h-5 animate-spin"
          style={{ color: primaryColor }}
        />
        <span>Loading class registration...</span>
      </div>
    );
  }

  return (
    <main
      className="min-h-screen bg-[#FAF8F5] py-8 px-4 sm:px-6 lg:px-8"
      style={{ fontFamily: APP_FONTS?.body }}
    >
      <div className="max-w-5xl mx-auto rounded-xl border border-stone-300 bg-white overflow-hidden shadow-sm">
        <div
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
          }}
          aria-hidden="true"
        />

        {/* Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-stone-200 bg-[#FAF8F5]">
          <h1
            className="text-xl sm:text-2xl font-bold"
            style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
          >
            Class Registration
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
            {sessionInfo?.sessionTitle ||
              sessionInfo?.refDataName ||
              "2026-27 School Year"}
          </p>
        </div>

        {/* 3-Step Timeline Stepper */}
        {!isSubmitted && (
          <nav
            aria-label="Class registration progress"
            className="px-5 sm:px-7 py-3.5 border-b border-stone-200 bg-white"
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
                          isCompleted || isActive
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
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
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
                      <div className="flex-1 h-0.5 mx-3 bg-stone-200 rounded">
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
        <div className="p-4 sm:p-6 space-y-4">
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
                <Check className="w-6 h-6 stroke-[2.5]" />
              </div>
              <h2 className="text-xl font-bold text-stone-900">
                Class Registration Completed!
              </h2>
              <p className="text-sm text-stone-600 max-w-md mx-auto">
                Registered <strong>{receiptInfo?.studentCount || 0}</strong>{" "}
                student(s)
                {receiptInfo?.bookCount > 0
                  ? ` and ${receiptInfo.bookCount} book(s)`
                  : ""}{" "}
                for{" "}
                <strong>
                  {sessionInfo?.refDataName || "2026-27 School Year"}
                </strong>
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
                onClick={() => navigate("/")}
                className="mt-2 inline-flex items-center justify-center px-6 py-2 rounded-full text-white text-xs font-semibold cursor-pointer hover:opacity-90"
                style={{ backgroundColor: primaryColor }}
              >
                Back to Home
              </button>
            </div>
          ) : currentStep === 1 ? (
            <Step1StudentDetails
              formData={formData}
              onChange={handleFieldChange}
              onNext={handleStep1Next}
              onCancel={() => navigate("/")}
              verification={verification}
              isSubmitting={isStep1Submitting}
              allowEditExistingGrade
              lockedGradeStudentIds={registeredStudentIds}
            />
          ) : currentStep === 2 ? (
            <Step2ChooseClasses
              sessionInfo={sessionInfo}
              schoolClasses={schoolClasses}
              registeredStudentIds={registeredStudentIds}
              formData={formData}
              onChange={handleFieldChange}
              onNext={() => setCurrentStep(3)}
              onBack={() => setCurrentStep(1)}
            />
          ) : (
            <Step3ClassReview
              sessionInfo={sessionInfo}
              schoolClasses={schoolClasses}
              formData={formData}
              onChange={handleFieldChange}
              onBack={() => setCurrentStep(2)}
              onConfirm={handleStep3Confirm}
              isSubmitting={isFinalizing}
            />
          )}
        </div>
      </div>

      {/* Reusable Common MPI Payment Modal */}
      <CommonPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        amount={pendingCheckoutMeta.grandTotal}
        invoiceNumber={activeInvoiceNumber}
        cartItems={pendingCartItems}
        eventDetail={pendingEventDetail}
        title="Class Registration Payment"
        subtitle={sessionInfo?.sessionTitle || sessionInfo?.refDataName || ""}
        forceTestMode={import.meta.env.DEV}
        onPaymentSuccess={executeRegisterStudentClass}
      />
    </main>
  );
};

export default ClassRegistrationPage;
