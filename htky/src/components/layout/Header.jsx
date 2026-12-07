/**
 * @file htky/src/components/layout/Header.jsx
 * @description Seamless Heritage Header component for HTKY.
 * Keeps Logo, Temple Title, and Sign In / Session CTA in a single clean horizontal
 * row on mobile and tablet (`< 1024px`) while hiding the secondary contact/address
 * block on smaller viewports (`hidden lg:flex`), preserving the full 3-part desktop bar.
 */

import { useGetHeaderSettings } from "../../hooks/queries/useGetHeaderSettings";
import { useModalStore } from "../../store/useModalStore";
import { useAuthStore } from "../../store/useAuthStore";
import { APP_COLORS } from "../../constants/appColors";
import { APP_STRINGS } from "../../constants/appStrings";
import { APP_FONTS } from "../../constants/appTheme";
import { Phone, Mail, MapPin, LogOut, UserCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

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
 * Pure display helper: extracts "CITY, STATE" from full street address when subHeading3 is empty.
 */
const extractCityState = (address = "") => {
  const parts = String(address || "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    const city = parts[parts.length - 2];
    const state = parts[parts.length - 1]
      .replace(/\b\d{5}(?:-\d{4})?\b/, "")
      .trim();
    return [city, state].filter(Boolean).join(", ");
  }
  return "";
};

export const Header = () => {
  const navigate = useNavigate();
  const {
    data: headerData,
    isLoading: isHeaderLoading,
    isError: isHeaderError,
  } = useGetHeaderSettings();

  const openModal = useModalStore((state) => state.openModal);
  const { isAuthenticated, user, logout } = useAuthStore();

  const handleLogout = (e) => {
    e.stopPropagation();
    logout();
    navigate("/");
  };

  if (isHeaderLoading) {
    return (
      <header className="w-full bg-transparent animate-pulse" aria-busy="true">
        <div className="w-full flex min-h-[72px] md:min-h-[86px] items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 md:px-10 py-2.5 md:py-3">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="h-11 w-11 sm:h-14 sm:w-14 md:h-16 md:w-16 shrink-0 rounded-full bg-stone-200" />
            <div className="space-y-2">
              <div className="h-5 sm:h-6 w-44 sm:w-64 rounded bg-stone-200" />
              <div className="h-3 w-32 sm:w-36 rounded bg-stone-200" />
            </div>
          </div>
          <div className="flex items-center gap-5 shrink-0">
            <div className="hidden lg:block space-y-2">
              <div className="h-3.5 w-60 rounded bg-stone-200" />
              <div className="h-3.5 w-52 rounded bg-stone-200" />
            </div>
            <div className="h-9 sm:h-10 w-24 sm:w-28 rounded-lg bg-stone-200" />
          </div>
        </div>
      </header>
    );
  }

  if (isHeaderError || !headerData) {
    return (
      <header
        role="alert"
        className="w-full bg-red-50/90 p-4 text-center text-red-600 font-bold border-b border-red-200"
      >
        {APP_STRINGS.errorLoadingConfig}
      </header>
    );
  }

  const subtitleText =
    headerData.subHeading3 || extractCityState(headerData.address);
  const formattedPhone = formatDisplayPhone(headerData.phone);

  return (
    <header
      className="relative w-full bg-transparent"
      style={{
        color: APP_COLORS.textPrimary,
        fontFamily: APP_FONTS.body,
      }}
    >
      <div className="w-full flex min-h-[72px] md:min-h-[86px] flex-nowrap items-center justify-between gap-3 sm:gap-5 px-4 sm:px-6 md:px-10 py-2.5 md:py-3">
        {/* LEFT: Circular Medallion Logo + Temple Title & Subtitle */}
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4 md:gap-5">
          <div
            className="relative flex h-11 w-11 sm:h-14 sm:w-14 md:h-[66px] md:w-[66px] shrink-0 items-center justify-center rounded-full bg-white shadow-[0_4px_12px_rgba(126,0,0,0.1)] ring-2 ring-offset-1 transition-transform duration-300 hover:scale-[1.03]"
            style={{
              "--tw-ring-color": APP_COLORS.secondary,
              border: `1px solid ${APP_COLORS.border}`,
            }}
          >
            {headerData.logoUrl ? (
              <img
                src={headerData.logoUrl}
                alt={`${headerData.templeName} Logo`}
                className="h-full w-full object-contain"
                loading="lazy"
              />
            ) : (
              <span
                className="text-[10px] font-semibold text-center leading-tight"
                style={{ color: APP_COLORS.textSecondary }}
              >
                {APP_STRINGS.noLogoText}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h1
              className="truncate text-base sm:text-2xl md:text-[26px] xl:text-[31px] font-bold leading-tight tracking-tight"
              style={{
                color: APP_COLORS.primary,
                fontFamily: APP_FONTS.heading,
              }}
            >
              {headerData.templeName}
            </h1>

            {subtitleText && (
              <p
                className="mt-0.5 sm:mt-1 truncate text-[10px] sm:text-xs font-semibold uppercase tracking-[0.18em] sm:tracking-[0.22em]"
                style={{ color: APP_COLORS.textSecondary }}
              >
                {subtitleText}
              </p>
            )}
          </div>
        </div>

        {/* RIGHT: Desktop Contact Details + Divider + Always-Inline Sign In CTA */}
        <div className="flex shrink-0 items-center justify-end gap-4 sm:gap-5">
          {/* Contact Details (Visible on Desktop 1024px+ only; hidden on Phone & Tablet) */}
          {(headerData.address || formattedPhone || headerData.email) && (
            <div
              className="hidden lg:flex flex-col items-end justify-center gap-1.5 text-[13px] min-w-0"
              style={{ color: APP_COLORS.textSecondary }}
            >
              {/* Line 1: Address */}
              {headerData.address && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    headerData.address,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open in Google Maps"
                  className="group flex items-center gap-1.5 font-medium leading-tight transition-opacity hover:opacity-80 max-w-full"
                  style={{ color: APP_COLORS.textPrimary }}
                >
                  <MapPin
                    className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                    style={{ color: APP_COLORS.primaryDark }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{headerData.address}</span>
                </a>
              )}

              {/* Line 2: Phone • Email */}
              {(formattedPhone || headerData.email) && (
                <div className="flex items-center gap-x-2.5 text-xs leading-tight">
                  {formattedPhone && (
                    <a
                      href={`tel:${headerData.phone}`}
                      className="group flex items-center gap-1.5 font-medium transition-colors hover:underline"
                      style={{ color: APP_COLORS.textPrimary }}
                      aria-label={`Call ${headerData.templeName} at ${formattedPhone}`}
                    >
                      <Phone
                        className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110"
                        style={{ color: APP_COLORS.primaryDark }}
                        aria-hidden="true"
                      />
                      <span>{formattedPhone}</span>
                    </a>
                  )}

                  {formattedPhone && headerData.email && (
                    <span className="select-none opacity-45" aria-hidden="true">
                      •
                    </span>
                  )}

                  {headerData.email && (
                    <a
                      href={`mailto:${headerData.email}`}
                      className="group flex items-center gap-1.5 font-medium transition-colors hover:underline truncate"
                    >
                      <Mail
                        className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110"
                        style={{ color: APP_COLORS.primaryDark }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{headerData.email}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Subtle Vertical Separator on Desktop */}
          <span
            className="hidden lg:inline-block h-9 w-px shrink-0"
            style={{ backgroundColor: "rgba(180, 83, 9, 0.18)" }}
            aria-hidden="true"
          />

          {/* Primary CTA (Inline at Right End across Mobile, Tablet, and Desktop) */}
          <div className="shrink-0">
            {isAuthenticated ? (
              <div
                className="flex h-9 sm:h-10 items-center rounded-lg border bg-white shadow-sm overflow-hidden"
                style={{ borderColor: "rgba(180, 83, 9, 0.28)" }}
              >
                <button
                  type="button"
                  onClick={() => navigate("/account/dashboard")}
                  title="View / Update Profile"
                  className="flex h-full items-center gap-1.5 px-2.5 sm:px-3.5 text-xs sm:text-[13px] font-bold transition-colors hover:bg-amber-50 cursor-pointer"
                  style={{ color: APP_COLORS.primary }}
                >
                  <UserCheck
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: APP_COLORS.primaryDark }}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">
                    Welcome, {user?.firstName || user?.name || "Devotee"}
                  </span>
                  <span className="sm:hidden">
                    {user?.firstName || "Devotee"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Logout"
                  aria-label="Logout"
                  className="flex h-full items-center border-l px-2 sm:px-2.5 transition-colors hover:bg-red-50 cursor-pointer"
                  style={{
                    borderColor: APP_COLORS.border,
                    color: APP_COLORS.primary,
                  }}
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  openModal("SIGN_IN", { logoUrl: headerData?.logoUrl })
                }
                className="inline-flex h-9 sm:h-10 items-center justify-center rounded-lg border px-4 sm:px-6 text-xs sm:text-[13px] font-bold tracking-wide whitespace-nowrap shadow-[0_3px_10px_rgba(126,0,0,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_5px_14px_rgba(126,0,0,0.25)] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                style={{
                  background: `linear-gradient(135deg, ${APP_COLORS.primary} 0%, #5c0000 100%)`,
                  borderColor: "rgba(251, 191, 36, 0.45)",
                  color: APP_COLORS.textInverse,
                }}
              >
                {APP_STRINGS.btnSignIn}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
