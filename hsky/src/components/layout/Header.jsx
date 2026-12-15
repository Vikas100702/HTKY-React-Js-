import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { useGetHeader } from "@/hooks/queries/useGetHeader";
import { APP_COLORS } from "@/constants/appColors";
import { APP_ELEVATION, APP_FONTS, APP_STRINGS } from "@/constants/appTheme";

const HeaderSkeleton = () => {
  return (
    <header className="w-full bg-transparent animate-pulse" aria-busy="true">
      <div className="w-full flex min-h-[72px] md:min-h-[86px] items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 md:px-10 py-2.5 md:py-3">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="h-11 w-11 sm:h-14 sm:w-14 md:h-16 md:w-16 shrink-0 rounded-full bg-stone-200" />
          <div className="space-y-2">
            <div className="h-5 sm:h-6 w-44 sm:w-64 rounded bg-stone-200" />
            <div className="h-3 w-32 sm:w-44 rounded bg-stone-200" />
          </div>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="hidden lg:block space-y-2">
            <div className="h-3.5 w-60 rounded bg-stone-200" />
            <div className="h-3.5 w-52 rounded bg-stone-200" />
          </div>
          <div className="h-11 w-11 sm:h-14 sm:w-14 md:h-16 md:w-16 shrink-0 rounded-2xl bg-stone-200" />
        </div>
      </div>
    </header>
  );
};

const HeaderFallback = ({ onRetry }) => {
  return (
    <header
      role="alert"
      className="w-full bg-red-50/90 px-4 sm:px-6 md:px-10 py-3.5 border-b border-red-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left"
      style={{ fontFamily: APP_FONTS.body }}
    >
      <div>
        <p
          className="text-sm font-bold"
          style={{ color: APP_COLORS.danger, fontFamily: APP_FONTS.heading }}
        >
          {APP_STRINGS.schoolName}
        </p>
        <p className="text-xs text-stone-700 mt-0.5">
          School header details are temporarily unavailable. Please try again.
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className={`shrink-0 rounded-lg px-4 py-2 text-xs font-bold text-white transition-all duration-200 hover:opacity-95 active:scale-[0.98] cursor-pointer ${APP_ELEVATION.focusRingClass}`}
        style={{ backgroundColor: APP_COLORS.primary }}
      >
        Retry
      </button>
    </header>
  );
};

