import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  BookOpen,
  Check,
  Loader2,
  Mail,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { apiClient } from "@/api/client";
import { APP_COLORS } from "@/constants/appColors";
import { APP_ELEVATION, APP_FONTS, APP_LAYOUT } from "@/constants/appTheme";
import { ENDPOINTS } from "@/constants/apiConstants";
import { ENV_CONFIG } from "@shared/config/envConfig";
import { useAuthStore } from "@/store/useAuthStore";
import { logError } from "@/utils/logger";
import { encodeBase64 } from "@/utils/base64";
import {
  getFormattedCartTimestamp,
  resolveParentAuth,
} from "@/utils/Payment/paymentUtils";
import { useStep1Verification } from "@/hooks/queries/Events/useStep1Verification";
import { studentRegistration } from "@/hooks/queries/Events/eventRegistrationApi";
import { useGetSchoolGrades } from "../../hooks/queries/ClassResgistration/useGetSchoolGrades";
import { useGetSchoolBooks } from "@/hooks/queries/ClassResgistration/useGetSchoolBooks";
import { useCommonPayment } from "@/hooks/queries/Payment/useCommonPayment";
import { CommonPaymentModal } from "@/components/payment/CommonPaymentModal";
import { ParentLoginModal } from "@/components/auth/ParentLoginModal";
import patternBg from "@/assets/pattern-bg.jpg";

const PAGE_BACKDROP_STYLE = Object.freeze({
  backgroundImage: `url(${patternBg})`,
  fontFamily: APP_FONTS?.body,
});

const getTodayFormatted = () => {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const yyyy = now.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
};

