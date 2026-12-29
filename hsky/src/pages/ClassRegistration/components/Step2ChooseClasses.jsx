/**
 * @file hsky/src/pages/Registration/components/Step2ChooseClasses.jsx
 * @description Step 2: Choose Classes table for HSKY Class Registration.
 * - Matches each student's `grade` against `schoolClasses` (`Grade` JSON array).
 * - Marks students present in `registeredStudentIds` as "Already Registered" (no checkbox).
 * - Applies selection-order pricing (1st checked = student rate, subsequent = sibling rate)
 *   with automatic late-fee replacement when `sessionInfo.isLateFeeActive` is true.
 */

import { useMemo, useState } from "react";
import { AlertCircle, Check } from "lucide-react";
import { APP_COLORS } from "@/constants/appColors";

const formatUsd = (amount) => {
  const num = Number(amount);
  return Number.isFinite(num) && num >= 0 ? `$ ${num.toFixed(2)}` : "$ 0.00";
};

/**
 * Safely parses `Grade` JSON string (e.g., `["Grade 8","Grade 9"]`) into normalized lowercase array.
 *
 * @param {string|string[]} rawGrade
 * @returns {string[]}
 */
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

/**
 * Normalizes a grade string for flexible matching (e.g., "Pre-K" vs "PreK").
 */
const normalizeGradeKey = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "");

/**
 * Resolves active unit rates (base vs. replacement late fee) for a class session.
 */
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
    isLate,
    isFree,
    studentRate: isFree ? 0 : studentRate,
    siblingRate: isFree ? 0 : siblingRate,
  };
};

