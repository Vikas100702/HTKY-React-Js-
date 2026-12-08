/**
 * @file src/pages/About/AboutLandDonors.jsx
 * @description Heritage Maroon & Warm Saffron Gold UI for Temple Land Donors & Benefactors.
 * Consumes `useGetLandDonors`, preserves the temple pattern background with a warm-ivory veil,
 * and presents crisp, high-contrast category tabs inside a unified honor-roll card header
 * with zero overflow scrollbars.
 */

import { useState } from "react";
import { Award, Sparkles, AlertCircle } from "lucide-react";
import { useGetLandDonors } from "../../hooks/queries/About/useGetLandDonors";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

export const AboutLandDonors = () => {
  const {
    data: donorCategories,
    isLoading,
    isError,
    refetch,
  } = useGetLandDonors();
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  // 1. Loading State: Matched Heritage Card Skeleton
  if (isLoading) {
    return (
      <section
        className="relative w-full py-10 sm:py-12 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top"
        aria-busy="true"
        aria-label="Loading land donors"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
        />
        <div className="w-full max-w-7xl mx-auto relative z-10 space-y-7 animate-pulse">
          <div className="flex flex-col items-center space-y-2.5">
            <div className="h-3 w-36 bg-amber-200/80 rounded-full" />
            <div className="h-8 w-72 bg-amber-900/15 rounded-xl" />
            <div className="h-1.5 w-24 bg-amber-300/60 rounded-full" />
          </div>

          <div className="rounded-3xl border border-[#E9D8BA] bg-[#FFFDF9] overflow-hidden shadow-xs">
            <div className="px-6 py-4 bg-[#F7EFE2] border-b border-[#E9D8BA] flex gap-2.5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 w-36 rounded-xl bg-amber-900/10" />
              ))}
            </div>
            <div className="p-6 sm:p-8 space-y-6">
              <div className="h-6 w-56 rounded-lg bg-amber-900/15" />
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-16 rounded-xl bg-[#FAF6F0] border border-amber-900/10"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 2. Error State
  if (isError) {
    return (
      <section
        className="relative w-full min-h-[60vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top"
        role="alert"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
        />
        <div className="max-w-md mx-auto relative z-10 bg-white rounded-2xl border border-[#900000]/20 px-7 py-9 text-center shadow-sm">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#FDF2F2] border border-[#900000]/20 flex items-center justify-center text-[#900000]">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2
            className="text-lg font-bold"
            style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
          >
            Unable to Load Donor Information
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            Land donor records could not be retrieved right now. Please try
            again.
          </p>
          {typeof refetch === "function" && (
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-white text-xs font-bold uppercase tracking-wider transition-opacity hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              Try Again
            </button>
          )}
        </div>
      </section>
    );
  }

  // 3. Empty State
  if (!donorCategories || donorCategories.length === 0) {
    return (
      <section className="relative w-full min-h-[60vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
        />
        <div className="max-w-md mx-auto relative z-10 bg-white rounded-2xl border border-amber-900/15 px-7 py-9 text-center shadow-sm">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#FEF3C7]/80 border border-amber-300/80 flex items-center justify-center text-[#900000]">
            <Sparkles className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2
            className="text-lg font-bold"
            style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
          >
            Donor Records Unavailable
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            Land donor recognition details are currently being updated. Please
            check back shortly.
          </p>
        </div>
      </section>
    );
  }

  const safeTabIndex =
    activeTabIndex >= 0 && activeTabIndex < donorCategories.length
      ? activeTabIndex
      : 0;
  const activeCategoryData = donorCategories[safeTabIndex];
  const donorItems = activeCategoryData?.items || [];

  // 4. Main Heritage Render
  return (
    <section
      aria-labelledby="land-donors-heading"
      className="relative w-full py-8 sm:py-11 px-4 sm:px-6 lg:px-8 pb-16 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-cover bg-top text-stone-900 antialiased selection:bg-[#FEF3C7] selection:text-[#900000]"
      style={{ fontFamily: APP_FONTS?.body }}
    >
      {/* Gentle Warm-Ivory Veil preserving the background motif */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
      />

      <div className="w-full max-w-7xl mx-auto relative z-10 space-y-6 sm:space-y-8">
        {/* Compact Heritage Header */}
        <header className="text-center max-w-3xl mx-auto">
          <h1
            id="land-donors-heading"
            className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[0.04em] uppercase leading-tight"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            Temple Land Donors
          </h1>

          <div
            className="mt-3 flex items-center justify-center gap-2.5"
            aria-hidden="true"
          >
            <span className="h-[1.5px] w-12 sm:w-16 bg-gradient-to-r from-transparent to-[#F59E0B]" />
            <span
              className="h-2 w-2 rotate-45 ring-2 ring-[#FEF3C7]"
              style={{ backgroundColor: secondaryColor }}
            />
            <span className="h-[1.5px] w-12 sm:w-16 bg-gradient-to-l from-transparent to-[#F59E0B]" />
          </div>
        </header>

        {/* Unified Honor Roll Card with Distinct Category Tab Strip */}
        <div className="rounded-3xl border border-[#E9D8BA] bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_10px_30px_-10px_rgba(126,0,0,0.12)] overflow-hidden">
          {/* Top Heritage Maroon & Saffron Accent Bar */}
          <span
            aria-hidden="true"
            className="h-1.5 w-full block"
            style={{
              background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
            }}
          />

          {/* Distinct Warm-Sandstone Category Tab Bar (No overflow scrollbars) */}
          <div
            role="tablist"
            aria-label="Donor categories"
            className="px-4 sm:px-7 py-3.5 bg-[#F6EDE0]/90 border-b border-[#E9D8BA] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              {donorCategories.map((categoryObj, index) => {
                const isActive = safeTabIndex === index;
                const count = Array.isArray(categoryObj?.items)
                  ? categoryObj.items.length
                  : 0;

                return (
                  <button
                    key={`tab-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTabIndex(index)}
                    className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
                      isActive
                        ? "text-white shadow-sm ring-1 ring-amber-400/50"
                        : "bg-white/90 text-stone-700 border border-[#E9D8BA] hover:bg-white hover:border-amber-400 hover:text-[#900000]"
                    }`}
                    style={
                      isActive ? { backgroundColor: primaryColor } : undefined
                    }
                  >
                    <span>{categoryObj.category}</span>

                    {count > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums ${
                          isActive
                            ? "bg-amber-300/25 text-[#FDE68A]"
                            : "bg-[#FEF3C7] text-[#900000]"
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>            
          </div>

          {/* Distinct White/Ivory Donor Content Body */}
          <div role="tabpanel" className="p-5 sm:p-7 lg:p-8 space-y-5">
            <div className="pb-3.5 border-b border-amber-900/10">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-800 block">
                Honor Roll
              </span>
              <h2
                className="text-xl sm:text-2xl font-bold mt-0.5"
                style={{
                  color: primaryColor,
                  fontFamily: APP_FONTS?.heading,
                }}
              >
                List of {activeCategoryData?.category || "Donors"}
              </h2>
            </div>

            {/* Donor Plaques Grid */}
            {donorItems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
                {donorItems.map((donor, idx) => (
                  <div
                    key={donor.id || idx}
                    className="group rounded-xl bg-gradient-to-br from-[#FFF8EB] via-[#FFFDF9] to-[#FEF3C7]/45 border border-[#E9D8BA] hover:border-amber-400/90 p-4 shadow-2xs hover:shadow-md transition-all duration-200 flex items-center gap-3 min-h-[72px]"
                  >
                    <span
                      className="w-9 h-9 rounded-lg bg-[#FEF3C7] border border-amber-300/80 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform"
                      style={{ color: primaryColor }}
                    >
                      <Award className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="font-bold text-stone-900 text-xs sm:text-sm leading-snug">
                      {donor.name}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center rounded-2xl bg-[#FAF6F0]/75 border border-dashed border-amber-900/20">
                <p className="text-sm font-semibold text-stone-600">
                  No donors found for this category.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
