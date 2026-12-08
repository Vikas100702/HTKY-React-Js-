/**
 * @file src/pages/Services/SeniorProgram.jsx
 * @description Compact, warm Heritage Maroon & Saffron Gold UI for the Temple Senior Program.
 * Preserves the background pattern image with a soft ivory overlay and presents activities,
 * schedule, membership invitation, and contact details cleanly.
 */

import {
  HeartHandshake,
  Phone,
  Mail,
  MapPin,
  CalendarDays,
  Sparkles,
} from "lucide-react";
import { useGetAboutSeniorProgram } from "../../hooks/queries/Seva/useGetSeniorProgram";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

export const SeniorProgram = () => {
  const { data, isLoading, isError } = useGetAboutSeniorProgram();
  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  if (isLoading) {
    return (
      <section
        className="w-full min-h-screen py-10 px-4 sm:px-6 lg:px-8 bg-[#FBF7F0]"
        aria-busy="true"
        aria-label="Loading Senior Program"
      >
        <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
          <div className="flex flex-col items-center space-y-2.5">
            <div className="h-3 bg-amber-200/80 rounded-full w-32" />
            <div className="h-8 bg-amber-900/15 rounded-xl w-72" />
            <div className="h-4 bg-stone-200 rounded w-56" />
          </div>
          <div className="h-32 bg-[#FFFDF9] border border-amber-900/15 rounded-2xl w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-28 bg-[#FFFDF9] border border-amber-900/15 rounded-2xl w-full"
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
            Senior Program details are currently unavailable. Please check back
            later.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="relative w-full min-h-screen py-8 sm:py-11 px-4 sm:px-6 lg:px-8 pb-16 bg-[url('/src/assets/pattern-bg.jpg')] bg-no-repeat bg-cover bg-top text-stone-900 antialiased selection:bg-[#FEF3C7] selection:text-[#900000]"
      style={{ fontFamily: APP_FONTS?.body }}
      aria-labelledby="senior-program-heading"
    >
      {/* Warm Ivory Overlay preserving background pattern */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/90 via-[#FAF4E8]/88 to-[#F6EDE0]/92 pointer-events-none"
      />

      <div className="max-w-6xl mx-auto relative z-10 space-y-8">
        {/* 1. Compact Header */}
        <header className="text-center max-w-2xl mx-auto">
          <span
            className="inline-block text-[10px] font-extrabold uppercase tracking-[0.18em] mb-1.5"
            style={{ color: "#855300" }}
          >
            Fellowship & Wellness
          </span>

          <h1
            id="senior-program-heading"
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            {data.headerInfo.title}
          </h1>

          {data.headerInfo.subtitle && (
            <p className="text-xs sm:text-sm text-stone-600 font-semibold mt-1.5">
              {data.headerInfo.subtitle}
            </p>
          )}

          <div
            className="inline-flex items-center justify-center gap-2 mt-3"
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
        </header>

        {/* 2. Welcome Banner Card */}
        <article className="rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_6px_22px_-8px_rgba(126,0,0,0.12)] overflow-hidden">
          <div
            className="h-1 w-full"
            style={{
              background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
            }}
          />
          <div className="p-5 sm:p-7 space-y-2.5">
            <h2
              className="text-xl sm:text-2xl font-bold"
              style={{
                color: primaryColor,
                fontFamily: APP_FONTS?.heading,
              }}
            >
              {data.welcomeSection.title}
            </h2>
            <p className="text-sm sm:text-[15px] text-stone-700 leading-relaxed font-medium">
              {data.welcomeSection.content}
            </p>
          </div>
        </article>

        {/* 3. Activities Grid */}
        <div className="space-y-4">
          <div className="text-center">
            <h2
              className="text-xl sm:text-2xl font-bold inline-block pb-2 border-b-2 border-amber-400/80"
              style={{
                color: primaryColor,
                fontFamily: APP_FONTS?.heading,
              }}
            >
              {data.activitiesSection.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.activitiesSection.activities.map((activity, idx) => (
              <article
                key={idx}
                className="rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFFDF9] to-white p-5 shadow-xs hover:border-amber-400/80 hover:shadow-md transition-all duration-200 flex flex-col"
              >
                <div className="flex items-center gap-2.5 mb-2.5">
                  <span
                    className="w-8 h-8 rounded-lg bg-[#FEF3C7]/85 border border-amber-300/80 flex items-center justify-center shrink-0"
                    style={{ color: primaryColor }}
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <h3
                    className="font-bold text-base leading-snug"
                    style={{
                      color: primaryColor,
                      fontFamily: APP_FONTS?.heading,
                    }}
                  >
                    {activity.bold.replace(":", "")}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-medium">
                  {activity.text}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* 4. Schedule, Join Us & Contact Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left 7 Cols: Schedule & Join Us */}
          <div className="lg:col-span-7 rounded-2xl border border-amber-900/15 bg-[#FFFDF9] p-5 sm:p-7 shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <h3
                className="text-lg sm:text-xl font-bold flex items-center gap-2.5"
                style={{
                  color: primaryColor,
                  fontFamily: APP_FONTS?.heading,
                }}
              >
                <span className="w-8 h-8 rounded-lg bg-[#FEF3C7] border border-amber-300/80 flex items-center justify-center shrink-0">
                  <CalendarDays className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>{data.scheduleSection.title}</span>
              </h3>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed font-medium">
                {data.scheduleSection.content}
              </p>
            </div>

            <hr className="border-amber-900/10" />

            <div className="space-y-3">
              <h3
                className="text-lg sm:text-xl font-bold flex items-center gap-2.5"
                style={{
                  color: primaryColor,
                  fontFamily: APP_FONTS?.heading,
                }}
              >
                <span className="w-8 h-8 rounded-lg bg-[#FEF3C7] border border-amber-300/80 flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>{data.joinUsSection.title}</span>
              </h3>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed font-medium">
                {data.joinUsSection.content}
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FEF3C7]/75 border border-amber-300/80">
                <p
                  className="font-bold text-xs sm:text-sm"
                  style={{ color: primaryColor }}
                >
                  {data.joinUsSection.closing}
                </p>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Contact Information */}
          <aside className="lg:col-span-5 rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFF8EB] via-[#FFFDF9] to-[#FEF3C7]/45 p-5 sm:p-7 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-800 block mb-1">
                Coordinator Desk
              </span>
              <h3
                className="text-lg sm:text-xl font-bold mb-4"
                style={{
                  color: primaryColor,
                  fontFamily: APP_FONTS?.heading,
                }}
              >
                Get in Touch
              </h3>

              <ul className="space-y-3">
                <li>
                  <a
                    href={`tel:${data.contactInfo.phone.replace(/[^0-9]/g, "")}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white hover:bg-[#FEF3C7]/60 border border-amber-900/10 transition-colors"
                  >
                    <span
                      className="w-9 h-9 rounded-lg bg-[#FEF3C7] border border-amber-300/70 flex items-center justify-center shrink-0"
                      style={{ color: primaryColor }}
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider block">
                        Phone
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-stone-900 tabular-nums">
                        {data.contactInfo.phone}
                      </span>
                    </div>
                  </a>
                </li>

                <li>
                  <a
                    href={`mailto:${data.contactInfo.email}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white hover:bg-[#FEF3C7]/60 border border-amber-900/10 transition-colors"
                  >
                    <span
                      className="w-9 h-9 rounded-lg bg-[#FEF3C7] border border-amber-300/70 flex items-center justify-center shrink-0"
                      style={{ color: primaryColor }}
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider block">
                        Email
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-stone-900 break-all">
                        {data.contactInfo.email}
                      </span>
                    </div>
                  </a>
                </li>

                <li className="flex items-start gap-3 p-3 rounded-xl bg-white border border-amber-900/10">
                  <span
                    className="w-9 h-9 rounded-lg bg-[#FEF3C7] border border-amber-300/70 flex items-center justify-center shrink-0 mt-0.5"
                    style={{ color: primaryColor }}
                  >
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider block">
                      Address
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-stone-900 leading-snug">
                      {data.contactInfo.address}
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
