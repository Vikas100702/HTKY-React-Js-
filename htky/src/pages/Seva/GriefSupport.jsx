/**
 * @file src/pages/Services/GriefSupport.jsx
 * @description Compact, compassionate Heritage Maroon & Warm Saffron Gold UI for Grief Support.
 * Preserves the temple pattern background with a warm ivory overlay and presents sensitive
 * guidance with humble typography, refined spacing, and accessible contact actions.
 */

import {
  Heart,
  Users,
  Flame,
  HeartHandshake,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { useGetGriefSupport } from "../../hooks/queries/Seva/useGetGriefSupport";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

export const GriefSupport = () => {
  const { data, isLoading, isError } = useGetGriefSupport();
  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  const getServiceIcon = (id) => {
    switch (id) {
      case "counseling":
        return (
          <Users
            className="w-5 h-5"
            style={{ color: primaryColor }}
            aria-hidden="true"
          />
        );
      case "spiritual":
        return (
          <Flame
            className="w-5 h-5"
            style={{ color: primaryColor }}
            aria-hidden="true"
          />
        );
      case "community":
        return (
          <HeartHandshake
            className="w-5 h-5"
            style={{ color: primaryColor }}
            aria-hidden="true"
          />
        );
      default:
        return (
          <Heart
            className="w-5 h-5"
            style={{ color: primaryColor }}
            aria-hidden="true"
          />
        );
    }
  };

  if (isLoading) {
    return (
      <section
        className="w-full min-h-screen py-10 px-4 sm:px-6 lg:px-8 bg-[#FBF7F0]"
        aria-busy="true"
        aria-label="Loading Grief Support"
      >
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="flex flex-col items-center space-y-2.5">
            <div className="h-3 bg-amber-200/80 rounded-full w-32" />
            <div className="h-8 bg-amber-900/15 rounded-xl w-64" />
          </div>
          <div className="h-36 bg-[#FFFDF9] border border-amber-900/15 rounded-2xl w-full" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-48 bg-[#FFFDF9] border border-amber-900/15 rounded-2xl w-full"
              />
            ))}
          </div>
          <div className="h-44 bg-[#FFFDF9] border border-amber-900/15 rounded-2xl w-full" />
        </div>
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section className="w-full min-h-[60vh] py-16 px-4 flex justify-center items-center bg-[#FBF7F0]">
        <div className="p-6 rounded-2xl bg-[#FFFDF9] border border-amber-900/15 max-w-md text-center shadow-xs space-y-2">
          <Heart
            className="w-6 h-6 mx-auto"
            style={{ color: primaryColor }}
            aria-hidden="true"
          />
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
      aria-labelledby="grief-support-heading"
    >
      {/* Gentle Warm-Ivory Veil preserving the background motif */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/90 via-[#FAF4E8]/88 to-[#F6EDE0]/92 pointer-events-none"
      />

      <div className="max-w-5xl mx-auto relative z-10 space-y-8">
        {/* 1. Compact Heritage Header */}
        <header className="text-center max-w-2xl mx-auto">
          <span
            className="inline-block text-[10px] font-extrabold uppercase tracking-[0.18em] mb-1.5"
            style={{ color: "#855300" }}
          >
            Compassionate Care & Solace
          </span>

          <h1
            id="grief-support-heading"
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            {data.headerInfo.title}
          </h1>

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

        {/* 2. Humble Welcome Card */}
        <article className="rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_6px_22px_-8px_rgba(126,0,0,0.12)] overflow-hidden">
          <div
            className="h-1 w-full"
            style={{
              background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
            }}
          />
          <div className="p-6 sm:p-8 text-center max-w-3xl mx-auto space-y-3">
            <div
              className="w-10 h-10 rounded-xl bg-[#FEF3C7]/85 border border-amber-300/80 flex items-center justify-center mx-auto"
              style={{ color: primaryColor }}
            >
              <Heart className="w-5 h-5" aria-hidden="true" />
            </div>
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

        {/* 3. Support Pillars Grid */}
        <div className="space-y-4">
          <div className="text-center">
            <h2
              className="text-xl sm:text-2xl font-bold inline-block pb-2 border-b-2 border-amber-400/80"
              style={{
                color: primaryColor,
                fontFamily: APP_FONTS?.heading,
              }}
            >
              {data.servicesSection.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {data.servicesSection.services.map((service) => (
              <article
                key={service.id}
                className="rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFFDF9] to-white p-5 sm:p-6 shadow-xs hover:border-amber-400/80 hover:shadow-md transition-all duration-200 flex flex-col items-center text-center"
              >
                <div className="w-11 h-11 rounded-xl bg-[#FEF3C7]/80 border border-amber-300/75 flex items-center justify-center mb-3.5">
                  {getServiceIcon(service.id)}
                </div>
                <h3
                  className="font-bold text-base sm:text-lg mb-2"
                  style={{
                    color: primaryColor,
                    fontFamily: APP_FONTS?.heading,
                  }}
                >
                  {service.title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-medium">
                  {service.content}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* 4. Compact Access & Contact Card */}
        <div className="rounded-2xl border border-amber-900/15 bg-gradient-to-br from-[#FFF8EB] via-[#FFFDF9] to-[#FEF3C7]/45 p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 space-y-2 text-center md:text-left">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-800 block">
              Reach Out Anytime
            </span>
            <h3
              className="text-xl sm:text-2xl font-bold"
              style={{
                color: primaryColor,
                fontFamily: APP_FONTS?.heading,
              }}
            >
              {data.accessSection.title}
            </h3>
            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed font-medium">
              {data.accessSection.content}
            </p>
          </div>

          <div className="md:col-span-7">
            <div className="rounded-xl border border-amber-900/15 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
              <a
                href={`mailto:${data.accessSection.contactInfo.email}`}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FAF6F0]/80 hover:bg-[#FEF3C7]/60 border border-amber-900/10 transition-colors"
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
                  <span className="text-xs sm:text-sm font-bold text-stone-800 break-all">
                    {data.accessSection.contactInfo.email}
                  </span>
                </div>
              </a>

              <a
                href={`tel:${data.accessSection.contactInfo.phone.replace(/[^0-9]/g, "")}`}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FAF6F0]/80 hover:bg-[#FEF3C7]/60 border border-amber-900/10 transition-colors"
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
                  <span className="text-xs sm:text-sm font-bold text-stone-800 tabular-nums">
                    {data.accessSection.contactInfo.phone}
                  </span>
                </div>
              </a>

              <div className="flex items-start gap-3 p-2.5 rounded-xl bg-[#FAF6F0]/80 border border-amber-900/10">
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
                  <p className="text-xs sm:text-sm font-bold text-stone-800 leading-snug">
                    {data.accessSection.contactInfo.address}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};