/**
 * @file hsky/src/pages/Events/registration/components/Step2ChooseEvents.jsx
 * @description Step 2: Choose Events table for the HSKY Event Registration modal.
 * Cross-checks Step 1 students against completed `schoolBooking` records from
 * `useGetEventBookings` (`memberId` + `sessionId`):
 * - Students present in completed bookings show "Already Registered" (no checkbox).
 * - Unregistered existing students AND newly added students show a selectable checkbox.
 * - First checked student (`selectedStudentIds[0]`) is billed as Student;
 *   subsequent checked students are billed as Siblings regardless of row order.
 * - Replaces base fees with late fees when `isLateFeeActive` is true.
 * - Hides the "Next" button when every student is already registered for the event.
 */

import { useMemo, useState } from "react";
import { AlertCircle, Check, Loader2, RefreshCw } from "lucide-react";
import { APP_COLORS } from "@/constants/appColors";
import { useAuthStore } from "@/store/useAuthStore";
import { useGetSchoolEvents } from "@/hooks/queries/Events/useGetSchoolEvents";
import { useGetEventBookings } from "@/hooks/queries/Events/useGetEventBookings";

const formatUsd = (amount) => {
  const num = Number(amount);
  return Number.isFinite(num) && num >= 0 ? `$ ${num.toFixed(2)}` : "$ 0.00";
};

/**
 * Resolves the active parent `memberId` from Zustand `useAuthStore`
 * with a safe `localStorage` (`hsky-auth-storage`) fallback.
 */
const resolveMemberId = (authUser, authUserId) => {
  const storeId = String(
    authUser?.parentId || authUser?._id || authUser?.id || authUserId || "",
  ).trim();
  if (storeId) return storeId;

  try {
    const raw = window.localStorage.getItem("hsky-auth-storage");
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    const state = parsed?.state || parsed || null;
    return String(
      state?.user?.parentId ||
        state?.user?._id ||
        state?.user?.id ||
        state?.userId ||
        "",
    ).trim();
  } catch {
    return "";
  }
};

/**
 * Computes active unit rates (base vs. replacement late fee) for an event.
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

/**
 * Pure presentational table component for Step 2: Choose Events.
 */
