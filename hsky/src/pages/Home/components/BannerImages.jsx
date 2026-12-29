/**
 * @file hsky/src/pages/Home/components/BannerImages.jsx
 * @description Presentational, responsive carousel banner for the HSKY Home Page.
 * Consumes pre-normalized slides from `useBannerImages` and renders 4 banner
 * variants (IMAGE_LEFT, IMAGE_RIGHT, BOTTOM_TEXT, ONLY_IMAGE) using HSKY's
 * Heritage Maroon & Warm Saffron Gold theme tokens with zero business logic in JSX.
 */

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { useBannerImages } from "@/hooks/queries/Home/useBannerImages";
import { APP_COLORS } from "@/constants/appColors";
import {
  APP_ELEVATION,
  APP_FONTS,
  APP_LAYOUT,
  APP_STRINGS,
} from "@/constants/appTheme";

const AUTO_SCROLL_INTERVAL_MS = 5500;

/**
 * Pure presentational skeleton matching the responsive banner carousel geometry.
 *
 * @returns {JSX.Element}
 */
const BannerSkeleton = () => {
  return (
    <section
      aria-busy="true"
      aria-label="Loading school banners"
      className="w-full py-4 sm:py-6"
      style={{ backgroundColor: APP_COLORS.canvas, fontFamily: APP_FONTS.body }}
    >
      <div className={APP_LAYOUT.containerClass}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 rounded-2xl border border-amber-200/70 bg-white p-5 sm:p-7 animate-pulse">
          <div className="md:col-span-6 h-56 sm:h-64 rounded-xl bg-stone-200/80" />
          <div className="md:col-span-6 flex flex-col justify-center space-y-3.5">
            <div className="h-4 w-28 rounded-full bg-amber-100/90" />
            <div className="h-8 w-3/4 rounded-lg bg-stone-200/90" />
            <div className="h-4 w-full rounded bg-stone-200/75" />
            <div className="h-4 w-5/6 rounded bg-stone-200/75" />
            <div className="h-10 w-36 rounded-lg bg-amber-200/70 mt-2" />
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * Pure presentational fallback card when a banner image fails to load.
 *
 * @param {{ altText?: string }} props
 * @returns {JSX.Element}
 */
const ImageFallbackCard = ({ altText }) => {
  return (
    <div
      role="img"
      aria-label={altText || `${APP_STRINGS.schoolName} banner`}
      className="flex h-full min-h-[220px] w-full flex-col items-center justify-center rounded-xl border border-amber-200/80 bg-gradient-to-br from-[#FFFDF9] to-[#FEF3C7]/45 p-6 text-center"
    >
      <span
        className="text-4xl font-bold leading-none select-none"
        style={{ color: APP_COLORS.primary, fontFamily: APP_FONTS.heading }}
        aria-hidden="true"
      >
        ॐ
      </span>
      <p
        className="mt-2 text-xs font-bold uppercase tracking-[0.16em]"
        style={{ color: APP_COLORS.primaryDark }}
      >
        {APP_STRINGS.schoolShortName}
      </p>
    </div>
  );
};

/**
 * Reusable banner CTA button rendered only when `buttonLink` is present.
 *
 * @param {{ banner: object, variant?: "primary" | "light" }} props
 * @returns {JSX.Element|null}
 */
const BannerCtaButton = ({ banner, variant = "primary" }) => {
  if (!banner?.buttonLink) return null;

  const isLight = variant === "light";

  return (
    <a
      href={banner.buttonLink}
      target={banner.isExternalLink ? "_blank" : undefined}
      rel={banner.isExternalLink ? "noopener noreferrer" : undefined}
      className={`group inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-5 text-xs sm:text-sm font-bold uppercase tracking-wider shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] ${APP_ELEVATION.focusRingClass}`}
      style={
        isLight
          ? {
              backgroundColor: APP_COLORS.secondary,
              borderColor: "#FEF3C7",
              color: "#2A1700",
            }
          : {
              backgroundColor: APP_COLORS.primary,
              borderColor: APP_COLORS.secondary,
              color: APP_COLORS.textInverse,
            }
      }
    >
      <span>{banner.buttonText || "Learn More"}</span>
      {banner.isExternalLink && (
        <ExternalLink
          className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      )}
    </a>
  );
};

/**
 * Shared text block rendered inside IMAGE_LEFT and IMAGE_RIGHT split banners.
 *
 * @param {{ banner: object }} props
 * @returns {JSX.Element}
 */
const SplitBannerText = ({ banner }) => {
  const hasLines =
    Array.isArray(banner.descriptionLines) &&
    banner.descriptionLines.length > 0;

  return (
    <div className="flex flex-col justify-center space-y-3.5 p-5 sm:p-7 lg:p-9">
      {banner.subHeading && (
        <p
          className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
          style={{ color: "#855300" }}
        >
          {banner.subHeading}
        </p>
      )}

      {banner.heading && (
        <h2
          className="text-2xl sm:text-3xl lg:text-[32px] font-bold leading-tight tracking-wide"
          style={{ color: APP_COLORS.primary, fontFamily: APP_FONTS.heading }}
        >
          {banner.heading}
        </h2>
      )}

      <div
        aria-hidden="true"
        className="h-0.5 w-16 rounded-full"
        style={{ backgroundColor: APP_COLORS.secondary }}
      />

      {banner.dateBadge?.formatted && (
        <p
          className="text-xs font-bold uppercase tracking-wider"
          style={{ color: APP_COLORS.primaryDark }}
        >
          {banner.dateBadge.formatted}
        </p>
      )}

      {hasLines ? (
        <div
          className="space-y-1.5 text-sm sm:text-[15px] leading-relaxed"
          style={{ color: APP_COLORS.textSecondary }}
        >
          {banner.descriptionLines.map((line, idx) => (
            <p key={`${banner.id}-line-${idx}`}>{line}</p>
          ))}
        </div>
      ) : (
        banner.description && (
          <p
            className="text-sm sm:text-[15px] leading-relaxed"
            style={{ color: APP_COLORS.textSecondary }}
          >
            {banner.description}
          </p>
        )
      )}

      {banner.buttonLink && (
        <div className="pt-2">
          <BannerCtaButton banner={banner} variant="primary" />
        </div>
      )}
    </div>
  );
};

/**
 * HSKY Home Page Hero Banner Carousel supporting 4 normalized layout variants.
 *
 * @returns {JSX.Element|null}
 */
export const BannerImages = () => {
  const { data: banners = [], isLoading, isError } = useBannerImages();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedImages, setFailedImages] = useState({});

  const totalSlides = Array.isArray(banners) ? banners.length : 0;
  const safeActiveIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;

  const handleNext = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const handlePrev = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const handleImageError = useCallback((id) => {
    if (!id) return;
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return undefined;

    const timerId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, AUTO_SCROLL_INTERVAL_MS);

    return () => window.clearInterval(timerId);
  }, [totalSlides, isPaused]);

  if (isLoading) {
    return <BannerSkeleton />;
  }

  if (isError || totalSlides === 0) {
    return null;
  }

  const activeBanner = banners[safeActiveIndex];
  const hasImage = Boolean(
    activeBanner?.imageUrl && !failedImages[activeBanner.id],
  );

  const renderSlide = (banner) => {
    const showImg = Boolean(banner.imageUrl && !failedImages[banner.id]);

    if (banner.variant === "ONLY_IMAGE") {
      const content = (
        <div className="relative w-full h-[260px] sm:h-[320px] lg:h-[360px] overflow-hidden rounded-2xl border border-amber-200/80 bg-[#FFFBF2] flex items-center justify-center p-2">
          {showImg ? (
            <img
              src={banner.imageUrl}
              alt={banner.altText}
              onError={() => handleImageError(banner.id)}
              className="h-full w-full object-contain select-none"
              loading="eager"
              decoding="async"
            />
          ) : (
            <ImageFallbackCard altText={banner.altText} />
          )}
        </div>
      );

      if (banner.buttonLink) {
        return (
          <a
            href={banner.buttonLink}
            target={banner.isExternalLink ? "_blank" : undefined}
            rel={banner.isExternalLink ? "noopener noreferrer" : undefined}
            aria-label={banner.altText}
            className="block w-full"
          >
            {content}
          </a>
        );
      }

      return content;
    }

    if (banner.variant === "BOTTOM_TEXT") {
      return (
        <div
          className="relative w-full overflow-hidden rounded-2xl border border-amber-300/60"
          style={{ backgroundColor: APP_COLORS.primaryDark }}
        >
          <div className="relative h-[260px] sm:h-[320px] lg:h-[360px] w-full flex items-center justify-center p-3">
            {showImg ? (
              <img
                src={banner.imageUrl}
                alt={banner.altText}
                onError={() => handleImageError(banner.id)}
                className="h-full w-full object-contain select-none"
                loading="eager"
                decoding="async"
              />
            ) : (
              <ImageFallbackCard altText={banner.altText} />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3E0000]/90 via-[#3E0000]/30 to-transparent"
            />
          </div>

          <div className="relative z-10 px-5 pb-6 pt-3 sm:px-8 text-white space-y-2">
            {banner.subHeading && (
              <p
                className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
                style={{ color: APP_COLORS.secondary }}
              >
                {banner.subHeading}
              </p>
            )}
            {banner.heading && (
              <h2
                className="text-xl sm:text-2xl lg:text-3xl font-bold leading-snug"
                style={{ fontFamily: APP_FONTS.heading }}
              >
                {banner.heading}
              </h2>
            )}
            {banner.description && (
              <p className="max-w-3xl text-xs sm:text-sm text-amber-50/90 leading-relaxed">
                {banner.description}
              </p>
            )}
            {banner.buttonLink && (
              <div className="pt-2">
                <BannerCtaButton banner={banner} variant="light" />
              </div>
            )}
          </div>
        </div>
      );
    }

    if (banner.variant === "IMAGE_RIGHT") {
      return (
        <div className="grid grid-cols-1 md:grid-cols-[46%_54%] overflow-hidden rounded-2xl border border-amber-200/80 bg-gradient-to-br from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_8px_28px_-10px_rgba(126,0,0,0.12)]">
          <SplitBannerText banner={banner} />
          <div className="relative flex items-center justify-center bg-[#FFFBF2] p-3 sm:p-4 md:rounded-tl-[80px] overflow-hidden min-h-[240px] sm:min-h-[290px] lg:min-h-[320px]">
            {showImg ? (
              <img
                src={banner.imageUrl}
                alt={banner.altText}
                onError={() => handleImageError(banner.id)}
                className="max-h-[300px] sm:max-h-[340px] w-full object-contain select-none"
                loading="eager"
                decoding="async"
              />
            ) : (
              <ImageFallbackCard altText={banner.altText} />
            )}
          </div>
        </div>
      );
    }

    // Default: IMAGE_LEFT
    return (
      <div className="grid grid-cols-1 md:grid-cols-[54%_46%] overflow-hidden rounded-2xl border border-amber-200/80 bg-gradient-to-br from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_8px_28px_-10px_rgba(126,0,0,0.12)]">
        <div className="relative flex items-center justify-center bg-[#FFFBF2] p-3 sm:p-4 md:rounded-br-[80px] overflow-hidden min-h-[240px] sm:min-h-[290px] lg:min-h-[320px]">
          {banner.dateBadge && (
            <div
              className="absolute left-3 top-3 z-10 flex flex-col items-center justify-center rounded-xl border px-3 py-1.5 text-white shadow-md"
              style={{
                backgroundColor: APP_COLORS.primary,
                borderColor: APP_COLORS.secondary,
              }}
            >
              <span className="text-base font-extrabold leading-none">
                {banner.dateBadge.day}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200 mt-0.5">
                {banner.dateBadge.month}
              </span>
            </div>
          )}

          {showImg ? (
            <img
              src={banner.imageUrl}
              alt={banner.altText}
              onError={() => handleImageError(banner.id)}
              className="max-h-[300px] sm:max-h-[340px] w-full object-contain select-none"
              loading="eager"
              decoding="async"
            />
          ) : (
            <ImageFallbackCard altText={banner.altText} />
          )}
        </div>

        <SplitBannerText banner={banner} />
      </div>
    );
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={`${APP_STRINGS.schoolName} featured banners`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="w-full py-4 sm:py-6"
      style={{ backgroundColor: APP_COLORS.canvas, fontFamily: APP_FONTS.body }}
    >
      <div className={`${APP_LAYOUT.containerClass} relative`}>
        {/* Active Slide */}
        <div
          key={activeBanner?.id || safeActiveIndex}
          role="group"
          aria-roledescription="slide"
          aria-label={`Slide ${safeActiveIndex + 1} of ${totalSlides}`}
        >
          {renderSlide(activeBanner)}
        </div>

        {/* Navigation Arrows & Dots (Only when multiple slides exist) */}
        {totalSlides > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous banner slide"
              className={`absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full border bg-white/90 text-[#900000] shadow-md backdrop-blur-sm transition-all duration-200 hover:bg-white hover:scale-105 active:scale-95 cursor-pointer ${APP_ELEVATION.focusRingClass}`}
              style={{ borderColor: "rgba(144, 0, 0, 0.25)" }}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next banner slide"
              className={`absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full border bg-white/90 text-[#900000] shadow-md backdrop-blur-sm transition-all duration-200 hover:bg-white hover:scale-105 active:scale-95 cursor-pointer ${APP_ELEVATION.focusRingClass}`}
              style={{ borderColor: "rgba(144, 0, 0, 0.25)" }}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="mt-3 flex items-center justify-center gap-2">
              {banners.map((slide, idx) => {
                const isActive = idx === safeActiveIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    aria-current={isActive ? "true" : undefined}
                    className={`h-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                      isActive ? "w-7" : "w-2.5 opacity-55 hover:opacity-85"
                    } ${APP_ELEVATION.focusRingClass}`}
                    style={{
                      backgroundColor: isActive
                        ? APP_COLORS.primary
                        : APP_COLORS.secondary,
                    }}
                  />
                );
              })}
            </div>
          </>
        )}

        {/* Hidden preload hint only when image is valid */}
        {!hasImage && totalSlides === 0 && null}
      </div>
    </section>
  );
};
