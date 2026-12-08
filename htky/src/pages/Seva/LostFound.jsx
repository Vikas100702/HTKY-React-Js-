/**
 * @file src/pages/Services/LostFound.jsx
 * @description Compact Heritage Maroon & Warm Saffron Gold UI for Temple Lost & Found.
 * Preserves the temple pattern background with a warm ivory overlay and presents
 * Lost & Found reporting guidelines and one-click email actions cleanly.
 */

import {
  Search,
  Mail,
  User,
  Phone,
  AlignLeft,
  MapPin,
  SearchX,
} from "lucide-react";

import { useGetLostFound } from "../../hooks/queries/Seva/useGetLostFound";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

export const LostFound = () => {
  const { data, isLoading, isError } = useGetLostFound();
  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  const getListIcon = (index) => {
    const icons = [
      <User className="w-3.5 h-3.5" aria-hidden="true" />,
      <Phone className="w-3.5 h-3.5" aria-hidden="true" />,
      <AlignLeft className="w-3.5 h-3.5" aria-hidden="true" />,
      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />,
    ];
    return (
      icons[index] || <span className="w-1.5 h-1.5 rounded-full bg-current" />
    );
  };

  if (isLoading) {
    return (
      <section
        className="w-full min-h-screen py-10 px-4 sm:px-6 lg:px-8 bg-[#FBF7F0]"
        aria-busy="true"
        aria-label="Loading Lost and Found"
      >
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="flex flex-col items-center space-y-2.5 max-w-2xl mx-auto">
            <div className="h-3 bg-amber-200/80 rounded-full w-32" />
            <div className="h-8 bg-amber-900/15 rounded-xl w-64" />
            <div className="h-14 bg-stone-200/70 rounded-xl w-full" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-72 bg-[#FFFDF9] border border-amber-900/15 rounded-2xl w-full"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section className="w-full min-h-[60vh] py-16 px-4 flex justify-center items-center bg-[#FBF7F0]">
        <div className="p-6 rounded-2xl bg-[#FFFDF9] border border-amber-900/15 max-w-md text-center shadow-xs">
          <p className="text-sm font-semibold text-stone-700">
            Information is currently unavailable. Please check back later.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="relative w-full min-h-screen py-8 sm:py-11 px-4 sm:px-6 lg:px-8 pb-16 bg-[url('/src/assets/pattern-bg.jpg')] bg-no-repeat bg-cover bg-top text-stone-900 antialiased selection:bg-[#FEF3C7] selection:text-[#900000]"
      style={{ fontFamily: APP_FONTS?.body }}
      aria-labelledby="lost-found-heading"
    >
      {/* Warm Ivory Overlay preserving background motif */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/90 via-[#FAF4E8]/88 to-[#F6EDE0]/92 pointer-events-none"
      />

      <div className="max-w-5xl mx-auto relative z-10 space-y-8">
        {/* 1. Compact Header & Intro */}
        <header className="text-center max-w-3xl mx-auto space-y-3">
          <span
            className="inline-block text-[10px] font-extrabold uppercase tracking-[0.18em]"
            style={{ color: "#855300" }}
          >
            Temple Help Desk
          </span>

          <h1
            id="lost-found-heading"
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            {data.headerInfo.title}
          </h1>

          <div
            className="inline-flex items-center justify-center gap-2"
            aria-hidden="true"
          >
            <span className="h-[1.5px] w-10 bg-gradient-to-r from-transparent to-amber-500 rounded-full" />
            <span
              className="w-1.5 h-1.5 rotate-45 border"
              style={{
                backgroundColor: secondaryColor,
                borderColor: primaryColor,
              }}
            />
            <span className="h-[1.5px] w-10 bg-gradient-to-l from-transparent to-amber-500 rounded-full" />
          </div>

          <p className="text-xs sm:text-sm md:text-[15px] text-stone-700 leading-relaxed font-medium pt-1">
            {data.headerInfo.description}
          </p>
        </header>

        {/* 2. Compact Lost & Found Reporting Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
          {data.sections.map((section) => {
            const isLost = section.id === "report-lost";
            const instructionParts = section.instruction.split(
              data.contactEmail,
            );

            return (
              <article
                key={section.id}
                className="rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_6px_22px_-8px_rgba(126,0,0,0.12)] hover:border-amber-400/80 transition-all duration-200 flex flex-col overflow-hidden"
              >
                {/* Top Heritage Maroon & Saffron Accent Bar */}
                <span
                  aria-hidden="true"
                  className="h-1 w-full block"
                  style={{
                    background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
                  }}
                />

                <div className="p-5 sm:p-6 flex-1 flex flex-col">
                  {/* Icon & Title */}
                  <div className="flex items-center gap-3 pb-3.5 mb-3.5 border-b border-amber-900/10">
                    <span
                      className="w-10 h-10 rounded-xl bg-[#FEF3C7]/85 border border-amber-300/80 flex items-center justify-center shrink-0"
                      style={{ color: primaryColor }}
                    >
                      {isLost ? (
                        <SearchX className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Search className="w-5 h-5" aria-hidden="true" />
                      )}
                    </span>
                    <h2
                      className="text-lg sm:text-xl font-bold"
                      style={{
                        color: primaryColor,
                        fontFamily: APP_FONTS?.heading,
                      }}
                    >
                      {section.title}
                    </h2>
                  </div>

                  {/* Instruction Copy */}
                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed font-medium mb-4">
                    {instructionParts[0]}
                    <a
                      href={`mailto:${data.contactEmail}`}
                      className="font-bold hover:underline mx-1 transition-colors"
                      style={{ color: primaryColor }}
                    >
                      {data.contactEmail}
                    </a>
                    {instructionParts[1]}
                  </p>

                  {/* Required Details Box */}
                  <div className="flex-1 rounded-xl bg-[#FAF6F0]/85 border border-amber-900/10 p-4">
                    <p className="text-[10px] font-extrabold text-amber-800 uppercase tracking-widest mb-2.5">
                      Required Details
                    </p>
                    <ul className="space-y-2.5">
                      {section.requirements.map((req, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-800 font-medium"
                        >
                          <span
                            className="mt-0.5 shrink-0"
                            style={{ color: primaryColor }}
                          >
                            {getListIcon(i)}
                          </span>
                          <span className="leading-snug">{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Button */}
                  <a
                    href={`mailto:${data.contactEmail}?subject=${encodeURIComponent(section.title)}`}
                    className="mt-5 h-10 inline-flex items-center justify-center gap-2 w-full rounded-xl text-xs font-extrabold uppercase tracking-wider text-white shadow-xs hover:opacity-95 transition-all active:scale-[0.99]"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Email {isLost ? "Lost" : "Found"} Report</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
