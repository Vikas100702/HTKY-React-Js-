/**
 * @file hsky/src/pages/Events/registration/components/Step3ReviewConfirm.jsx
 * @description Step 3 (Submit) summary view for the HSKY Event Registration modal.
 * Displays selected students in exact check order (`selectedStudentIds[0]` = Student,
 * subsequent selections = Sibling) with replacement late fees when `isLateFeeActive`
 * is true, inside the "Class Register Details" fieldset.
 */

import { useMemo } from "react";
import { useGetSchoolEvents } from "@/hooks/queries/Events/useGetSchoolEvents";

const formatUsd = (amount) => {
  const num = Number(amount);
  return Number.isFinite(num) && num >= 0 ? `$ ${num.toFixed(2)}` : "$ 0.00";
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
 * Pure presentational component for Step 3: Submit / Class Register Details.
 *
 * @param {{
 *   eventItem: object,
 *   formData: object,
 *   onBack: () => void,
 *   onConfirm: () => void,
 * }} props
 */
export const Step3ReviewConfirm = ({
  eventItem,
  formData,
  onBack,
  onConfirm,
}) => {
  const { data: schoolEvents = [] } = useGetSchoolEvents();

  const resolvedEvent = useMemo(() => {
    if (!eventItem?.id) return eventItem || {};
    const matched = schoolEvents.find(
      (ev) => String(ev.id) === String(eventItem.id),
    );
    return matched || eventItem;
  }, [schoolEvents, eventItem]);

  const students = useMemo(
    () => (Array.isArray(formData.students) ? formData.students : []),
    [formData.students],
  );
  const selectedIds = Array.isArray(formData.selectedStudentIds)
    ? formData.selectedStudentIds
    : [];

  const { isLate, isFree, studentRate, siblingRate } = useMemo(
    () => resolveEventRates(resolvedEvent),
    [resolvedEvent],
  );

  // Build rows strictly in check order (`selectedIds[0]` = Student, rest = Sibling)
  const { summaryRows, totalAmount } = useMemo(() => {
    const studentById = new Map(
      students.map((student) => [String(student.id), student]),
    );

    let total = 0;
    const rows = [];

    selectedIds.forEach((selectedId) => {
      const student = studentById.get(String(selectedId));
      if (!student) return;

      const isFirstStudent = rows.length === 0;
      const amount = isFree ? 0 : isFirstStudent ? studentRate : siblingRate;
      total += amount;

      rows.push({
        id: student.id,
        fullName: `${student.firstName || ""} ${student.lastName || ""}`.trim(),
        eventName: resolvedEvent?.title || "HSKY School Event",
        roleLabel: isFirstStudent ? "Student" : "Sibling",
        amount,
      });
    });

    return { summaryRows: rows, totalAmount: total };
  }, [students, selectedIds, isFree, studentRate, siblingRate, resolvedEvent]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Gray outer container matching target layout */}
      <div className="rounded-lg bg-stone-100/90 p-3 sm:p-5">
        <fieldset className="rounded-md border border-stone-900 bg-white px-4 pb-4 pt-3 sm:px-6 sm:pb-5">
          <legend className="px-2 text-sm sm:text-base font-medium text-stone-900">
            Class Register Details
          </legend>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left min-w-[520px]">
              <thead>
                <tr className="border-b border-stone-200 text-xs sm:text-sm font-bold text-stone-900">
                  <th className="py-2.5 pr-3 w-12">#</th>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Event Name</th>
                  <th className="py-2.5 pl-3 text-right">Amount</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-stone-200 text-sm text-stone-800">
                {summaryRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-6 text-center text-xs text-stone-500"
                    >
                      No students selected. Please go back and select at least
                      one student.
                    </td>
                  </tr>
                ) : (
                  summaryRows.map((row, index) => (
                    <tr key={row.id}>
                      <td className="py-3 pr-3 font-medium text-stone-700 tabular-nums">
                        {index + 1}
                      </td>
                      <td className="py-3 px-3 font-medium text-stone-900">
                        <span>{row.fullName || "—"}</span>
                        {!isFree && (
                          <span className="ml-2 text-[11px] font-normal text-stone-500">
                            ({row.roleLabel}
                            {isLate ? " • Late Fee" : ""})
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-stone-800">
                        {row.eventName}
                      </td>
                      <td className="py-3 pl-3 text-right font-medium text-stone-900 tabular-nums whitespace-nowrap">
                        {formatUsd(row.amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Right-aligned Total Row */}
          <div className="mt-3 pt-3 border-t border-stone-200 flex items-center justify-end gap-2 text-sm sm:text-base font-bold text-stone-900">
            <span>Amount To Pay:</span>
            <span className="tabular-nums">{formatUsd(totalAmount)}</span>
          </div>
        </fieldset>
      </div>

      {/* Footer Actions: Previous (gray) & Submit (green) */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-2.5 rounded-md bg-stone-600 hover:bg-stone-700 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          Previous
        </button>

        <button
          type="submit"
          disabled={summaryRows.length === 0}
          className="px-7 py-2.5 rounded-md bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          Submit
        </button>
      </div>
    </form>
  );
};

export default Step3ReviewConfirm;
