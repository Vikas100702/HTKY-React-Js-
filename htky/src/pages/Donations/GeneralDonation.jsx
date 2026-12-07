/**
 * @file src/pages/Donations/GeneralDonation.jsx
 * @description General Donations page supporting instant toggle between
 * Grid Card View (`UniversalServiceCard`) and Linear Row View (`UniversalServiceRow`).
 * Preserves all existing `useGeneralDonation` hooks, modals, and `CommonCartFooter`.
 */

import { useState } from "react";
import { LayoutList, LayoutGrid } from "lucide-react";
import { useGeneralDonation } from "./hooks/useGeneralDonation";
import { DonationSlotModal } from "./Components/DonationSlotModal";
import { UniversalServiceCard } from "../../components/shared/UniversalServiceCard";
import { UniversalServiceRow } from "../../components/shared/UniversalServiceRow";
import { CommonCartFooter } from "../../components/shared/CommonCartFooter";
import { APP_COLORS } from "../../constants/appColors";
import patternBg from "../../assets/pattern-bg.jpg";

export const GeneralDonation = () => {
  const { state, actions, helpers } = useGeneralDonation();
  const [viewMode, setViewMode] = useState("grid");

  const {
    categories,
    selectedCategory,
    filteredCategoryDetails,
    isLoading,
    hasError,
    searchQuery,
    currencySymbol,
    dateModal,
    timeModal,
    warningMessage,
  } = state;

  const {
    setSearchQuery,
    setWarningMessage,
    handleCategorySelect,
    handleCloseDatePicker,
    handleSelectDate,
    handleCloseTimePicker,
    handleSelectTime,
  } = actions;

  const {
    isCategoryGreyScale,
    checkDateVisibility,
    checkTimeVisibility,
    checkQtyCounterEnabled,
    getRemainingSlots,
  } = helpers;

  return (
    <section
      className="w-full min-h-[83vh] bg-[#faf7f2] bg-fixed bg-cover bg-center bg-no-repeat pb-8"
      style={{ backgroundImage: `url(${patternBg})` }}
    >
      {/* 1. Header */}
      <section className="relative py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center justify-center gap-2.5 mb-1.5">
            <span className="h-[1.5px] w-8 bg-gradient-to-r from-transparent to-amber-500 rounded-full" />
            <span className="text-amber-700 text-xs font-serif">ॐ</span>
            <span className="h-[1.5px] w-8 bg-gradient-to-l from-transparent to-amber-500 rounded-full" />
          </div>
          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight"
            style={{ color: APP_COLORS?.primary || "#900000" }}
          >
            Donations
          </h1>
        </div>
      </section>

      {/* 2. Validation & Warning Notification */}
      {warningMessage && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div
            className="flex items-center justify-between p-4 bg-amber-50 border-l-4 border-amber-600 rounded-r-xl shadow-sm animate-in fade-in"
            role="alert"
          >
            <div className="flex items-center gap-3">
              <svg
                className="w-5 h-5 text-amber-700 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span className="text-xs sm:text-sm font-medium text-amber-900">
                {warningMessage}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setWarningMessage("")}
              className="text-amber-700 hover:text-amber-900 p-1 rounded-md cursor-pointer"
              aria-label="Dismiss warning"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* 3. Category Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto py-3 no-scrollbar">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.refDataName;
            return (
              <button
                key={cat.id || cat.refDataName}
                type="button"
                onClick={() => handleCategorySelect(cat.refDataName)}
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold tracking-wide uppercase transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? "bg-[#900000] text-amber-300 shadow-md ring-2 ring-amber-400/40"
                    : "bg-[#FFFDF9] border border-amber-900/15 text-stone-700 hover:bg-amber-50 hover:border-amber-400/60 hover:text-[#900000]"
                }`}
              >
                {cat.displayName || cat.refDataName}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Controls Bar: Search Bar + List / Grid View Switcher */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <div className="w-full pb-5 border-b border-amber-900/15 flex items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search offerings..."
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
            aria-label="Switch donation offerings layout view"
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

      {/* 5. Content View (Grid View or List View) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {isLoading ? (
          viewMode === "list" ? (
            <div className="flex flex-col gap-3.5">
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-[#FFFDF9] rounded-2xl border border-amber-900/15 border-t-4 border-t-[#900000]/40 p-5 space-y-3 shadow-xs animate-pulse"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="h-11 w-11 rounded-xl bg-amber-100/70 shrink-0" />
                      <div className="h-5 bg-stone-200 rounded-md w-2/3" />
                    </div>
                    <div className="h-6 w-20 bg-amber-100 rounded-full" />
                  </div>
                  <div className="h-3.5 bg-stone-200 rounded-md w-full" />
                  <div className="h-9 bg-stone-200 rounded-xl w-full mt-2" />
                </div>
              ))}
            </div>
          )
        ) : hasError ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-red-200 p-8 shadow-xs">
            <svg
              className="w-12 h-12 text-red-500 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="text-lg font-bold text-gray-900 mt-4">
              Unable to Load Offerings
            </h3>
            <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
              We encountered a temporary network issue fetching donation
              services. Please check your connection and try again.
            </p>
          </div>
        ) : filteredCategoryDetails.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 p-8 shadow-xs">
            <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-600 font-serif text-xl font-bold">
              ॐ
            </div>
            <h3 className="text-lg font-bold text-gray-900 mt-4">
              No Offerings Found
            </h3>
            <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
              {searchQuery
                ? `No offerings matched "${searchQuery}". Try a different search query.`
                : "There are currently no active offerings under this category."}
            </p>
          </div>
        ) : viewMode === "list" ? (
          <div className="flex flex-col gap-3.5">
            {filteredCategoryDetails.map((item) => {
              const normalizedService = {
                ...item,
                id: item.id,
                title: item.refDataName || item.title,
                amount: item.parsedAmount ?? item.amount ?? 0,
                imageUrl: item.Image || item.imageUrl || "",
                serviceCategoryTypes: item.serviceCategoryTypes || "DONATIONS",
                serviceTypes:
                  item.serviceTypes || selectedCategory || "GENERAL DONATIONS",
                isDTVisible: checkDateVisibility(item.isDTVisible),
                isTimeVisible: checkTimeVisibility(item.isTimeVisible),
                qtyCounterEnabled: checkQtyCounterEnabled(item.qtyCounter),
                isGrey: isCategoryGreyScale(item),
                rawItem: item,
              };

              return (
                <UniversalServiceRow
                  key={item.id}
                  service={normalizedService}
                  currencySymbol={currencySymbol}
                />
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredCategoryDetails.map((item) => {
              const normalizedService = {
                ...item,
                id: item.id,
                title: item.refDataName || item.title,
                amount: item.parsedAmount ?? item.amount ?? 0,
                imageUrl: item.Image || item.imageUrl || "",
                serviceCategoryTypes: item.serviceCategoryTypes || "DONATIONS",
                serviceTypes:
                  item.serviceTypes || selectedCategory || "GENERAL DONATIONS",
                isDTVisible: checkDateVisibility(item.isDTVisible),
                isTimeVisible: checkTimeVisibility(item.isTimeVisible),
                qtyCounterEnabled: checkQtyCounterEnabled(item.qtyCounter),
                isGrey: isCategoryGreyScale(item),
                rawItem: item,
              };

              return (
                <UniversalServiceCard
                  key={item.id}
                  service={normalizedService}
                  currencySymbol={currencySymbol}
                />
              );
            })}
          </div>
        )}
      </main>

      {/* 6. Persistent Aggregated Checkout Bar */}
      <CommonCartFooter checkoutPath="/checkout" />

      {/* 7. Modal Dialogs Container */}
      <DonationSlotModal
        dateModal={dateModal}
        timeModal={timeModal}
        onCloseDate={handleCloseDatePicker}
        onSelectDate={handleSelectDate}
        onCloseTime={handleCloseTimePicker}
        onSelectTime={handleSelectTime}
        getRemainingSlots={getRemainingSlots}
        primaryColor={APP_COLORS.primary}
      />
    </section>
  );
};