export const Step2ChooseClasses = ({
  sessionInfo,
  schoolClasses = [],
  registeredStudentIds = [],
  formData,
  onChange,
  onNext,
  onBack,
}) => {
  const [validationError, setValidationError] = useState("");
  const primaryColor = APP_COLORS?.primary || "#900000";

  const students = Array.isArray(formData.students) ? formData.students : [];
  const selectedIds = useMemo(
    () =>
      Array.isArray(formData.selectedStudentIds)
        ? formData.selectedStudentIds
        : [],
    [formData.selectedStudentIds],
  );

  const registeredSet = useMemo(
    () =>
      new Set(
        (Array.isArray(registeredStudentIds) ? registeredStudentIds : []).map(
          (id) => String(id).trim(),
        ),
      ),
    [registeredStudentIds],
  );

  const { isLate, isFree, studentRate, siblingRate } = useMemo(
    () => resolveSessionRates(sessionInfo),
    [sessionInfo],
  );

  // Build grade -> class lookup from `schoolClasses`
  const classByGradeKey = useMemo(() => {
    const map = new Map();
    (Array.isArray(schoolClasses) ? schoolClasses : []).forEach((cls) => {
      const grades = parseClassGrades(cls?.Grade ?? cls?.grades);
      grades.forEach((g) => {
        map.set(normalizeGradeKey(g), cls);
      });
    });
    return map;
  }, [schoolClasses]);

  // Compute selection-order fees & total
  const { selectedFeeMap, totalAmount } = useMemo(() => {
    const feeMap = new Map();
    let total = 0;

    selectedIds.forEach((id, orderIdx) => {
      const fee = isFree ? 0 : orderIdx === 0 ? studentRate : siblingRate;
      feeMap.set(String(id), fee);
      total += fee;
    });

    return { selectedFeeMap: feeMap, totalAmount: total };
  }, [selectedIds, isFree, studentRate, siblingRate]);

  const handleToggleStudent = (studentId, matchedClass) => {
    if (!matchedClass) return;
    setValidationError("");

    const strId = String(studentId);
    const exists = selectedIds.includes(strId);
    const nextIds = exists
      ? selectedIds.filter((id) => String(id) !== strId)
      : [...selectedIds, strId];

    let nextTotal = 0;
    nextIds.forEach((_, idx) => {
      nextTotal += isFree ? 0 : idx === 0 ? studentRate : siblingRate;
    });

    onChange("selectedStudentIds", nextIds);
    onChange("totalAmountToPay", nextTotal);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const unregisteredCount = students.filter(
      (s) => !registeredSet.has(String(s.id)),
    ).length;

    if (unregisteredCount > 0 && selectedIds.length === 0) {
      setValidationError(
        "Please select at least one student to register for a class.",
      );
      return;
    }

    setValidationError("");
    onChange("totalAmountToPay", totalAmount);
    onNext();
  };

  const sessionLabel =
    sessionInfo?.refDataName || sessionInfo?.sessionTitle || "2026-2027";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {isLate && sessionInfo?.lateDate && (
        <div
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900"
        >
          Late registration fees apply after{" "}
          <strong>{sessionInfo.lateDate}</strong> (Student:{" "}
          {formatUsd(studentRate)}, Sibling: {formatUsd(siblingRate)}).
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

      {/* Responsive Choose Classes Table */}
      <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
        <table className="w-full text-left border-collapse min-w-[660px]">
          <thead>
            <tr className="border-b border-stone-200 bg-[#FAF8F5] text-xs font-bold text-stone-800">
              <th className="py-3 px-4 w-12 text-center">#</th>
              <th className="py-3 px-4 text-center">Session Name</th>
              <th className="py-3 px-4 text-center">Class Name</th>
              <th className="py-3 px-4 text-center">Student</th>
              <th className="py-3 px-4 text-center">Student Grade</th>
              <th className="py-3 px-4 text-center">Fee</th>
              <th className="py-3 px-4 text-center w-40">Check</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-stone-200 text-sm text-stone-800">
            {students.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-8 text-center text-xs text-stone-500"
                >
                  No students found. Please go back and add student details.
                </td>
              </tr>
            ) : (
              students.map((student, idx) => {
                const strId = String(student.id);
                const isRegistered = registeredSet.has(strId);
                const isChecked = selectedIds.includes(strId);
                const fullName = `${student.firstName || ""} ${
                  student.lastName || ""
                }`.trim();
                const matchedClass =
                  classByGradeKey.get(normalizeGradeKey(student.grade)) || null;
                const className =
                  matchedClass?.refDataName || "No class mapped";

                const previewFee = isFree
                  ? 0
                  : selectedIds.length === 0
                    ? studentRate
                    : siblingRate;
                const rowFee = isChecked
                  ? (selectedFeeMap.get(strId) ?? studentRate)
                  : previewFee;

                return (
                  <tr
                    key={strId}
                    className={
                      isChecked ? "bg-amber-50/40" : "hover:bg-stone-50/70"
                    }
                  >
                    <td className="py-3.5 px-4 text-center font-medium text-stone-600 tabular-nums">
                      {idx + 1}
                    </td>

                    <td className="py-3.5 px-4 text-center text-stone-800">
                      {sessionLabel}
                    </td>

                    <td className="py-3.5 px-4 text-center font-semibold text-stone-900">
                      {className}
                    </td>

                    <td className="py-3.5 px-4 text-center font-medium text-stone-900">
                      {fullName || "—"}
                    </td>

                    <td className="py-3.5 px-4 text-center text-stone-700">
                      {student.grade || "—"}
                    </td>

                    <td className="py-3.5 px-4 text-center font-semibold text-stone-800 tabular-nums">
                      {isRegistered || !matchedClass
                        ? "—"
                        : isFree
                          ? "Free"
                          : formatUsd(rowFee)}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {isRegistered ? (
                        <span className="text-xs font-semibold text-red-600">
                          Already Registered
                        </span>
                      ) : !matchedClass ? (
                        <span className="text-[11px] font-medium text-stone-400">
                          Unavailable
                        </span>
                      ) : (
                        <label className="inline-flex items-center justify-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() =>
                              handleToggleStudent(strId, matchedClass)
                            }
                            aria-label={`Select ${fullName || `Student ${idx + 1}`} for ${className}`}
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

      {/* Footer Actions */}
      <div className="pt-4 border-t border-stone-200 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-2 rounded-md bg-stone-600 hover:bg-stone-700 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          Previous
        </button>

        <button
          type="submit"
          className="px-7 py-2 rounded-md text-white text-xs sm:text-sm font-semibold hover:opacity-90 transition-colors cursor-pointer"
          style={{ backgroundColor: primaryColor }}
        >
          Next
        </button>
      </div>
    </form>
  );
};

export default Step2ChooseClasses;
