/**
 * @file hsky/src/pages/Registration/components/Step3ClassReview.jsx
 * @description Step 3 (Submit) view for HSKY Class Registration.
 * - Dynamic Book Details section (`useGetSchoolBooks`) with Yes/No & qty stepper.
 * - Optional Additional Donation input (`generaldonations`).
 * - Combined Class Register Details + Books summary table and grand total.
 */

import { useMemo } from "react";
import { Minus, Plus, CheckCircle2, Loader2 } from "lucide-react";
import { useGetSchoolBooks } from "../../../hooks/queries/ClassResgistration/useGetSchoolBooks";
import { APP_COLORS } from "@/constants/appColors";

const formatUsd = (amount) => {
  const num = Number(amount);
  return Number.isFinite(num) && num >= 0 ? `$ ${num.toFixed(2)}` : "$ 0.00";
};

/**
 * Safely parses `Grade` JSON string into normalized lowercase array.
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

export const Step3ClassReview = ({
  sessionInfo,
  schoolClasses = [],
  formData,
  onChange,
  onBack,
  onConfirm,
  isSubmitting = false,
}) => {
  const primaryColor = APP_COLORS?.primary || "#900000";
  const { data: books = [], isLoading: isBooksLoading } = useGetSchoolBooks();

  const needBook = formData.needBook === "YES";
  const bookQuantities = useMemo(
    () => formData.bookQuantities || {},
    [formData.bookQuantities],
  );
  const additionalDonation = Number(formData.additionalDonation || 0);

  const classByGradeKey = useMemo(() => {
    const map = new Map();
    (Array.isArray(schoolClasses) ? schoolClasses : []).forEach((cls) => {
      parseClassGrades(cls?.Grade ?? cls?.grades).forEach((g) => {
        map.set(normalizeGradeKey(g), cls);
      });
    });
    return map;
  }, [schoolClasses]);

  const { classRows, classTotal } = useMemo(() => {
    const students = Array.isArray(formData.students) ? formData.students : [];
    const selectedIds = Array.isArray(formData.selectedStudentIds)
      ? formData.selectedStudentIds
      : [];
    const byId = new Map(students.map((s) => [String(s.id), s]));
    const { isFree, studentRate, siblingRate } =
      resolveSessionRates(sessionInfo);

    const rows = [];
    let total = 0;

    selectedIds.forEach((id) => {
      const student = byId.get(String(id));
      if (!student) return;

      const fee = isFree ? 0 : rows.length === 0 ? studentRate : siblingRate;
      total += fee;

      const matchedClass =
        classByGradeKey.get(normalizeGradeKey(student.grade)) || null;

      rows.push({
        id: String(student.id),
        studentName: `${student.firstName || ""} ${
          student.lastName || ""
        }`.trim(),
        className: matchedClass?.refDataName || "HSKY Class",
        amount: fee,
      });
    });

    return { classRows: rows, classTotal: total };
  }, [
    formData.students,
    formData.selectedStudentIds,
    sessionInfo,
    classByGradeKey,
  ]);

  const { selectedBookRows, booksTotal } = useMemo(() => {
    if (!needBook) return { selectedBookRows: [], booksTotal: 0 };

    const rows = [];
    let total = 0;

    books.forEach((book) => {
      const qty = Math.max(0, Number(bookQuantities[book.id] ?? 0));
      if (qty <= 0) return;

      const lineTotal = qty * Number(book.amount || 0);
      total += lineTotal;
      rows.push({
        id: book.id,
        name: book.name,
        unitPrice: Number(book.amount || 0),
        qty,
        lineTotal,
      });
    });

    return { selectedBookRows: rows, booksTotal: total };
  }, [needBook, books, bookQuantities]);

  const safeDonation =
    Number.isFinite(additionalDonation) && additionalDonation > 0
      ? additionalDonation
      : 0;
  const grandTotal = classTotal + booksTotal + safeDonation;

  const handleBookToggle = (choice) => {
    onChange("needBook", choice);
    if (choice === "YES" && books.length > 0) {
      const hasAny = Object.values(bookQuantities).some((q) => Number(q) > 0);
      if (!hasAny) {
        onChange("bookQuantities", {
          ...bookQuantities,
          [books[0].id]: 1,
        });
      }
    } else if (choice === "NO") {
      onChange("bookQuantities", {});
    }
  };

  const handleBookQtyChange = (bookId, delta) => {
    const current = Math.max(0, Number(bookQuantities[bookId] ?? 0));
    const next = Math.max(0, current + delta);
    onChange("bookQuantities", {
      ...bookQuantities,
      [bookId]: next,
    });
  };

  const handleDonationChange = (e) => {
    const raw = e.target.value;
    if (raw === "") {
      onChange("additionalDonation", "");
      return;
    }
    const parsed = parseFloat(raw);
    if (Number.isFinite(parsed) && parsed >= 0) {
      onChange("additionalDonation", raw);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    onConfirm?.({
      selectedBooks: selectedBookRows,
      additionalDonation: safeDonation,
      grandTotal,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-lg bg-stone-100/90 p-3 sm:p-5 space-y-4">
        {/* Book Details */}
        <fieldset className="rounded-md border border-stone-400 bg-white px-4 pb-4 pt-3 sm:px-6 sm:pb-5 space-y-3">
          <legend className="px-2 text-sm sm:text-base font-medium text-stone-900">
            Book Details
          </legend>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-stone-800 block">
              Do you need a HSKY Book? <span className="text-red-600">*</span>
            </span>
            <div className="flex items-center gap-6">
              {["YES", "NO"].map((choice) => (
                <label
                  key={choice}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="needBook"
                    checked={formData.needBook === choice}
                    onChange={() => handleBookToggle(choice)}
                    className="h-4 w-4 accent-emerald-700 cursor-pointer"
                  />
                  <span>{choice === "YES" ? "Yes" : "No"}</span>
                </label>
              ))}
            </div>
          </div>

          {needBook && (
            <div className="space-y-2.5 pt-1">
              {isBooksLoading ? (
                <div className="flex items-center gap-2 text-xs text-stone-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading books...</span>
                </div>
              ) : books.length === 0 ? (
                <p className="text-xs text-stone-500">
                  No books are currently available.
                </p>
              ) : (
                books.map((book) => {
                  const qty = Math.max(0, Number(bookQuantities[book.id] ?? 0));
                  const lineTotal = qty * Number(book.amount || 0);

                  return (
                    <div
                      key={book.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50/70 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {book.imageUrl && (
                          <img
                            src={book.imageUrl}
                            alt={book.name}
                            className="w-10 h-12 rounded object-cover border border-stone-200 bg-white shrink-0"
                            loading="lazy"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-stone-900 truncate">
                            {book.name}
                          </p>
                          <p className="text-xs text-stone-500">
                            {formatUsd(book.amount)} / book
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="inline-flex items-center rounded-md border border-stone-300 bg-white">
                          <button
                            type="button"
                            onClick={() => handleBookQtyChange(book.id, -1)}
                            disabled={qty <= 0}
                            aria-label={`Decrease ${book.name} quantity`}
                            className="p-1.5 text-stone-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleBookQtyChange(book.id, 1)}
                            aria-label={`Increase ${book.name} quantity`}
                            className="p-1.5 text-stone-700 hover:bg-stone-100 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5 min-w-[82px] justify-end">
                          <span className="text-sm font-bold text-stone-900 tabular-nums">
                            {formatUsd(lineTotal)}
                          </span>
                          {qty > 0 && (
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-700 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </fieldset>

        {/* Additional Donation */}
        <fieldset className="rounded-md border border-stone-400 bg-white px-4 pb-4 pt-3 sm:px-6">
          <legend className="px-2 text-sm sm:text-base font-medium text-stone-900">
            Additional Donation
          </legend>
          <div className="relative max-w-xs">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-stone-500">
              $
            </span>
            <input
              type="number"
              min="0"
              step="any"
              value={formData.additionalDonation ?? ""}
              onChange={handleDonationChange}
              placeholder="0.00"
              aria-label="Additional Donation"
              className="w-full rounded-md border border-stone-300 bg-white pl-7 pr-3 py-2 text-sm font-semibold text-stone-900 focus:border-[#900000] focus:outline-none focus:ring-2 focus:ring-[#900000]/15"
            />
          </div>
        </fieldset>

        {/* Class Register Details + Books Table */}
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
                  <th className="py-2.5 px-3">Class Name</th>
                  <th className="py-2.5 pl-3 text-right">Amount</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-stone-200 text-sm text-stone-800">
                {classRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-5 text-center text-xs text-stone-500"
                    >
                      No classes selected.
                    </td>
                  </tr>
                ) : (
                  classRows.map((row, index) => (
                    <tr key={row.id}>
                      <td className="py-3 pr-3 font-medium text-stone-700 tabular-nums">
                        {index + 1}
                      </td>
                      <td className="py-3 px-3 font-medium text-stone-900">
                        {row.studentName || "—"}
                      </td>
                      <td className="py-3 px-3 text-stone-800">
                        {row.className}
                      </td>
                      <td className="py-3 pl-3 text-right font-medium text-stone-900 tabular-nums whitespace-nowrap">
                        {formatUsd(row.amount)}
                      </td>
                    </tr>
                  ))
                )}

                {selectedBookRows.length > 0 && (
                  <>
                    <tr className="bg-stone-50 text-xs font-bold text-stone-900">
                      <td className="py-2 pr-3" colSpan={2}>
                        Book Name
                      </td>
                      <td className="py-2 px-3">Unit Price & Qty</td>
                      <td className="py-2 pl-3 text-right">Amount</td>
                    </tr>
                    {selectedBookRows.map((book) => (
                      <tr key={book.id}>
                        <td
                          className="py-2.5 pr-3 font-medium text-stone-900"
                          colSpan={2}
                        >
                          {book.name}
                        </td>
                        <td className="py-2.5 px-3 text-stone-700 tabular-nums">
                          {formatUsd(book.unitPrice)} × {book.qty}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-medium text-stone-900 tabular-nums">
                          {formatUsd(book.lineTotal)}
                        </td>
                      </tr>
                    ))}
                  </>
                )}

                {safeDonation > 0 && (
                  <tr className="bg-emerald-50/40">
                    <td
                      colSpan={3}
                      className="py-2.5 pr-3 font-semibold text-emerald-900"
                    >
                      Additional Donation
                    </td>
                    <td className="py-2.5 pl-3 text-right font-bold text-emerald-900 tabular-nums">
                      {formatUsd(safeDonation)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-3 pt-3 border-t border-stone-200 flex items-center justify-end gap-2 text-sm sm:text-base font-bold text-stone-900">
            <span>Amount To Pay:</span>
            <span className="tabular-nums" style={{ color: primaryColor }}>
              {formatUsd(grandTotal)}
            </span>
          </div>
        </fieldset>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="px-6 py-2.5 rounded-md bg-stone-600 hover:bg-stone-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          Previous
        </button>

        <button
          type="submit"
          disabled={
            isSubmitting ||
            (classRows.length === 0 &&
              selectedBookRows.length === 0 &&
              safeDonation <= 0)
          }
          className="inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-md bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          {isSubmitting && (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          )}
          <span>{isSubmitting ? "Processing..." : "Submit"}</span>
        </button>
      </div>
    </form>
  );
};

export default Step3ClassReview;
