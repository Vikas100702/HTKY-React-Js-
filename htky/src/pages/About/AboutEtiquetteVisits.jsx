/**
 * @file src/pages/About/AboutEtiquetteVisits.jsx
 * @description Compact, cohesive Heritage Maroon & Warm Saffron Gold UI for Temple Etiquette & Visits.
 * Consumes `useGetEtiquetteVisit`, aligns with the site's `max-w-7xl` grid, preserves the
 * temple pattern background with a warm-ivory veil, removes repetitive card titles,
 * and groups Temple Tours intro + Temple Hours into a unified, logical layout.
 */

import { useState, useMemo } from "react";
import { Clock, Phone, Sparkles, AlertCircle, MapPin } from "lucide-react";
import { useGetEtiquetteVisit } from "../../hooks/queries/About/useGetEtiquetteVisits";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

export const AboutEtiquetteVisit = () => {
  const {
    data: etiquetteVisitData,
    isLoading,
    isError,
    refetch,
  } = useGetEtiquetteVisit();

  const [selectedTab, setSelectedTab] = useState("");

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  // Extract categories dynamically
  const categories = useMemo(() => {
    if (!etiquetteVisitData || !Array.isArray(etiquetteVisitData)) return [];
    return etiquetteVisitData.map((item) => item.category).filter(Boolean);
  }, [etiquetteVisitData]);

  // Auto-resolve active tab without useEffect
  const activeCategory =
    selectedTab && categories.includes(selectedTab)
      ? selectedTab
      : categories.length > 0
        ? categories[0]
        : "";

  // Get items strictly for the active category
  const activeContent = useMemo(() => {
    if (!etiquetteVisitData || !activeCategory) return [];
    const activeGroup = etiquetteVisitData.find(
      (group) => group.category === activeCategory,
    );
    return activeGroup?.items || [];
  }, [etiquetteVisitData, activeCategory]);

  const isTourCategory = activeCategory?.toUpperCase().includes("TOUR");

  // Partition Temple Tours items so the hours lead stays with the schedule.
  const tourPartition = useMemo(() => {
    if (!isTourCategory)
      return { generalItems: [], hoursLeadItem: null, hoursScheduleItem: null };

    const generalItems = [];
    let hoursLeadItem = null;
    let hoursScheduleItem = null;

    activeContent.forEach((item) => {
      const lower = String(item?.text || "").toLowerCase();
      if (
        lower.includes("temple hours below") ||
        lower.includes("see the temple hours")
      ) {
        hoursLeadItem = item;
      } else if (
        lower.startsWith("temple hours:") ||
        lower.includes("monday-friday")
      ) {
        hoursScheduleItem = item;
      } else {
        generalItems.push(item);
      }
    });

    return { generalItems, hoursLeadItem, hoursScheduleItem };
  }, [isTourCategory, activeContent]);

  // 1. Loading State: Matched Heritage Card Skeleton
  if (isLoading) {
    return (
      <section
        className="relative w-full py-10 sm:py-12 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top"
        aria-busy="true"
        aria-label="Loading temple etiquette and visit guidelines"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/92 via-[#FAF4E8]/90 to-[#F6EDE0]/94 pointer-events-none"
        />
        <div className="w-full max-w-7xl mx-auto relative z-10 space-y-7 animate-pulse">
          <div className="flex flex-col items-center space-y-2.5">
            <div className="h-3 w-40 bg-amber-200/80 rounded-full" />
            <div className="h-8 w-80 bg-amber-900/15 rounded-xl" />
            <div className="h-1.5 w-24 bg-amber-300/60 rounded-full" />
          </div>

          <div className="rounded-3xl border border-[#E9D8BA] bg-[#FFFDF9] overflow-hidden shadow-xs">
            <div className="px-6 py-4 bg-[#F6EDE0] border-b border-[#E9D8BA] flex gap-2.5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 w-36 rounded-xl bg-amber-900/10" />
              ))}
            </div>
            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-32 rounded-2xl bg-[#FAF6F0] border border-amber-900/10"
                />
              ))}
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
            Unable to Load Etiquette & Visit Details
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            Visitor guidelines could not be retrieved right now. Please try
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
  if (!categories.length) {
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
            Visitor Information Unavailable
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            Etiquette & Visit details are currently being updated. Please check
            back shortly.
          </p>
        </div>
      </section>
    );
  }

  // Helper to render multi-line text with clickable phone/email links
  const renderRichText = (rawText = "") => {
    const lines = String(rawText)
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    return (
      <div className="space-y-1.5 text-xs sm:text-sm md:text-[15px] text-stone-700 leading-relaxed font-medium">
        {lines.map((line, lineIdx) => {
          // Highlight "Temple Hours:" or "Monday-Friday:" / "Weekends:" labels cleanly
          const isHoursHeader = /^temple hours:/i.test(line);
          const isDaySubheader = /^(monday|weekends)/i.test(line);

          if (isHoursHeader) {
            return (
              <p
                key={lineIdx}
                className="text-sm sm:text-base font-extrabold pt-1"
                style={{
                  color: primaryColor,
                  fontFamily: APP_FONTS?.heading,
                }}
              >
                {line.replace(":", "")}
              </p>
            );
          }

          if (isDaySubheader) {
            return (
              <p
                key={lineIdx}
                className="text-xs sm:text-sm font-bold text-amber-900 pt-1.5"
              >
                {line}
              </p>
            );
          }

          // Linkify phone numbers and email addresses automatically
          const parts = line.split(
            /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|\b\d{3}[-.]?\d{3}[-.]?\d{4}\b)/g,
          );

          return (
            <p key={lineIdx}>
              {parts.map((part, pIdx) => {
                if (
                  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(part)
                ) {
                  return (
                    <a
                      key={pIdx}
                      href={`mailto:${part}`}
                      className="font-bold underline decoration-amber-400 underline-offset-2 hover:opacity-80"
                      style={{ color: primaryColor }}
                    >
                      {part}
                    </a>
                  );
                }
                if (/^\d{3}[-.]?\d{3}[-.]?\d{4}$/.test(part)) {
                  return (
                    <a
                      key={pIdx}
                      href={`tel:${part.replace(/[^0-9]/g, "")}`}
                      className="font-bold underline decoration-amber-400 underline-offset-2 hover:opacity-80 tabular-nums"
                      style={{ color: primaryColor }}
                    >
                      {part}
                    </a>
                  );
                }
                return <span key={pIdx}>{part}</span>;
              })}
            </p>
          );
        })}
      </div>
    );
  };

  // 4. Main Heritage Render
  return (
    <section
      aria-labelledby="etiquette-visits-heading"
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
          <span
            className="inline-block text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] mb-1.5"
            style={{ color: "#855300" }}
          >
            Visitor Guidelines & Information
          </span>

          <h1
            id="etiquette-visits-heading"
            className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[0.04em] uppercase leading-tight"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            Temple Etiquette and Visits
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

        {/* Unified Showcase Card with Clean Category Tab Strip (No Tab Counting) */}
        <div className="rounded-3xl border border-[#E9D8BA] bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_10px_30px_-10px_rgba(126,0,0,0.12)] overflow-hidden">
          {/* Top Heritage Maroon & Saffron Accent Bar */}
          <span
            aria-hidden="true"
            className="h-1.5 w-full block"
            style={{
              background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
            }}
          />

          {/* Distinct Warm-Sandstone Category Tab Bar */}
          <div
            role="tablist"
            aria-label="Etiquette and visit categories"
            className="px-4 sm:px-7 py-3.5 bg-[#F6EDE0]/90 border-b border-[#E9D8BA] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((category) => {
                const isActive = activeCategory === category;

                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedTab(category)}
                    className={`inline-flex items-center px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
                      isActive
                        ? "text-white shadow-sm ring-1 ring-amber-400/50"
                        : "bg-white/90 text-stone-700 border border-[#E9D8BA] hover:bg-white hover:border-amber-400 hover:text-[#900000]"
                    }`}
                    style={
                      isActive ? { backgroundColor: primaryColor } : undefined
                    }
                  >
                    <span>{category}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Tab Content Body */}
          <div role="tabpanel" className="p-5 sm:p-7 lg:p-8 space-y-5">
            <div className="pb-3.5 border-b border-amber-900/10">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-800 block">
                {isTourCategory ? "Guided Visits" : "Sacred Conduct"}
              </span>
              <h2
                className="text-xl sm:text-2xl font-bold mt-0.5"
                style={{
                  color: primaryColor,
                  fontFamily: APP_FONTS?.heading,
                }}
              >
                {activeCategory}
              </h2>
            </div>

            {activeContent.length > 0 ? (
              isTourCategory ? (
                /* Temple Tours: Purposeful 2-Column Split (Welcome & Group Booking Left + Unified Temple Hours Right) */
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  {/* Left 6 Cols: Welcome & Group Tour Booking */}
                  <div className="lg:col-span-6 flex flex-col gap-4">
                    {tourPartition.generalItems.map((item, idx) => {
                      const hasContact =
                        /502-429-8888|contactus@htky\.org|group tours/i.test(
                          item.text || "",
                        );

                      return (
                        <article
                          key={item.id || idx}
                          className="rounded-2xl bg-gradient-to-br from-[#FFF8EB] via-[#FFFDF9] to-[#FEF3C7]/45 border border-[#E9D8BA] p-5 sm:p-6 shadow-2xs flex items-start gap-3.5 flex-1"
                        >
                          <span
                            className="w-9 h-9 rounded-xl bg-[#FEF3C7] border border-amber-300/80 flex items-center justify-center shrink-0 mt-0.5"
                            style={{ color: primaryColor }}
                          >
                            {hasContact ? (
                              <Phone className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <MapPin className="w-4 h-4" aria-hidden="true" />
                            )}
                          </span>

                          <div className="space-y-1 flex-1">
                            <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-800 block">
                              {hasContact
                                ? "Group Tour Booking"
                                : "Visitor Welcome"}
                            </span>
                            {renderRichText(item.text)}
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {/* Right 6 Cols: Unified Temple Hours Card (Lead Note + Hours Together) */}
                  {(tourPartition.hoursLeadItem ||
                    tourPartition.hoursScheduleItem) && (
                    <article className="lg:col-span-6 rounded-2xl bg-gradient-to-br from-[#FFF8EB] via-[#FFFDF9] to-[#FEF3C7]/55 border border-[#E9D8BA] p-5 sm:p-6 shadow-2xs flex flex-col justify-between space-y-4">
                      <div className="flex items-start gap-3.5">
                        <span
                          className="w-9 h-9 rounded-xl bg-[#FEF3C7] border border-amber-300/80 flex items-center justify-center shrink-0 mt-0.5"
                          style={{ color: primaryColor }}
                        >
                          <Clock className="w-4 h-4" aria-hidden="true" />
                        </span>

                        <div className="space-y-1.5 flex-1">
                          <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-800 block">
                            Darshan & Visiting Hours
                          </span>

                          {tourPartition.hoursLeadItem && (
                            <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed">
                              {tourPartition.hoursLeadItem.text}
                            </p>
                          )}
                        </div>
                      </div>

                      {tourPartition.hoursScheduleItem && (
                        <div className="rounded-xl bg-white/95 border border-amber-900/12 p-4 sm:p-5">
                          {renderRichText(tourPartition.hoursScheduleItem.text)}
                        </div>
                      )}
                    </article>
                  )}
                </div>
              ) : (
                /* Etiquette & Dress Code: Compact 3-Column Indexed Cards */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeContent.map((item, idx) => (
                    <article
                      key={item.id || idx}
                      className="group rounded-2xl bg-gradient-to-b from-[#FFFDF9] to-[#FAF6F0]/70 border border-[#E9D8BA] hover:border-amber-400/90 p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all duration-200 flex items-start gap-3.5"
                    >
                      <span
                        className="w-8 h-8 rounded-xl bg-[#FEF3C7] border border-amber-300/80 flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5 group-hover:scale-105 transition-transform tabular-nums"
                        style={{ color: primaryColor }}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>

                      <div className="flex-1 min-w-0 pt-0.5">
                        {renderRichText(item.text)}
                      </div>
                    </article>
                  ))}
                </div>
              )
            ) : (
              <div className="py-12 text-center rounded-2xl bg-[#FAF6F0]/75 border border-dashed border-amber-900/20">
                <p className="text-sm font-semibold text-stone-600">
                  No content available for this section.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
