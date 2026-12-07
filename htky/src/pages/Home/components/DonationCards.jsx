/**
 * @file src/pages/Home/components/DonationCards.jsx
 * @description Dynamic grid of temple service & donation cards.
 * Uses static ES6 asset imports for decorative dividers, consumes `useGetDonationCards`,
 * and applies `APP_COLORS` and `APP_FONTS` theme tokens.
 */

import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useGetDonationCards } from "../../../hooks/queries/Home/useGetDonationCards";
import { APP_COLORS } from "../../../constants/appColors";
import { APP_FONTS } from "../../../constants/appTheme";
import borderImg from "../../../assets/border.png";
import border2Img from "../../../assets/border2.png";

export const DonationCards = () => {
  const navigate = useNavigate();
  const { data: donationCards, isLoading, isError } = useGetDonationCards();

  const handleCardClick = (path) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (isLoading) {
    return (
      <section
        className="w-full py-10 md:py-14"
        style={{ backgroundColor: APP_COLORS.surfaceLight || "#FFFBF2" }}
        aria-busy="true"
        aria-label="Loading temple services"
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-72 rounded-2xl border border-amber-900/10 bg-white/80 animate-pulse shadow-xs"
            />
          ))}
        </div>
      </section>
    );
  }

  if (isError || !donationCards || donationCards.length === 0) {
    return null;
  }

  return (
    <section
      className="w-full md:py-8 border-t border-amber-900/15"
      style={{
        background:
          "linear-gradient(180deg, #FAF3E8 0%, #FFFDF9 50%, #F8EFE2 100%)",
      }}
    >
      {/* Section Header */}
      <div className="text-center mb-8 md:mb-10 px-4 flex flex-col items-center">
        <h2
          className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-wide"
          style={{ color: APP_COLORS.primary, fontFamily: APP_FONTS.heading }}
        >
          Hindu Temple of Kentucky Services
        </h2>

        <img
          src={borderImg}
          alt=""
          aria-hidden="true"
          className="mt-3 w-48 sm:w-64 md:w-72 h-auto opacity-85 pointer-events-none"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </div>

      {/* Dynamic Service Cards Grid */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
          {donationCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardClick(card.path)}
              aria-label={card.title}
              className="group relative flex flex-col text-left rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_6px_22px_-8px_rgba(126,0,0,0.12)] hover:shadow-[0_14px_32px_-8px_rgba(126,0,0,0.2)] hover:border-amber-500/70 hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            >
              {/* Top Heritage Maroon-to-Saffron Accent Bar */}
              <span
                aria-hidden="true"
                className="h-1.5 w-full shrink-0"
                style={{
                  background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 100%)`,
                }}
              />

              {/* Card Image Container */}
              <div className="w-full h-52 sm:h-56 lg:h-60 overflow-hidden bg-amber-50/60 relative border-b border-amber-900/10">
                {card.image && (
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                )}
              </div>

              {/* Card Footer / Title */}
              <div className="w-full px-5 py-4 sm:py-5 flex flex-col items-center justify-center flex-1">
                <div className="flex items-center justify-center gap-2">
                  <h3
                    className="text-lg sm:text-xl font-bold text-center tracking-wide transition-colors"
                    style={{
                      color: APP_COLORS.primary,
                      fontFamily: APP_FONTS.heading,
                    }}
                  >
                    {card.title}
                  </h3>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 opacity-75 transition-transform duration-200 group-hover:translate-x-1"
                    style={{ color: APP_COLORS.primary }}
                    aria-hidden="true"
                  />
                </div>

                <img
                  src={border2Img}
                  alt=""
                  aria-hidden="true"
                  className="mt-2 w-20 sm:w-24 h-auto opacity-75 pointer-events-none transition-opacity group-hover:opacity-100"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
