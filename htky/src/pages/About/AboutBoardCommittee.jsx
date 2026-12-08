/**
 * @file src/pages/About/AboutBoardCommittee.jsx
 * @description Compact, cohesive Heritage Maroon & Warm Saffron Gold UI for the
 * Board & Committee directory. Consumes `useGetBC`, preserves the temple pattern
 * background with a warm-ivory veil, displays uncropped vertical member portraits,
 * and presents clean category tabs without duplicate badges.
 */

import { useState, useMemo } from "react";
import { User, Sparkles, AlertCircle } from "lucide-react";
import { useGetBC } from "../../hooks/queries/About/useGetBoardCommittee";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

export const AboutBoardCommittee = () => {
  const { data: bcData, isLoading, isError, refetch } = useGetBC();
  const [selectedTab, setSelectedTab] = useState("");

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  // Extract unique categories for tabs
  const categories = useMemo(() => {
    if (!bcData || !Array.isArray(bcData)) return [];
    return [...new Set(bcData.map((item) => item.mgmtCategory))].filter(
      Boolean,
    );
  }, [bcData]);

  // Auto-resolve active tab without useEffect
  const activeTab =
    selectedTab && categories.includes(selectedTab)
      ? selectedTab
      : categories.length > 0
        ? categories[0]
        : "";

  // Group members by mgmtGroupType strictly for the active tab
  const groupedData = useMemo(() => {
    if (!bcData || !activeTab) return {};

    const filteredByTab = bcData.filter(
      (item) => item.mgmtCategory === activeTab,
    );

    return filteredByTab.reduce((acc, item) => {
      const group = item.mgmtGroupType || "Members";
      if (!acc[group]) acc[group] = [];
      acc[group].push(item);
      return acc;
    }, {});
  }, [bcData, activeTab]);

  // 1. Loading State: Matched Heritage Card Skeleton
  if (isLoading) {
    return (
      <section
        className="relative w-full py-10 sm:py-12 px-4 sm:px-6 lg:px-8 bg-[url('/src/assets/pattern-bg.jpg')] bg-repeat bg-top"
        aria-busy="true"
        aria-label="Loading board and committee directory"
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
            <div className="p-6 sm:p-8 space-y-6">
              <div className="h-6 w-52 rounded-lg bg-amber-900/15" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-28 rounded-2xl bg-[#FAF6F0] border border-amber-900/10 p-4 flex items-center gap-4"
                  >
                    <div className="w-20 h-24 rounded-xl bg-amber-100/80 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-24 rounded bg-amber-200/70" />
                      <div className="h-4 w-36 rounded bg-stone-200/80" />
                    </div>
                  </div>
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
            Unable to Load Leadership Directory
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            Board & Committee details could not be retrieved right now. Please
            try again.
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
  if (!bcData || bcData.length === 0) {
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
            Directory Unavailable
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            Board & Committee details are currently being updated. Please check
            back shortly.
          </p>
        </div>
      </section>
    );
  }

  const groupEntries = Object.entries(groupedData);

  // 4. Main Heritage Render
  return (
    <section
      aria-labelledby="board-committee-heading"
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
            Temple Governance & Seva
          </span>

          <h1
            id="board-committee-heading"
            className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[0.04em] uppercase leading-tight"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            Board & Committees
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

        {/* Unified Directory Card with Clean Category Tab Strip */}
        <div className="rounded-3xl border border-[#E9D8BA] bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_10px_30px_-10px_rgba(126,0,0,0.12)] overflow-hidden">
          {/* Top Heritage Maroon & Saffron Accent Bar */}
          <span
            aria-hidden="true"
            className="h-1.5 w-full block"
            style={{
              background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
            }}
          />

          {/* Distinct Warm-Sandstone Category Tab Bar (Single Clean Tab Row) */}
          <div
            role="tablist"
            aria-label="Board and committee categories"
            className="px-4 sm:px-7 py-3.5 bg-[#F6EDE0]/90 border-b border-[#E9D8BA] flex flex-wrap items-center gap-2"
          >
            {categories.map((category) => {
              const isActive = activeTab === category;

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

          {/* Active Tab Content Body */}
          <div role="tabpanel" className="p-5 sm:p-7 lg:p-8 space-y-9">
            {groupEntries.length > 0 ? (
              groupEntries.map(([groupName, members]) => (
                <div key={groupName} className="space-y-4">
                  {/* Group Sub-heading */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-amber-900/10">
                    <div>
                      <h2
                        className="text-lg sm:text-xl font-bold capitalize mt-0.5"
                        style={{
                          color: primaryColor,
                          fontFamily: APP_FONTS?.heading,
                        }}
                      >
                        {groupName}
                      </h2>
                    </div>

                    <span className="text-[11px] font-bold text-stone-500 bg-[#FAF6F0] border border-[#E9D8BA] px-2.5 py-1 rounded-full tabular-nums">
                      {members.length}{" "}
                      {members.length === 1 ? "Member" : "Members"}
                    </span>
                  </div>

                  {/* 3-Column Responsive Member Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {members.map((member, idx) => (
                      <article
                        key={member.id || idx}
                        className="group rounded-2xl bg-gradient-to-br from-[#FFF8EB] via-[#FFFDF9] to-[#FEF3C7]/40 border border-[#E9D8BA] hover:border-amber-400/90 p-3.5 sm:p-4 shadow-2xs hover:shadow-md transition-all duration-200 flex items-center gap-4"
                      >
                        {/* Uncropped Vertical Portrait Frame */}
                        <div className="w-20 h-24 sm:w-[84px] sm:h-[104px] rounded-xl p-0.5 bg-gradient-to-b from-[#FEF3C7] via-[#F59E0B]/45 to-[#E9D8BA]/80 shrink-0 shadow-2xs">
                          <div className="w-full h-full rounded-[10px] overflow-hidden bg-white ring-1 ring-white flex items-center justify-center">
                            {member.image ? (
                              <img
                                src={member.image}
                                alt={member.name}
                                className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                                loading="lazy"
                              />
                            ) : (
                              <div className="w-full h-full bg-[#FAF6F0] flex items-center justify-center text-amber-900/40">
                                <User className="w-8 h-8" aria-hidden="true" />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Designation & Name */}
                        <div className="min-w-0 flex-1 space-y-1.5">
                          {member.designation && (
                            <span
                              className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#FEF3C7]/90 border border-amber-300/70 max-w-full truncate"
                              style={{ color: primaryColor }}
                              title={member.designation}
                            >
                              {member.designation}
                            </span>
                          )}

                          <h3
                            className="text-sm sm:text-base font-bold text-stone-900 leading-snug line-clamp-2"
                            title={member.name}
                          >
                            {member.name}
                          </h3>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center rounded-2xl bg-[#FAF6F0]/75 border border-dashed border-amber-900/20">
                <p className="text-sm font-semibold text-stone-600">
                  No active members found for this category.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
