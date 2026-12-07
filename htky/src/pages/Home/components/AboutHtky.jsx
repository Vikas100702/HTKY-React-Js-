/**
 * @file src/pages/Home/components/AboutHtky.jsx
 * @description About HTKY (Hindu Temple of Kentucky) homepage showcase section.
 * Consumes `useGetAboutHtky` with static ES6 asset imports, `APP_COLORS` & `APP_FONTS`
 * theme tokens, and zero business logic in JSX.
 */

import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useGetAboutHtky } from "../../../hooks/queries/Home/useAboutHtky";
import { APP_COLORS } from "../../../constants/appColors";
import { APP_FONTS } from "../../../constants/appTheme";
import borderImg from "../../../assets/border.png";

export const AboutHtky = () => {
  const navigate = useNavigate();
  const { data: aboutList, isLoading, isError } = useGetAboutHtky();

  if (isLoading) {
    return (
      <section
        className="w-full py-12 md:py-16"
        style={{ backgroundColor: APP_COLORS.surfaceLight || "#FFFBF2" }}
        aria-busy="true"
        aria-label="Loading About Hindu Temple of Kentucky"
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="animate-pulse grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 h-72 sm:h-80 lg:h-[380px] bg-amber-900/10 rounded-2xl" />
            <div className="lg:col-span-7 space-y-4">
              <div className="h-9 bg-amber-900/15 rounded w-3/4" />
              <div className="h-4 bg-amber-900/10 rounded w-full" />
              <div className="h-4 bg-amber-900/10 rounded w-full" />
              <div className="h-4 bg-amber-900/10 rounded w-5/6" />
              <div className="flex gap-4 pt-3">
                <div className="h-11 w-36 bg-amber-900/15 rounded-lg" />
                <div className="h-11 w-36 bg-amber-900/10 rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (isError || !Array.isArray(aboutList) || aboutList.length === 0) {
    return null;
  }

  const item = aboutList[0];
  if (!item) return null;

  return (
    <section
      className="w-full md:py-8 border-t border-amber-900/15"
      style={{
        background:
          "linear-gradient(180deg, #FFFDF9 0%, #FAF3E8 50%, #FFFDF9 100%)",
        color: APP_COLORS.textPrimary,
      }}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Framed Temple Image */}
          {item.imageUrl && (
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative group w-full max-w-lg lg:max-w-none">
                <div
                  aria-hidden="true"
                  className="absolute -inset-1.5 rounded-2xl opacity-20 blur-sm transition-opacity duration-300 group-hover:opacity-35"
                  style={{
                    background: `linear-gradient(135deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 100%)`,
                  }}
                />

                <div
                  className="relative overflow-hidden rounded-2xl border-2 bg-white shadow-[0_10px_28px_-8px_rgba(126,0,0,0.18)]"
                  style={{ borderColor: "rgba(217, 119, 6, 0.4)" }}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title || "Hindu Temple of Kentucky"}
                    className="w-full h-72 sm:h-80 lg:h-[380px] object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Right Heritage Content & Dynamic CTAs */}
          <div
            className={`${
              item.imageUrl
                ? "lg:col-span-7"
                : "lg:col-span-12 max-w-4xl mx-auto"
            } flex flex-col justify-center text-center lg:text-left space-y-5`}
          >
            <div>
              <h2
                className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-tight"
                style={{
                  color: APP_COLORS.primary,
                  fontFamily: APP_FONTS.heading,
                }}
              >
                {item.title}
              </h2>

              <div className="mt-3 flex justify-center lg:justify-start">
                <img
                  src={borderImg}
                  alt=""
                  aria-hidden="true"
                  className="w-44 sm:w-56 h-auto opacity-80 pointer-events-none"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            </div>

            <p
              className="text-sm sm:text-base lg:text-[17px] text-justify leading-relaxed font-normal"
              style={{
                color: APP_COLORS.textSecondary,
                fontFamily: APP_FONTS.body,
              }}
            >
              {item.description}
            </p>

            {/* Dynamic CTA Buttons */}
            {Array.isArray(item.buttons) && item.buttons.length > 0 && (
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                {item.buttons.map((btn, idx) => {
                  const isPrimary = idx === 0;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => navigate(btn.path)}
                      className="group inline-flex h-11 items-center justify-center gap-2 px-6 sm:px-7 rounded-lg text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-200 shadow-sm hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                      style={
                        isPrimary
                          ? {
                              backgroundColor: APP_COLORS.primary,
                              color: APP_COLORS.textInverse,
                              border: `1px solid ${APP_COLORS.secondary}`,
                              fontFamily: APP_FONTS.body,
                            }
                          : {
                              backgroundColor: APP_COLORS.secondary,
                              color: "#2A1700",
                              border: `1px solid ${APP_COLORS.secondary}`,
                              fontFamily: APP_FONTS.body,
                            }
                      }
                    >
                      <span>{btn.label}</span>
                      <ArrowRight
                        className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
