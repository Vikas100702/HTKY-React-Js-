/**
 * @file htky/src/components/layout/Footer/Footer.jsx
 * @description Compact, responsive Deep Velvet Maroon Footer for HTKY.
 * Keeps mobile and tablet viewports (~420–480px tall, true footer height rather
 * than a full-screen page) by pairing Brand + Contact CTA on a single top row,
 * placing Explore Links and Visit & Contact side-by-side (`grid-cols-2`), and
 * trimming redundant filler text on smaller viewports while preserving the full
 * desktop layout and all API/data contracts.
 */

import { NavLink, useNavigate } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import {
  useGetFooterSettings,
  useGetBackgroundMusic,
  FOOTER_STATIC_DATA,
} from "../../../hooks/queries/Footer/useGetFooterSettings";
import { APP_COLORS } from "../../../constants/appColors";
import { APP_STRINGS } from "../../../constants/appStrings";
import { APP_FONTS } from "../../../constants/appTheme";

/**
 * Pure display helper: formats 10-digit US phone numbers as (XXX) XXX-XXXX.
 */
const formatDisplayPhone = (rawPhone = "") => {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  const ten =
    digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  if (ten.length === 10) {
    return `(${ten.slice(0, 3)}) ${ten.slice(3, 6)}-${ten.slice(6)}`;
  }
  return String(rawPhone || "").trim();
};

/**
 * Pure display helper: converts HTML `<br>` tags in legacy address strings into clean comma-separated text.
 */
