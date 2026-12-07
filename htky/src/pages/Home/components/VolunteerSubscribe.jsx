/**
 * @file src/pages/Home/components/VolunteerSubscribe.jsx
 * @description Dual CTA block for Volunteer Registration and Newsletter Subscription.
 * Uses a clean neutral charcoal scrim over dynamic background images so the original
 * photography colors remain natural and distinct from the maroon Footer below.
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Check, AlertCircle, ArrowRight } from "lucide-react";
import {
  useGetVolunteerSubscribe,
  useAddSubscription,
} from "../../../hooks/queries/Home/useVolunteerSubscribe";
import { APP_COLORS } from "../../../constants/appColors";
import { APP_FONTS } from "../../../constants/appTheme";
import borderImg from "../../../assets/border.png";

export const VolunteerSubscribe = () => {
  const navigate = useNavigate();
  const { data: ctaList, isLoading, isError } = useGetVolunteerSubscribe();
  const { mutate: subscribeUser, isPending: isSubscribing } =
    useAddSubscription();
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setFeedback(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [feedback]);

  if (isLoading) {
    return (
      <section
        className="w-full flex flex-col md:flex-row border-t-2 bg-stone-900"
        style={{ borderColor: APP_COLORS.secondary }}
        aria-busy="true"
        aria-label="Loading volunteer and subscription options"
      >
        {[1, 2].map((idx) => (
          <div
            key={idx}
            className="w-full md:w-1/2 h-72 md:h-[360px] animate-pulse flex flex-col items-center justify-center p-8 space-y-4 border-b md:border-b-0 md:border-r border-white/15 last:border-0"
          >
            <div className="h-8 bg-white/15 rounded w-64" />
            <div className="h-4 bg-white/15 rounded w-full max-w-sm" />
            <div className="h-4 bg-white/15 rounded w-3/4 max-w-sm" />
            <div className="h-10 bg-white/20 rounded-lg w-36 mt-4" />
          </div>
        ))}
      </section>
    );
  }

  if (isError || !Array.isArray(ctaList) || ctaList.length === 0) {
    return null;
  }

  return (
    <section
      className="relative w-full grid grid-cols-1 md:grid-cols-2 border-t-2 divide-y md:divide-y-0 md:divide-x divide-white/20 bg-stone-900 overflow-hidden"
      style={{ borderColor: APP_COLORS.secondary }}
    >
      {/* Centered Feedback Modal */}
      {feedback && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="volunteer-subscribe-feedback-title"
          onClick={() => setFeedback(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-2xl border bg-[#FFFDF9] shadow-2xl px-8 py-9 flex flex-col items-center text-center"
            style={{
              borderColor: APP_COLORS.secondary,
              borderTopWidth: "4px",
            }}
          >
            {feedback.type === "success" ? (
              <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center mb-5">
                <Check
                  className="w-8 h-8 text-emerald-600"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-rose-50 border-2 border-rose-200 flex items-center justify-center mb-5">
                <AlertCircle
                  className="w-8 h-8 text-rose-600"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </div>
            )}

            <h3
              id="volunteer-subscribe-feedback-title"
              className="text-lg sm:text-xl font-bold leading-snug mb-7"
              style={{
                color: APP_COLORS.textPrimary,
                fontFamily: APP_FONTS.heading,
              }}
            >
              {feedback.message}
            </h3>

            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="min-w-[112px] h-10 px-7 text-xs sm:text-sm font-bold tracking-wider rounded-lg shadow-sm transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer uppercase focus-visible:outline-none focus-visible:ring-2"
              style={{
                backgroundColor: APP_COLORS.primary,
                color: APP_COLORS.textInverse,
                border: `1px solid ${APP_COLORS.secondary}`,
                fontFamily: APP_FONTS.body,
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}

      {ctaList.map((item, index) => {
        const isPrimaryPanel = index % 2 === 0;

        return (
          <div
            key={item.id || index}
            className="relative w-full flex flex-col items-center justify-center text-center px-6 py-12 sm:px-12 sm:py-14 lg:px-16 min-h-[330px] md:min-h-[370px] overflow-hidden group"
          >
            {/* Dynamic Background Image with Natural Colors */}
            {item.imageUrl && (
              <div
                aria-hidden="true"
                className="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                style={{ backgroundImage: `url(${item.imageUrl})` }}
              />
            )}

            {/* Clean Neutral Dark Gradient Scrim (Zero Red Tint) */}
            <div
              aria-hidden="true"
              className="absolute inset-0 w-full h-full transition-opacity duration-300 group-hover:opacity-85"
              style={{
                background:
                  "linear-gradient(180deg, rgba(12, 10, 9, 0.56) 0%, rgba(12, 10, 9, 0.78) 100%)",
              }}
            />

            {/* Foreground Content */}
            <div className="relative z-10 flex flex-col items-center space-y-4 max-w-lg">
              <div className="flex flex-col items-center">
                <h2
                  className="text-2xl sm:text-3xl font-bold text-white tracking-wide leading-tight drop-shadow-xs"
                  style={{ fontFamily: APP_FONTS.heading }}
                >
                  {item.title}
                </h2>

                <img
                  src={borderImg}
                  alt=""
                  aria-hidden="true"
                  className="mt-2.5 w-40 sm:w-48 h-auto opacity-90 pointer-events-none"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>

              <p
                className="text-sm sm:text-[15px] text-stone-100 leading-relaxed font-normal"
                style={{ fontFamily: APP_FONTS.body }}
              >
                {item.description}
              </p>

              {Array.isArray(item.buttons) && item.buttons.length > 0 && (
                <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                  {item.buttons.map((btn, idx) => {
                    const isSubscribeBtn =
                      !btn.path ||
                      btn.path === "/subscribe" ||
                      String(btn.label || "")
                        .trim()
                        .toUpperCase() === "SUBSCRIBE";

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isSubscribeBtn && isSubscribing}
                        onClick={() => {
                          if (isSubscribeBtn) {
                            subscribeUser(undefined, {
                              onSuccess: (res) =>
                                setFeedback({
                                  type: "success",
                                  message:
                                    res?.message ||
                                    "Member Subscribed Successfully.",
                                }),
                              onError: (err) =>
                                setFeedback({
                                  type: "error",
                                  message:
                                    err?.message ||
                                    "Unable to subscribe. Please try again.",
                                }),
                            });
                          } else {
                            navigate(btn.path);
                          }
                        }}
                        className="group/btn inline-flex h-11 items-center justify-center gap-2 px-7 rounded-lg text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-200 shadow-md hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                        style={
                          isPrimaryPanel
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
                        <span>
                          {isSubscribeBtn && isSubscribing
                            ? "SUBSCRIBING..."
                            : btn.label}
                        </span>
                        <ArrowRight
                          className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
};
