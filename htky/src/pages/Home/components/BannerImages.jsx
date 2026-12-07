/**
 * @file src/components/Home/BannerImages.jsx
 * @description Compact, High-Contrast 4-Layout Temple Banner Carousel.
 * Anchors the banner on a deep Heritage Maroon stage (`APP_COLORS.primary`) with an
 * elevated warm-ivory inner card for split layouts so it never visually blends with
 * the light Header/Navbar above, while keeping height compact and logic-free.
 */

import { useState, useEffect, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Calendar,
  Sparkles,
} from "lucide-react";
import { useGetBannerImages } from "../../../hooks/queries/Home/useBannerImages";
import { APP_COLORS } from "../../../constants/appColors";
import { APP_FONTS } from "../../../constants/appTheme";

const BannerActionButton = ({ href, isExternal, variant = "primary" }) => {
  if (!href) return null;

  const isSecondary = variant === "secondary";

  return (
    <a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="inline-flex h-9 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold tracking-wide transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 shrink-0"
      style={
        isSecondary
          ? {
              backgroundColor: APP_COLORS.secondary,
              color: "#2A1700",
              fontFamily: APP_FONTS.body,
            }
          : {
              backgroundColor: APP_COLORS.primary,
              color: APP_COLORS.textInverse,
              border: `1px solid ${APP_COLORS.secondary}`,
              fontFamily: APP_FONTS.body,
            }
      }
    >
      <span>View Details</span>
      {!isSecondary && (
        <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
    </a>
  );
};

const FramedBannerMedia = ({ slide, hasError, onError }) => {
  if (hasError) {
    return (
      <div
        className="flex h-44 sm:h-48 lg:h-[215px] w-full items-center justify-center rounded-lg border"
        style={{
          backgroundColor: APP_COLORS.surfaceLight || "#FFFBF2",
          borderColor: APP_COLORS.border,
        }}
      >
        <span
          className="text-2xl font-bold"
          style={{ color: APP_COLORS.primary, fontFamily: APP_FONTS.heading }}
        >
          ॐ
        </span>
      </div>
    );
  }

  return (
    <div
      className="relative h-44 sm:h-48 lg:h-[215px] w-full overflow-hidden rounded-lg border"
      style={{
        backgroundColor: APP_COLORS.surfaceLight || "#FFFBF2",
        borderColor: APP_COLORS.border,
      }}
    >
      <img
        src={slide.imageUrl}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-20 blur-xl saturate-150"
        loading="lazy"
      />

      <img
        src={slide.imageUrl}
        alt={slide.altText}
        onError={() => onError(slide.id)}
        className="relative z-10 mx-auto h-full w-auto max-w-full object-contain p-1.5"
        loading="lazy"
      />
    </div>
  );
};

const SplitTextColumn = ({ slide, showMetaRule = false }) => (
  <div className="flex flex-col gap-2">
    {slide.subHeading && (
      <div
        className="inline-flex w-fit items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
        style={{
          backgroundColor: APP_COLORS.surfaceLight || "#FEF3C7",
          borderColor: APP_COLORS.secondary,
          color: APP_COLORS.primary,
          fontFamily: APP_FONTS.body,
        }}
      >
        <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{slide.subHeading}</span>
      </div>
    )}

    {slide.heading && (
      <h2
        className="text-lg sm:text-2xl lg:text-[26px] font-bold leading-[1.15] tracking-tight"
        style={{
          color: APP_COLORS.primary,
          fontFamily: APP_FONTS.heading,
        }}
      >
        {slide.heading}
      </h2>
    )}

    {slide.dateBadge?.formatted && (
      <div
        className={`flex flex-wrap items-center gap-3 text-xs font-medium ${
          showMetaRule ? "border-y py-1" : ""
        }`}
        style={{
          color: APP_COLORS.textSecondary,
          borderColor: APP_COLORS.border,
          fontFamily: APP_FONTS.body,
        }}
      >
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <Calendar
            className="h-3.5 w-3.5 shrink-0"
            style={{ color: APP_COLORS.primary }}
            aria-hidden="true"
          />
          <span>{slide.dateBadge.formatted}</span>
        </span>
      </div>
    )}

    {slide.description && (
      <p
        className={`max-w-prose leading-relaxed ${
          slide.isQuoteOnly
            ? "text-sm sm:text-base lg:text-[17px] line-clamp-5"
            : "text-xs sm:text-[13px] line-clamp-3"
        }`}
        style={{
          color: APP_COLORS.textPrimary,
          fontFamily: slide.isQuoteOnly ? APP_FONTS.heading : APP_FONTS.body,
        }}
      >
        {slide.description}
      </p>
    )}

    {slide.buttonLink && (
      <div className="pt-0.5">
        <BannerActionButton
          href={slide.buttonLink}
          isExternal={slide.isExternalLink}
          variant="primary"
        />
      </div>
    )}
  </div>
);

const BannerSlideItem = ({ slide, hasError, onError }) => {
  // 1. IMAGE RIGHT, TEXT LEFT (Elevated Ivory Card on Deep Maroon Stage)
  if (slide.variant === "IMAGE_RIGHT") {
    return (
      <div className="w-full py-3 sm:py-3.5 px-3 sm:px-6 md:px-10">
        <div
          className="max-w-7xl mx-auto rounded-xl border p-3.5 sm:p-4 lg:px-7 lg:py-4 shadow-lg"
          style={{
            backgroundColor: APP_COLORS.background,
            borderColor: "rgba(251, 191, 36, 0.45)",
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-7 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <SplitTextColumn slide={slide} />
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2">
              <FramedBannerMedia
                slide={slide}
                hasError={hasError}
                onError={onError}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. BOTTOM TEXT OVERLAY (Compact Full-bleed Scrim)
  if (slide.variant === "BOTTOM_TEXT") {
    return (
      <div
        className="relative w-full h-52 sm:h-60 lg:h-[255px] overflow-hidden"
        style={{
          backgroundColor: APP_COLORS.primaryDark || APP_COLORS.primary,
        }}
      >
        {!hasError && (
          <>
            <img
              src={slide.imageUrl}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-30 blur-2xl"
              loading="lazy"
            />
            <img
              src={slide.imageUrl}
              alt={slide.altText}
              onError={() => onError(slide.id)}
              className="relative z-10 mx-auto h-full w-auto max-w-full object-contain"
              loading="lazy"
            />
          </>
        )}

        <div
          className="absolute inset-x-0 bottom-0 z-20 h-3/4 pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, rgba(43, 22, 19, 0.96) 0%, rgba(43, 22, 19, 0.80) 55%, transparent 100%)",
          }}
          aria-hidden="true"
        />

        <div className="absolute inset-x-0 bottom-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-3.5 sm:py-4 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3">
            <div className="flex flex-col gap-1 max-w-2xl">
              {(slide.dateBadge?.formatted || slide.subHeading) && (
                <span
                  className="text-[11px] font-semibold uppercase tracking-wider tabular-nums"
                  style={{
                    color: APP_COLORS.secondary,
                    fontFamily: APP_FONTS.body,
                  }}
                >
                  {[slide.dateBadge?.formatted, slide.subHeading]
                    .filter(Boolean)
                    .join(" • ")}
                </span>
              )}

              {slide.heading && (
                <h2
                  className="text-xl sm:text-2xl lg:text-[26px] font-bold leading-tight text-white"
                  style={{ fontFamily: APP_FONTS.heading }}
                >
                  {slide.heading}
                </h2>
              )}

              {slide.description && (
                <p
                  className="text-xs sm:text-sm text-amber-50/90 line-clamp-2"
                  style={{ fontFamily: APP_FONTS.body }}
                >
                  {slide.description}
                </p>
              )}
            </div>

            {slide.buttonLink && (
              <BannerActionButton
                href={slide.buttonLink}
                isExternal={slide.isExternalLink}
                variant="secondary"
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. IMAGE LEFT, TEXT RIGHT (Elevated Ivory Card on Deep Maroon Stage)
  if (slide.variant === "IMAGE_LEFT") {
    return (
      <div className="w-full py-3 sm:py-3.5 px-3 sm:px-6 md:px-10">
        <div
          className="max-w-7xl mx-auto rounded-xl border p-3.5 sm:p-4 lg:px-7 lg:py-4 shadow-lg"
          style={{
            backgroundColor: APP_COLORS.background,
            borderColor: "rgba(251, 191, 36, 0.45)",
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-7 items-center">
            <div className="lg:col-span-6">
              <FramedBannerMedia
                slide={slide}
                hasError={hasError}
                onError={onError}
              />
            </div>
            <div className="lg:col-span-6">
              <SplitTextColumn slide={slide} showMetaRule />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. ONLY IMAGE (Compact Full-bleed)
  const onlyImage = (
    <div
      className="w-full h-48 sm:h-56 lg:h-[255px] overflow-hidden"
      style={{ backgroundColor: APP_COLORS.primaryDark || APP_COLORS.primary }}
    >
      {hasError ? (
        <div className="flex h-full w-full items-center justify-center">
          <span
            className="text-2xl font-bold text-amber-200"
            style={{ fontFamily: APP_FONTS.heading }}
          >
            ॐ
          </span>
        </div>
      ) : (
        <img
          src={slide.imageUrl}
          alt={slide.altText}
          onError={() => onError(slide.id)}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      )}
    </div>
  );

  if (slide.buttonLink) {
    return (
      <a
        href={slide.buttonLink}
        target={slide.isExternalLink ? "_blank" : undefined}
        rel={slide.isExternalLink ? "noopener noreferrer" : undefined}
        className="block w-full focus-visible:outline-none focus-visible:ring-2"
        aria-label={slide.altText}
      >
        {onlyImage}
      </a>
    );
  }

  return onlyImage;
};

export const BannerImages = () => {
  const { data: slides = [], isLoading, isError } = useGetBannerImages();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedImages, setFailedImages] = useState({});

  const totalSlides = slides.length;
  const safeIndex = totalSlides > 0 ? currentIndex % totalSlides : 0;

  const handlePrev = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const handleNext = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const handleImageError = useCallback((id) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 5500);
    return () => clearInterval(timer);
  }, [totalSlides, isPaused]);

  if (isLoading) {
    return (
      <section
        className="w-full border-b"
        style={{
          background: `linear-gradient(135deg, ${APP_COLORS.primary} 0%, #4A0404 50%, ${APP_COLORS.primary} 100%)`,
          borderColor: APP_COLORS.secondary,
        }}
        aria-busy="true"
      >
        <div className="h-52 lg:h-[255px] w-full animate-pulse bg-white/10" />
      </section>
    );
  }

  if (isError || totalSlides === 0) {
    return null;
  }

  const formattedCurrent = String(safeIndex + 1).padStart(2, "0");
  const formattedTotal = String(totalSlides).padStart(2, "0");

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${APP_COLORS.primary} 0%, #4A0404 50%, ${APP_COLORS.primary} 100%)`,
      }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      aria-label="HTKY Featured Announcements"
      aria-roledescription="carousel"
    >
      {/* Full-Width Slides Track */}
      <div
        className="flex w-full items-center transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${safeIndex * 100}%)` }}
      >
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className="w-full shrink-0"
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} of ${totalSlides}`}
            aria-hidden={idx !== safeIndex}
          >
            <BannerSlideItem
              slide={slide}
              hasError={Boolean(failedImages[slide.id])}
              onError={handleImageError}
            />
          </div>
        ))}
      </div>

      {/* Slim Bottom Carousel Controls Bar */}
      {totalSlides > 1 && (
        <div
          className="w-full border-t"
          style={{
            backgroundColor: "rgba(38, 2, 2, 0.72)",
            borderColor: "rgba(251, 191, 36, 0.25)",
          }}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 md:px-10 py-1.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous slide"
                className="inline-flex items-center justify-center w-7 h-7 rounded-full border transition-colors hover:bg-white/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  borderColor: "rgba(251, 191, 36, 0.35)",
                  color: APP_COLORS.secondary,
                }}
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next slide"
                className="inline-flex items-center justify-center w-7 h-7 rounded-full border transition-colors hover:bg-white/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  borderColor: "rgba(251, 191, 36, 0.35)",
                  color: APP_COLORS.secondary,
                }}
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div
              role="group"
              aria-label="Slide pagination"
              className="flex items-center gap-1.5"
            >
              {slides.map((slide, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    aria-current={isActive ? "true" : undefined}
                    className="h-2 rounded-full transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2"
                    style={{
                      width: isActive ? "20px" : "8px",
                      backgroundColor: isActive
                        ? APP_COLORS.secondary
                        : "rgba(255, 255, 255, 0.35)",
                    }}
                  />
                );
              })}
            </div>

            <span
              className="text-[11px] font-medium tabular-nums tracking-wider text-amber-100/90"
              style={{ fontFamily: APP_FONTS.body }}
            >
              {formattedCurrent} / {formattedTotal}
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