const createEmptyStudent = (index = 1) => ({
  id: `student-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
  firstName: "",
  lastName: "",
  grade: "",
  isExisting: false,
});

const createInitialFormState = () => ({
  hearAbout: "Existing Student",
  hearAboutOther: "",
  primaryParent: "Mother",
  parentDevoteeId: "",
  motherDevoteeId: "",
  fatherDevoteeId: "",
  motherEmail: "",
  motherPhone: "",
  motherFirstName: "",
  motherLastName: "",
  motherWhatsappConsent: "NO",
  fatherEmail: "",
  fatherPhone: "",
  fatherFirstName: "",
  fatherLastName: "",
  fatherWhatsappConsent: "NO",
  students: [],
  consentFirstName: "",
  consentLastName: "",
  consentSignedDate: getTodayFormatted(),
  parentConsentAgreed: true,
  volunteerConsent: false,
});

const INPUT_CLASS =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#900000] focus:outline-none focus:ring-2 focus:ring-[#900000]/15 disabled:bg-stone-100 disabled:text-stone-600 disabled:cursor-not-allowed transition-colors";

const LABEL_CLASS = "block text-xs font-semibold text-stone-700 mb-1";

export const SchoolBookPage = () => {
  const navigate = useNavigate();
  const authUser = useAuthStore((state) => state.user);
  const authUserId = useAuthStore((state) => state.userId);
  const { addTempCart } = useCommonPayment();

  const [formData, setFormData] = useState(() => createInitialFormState());
  const [selectedBookIds, setSelectedBookIds] = useState(() => ({}));
  const [bookQuantities, setBookQuantities] = useState(() => ({}));

  const [validationError, setValidationError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [receiptInfo, setReceiptInfo] = useState(null);

  // Payment modal state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [activeInvoiceNumber, setActiveInvoiceNumber] = useState("");
  const [pendingCartItems, setPendingCartItems] = useState([]);
  const [pendingEventDetail, setPendingEventDetail] = useState({});
  const [pendingCheckoutMeta, setPendingCheckoutMeta] = useState({
    selectedBooks: [],
    totalAmount: 0,
  });

  const checkoutAbortRef = useRef(null);
  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  const { data: gradeOptions = [], isLoading: isGradesLoading } =
    useGetSchoolGrades();
  const {
    data: books = [],
    isLoading: isBooksLoading,
    isError: isBooksError,
  } = useGetSchoolBooks();

  const handleAutofill = useCallback((patch) => {
    if (!patch || typeof patch !== "object") return;
    setFormData((prev) => ({
      ...prev,
      ...patch,
      students: Array.isArray(patch.students) ? patch.students : prev.students,
    }));
  }, []);

  const primaryEmail =
    formData.primaryParent === "Father"
      ? formData.fatherEmail || authUser?.email || ""
      : formData.motherEmail || authUser?.email || "";

  const verification = useStep1Verification({
    primaryParent: formData.primaryParent,
    primaryEmail,
    onAutofill: handleAutofill,
  });

  const activeMemberId = String(
    formData.parentDevoteeId ||
      authUser?.parentId ||
      authUser?._id ||
      authUser?.id ||
      authUserId ||
      "",
  ).trim();

  // Trigger cleanup on unmount
  useEffect(() => {
    return () => {
      if (checkoutAbortRef.current) {
        checkoutAbortRef.current.abort();
        checkoutAbortRef.current = null;
      }
    };
  }, []);

  const selectedBooksSummary = useMemo(() => {
    return books
      .filter((book) => Boolean(selectedBookIds[book.id]))
      .map((book) => {
        const qty = Math.max(1, Number(bookQuantities[book.id] ?? 1));
        const unitPrice = Number(book.amount || 0);
        return {
          id: book.id,
          name: book.name,
          unitPrice,
          qty,
          lineTotal: unitPrice * qty,
          imageUrl: book.imageUrl,
        };
      });
  }, [books, selectedBookIds, bookQuantities]);

  const booksTotal = useMemo(
    () => selectedBooksSummary.reduce((sum, item) => sum + item.lineTotal, 0),
    [selectedBooksSummary],
  );

  const toggleBookSelection = (bookId) => {
    setValidationError("");
    setSelectedBookIds((prev) => ({
      ...prev,
      [bookId]: !prev[bookId],
    }));
    setBookQuantities((prev) => ({
      ...prev,
      [bookId]: prev[bookId] ? prev[bookId] : 1,
    }));
  };

  const updateBookQuantity = (bookId, delta) => {
    setBookQuantities((prev) => {
      const current = Math.max(1, Number(prev[bookId] ?? 1));
      const next = Math.max(1, current + delta);
      return { ...prev, [bookId]: next };
    });
  };

  const handleAddStudent = () => {
    const hasIncomplete = formData.students.some(
      (s) => !String(s.firstName || "").trim() || !String(s.grade || "").trim(),
    );
    if (hasIncomplete) {
      setValidationError(
        "Please fill in First Name and Grade for the current student row before adding another.",
      );
      return;
    }

    setValidationError("");
    setFormData((prev) => ({
      ...prev,
      students: [
        ...prev.students,
        createEmptyStudent(prev.students.length + 1),
      ],
    }));
  };

  const handleStudentChange = (studentId, field, value) => {
    setFormData((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, [field]: value } : s,
      ),
    }));
  };

  const handleRemoveStudent = (studentId) => {
    setFormData((prev) => {
      const target = prev.students.find((s) => s.id === studentId);
      if (!target || target.isExisting) return prev;
      return {
        ...prev,
        students: prev.students.filter((s) => s.id !== studentId),
      };
    });
  };

  /**
   * Finalizes book-only purchase via `ENDPOINTS.REGISTER_STUDENT_CLASS`.
   */
  const executeBookCheckout = useCallback(
    async ({
      batchNo = "",
      invoiceNo = "",
      transactionId = "",
      paymentSource = "MPI_CARD_NOT_PRESENT",
      cartCreDate,
      cartCreTime,
    } = {}) => {
      setIsFinalizing(true);
      setValidationError("");

      if (checkoutAbortRef.current) {
        checkoutAbortRef.current.abort();
      }
      checkoutAbortRef.current = new AbortController();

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
          serviceAmount: Number(book.unitPrice || 0),
          qty: String(book.qty || 1),
        }),
      );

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
        mpiInvNumber: resolvedReceiptNo,
        totalAmount: Number(pendingCheckoutMeta.totalAmount || 0),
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
        sessionType: "BOOK",
        data: bookDataItems,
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
          consentFirstName: String(
            formData.consentFirstName ||
              formData.motherFirstName ||
              authUser?.firstName ||
              "",
          ).trim(),
          consentLastName: String(
            formData.consentLastName ||
              formData.motherLastName ||
              authUser?.lastName ||
              "",
          ).trim(),
          consentSignedDate: String(
            formData.consentSignedDate || getTodayFormatted(),
          ).trim(),
        },
        asAVolunteer: formData.volunteerConsent ? "YES" : "NO",
        asAParent: "YES",
        cartCreDate: finalDate,
        cartCreTime: finalTime,
      };

      try {
        await apiClient.post(ENDPOINTS.REGISTER_STUDENT_CLASS, payload, {
          pre: true,
          signal: checkoutAbortRef.current.signal,
        });

        setReceiptInfo({
          batchNo: resolvedReceiptNo,
          transactionId: String(transactionId || ""),
          totalAmount: Number(pendingCheckoutMeta.totalAmount || 0),
          bookCount: (pendingCheckoutMeta.selectedBooks || []).reduce(
            (sum, b) => sum + Number(b.qty || 0),
            0,
          ),
        });
        setIsPaymentModalOpen(false);
        setIsSubmitted(true);
      } catch (error) {
        if (error?.isCanceled) return;
        logError("HSKY_SCHOOL_BOOK_CHECKOUT_FAILED", error, {
          batchNo: resolvedReceiptNo,
        });
        setValidationError(
          error?.message ||
            "Payment succeeded, but saving the book order failed. Please contact the school office with your receipt number.",
        );
      } finally {
        setIsFinalizing(false);
      }
    },
    [
      authUser,
      authUserId,
      activeInvoiceNumber,
      pendingCheckoutMeta,
      formData.consentFirstName,
      formData.consentLastName,
      formData.consentSignedDate,
      formData.motherFirstName,
      formData.motherLastName,
      formData.volunteerConsent,
    ],
  );

  const handleProceedToCheckout = async () => {
    setValidationError("");

    if (!activeMemberId) {
      verification.handleOpenVerifyModal();
      return;
    }

    const incompleteStudent = formData.students.find(
      (s) => !String(s.firstName || "").trim() || !String(s.grade || "").trim(),
    );
    if (incompleteStudent) {
      setValidationError(
        "Please complete First Name and Grade for every student row before proceeding.",
      );
      return;
    }

    if (selectedBooksSummary.length === 0) {
      setValidationError("Please select at least one book to continue.");
      return;
    }

    if (checkoutAbortRef.current) {
      checkoutAbortRef.current.abort();
    }
    checkoutAbortRef.current = new AbortController();

    try {
      setIsSubmitting(true);

      // 1. Persist any newly added students (if present)
      if (formData.students.some((s) => !s.isExisting)) {
        const regResult = await studentRegistration({
          formData,
          loggedInDevoteeId: activeMemberId,
          authUser,
          signal: checkoutAbortRef.current.signal,
        });
        if (!regResult.ok) {
          setValidationError(
            regResult.message || "Unable to save student details.",
          );
          return;
        }
      }

      // 2. Build book-only temp cart
      const { cartCreDate, cartCreTime } = getFormattedCartTimestamp();
      const invoiceNumber = String(Date.now());

      const cardData = selectedBooksSummary.map((book) => ({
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

      const eventDetail = {
        sessionType: "BOOK",
        bookCount: selectedBooksSummary.reduce((sum, b) => sum + b.qty, 0),
      };

      const tempCartResponse = await addTempCart({
        invoiceNum: invoiceNumber,
        totalAmount: booksTotal,
        cardData,
        eventDetail,
        signal: checkoutAbortRef.current.signal,
      });

      if (
        tempCartResponse?.statusCode === 2 ||
        tempCartResponse?.statusCode === "2"
      ) {
        setValidationError(
          tempCartResponse?.Message ||
            tempCartResponse?.message ||
            "Selected books are currently unavailable.",
        );
        return;
      }

      setActiveInvoiceNumber(invoiceNumber);
      setPendingCartItems(cardData);
      setPendingEventDetail(eventDetail);
      setPendingCheckoutMeta({
        selectedBooks: selectedBooksSummary,
        totalAmount: booksTotal,
      });
      setIsPaymentModalOpen(true);
    } catch (error) {
      if (error?.isCanceled) return;
      logError("HSKY_SCHOOL_BOOK_INIT_FAILED", error);
      setValidationError(
        error?.message || "Unable to initiate book checkout. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const motherFullName =
    `${formData.motherFirstName || ""} ${formData.motherLastName || ""}`.trim() ||
    "—";
  const fatherFullName =
    `${formData.fatherFirstName || ""} ${formData.fatherLastName || ""}`.trim() ||
    "—";

  return (
    <div
      className="relative w-full py-10 sm:py-12 bg-repeat bg-top"
      style={PAGE_BACKDROP_STYLE}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/90 via-[#FAF4E8]/88 to-[#F5EBDC]/92"
      />

      <div
        className={`${APP_LAYOUT.containerClass} relative z-10 max-w-5xl mx-auto space-y-6`}
      >
        {/* Centered Header */}
        <header className="space-y-2 max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center justify-center gap-2">
            <span
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border shadow-sm"
              style={{
                background: "linear-gradient(135deg, #FEF3C7 0%, #FFFBEB 100%)",
                borderColor: "rgba(245, 158, 11, 0.45)",
                color: primaryColor,
              }}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span
              className="text-[11px] font-extrabold uppercase tracking-[0.18em]"
              style={{ color: "#855300" }}
            >
              Hindu School of Kentucky
            </span>
          </div>

          <h1
            className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-wide"
            style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
          >
            School Book
          </h1>

          <div
            className="flex items-center justify-center gap-2 pt-0.5"
            aria-hidden="true"
          >
            <span
              className="h-[2px] w-12 rounded-full"
              style={{ backgroundColor: secondaryColor }}
            />
            <span
              className="h-1.5 w-1.5 rotate-45"
              style={{ backgroundColor: primaryColor }}
            />
            <span
              className="h-[1px] w-6 rounded-full"
              style={{ backgroundColor: secondaryColor }}
            />
          </div>
        </header>

        {/* Main Card */}
        <div className="overflow-hidden rounded-2xl border border-amber-900/15 bg-[#FFFDF9] shadow-[0_8px_28px_-12px_rgba(126,0,0,0.14)]">
          <span
            aria-hidden="true"
            className="block h-1.5 w-full"
            style={{
              background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
            }}
          />

          <div className="p-5 sm:p-7 space-y-6">
            {isSubmitted ? (
              <div className="text-center py-10 space-y-3">
                <div
                  className="w-12 h-12 rounded-full text-white flex items-center justify-center mx-auto"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Check className="w-6 h-6 stroke-[2.5]" />
                </div>
                <h2 className="text-xl font-bold text-stone-900">
                  Book Purchased Successfully!
                </h2>
                <p className="text-sm text-stone-600 max-w-md mx-auto">
                  Thank you for purchasing{" "}
                  <strong>{receiptInfo?.bookCount || 0}</strong> school book(s).
                  A confirmation email has been sent to your registered email
                  address.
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
                  className="mt-2 inline-flex items-center justify-center px-6 py-2.5 rounded-full text-white text-xs font-semibold cursor-pointer hover:opacity-90"
                  style={{ backgroundColor: primaryColor }}
                >
                  Back to Home
                </button>
              </div>
            ) : (
              <>
                {validationError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-medium text-red-700"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{validationError}</span>
                  </div>
                )}

                {/* Sign-In Prompt if not verified */}
                {!activeMemberId && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-amber-300/70 bg-amber-50/70 px-4 py-3.5">
                    <div className="flex items-center gap-3 text-center sm:text-left">
                      <ShieldCheck
                        className="h-5 w-5 shrink-0"
                        style={{ color: primaryColor }}
                      />
                      <p className="text-xs sm:text-sm font-medium text-stone-800">
                        Please verify / sign in as a parent to load your details
                        and purchase school books.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={verification.handleOpenVerifyModal}
                      className={`shrink-0 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:opacity-90 cursor-pointer ${APP_ELEVATION.focusRingClass}`}
                      style={{ backgroundColor: primaryColor }}
                    >
                      Parent Login
                    </button>
                  </div>
                )}

                {/* Parents Detail (Read-Only) */}
                {activeMemberId && (
                  <section className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-stone-100 pb-2.5">
                      <User
                        className="h-4 w-4"
                        style={{ color: primaryColor }}
                      />
                      <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
                        Parents Detail
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Mother */}
                      <div className="rounded-lg border border-amber-200/70 bg-[#FAF6EE]/60 p-3.5 space-y-1.5">
                        <p
                          className="text-xs font-bold uppercase tracking-wider"
                          style={{ color: "#855300" }}
                        >
                          Mother Details
                        </p>
                        <p className="text-sm font-semibold text-stone-900">
                          {motherFullName}
                        </p>
                        <p className="flex items-center gap-2 text-xs text-stone-600">
                          <Phone className="h-3.5 w-3.5 text-stone-400" />
                          <span>{formData.motherPhone || "—"}</span>
                        </p>
                        <p className="flex items-center gap-2 text-xs text-stone-600 break-all">
                          <Mail className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                          <span>{formData.motherEmail || "—"}</span>
                        </p>
                      </div>

                      {/* Father */}
                      <div className="rounded-lg border border-amber-200/70 bg-[#FAF6EE]/60 p-3.5 space-y-1.5">
                        <p
                          className="text-xs font-bold uppercase tracking-wider"
                          style={{ color: "#855300" }}
                        >
                          Father Details
                        </p>
                        <p className="text-sm font-semibold text-stone-900">
                          {fatherFullName}
                        </p>
                        <p className="flex items-center gap-2 text-xs text-stone-600">
                          <Phone className="h-3.5 w-3.5 text-stone-400" />
                          <span>{formData.fatherPhone || "—"}</span>
                        </p>
                        <p className="flex items-center gap-2 text-xs text-stone-600 break-all">
                          <Mail className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                          <span>{formData.fatherEmail || "—"}</span>
                        </p>
                      </div>
                    </div>
                  </section>
                )}

                {/* Students Detail */}
                {activeMemberId && (
                  <section className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-stone-100 pb-2.5">
                      <Users
                        className="h-4 w-4"
                        style={{ color: primaryColor }}
                      />
                      <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
                        Students Detail
                      </h2>
                    </div>

                    {formData.students.length === 0 ? (
                      <p className="text-xs text-stone-500 py-2">
                        No students listed yet. Click “Add More” below to add a
                        student.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {formData.students.map((student, idx) => (
                          <div
                            key={student.id}
                            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end rounded-lg border border-stone-100 bg-stone-50/50 p-3"
                          >
                            <div className="md:col-span-4">
                              <label
                                htmlFor={`book-stu-${idx}-first`}
                                className={LABEL_CLASS}
                              >
                                Student-{idx + 1} First Name
                              </label>
                              <input
                                id={`book-stu-${idx}-first`}
                                type="text"
                                value={student.firstName}
                                disabled={student.isExisting}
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
                                htmlFor={`book-stu-${idx}-last`}
                                className={LABEL_CLASS}
                              >
                                Student-{idx + 1} Last Name
                              </label>
                              <input
                                id={`book-stu-${idx}-last`}
                                type="text"
                                value={student.lastName}
                                disabled={student.isExisting}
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
                                student.isExisting
                                  ? "md:col-span-4"
                                  : "md:col-span-3"
                              }
                            >
                              <label
                                htmlFor={`book-stu-${idx}-grade`}
                                className={LABEL_CLASS}
                              >
                                Current School Grade
                              </label>
                              <select
                                id={`book-stu-${idx}-grade`}
                                value={student.grade}
                                disabled={student.isExisting || isGradesLoading}
                                onChange={(e) =>
                                  handleStudentChange(
                                    student.id,
                                    "grade",
                                    e.target.value,
                                  )
                                }
                                className={INPUT_CLASS}
                              >
                                <option value="">Select Grade</option>
                                {gradeOptions.map((g) => (
                                  <option key={g.id} value={g.value}>
                                    {g.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {!student.isExisting && (
                              <div className="md:col-span-1 flex md:justify-end">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveStudent(student.id)
                                  }
                                  aria-label={`Remove Student-${idx + 1}`}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add More Button at the bottom, right-aligned */}
                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={handleAddStudent}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add More</span>
                      </button>
                    </div>
                  </section>
                )}

                {/* Books Section */}
                <section className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
                    <div className="flex items-center gap-2">
                      <ShoppingBag
                        className="h-4 w-4"
                        style={{ color: primaryColor }}
                      />
                      <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
                        Books
                      </h2>
                    </div>
                    <span className="text-xs font-bold text-stone-600 tabular-nums">
                      Selected Total:{" "}
                      <span style={{ color: primaryColor }}>
                        $ {booksTotal.toFixed(2)}
                      </span>
                    </span>
                  </div>

                  {isBooksLoading ? (
                    <div className="flex items-center gap-2 py-6 justify-center text-sm text-stone-500">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Loading school books...</span>
                    </div>
                  ) : isBooksError || books.length === 0 ? (
                    <p className="py-6 text-center text-sm text-stone-500">
                      No school books are currently available for purchase.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {books.map((book) => {
                        const isChecked = Boolean(selectedBookIds[book.id]);
                        const qty = Math.max(
                          1,
                          Number(bookQuantities[book.id] ?? 1),
                        );
                        const lineTotal = Number(book.amount || 0) * qty;

                        return (
                          <div
                            key={book.id}
                            className={`flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border p-3.5 transition-colors ${
                              isChecked
                                ? "border-amber-400 bg-amber-50/40"
                                : "border-stone-200 bg-white"
                            }`}
                          >
                            <div className="flex items-center gap-3.5 w-full sm:w-auto">
                              {book.imageUrl ? (
                                <img
                                  src={book.imageUrl}
                                  alt={book.name}
                                  className="h-16 w-16 rounded-lg object-contain border border-stone-200 bg-white p-1 shrink-0"
                                />
                              ) : (
                                <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 shrink-0">
                                  <BookOpen
                                    className="h-7 w-7"
                                    style={{ color: primaryColor }}
                                  />
                                </div>
                              )}
                              <div>
                                <p className="text-sm font-bold text-stone-900">
                                  {book.name}
                                </p>
                                <p className="text-xs text-stone-500 tabular-nums">
                                  $ {Number(book.amount || 0).toFixed(2)} each
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                              {/* Quantity Stepper */}
                              <div className="inline-flex items-center rounded-lg border border-stone-300 bg-white">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateBookQuantity(book.id, -1)
                                  }
                                  aria-label={`Decrease quantity for ${book.name}`}
                                  className="p-2 text-stone-700 hover:bg-stone-100 rounded-l-lg cursor-pointer"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="w-9 text-center text-sm font-bold tabular-nums text-stone-900">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateBookQuantity(book.id, 1)}
                                  aria-label={`Increase quantity for ${book.name}`}
                                  className="p-2 text-stone-700 hover:bg-stone-100 rounded-r-lg cursor-pointer"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <span className="min-w-[74px] text-right text-sm font-bold text-stone-900 tabular-nums">
                                $ {lineTotal.toFixed(2)}
                              </span>

                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleBookSelection(book.id)}
                                aria-label={`Select ${book.name}`}
                                className="h-5 w-5 rounded border-stone-300 accent-[#900000] cursor-pointer"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Checkout Button */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleProceedToCheckout}
                    disabled={
                      isSubmitting || isFinalizing || books.length === 0
                    }
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border px-8 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${APP_ELEVATION.focusRingClass}`}
                    style={{
                      backgroundColor: primaryColor,
                      borderColor: secondaryColor,
                    }}
                  >
                    {(isSubmitting || isFinalizing) && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    <span>
                      Proceed To Checkout
                      {booksTotal > 0 ? ` ($${booksTotal.toFixed(2)})` : ""}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Shared Parent Login Modal */}
      <ParentLoginModal
        isOpen={verification.isLoginModalOpen}
        onClose={() => verification.setIsLoginModalOpen(false)}
        onSuccess={verification.handleLoginSuccess}
        initialEmail={primaryEmail}
        initialMethod="email"
        onRegisterClick={() => {
          verification.setIsLoginModalOpen(false);
        }}
      />

      {/* Shared Common MPI Payment Modal */}
      <CommonPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        amount={pendingCheckoutMeta.totalAmount}
        invoiceNumber={activeInvoiceNumber}
        cartItems={pendingCartItems}
        eventDetail={pendingEventDetail}
        title="School Book Payment"
        subtitle="Hindu School of Kentucky"
        forceTestMode={import.meta.env.DEV}
        onPaymentSuccess={executeBookCheckout}
      />
    </div>
  );
};

export default SchoolBookPage;