export const Step2ChooseEvents = ({
  eventItem,
  formData,
  onChange,
  onNext,
  onBack,
}) => {
  const [validationError, setValidationError] = useState("");
  const primaryColor = APP_COLORS?.primary || "#900000";

  const authUser = useAuthStore((state) => state.user);
  const authUserId = useAuthStore((state) => state.userId);
  const memberId = resolveMemberId(authUser, authUserId);

  // Pull fresh normalized pricing & late-fee flags from the shared TanStack Query cache
  const { data: schoolEvents = [] } = useGetSchoolEvents();

  const resolvedEvent = useMemo(() => {
    if (!eventItem?.id) return eventItem || {};
    const matched = schoolEvents.find(
      (ev) => String(ev.id) === String(eventItem.id),
    );
    return matched || eventItem;
  }, [schoolEvents, eventItem]);

  const sessionId = String(resolvedEvent?.id || eventItem?.id || "").trim();

  // Fetch truly completed registrations for this parent + event
  const {
    data: bookingResult,
    isLoading: isCheckingBookings,
    isError: isBookingError,
    error: bookingError,
    refetch: refetchBookings,
  } = useGetEventBookings({
    memberId,
    sessionId,
    enabled: Boolean(memberId && sessionId),
  });

  const registeredIdSet = useMemo(() => {
    const list = Array.isArray(bookingResult?.registeredStudentIds)
      ? bookingResult.registeredStudentIds
      : [];
    return new Set(list.map((id) => String(id).trim()));
  }, [bookingResult]);

  const students = useMemo(
    () => (Array.isArray(formData.students) ? formData.students : []),
    [formData.students],
  );
  const selectedIds = useMemo(
    () =>
      Array.isArray(formData.selectedStudentIds)
        ? formData.selectedStudentIds
        : [],
    [formData.selectedStudentIds],
  );

  const { isLate, isFree, studentRate, siblingRate } = useMemo(
    () => resolveEventRates(resolvedEvent),
    [resolvedEvent],
  );

  // Determine which students are truly registered vs eligible
  const studentRows = useMemo(() => {
    return students.map((student) => {
      const studentId = String(student?.id || "").trim();
      const isAlreadyRegistered = Boolean(
        studentId && registeredIdSet.has(studentId),
      );
      return {
        ...student,
        isAlreadyRegistered,
      };
    });
  }, [students, registeredIdSet]);

  const unregisteredStudents = useMemo(
    () => studentRows.filter((s) => !s.isAlreadyRegistered),
    [studentRows],
  );

  const allStudentsRegistered =
    studentRows.length > 0 && unregisteredStudents.length === 0;

  // Ordered list of valid selected student IDs (selection order determines Student vs Sibling)
  const orderedSelectedIds = useMemo(() => {
    const eligibleSet = new Set(unregisteredStudents.map((s) => s.id));
    return selectedIds.filter((id) => eligibleSet.has(id));
  }, [selectedIds, unregisteredStudents]);

  // Compute fee per row using selection order (`selectedIds[0]` = Student, others = Sibling)
  const { totalAmount } = useMemo(() => {
    const map = {};
    let total = 0;

    orderedSelectedIds.forEach((id, orderIdx) => {
      const isFirstStudent = orderIdx === 0;
      const fee = isFree ? 0 : isFirstStudent ? studentRate : siblingRate;
      total += fee;
      map[id] = {
        fee,
        roleLabel: isFirstStudent ? "Student" : "Sibling",
      };
    });

    // For unchecked eligible rows, preview the fee they would pay if checked next
    const nextFee = isFree
      ? 0
      : orderedSelectedIds.length === 0
        ? studentRate
        : siblingRate;

    unregisteredStudents.forEach((student) => {
      if (!map[student.id]) {
        map[student.id] = {
          fee: nextFee,
          roleLabel: orderedSelectedIds.length === 0 ? "Student" : "Sibling",
        };
      }
    });

    return { rowMetaMap: map, totalAmount: total };
  }, [
    orderedSelectedIds,
    unregisteredStudents,
    isFree,
    studentRate,
    siblingRate,
  ]);

  const handleToggleStudent = (studentId) => {
    setValidationError("");
    const eligibleSet = new Set(unregisteredStudents.map((s) => s.id));
    const currentValid = selectedIds.filter((id) => eligibleSet.has(id));

    const exists = currentValid.includes(studentId);
    const nextIds = exists
      ? currentValid.filter((id) => id !== studentId)
      : [...currentValid, studentId];

    // Recalculate total in selection order immediately for Step 3 / submission payload
    const nextTotal = isFree
      ? 0
      : nextIds.reduce(
          (sum, _, idx) => sum + (idx === 0 ? studentRate : siblingRate),
          0,
        );

    onChange("selectedStudentIds", nextIds);
    onChange("totalAmountToPay", nextTotal);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (allStudentsRegistered) {
      return;
    }

    if (orderedSelectedIds.length === 0) {
      setValidationError(
        "Please select at least one student to register for this event.",
      );
      return;
    }

    setValidationError("");
    onChange("selectedStudentIds", orderedSelectedIds);
    onChange("totalAmountToPay", totalAmount);
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Loading state while verifying completed registrations */}
      {isCheckingBookings && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800"
        >
          <Loader2
            className="w-4 h-4 animate-spin shrink-0"
            aria-hidden="true"
          />
          <span>Checking existing event registrations...</span>
        </div>
      )}

      {/* Late Fee Notice */}
      {isLate && !isFree && !allStudentsRegistered && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900"
        >
          <AlertCircle
            className="w-4 h-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <span>
            Late registration fees apply
            {resolvedEvent?.lateDateLabel
              ? ` (after ${resolvedEvent.lateDateLabel})`
              : ""}
            : first selected student {formatUsd(studentRate)}, each additional
            sibling {formatUsd(siblingRate)}.
          </span>
        </div>
      )}

      {/* Error banner with retry if booking check fails */}
      {isBookingError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {bookingError?.message ||
                "Unable to verify existing registrations for this event."}
            </span>
          </div>
          <button
            type="button"
            onClick={() => refetchBookings()}
            className="shrink-0 inline-flex items-center gap-1 rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" aria-hidden="true" />
            <span>Retry</span>
          </button>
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

      {/* Responsive Events Table */}
      <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-stone-200 bg-[#FAF8F5] text-xs font-bold text-stone-800">
              <th className="py-3 px-4 w-12 text-center">#</th>
              <th className="py-3 px-4">Event Name / Event Date & Time</th>
              <th className="py-3 px-4 text-center">Student</th>
              <th className="py-3 px-4 text-center">Student Grade</th>
              <th className="py-3 px-4 text-center w-40">Check</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-stone-200 text-sm text-stone-800">
            {studentRows.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-8 text-center text-xs text-stone-500"
                >
                  No students found. Please go back and add student details.
                </td>
              </tr>
            ) : (
              studentRows.map((student, idx) => {
                const isRegistered = student.isAlreadyRegistered;
                const isChecked =
                  !isRegistered && orderedSelectedIds.includes(student.id);
                const fullName = `${student.firstName || ""} ${
                  student.lastName || ""
                }`.trim();
                
                return (
                  <tr
                    key={student.id}
                    className={
                      isChecked ? "bg-amber-50/40" : "hover:bg-stone-50/70"
                    }
                  >
                    <td className="py-3.5 px-4 text-center font-medium text-stone-600 tabular-nums">
                      {idx + 1}
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-bold text-stone-900 leading-snug">
                        {resolvedEvent?.title || "HSKY School Event"}
                      </p>
                      {(resolvedEvent?.dateRange ||
                        resolvedEvent?.timeRange) && (
                        <p className="text-xs text-stone-600 mt-0.5 tabular-nums">
                          {resolvedEvent?.dateRange
                            ? `(${resolvedEvent.dateRange})`
                            : ""}
                          {resolvedEvent?.timeRange
                            ? ` ${resolvedEvent.timeRange}`
                            : ""}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center font-medium text-stone-900">
                      {fullName || "—"}
                    </td>

                    <td className="py-3.5 px-4 text-center text-stone-700">
                      {student.grade || "—"}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {isRegistered ? (
                        <span className="text-xs font-semibold text-red-600">
                          Already Registered
                        </span>
                      ) : (
                        <label className="inline-flex items-center justify-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={isCheckingBookings}
                            onChange={() => handleToggleStudent(student.id)}
                            aria-label={`Select ${fullName || `Student ${idx + 1}`} for ${resolvedEvent?.title || "event"}`}
                            className="sr-only"
                          />
                          <span
                            className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${
                              isChecked
                                ? "border-[#900000] text-white"
                                : "border-amber-400 bg-white hover:border-[#900000]"
                            }`}
                            style={
                              isChecked
                                ? { backgroundColor: primaryColor }
                                : undefined
                            }
                          >
                            {isChecked && (
                              <Check
                                className="w-4 h-4 stroke-[3]"
                                aria-hidden="true"
                              />
                            )}
                          </span>
                        </label>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Info note when all students are already registered */}
      {!isCheckingBookings && allStudentsRegistered && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
        >
          All listed students are already registered for this event. No further
          payment is required.
        </div>
      )}

      {/* Amount To Pay Summary */}
      <div className="flex justify-end items-center gap-3 pt-1">
        <span className="text-sm font-bold text-stone-800">Amount To Pay:</span>
        <span
          className="text-base sm:text-lg font-extrabold tabular-nums"
          style={{ color: primaryColor }}
        >
          {formatUsd(totalAmount)}
        </span>
      </div>

      {/* Footer Actions: Hide Next button when all students are already registered */}
      <div className="pt-4 border-t border-stone-200 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
        >
          Back
        </button>

        {!allStudentsRegistered && (
          <button
            type="submit"
            disabled={isCheckingBookings}
            className="px-7 py-2 rounded-lg text-white text-xs font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
            style={{ backgroundColor: primaryColor }}
          >
            Next
          </button>
        )}
      </div>
    </form>
  );
};
