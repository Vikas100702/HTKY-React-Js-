/**
 * @file src/pages/Donations/RecurringDonation.jsx
 * @description Presentational route page for `/recurring-donation` supporting instant
 * toggle between Grid Card View (`UniversalServiceCard`) and Linear Row View (`UniversalServiceRow`).
 * Preserves all existing hooks, isolated `useRecurringCartStore` footer, and toast handling.
 */

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutList, LayoutGrid } from "lucide-react";
import { useGetRecurringDonations } from "../../hooks/queries/Donations/useGetRecurringDonations";
import { useGetClientSettings } from "../../hooks/queries/Donations/useGetDonations";
import { useServicesStore } from "../../store/useServicesStore";
import { UniversalServiceCard } from "../../components/shared/UniversalServiceCard";
import { UniversalServiceRow } from "../../components/shared/UniversalServiceRow";
import useRecurringCartStore from "../../store/useRecurringCartStore";
import patternBg from "../../assets/pattern-bg.jpg";

export const RecurringDonation = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");

  const {
    data: recurringDonations = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useGetRecurringDonations();

  const { data: clientSettings } = useGetClientSettings();
  const currencySymbol = clientSettings?.generalSetting?.currencySymbol || "$";

  const activeToast = useServicesStore((state) => state.activeToast);
  const clearToast = useServicesStore((state) => state.clearToast);

  const navigate = useNavigate();
  const recurringItems = useRecurringCartStore((state) => state.items || []);
  const recurringTotalAmount = useRecurringCartStore(
    (state) => state.totalAmount || 0,
  );

  useEffect(() => {
    if (!activeToast) return undefined;
    const timer = setTimeout(() => {
      clearToast();
    }, 3500);
    return () => clearTimeout(timer);
  }, [activeToast, clearToast]);

  const filteredDonations = useMemo(() => {
    if (!searchQuery.trim()) return recurringDonations;
    const q = searchQuery.toLowerCase().trim();
    return recurringDonations.filter(
      (item) =>
        (item.title || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q),
    );
  }, [recurringDonations, searchQuery]);

  return (
    <section
      className="w-full min-h-screen bg-[#faf7f2] bg-fixed bg-cover bg-center bg-no-repeat pb-28"
      style={{ backgroundImage: `url(${patternBg})` }}
      aria-labelledby="recurring-donation-heading"
    >
      {/* 1. Header Title */}
      <header className="relative py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center justify-center gap-2.5 mb-1.5">
            <span className="h-[1.5px] w-8 bg-gradient-to-r from-transparent to-amber-500 rounded-full" />
            <span className="text-amber-700 text-xs font-serif">ॐ</span>
            <span className="h-[1.5px] w-8 bg-gradient-to-l from-transparent to-amber-500 rounded-full" />
          </div>
          <h1
            id="recurring-donation-heading"
            className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight text-[#900000]"
          >
            Recurring Donations
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-2 font-medium max-w-2xl mx-auto">
            Contribute towards ongoing temple sustenance, sacred rituals, and
            community initiatives
          </p>
        </div>
      </header>

      {/* 2. Validation / Warning Alert Banner */}
      {activeToast && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
          <div
            className={`flex items-center justify-between p-4 rounded-r-xl shadow-sm border-l-4 ${
              activeToast.type === "warning"
                ? "bg-amber-50 border-amber-600 text-amber-900"
                : activeToast.type === "success"
                  ? "bg-emerald-50 border-emerald-600 text-emerald-900"
                  : "bg-red-50 border-red-600 text-red-900"
            }`}
            role="alert"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">
                {activeToast.type === "warning"
                  ? "⚠️"
                  : activeToast.type === "success"
                    ? "✅"
                    : "🛑"}
              </span>
              <span className="text-xs sm:text-sm font-medium">
                {activeToast.message}
              </span>
            </div>
            <button
              type="button"
              onClick={clearToast}
              className="text-gray-500 hover:text-gray-700 p-1 rounded-md text-xs font-bold cursor-pointer"
              aria-label="Dismiss alert"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* 3. Controls Bar: Search Bar + List / Grid View Switcher */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-1">
        <div className="w-full pb-5 border-b border-amber-900/15 flex items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recurring donations..."
              className="w-full pl-11 pr-10 py-3 bg-[#FFFDF9] border border-amber-900/20 rounded-2xl text-xs sm:text-sm text-gray-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#900000]/25 focus:border-[#900000] focus:bg-white transition-all shadow-[0_3px_12px_-4px_rgba(126,0,0,0.08)]"
            />
            <svg
              className="w-4 h-4 text-[#900000]/70 absolute left-4 top-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-3 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Right Side View Toggle: List View & Grid View */}
          <div
            role="group"
            aria-label="Switch recurring donations layout view"
            className="shrink-0 inline-flex items-center gap-1 p-1 bg-[#FFFDF9] border border-amber-900/20 rounded-2xl shadow-[0_3px_12px_-4px_rgba(126,0,0,0.08)]"
          >
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              aria-label="List view"
              title="List View"
              className={`h-9 w-9 rounded-xl flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#900000] ${
                viewMode === "list"
                  ? "bg-[#900000] text-amber-200 shadow-xs"
                  : "text-stone-600 hover:text-[#900000] hover:bg-amber-50"
              }`}
            >
              <LayoutList className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              aria-label="Grid view"
              title="Grid View"
              className={`h-9 w-9 rounded-xl flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#900000] ${
                viewMode === "grid"
                  ? "bg-[#900000] text-amber-200 shadow-xs"
                  : "text-stone-600 hover:text-[#900000] hover:bg-amber-50"
              }`}
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Content View (Grid View or List View) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {isLoading ? (
          viewMode === "list" ? (
            <div
              className="flex flex-col gap-3.5"
              aria-busy="true"
              aria-label="Loading Recurring Donations"
            >
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-[#FFFDF9] rounded-2xl border border-amber-900/15 border-l-4 border-l-[#900000]/40 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs animate-pulse"
                >
                  <div className="flex items-center gap-3.5 lg:w-[38%]">
                    <div className="h-[74px] w-[74px] rounded-xl bg-amber-100/60 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-5 bg-stone-200 rounded-md w-2/3" />
                      <div className="h-3.5 bg-stone-200 rounded-md w-full" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 justify-end">
                    <div className="h-9 w-36 bg-stone-200 rounded-xl" />
                    <div className="h-7 w-20 bg-amber-100 rounded-full" />
                    <div className="h-6 w-6 bg-stone-200 rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              aria-busy="true"
              aria-label="Loading Recurring Donations"
            >
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-[#FFFDF9] rounded-2xl border border-amber-900/15 border-t-4 border-t-[#900000]/40 p-5 space-y-4 shadow-xs animate-pulse"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="h-12 w-12 rounded-xl bg-amber-100/60 shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-stone-200 rounded w-3/4" />
                        <div className="h-3 bg-stone-200 rounded w-1/2" />
                      </div>
                    </div>
                    <div className="h-6 w-20 bg-amber-100 rounded-full shrink-0" />
                  </div>
                  <div className="h-3 bg-stone-200 rounded w-full" />
                  <div className="h-9 bg-stone-200 rounded-xl w-full" />
                </div>
              ))}
            </div>
          )
        ) : isError ? (
          <div
            role="alert"
            className="text-center py-16 bg-white rounded-2xl border border-red-200 p-8 shadow-xs max-w-xl mx-auto"
          >
            <h2 className="text-lg font-bold text-gray-900">
              Unable to Load Recurring Donations
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {error?.message ||
                "We encountered a temporary network issue fetching recurring donations. Please try again."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 px-6 py-2.5 rounded-xl bg-[#900000] hover:bg-[#780000] text-white text-xs font-bold uppercase tracking-wider shadow-xs cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredDonations.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 p-8 shadow-xs max-w-xl mx-auto">
            <h2 className="text-lg font-bold text-gray-900">
              No Recurring Donations Found
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              No active recurring donation options match your current search.
            </p>
          </div>
        ) : viewMode === "list" ? (
          <div className="flex flex-col gap-3.5">
            {filteredDonations.map((service) => (
              <UniversalServiceRow
                key={service.id}
                service={service}
                currencySymbol={currencySymbol}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredDonations.map((service) => (
              <UniversalServiceCard
                key={service.id}
                service={service}
                currencySymbol={currencySymbol}
              />
            ))}
          </div>
        )}
      </main>

      {/* 5. Isolated Recurring Donation Checkout Footer (Decoupled from Global Cart) */}
      {recurringItems.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-lg px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center">
                {recurringItems.length}
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  Total Amount
                </p>
                <p className="text-lg sm:text-xl font-serif font-extrabold text-gray-900">
                  {currencySymbol}
                  {Number(recurringTotalAmount).toFixed(2)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("/recurring-donation/checkout")}
              className="px-6 py-3 rounded-xl bg-[#900000] hover:bg-[#780000] text-amber-300 font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default RecurringDonation;