export const Header = () => {
  const { data: headerData, isLoading, isError, refetch } = useGetHeader();
  const [failedLogoSrcs, setFailedLogoSrcs] = useState({});

  const handleLogoError = (src) => {
    if (!src) return;
    setFailedLogoSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  if (isLoading) {
    return <HeaderSkeleton />;
  }

  if (isError || !headerData) {
    return <HeaderFallback onRetry={() => refetch()} />;
  }

  const {
    schoolName,
    parentOrgName,
    address,
    leftLogoUrl,
    rightLogoUrl,
    phoneDisplay,
    phoneHref,
    email,
    emailHref,
  } = headerData;

  const showLeftLogo = Boolean(leftLogoUrl && !failedLogoSrcs[leftLogoUrl]);
  const showRightLogo = Boolean(rightLogoUrl && !failedLogoSrcs[rightLogoUrl]);
  const hasContactDetails = Boolean(
    address || (phoneHref && phoneDisplay) || (emailHref && email),
  );

  return (
    <header
      className="relative w-full bg-transparent"
      style={{
        color: APP_COLORS.textPrimary,
        fontFamily: APP_FONTS.body,
      }}
    >
      <div className="w-full flex min-h-[72px] md:min-h-[86px] flex-nowrap items-center justify-between gap-3 sm:gap-5 px-4 sm:px-6 md:px-10 py-2.5 md:py-3">
        {/* LEFT: Circular Medallion Crest + School Title & Parent Org Subtitle */}
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4 md:gap-5">
          <div
            className="relative flex h-11 w-11 sm:h-14 sm:w-14 md:h-[66px] md:w-[66px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-1 shadow-[0_4px_12px_rgba(126,0,0,0.1)] ring-2 ring-offset-1 transition-transform duration-300 hover:scale-[1.03]"
            style={{
              "--tw-ring-color": APP_COLORS.secondary,
              border: `1px solid ${APP_COLORS.borderSubtle}`,
            }}
          >
            {showLeftLogo ? (
              <img
                src={leftLogoUrl}
                alt={`${parentOrgName} crest`}
                onError={() => handleLogoError(leftLogoUrl)}
                className="h-full w-full object-contain select-none"
                loading="eager"
                decoding="async"
              />
            ) : (
              <span
                className="text-[10px] font-bold uppercase tracking-wider text-center leading-tight"
                style={{ color: APP_COLORS.primary }}
              >
                {APP_STRINGS.schoolShortName}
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
              {schoolName}
            </h1>

            {parentOrgName && (
              <p
                className="mt-0.5 sm:mt-1 truncate text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em]"
                style={{ color: APP_COLORS.textSecondary }}
              >
                {parentOrgName}
              </p>
            )}
          </div>
        </div>

        {/* RIGHT: Desktop Contact Stack + Vertical Divider + Right School Emblem */}
        <div className="flex shrink-0 items-center justify-end gap-4 sm:gap-5">
          {hasContactDetails && (
            <div
              className="hidden lg:flex flex-col items-end justify-center gap-1.5 text-[13px] min-w-0"
              style={{ color: APP_COLORS.textSecondary }}
            >
              {/* Line 1: Campus Address */}
              {address && (
                <div
                  className="flex items-center gap-1.5 font-medium leading-tight max-w-full"
                  style={{ color: APP_COLORS.textPrimary }}
                >
                  <MapPin
                    className="w-4 h-4 shrink-0"
                    style={{ color: APP_COLORS.primaryDark }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{address}</span>
                </div>
              )}

              {/* Line 2: Clickable Phone • Email */}
              {((phoneHref && phoneDisplay) || (emailHref && email)) && (
                <div className="flex items-center gap-x-2.5 text-xs leading-tight">
                  {phoneHref && phoneDisplay && (
                    <a
                      href={phoneHref}
                      aria-label={`Call ${schoolName} at ${phoneDisplay}`}
                      className={`group flex items-center gap-1.5 font-medium transition-colors hover:underline ${APP_ELEVATION.focusRingClass}`}
                      style={{ color: APP_COLORS.textPrimary }}
                    >
                      <Phone
                        className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110"
                        style={{ color: APP_COLORS.primaryDark }}
                        aria-hidden="true"
                      />
                      <span>{phoneDisplay}</span>
                    </a>
                  )}

                  {phoneHref && phoneDisplay && emailHref && email && (
                    <span className="select-none opacity-45" aria-hidden="true">
                      •
                    </span>
                  )}

                  {emailHref && email && (
                    <a
                      href={emailHref}
                      aria-label={`Email ${schoolName} at ${email}`}
                      className={`group flex items-center gap-1.5 font-medium transition-colors hover:underline truncate ${APP_ELEVATION.focusRingClass}`}
                      style={{ color: APP_COLORS.textPrimary }}
                    >
                      <Mail
                        className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110"
                        style={{ color: APP_COLORS.primaryDark }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{email}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          {hasContactDetails && (
            <span
              className="hidden lg:inline-block h-9 w-px shrink-0"
              style={{ backgroundColor: "rgba(180, 83, 9, 0.18)" }}
              aria-hidden="true"
            />
          )}

          {/* Right School Emblem (Non-clickable display element) */}
          <div
            className="flex h-11 w-11 sm:h-14 sm:w-14 md:h-[66px] md:w-[66px] shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_4px_12px_rgba(126,0,0,0.1)] transition-transform duration-300 hover:scale-[1.03]"
            style={{
              border: `1px solid ${APP_COLORS.borderGold}`,
            }}
          >
            {showRightLogo ? (
              <img
                src={rightLogoUrl}
                alt={`${schoolName} emblem`}
                onError={() => handleLogoError(rightLogoUrl)}
                className="h-full w-full object-contain select-none"
                loading="eager"
                decoding="async"
              />
            ) : (
              <span
                className="text-[10px] font-bold uppercase tracking-wider text-center leading-tight"
                style={{ color: APP_COLORS.primary }}
              >
                {APP_STRINGS.schoolShortName}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