const formatCleanAddress = (rawAddress = "") =>
  String(rawAddress || "")
    .replace(/<br\s*\/?>/gi, ", ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s*,\s*,+/g, ",")
    .replace(/\s+/g, " ")
    .trim();

export const Footer = () => {
  const navigate = useNavigate();
  const { data: footerData, isLoading } = useGetFooterSettings();
  const { data: musicData } = useGetBackgroundMusic();

  if (isLoading) {
    return (
      <footer
        className="w-full mt-auto border-t-2 animate-pulse"
        style={{
          background: "linear-gradient(180deg, #4A0404 0%, #290000 100%)",
          borderColor: "rgba(251, 191, 36, 0.45)",
        }}
        aria-busy="true"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 lg:h-14 lg:w-14 rounded-full bg-white/10" />
              <div className="h-4 w-40 lg:w-48 bg-white/10 rounded" />
            </div>
            <div className="h-9 w-28 bg-white/10 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="h-20 bg-white/10 rounded-xl" />
            <div className="h-20 bg-white/10 rounded-xl" />
            <div className="hidden lg:block h-20 bg-white/10 rounded-xl" />
          </div>
        </div>
      </footer>
    );
  }

  if (!footerData) {
    return (
      <footer
        className="w-full mt-auto py-3 text-center text-xs sm:text-sm font-bold border-t-2"
        style={{
          backgroundColor: "#3B0000",
          borderColor: "rgba(251, 191, 36, 0.45)",
          color: APP_COLORS.textInverse,
          fontFamily: APP_FONTS.body,
        }}
      >
        <p>
          {APP_STRINGS.fallbackCopyright?.replace(
            "{year}",
            new Date().getFullYear(),
          ) ||
            `© ${new Date().getFullYear()} Hindu Temple of Kentucky. All Rights Reserved.`}
        </p>
      </footer>
    );
  }

  const aboutUsLinks =
    footerData.aboutUsLinks || FOOTER_STATIC_DATA.aboutUsLinks;
  const policyLinks = footerData.policyLinks || FOOTER_STATIC_DATA.policyLinks;
  const contactUsPath =
    footerData.contactUsPath || FOOTER_STATIC_DATA.contactUsPath;

  const cleanAddress = formatCleanAddress(footerData.address);
  const formattedPhone = formatDisplayPhone(footerData.phone);

  const hasWeekdayTimings = Boolean(
    footerData.weekdayMorningTime || footerData.weekDayEveningTime,
  );
  const hasWeekendTimings = Boolean(
    footerData.weekEndMorningTime || footerData.weekEndEveningTime,
  );

  return (
    <footer
      className="w-full mt-auto border-t-2 shadow-[0_-6px_24px_-8px_rgba(41,0,0,0.45)]"
      style={{
        background:
          "linear-gradient(180deg, #4A0404 0%, #3B0000 45%, #290000 100%)",
        borderColor: "rgba(251, 191, 36, 0.5)",
        color: APP_COLORS.textInverse,
        fontFamily: APP_FONTS.body,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-3.5 pb-3 lg:pt-5 lg:pb-4">
        {/* TOP INTEGRATED BAND: Compact single-row Brand + CTA on Mobile/Tab; 3-part band on Desktop */}
        <div
          className="pb-3 lg:pb-5 border-b flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5 lg:gap-6"
          style={{ borderColor: "rgba(251, 191, 36, 0.18)" }}
        >
          {/* Left: Circular Temple Logo + Temple Name (Mission subtitle shown on Desktop only) */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1 lg:flex-initial">
            {footerData.logoUrl && (
              <div
                className="h-10 w-10 sm:h-11 sm:w-11 lg:h-[58px] lg:w-[58px] shrink-0 rounded-full bg-white shadow-[0_3px_10px_rgba(0,0,0,0.35)] ring-1 lg:ring-2 ring-offset-1 lg:ring-offset-2 ring-offset-[#440303] flex items-center justify-center overflow-hidden"
                style={{ "--tw-ring-color": APP_COLORS.secondary }}
              >
                <img
                  src={footerData.logoUrl}
                  alt="Hindu Temple of Kentucky Logo"
                  className="h-full w-full object-contain"
                  loading="lazy"
                />
              </div>
            )}

            <div className="min-w-0">
              <h2
                className="truncate text-sm sm:text-lg lg:text-[22px] font-bold leading-tight tracking-tight"
                style={{
                  color: "#FAF8F5",
                  fontFamily: APP_FONTS.heading,
                }}
              >
                Hindu Temple of Kentucky
              </h2>
              <p className="hidden lg:block mt-0.5 text-xs leading-snug max-w-md text-stone-300">
                A sacred spiritual and cultural home serving devotees and
                community in Louisville, Kentucky.
              </p>
            </div>
          </div>

          {/* Right (Order-2 on Mobile/Tab so it sits next to Title; Order-3 on Desktop): Contact Us CTA */}
          <div className="shrink-0 order-2 lg:order-3">
            <button
              type="button"
              onClick={() => {
                navigate(contactUsPath);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex h-8 sm:h-9 lg:h-10 items-center gap-1.5 lg:gap-2 rounded-lg px-3 sm:px-4 lg:px-5 text-[11px] sm:text-xs lg:text-[13px] font-extrabold tracking-wide whitespace-nowrap shadow-[0_3px_10px_rgba(0,0,0,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: APP_COLORS.secondary,
                color: "#3B0000",
              }}
            >
              <span>Contact Us</span>
              <ArrowRight
                className="w-3 h-3 lg:w-3.5 lg:h-3.5"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Center (Full-width compact 2-col strip on Mobile/Tab; Center pill on Desktop): Darshan Timings */}
          {(hasWeekdayTimings || hasWeekendTimings) && (
            <div
              className="w-full lg:w-auto order-3 lg:order-2 rounded-xl border px-3 py-2 lg:px-4 lg:py-2.5 backdrop-blur-xs"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.06)",
                borderColor: "rgba(251, 191, 36, 0.24)",
              }}
            >
              <div className="grid grid-cols-2 gap-2.5 sm:gap-5 items-start">
                {hasWeekdayTimings && (
                  <div className="min-w-0">
                    <p
                      className="flex items-center gap-1 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider"
                      style={{ color: APP_COLORS.secondary }}
                    >
                      <Clock
                        className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{APP_STRINGS.weekdayTimingsLabel}</span>
                    </p>
                    <p className="mt-0.5 lg:mt-1 text-[10px] sm:text-xs font-semibold leading-snug text-stone-100">
                      {[
                        footerData.weekdayMorningTime,
                        footerData.weekDayEveningTime,
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  </div>
                )}

                {hasWeekendTimings && (
                  <div
                    className="min-w-0 border-l pl-2.5 sm:pl-5"
                    style={{ borderColor: "rgba(251, 191, 36, 0.2)" }}
                  >
                    <p
                      className="flex items-center gap-1 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider"
                      style={{ color: APP_COLORS.secondary }}
                    >
                      <Clock
                        className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{APP_STRINGS.weekendTimingsLabel}</span>
                    </p>
                    <p className="mt-0.5 lg:mt-1 text-[10px] sm:text-xs font-semibold leading-snug text-stone-100">
                      {[
                        footerData.weekEndMorningTime,
                        footerData.weekEndEveningTime,
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* MIDDLE SECTION: Side-by-Side 2-Col Grid on Mobile/Tab (`grid-cols-2`), 12-Col on Desktop */}
        <div className="pt-3.5 lg:pt-5 grid grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start">
          {/* Column 1: EXPLORE TEMPLE */}
          <div className="col-span-1 lg:col-span-5 text-left">
            <h3
              className="text-[11px] lg:text-xs font-extrabold uppercase tracking-[0.16em] pb-1 border-b"
              style={{
                color: APP_COLORS.secondary,
                borderColor: "rgba(251, 191, 36, 0.2)",
                fontFamily: APP_FONTS.heading,
              }}
            >
              EXPLORE TEMPLE
            </h3>

            <ul className="mt-2 lg:mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5 lg:gap-y-2 text-[11px] sm:text-xs lg:text-[13px] font-medium text-stone-200">
              {aboutUsLinks.map((item, idx) => {
                const isExternal =
                  item.isExternal ||
                  /^https?:\/\//i.test(String(item.path || ""));
                return (
                  <li key={idx} className="truncate">
                    {isExternal ? (
                      <a
                        href={item.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 transition-all duration-200 hover:translate-x-0.5 hover:text-amber-300"
                      >
                        <span className="truncate">{item.label}</span>
                        <ArrowUpRight
                          className="w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0"
                          style={{ color: APP_COLORS.secondary }}
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <NavLink
                        to={item.path}
                        className="inline-flex items-center gap-1 transition-all duration-200 hover:translate-x-0.5 hover:text-amber-300"
                      >
                        <span className="truncate">{item.label}</span>
                      </NavLink>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 2: VISIT & CONTACT */}
          <div className="col-span-1 lg:col-span-4 text-left">
            <h3
              className="text-[11px] lg:text-xs font-extrabold uppercase tracking-[0.16em] pb-1 border-b"
              style={{
                color: APP_COLORS.secondary,
                borderColor: "rgba(251, 191, 36, 0.2)",
                fontFamily: APP_FONTS.heading,
              }}
            >
              VISIT & CONTACT
            </h3>

            <div className="mt-2 lg:mt-3 space-y-1.5 lg:space-y-2 text-[11px] sm:text-xs lg:text-[13px] text-stone-200 flex flex-col items-start">
              {cleanAddress && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    cleanAddress,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-1.5 lg:gap-2 hover:text-amber-300 transition-colors leading-snug"
                >
                  <MapPin
                    className="w-3.5 h-3.5 lg:w-4 lg:h-4 mt-0.5 shrink-0"
                    style={{ color: APP_COLORS.secondary }}
                    aria-hidden="true"
                  />
                  <span>{cleanAddress}</span>
                </a>
              )}

              {formattedPhone && (
                <a
                  href={`tel:${footerData.phone}`}
                  className="inline-flex items-center gap-1.5 lg:gap-2 hover:text-amber-300 transition-colors"
                >
                  <Phone
                    className="w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0"
                    style={{ color: APP_COLORS.secondary }}
                    aria-hidden="true"
                  />
                  <span>{formattedPhone}</span>
                </a>
              )}

              {footerData.email && (
                <a
                  href={`mailto:${footerData.email}`}
                  className="inline-flex items-center gap-1.5 lg:gap-2 hover:text-amber-300 transition-colors break-all"
                >
                  <Mail
                    className="w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0"
                    style={{ color: APP_COLORS.secondary }}
                    aria-hidden="true"
                  />
                  <span>{footerData.email}</span>
                </a>
              )}

              {/* Inline Social Buttons on Mobile & Tablet so no extra tall column is needed */}
              <div className="pt-1.5 flex lg:hidden items-center gap-2">
                {footerData.facebookLink && (
                  <a
                    href={footerData.facebookLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-7 w-7 items-center justify-center rounded-full border bg-white/10 hover:bg-amber-400 hover:text-[#3B0000] transition-colors"
                    style={{ borderColor: "rgba(251, 191, 36, 0.35)" }}
                    aria-label="Facebook"
                  >
                    <svg
                      className="w-3 h-3"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M22.675 0h-21.35C.597 0 0 .597 0 1.325v21.351C0 23.403.597 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.597 1.323-1.325V1.325C24 .597 23.403 0 22.675 0z" />
                    </svg>
                  </a>
                )}

                {footerData.instagramLink && (
                  <a
                    href={footerData.instagramLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-7 w-7 items-center justify-center rounded-full border bg-white/10 hover:bg-amber-400 hover:text-[#3B0000] transition-colors"
                    style={{ borderColor: "rgba(251, 191, 36, 0.35)" }}
                    aria-label="Instagram"
                  >
                    <svg
                      className="w-3 h-3"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                    </svg>
                  </a>
                )}

                {footerData.youtubeLink && (
                  <a
                    href={footerData.youtubeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-7 w-7 items-center justify-center rounded-full border bg-white/10 hover:bg-amber-400 hover:text-[#3B0000] transition-colors"
                    style={{ borderColor: "rgba(251, 191, 36, 0.35)" }}
                    aria-label="YouTube"
                  >
                    <svg
                      className="w-3 h-3"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Column 3 (Desktop 1024px+ only): CONNECT WITH US */}
          <div className="hidden lg:block lg:col-span-3 text-left">
            <h3
              className="text-xs font-extrabold uppercase tracking-[0.18em] pb-1.5 border-b"
              style={{
                color: APP_COLORS.secondary,
                borderColor: "rgba(251, 191, 36, 0.2)",
                fontFamily: APP_FONTS.heading,
              }}
            >
              {APP_STRINGS.footerConnect || "CONNECT WITH US"}
            </h3>

            <p className="mt-3 text-xs leading-relaxed text-stone-300">
              Follow festival broadcasts, pujas, and community announcements.
            </p>

            <div className="mt-3 flex items-center justify-start gap-2.5">
              {footerData.facebookLink && (
                <a
                  href={footerData.facebookLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-8 w-8 items-center justify-center rounded-full border bg-white/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-400 hover:text-[#3B0000]"
                  style={{ borderColor: "rgba(251, 191, 36, 0.35)" }}
                  aria-label="Facebook"
                >
                  <svg
                    className="w-3.5 h-3.5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M22.675 0h-21.35C.597 0 0 .597 0 1.325v21.351C0 23.403.597 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.597 1.323-1.325V1.325C24 .597 23.403 0 22.675 0z" />
                  </svg>
                </a>
              )}

              {footerData.instagramLink && (
                <a
                  href={footerData.instagramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-8 w-8 items-center justify-center rounded-full border bg-white/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-400 hover:text-[#3B0000]"
                  style={{ borderColor: "rgba(251, 191, 36, 0.35)" }}
                  aria-label="Instagram"
                >
                  <svg
                    className="w-3.5 h-3.5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                  </svg>
                </a>
              )}

              {footerData.youtubeLink && (
                <a
                  href={footerData.youtubeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-8 w-8 items-center justify-center rounded-full border bg-white/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-400 hover:text-[#3B0000]"
                  style={{ borderColor: "rgba(251, 191, 36, 0.35)" }}
                  aria-label="YouTube"
                >
                  <svg
                    className="w-3.5 h-3.5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              )}
            </div>

            {musicData?.url && (
              <audio
                controls
                src={musicData.url}
                className="w-full max-w-[220px] h-8 mt-3 opacity-90"
                title={musicData.musicName || "Temple Ambient Audio"}
              />
            )}
          </div>
        </div>

        {/* BOTTOM LEGAL & COPYRIGHT ROW */}
        <div
          className="mt-3.5 lg:mt-5 pt-2.5 lg:pt-3.5 border-t flex flex-col sm:flex-row items-center justify-between gap-1.5 text-[10px] sm:text-xs text-stone-300"
          style={{ borderColor: "rgba(255, 255, 255, 0.14)" }}
        >
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} Hindu Temple of Kentucky.{" "}
            <span className="hidden sm:inline">
              Powered by{" "}
              <span className="font-semibold text-white">
                VAAP Technologies Inc.
              </span>
            </span>
          </p>

          <nav
            aria-label="Legal and Policy Links"
            className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1"
          >
            {policyLinks.map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-2">
                <NavLink
                  to={item.path}
                  className="hover:text-amber-300 transition-colors"
                >
                  {item.label}
                </NavLink>
                {idx < policyLinks.length - 1 && (
                  <span
                    className="select-none opacity-45"
                    style={{ color: APP_COLORS.secondary }}
                    aria-hidden="true"
                  >
                    •
                  </span>
                )}
              </span>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
};
