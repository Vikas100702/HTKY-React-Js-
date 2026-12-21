import { useNavigate } from "react-router-dom";
import { Send } from "lucide-react";
import { useGetAboutHsky } from "../../../hooks/queries/Home/useAboutHinduSchool";
import { APP_COLORS } from "../../../constants/appColors";
import { APP_FONTS } from "../../../constants/appTheme";
import borderImg from "../../../assets/border.png";

export const AboutHsky = () => {
  const navigate = useNavigate();
  const { data: aboutList, isLoading, isError } = useGetAboutHsky();

  if (isLoading) {
    return (
      <section
        className="w-full py-12 md:py-16"
        style={{ backgroundColor: APP_COLORS.primary }}
        aria-busy="true"
        aria-label="Loading About HSKY"
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="animate-pulse flex flex-col items-center">
            <div className="h-9 bg-white/20 rounded w-64 mb-4" />
            <div className="h-4 bg-white/15 rounded w-48 mb-10" />

            <div className="w-full flex flex-col lg:flex-row gap-8 lg:gap-12">
              <div className="w-full lg:w-1/2 h-72 sm:h-80 bg-white/15 rounded-xl" />
              <div className="w-full lg:w-1/2 space-y-4 pt-2">
                <div className="h-4 bg-white/15 rounded w-full" />
                <div className="h-4 bg-white/15 rounded w-full" />
                <div className="h-4 bg-white/15 rounded w-5/6" />
                <div className="flex justify-end pt-4">
                  <div className="h-10 bg-white/20 rounded-lg w-36" />
                </div>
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

  return (
    <section
      className="w-full md:py-8 border-y-2 overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${APP_COLORS.primary} 0%, #5C0000 55%, ${APP_COLORS.primary} 100%)`,
        borderColor: APP_COLORS.secondary,
      }}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {aboutList.map((item, index) => {
          const isEven = index % 2 === 0;

          return (
            <div
              key={item.id || index}
              className={`flex flex-col ${index !== 0 ? "border-t border-amber-300/20" : ""}`}
            >
              {/* Centered Title & Decorative Divider */}
              <div className="flex flex-col items-center justify-center text-center sm:mb-10">
                <h2
                  className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight tracking-wide"
                  style={{ fontFamily: APP_FONTS.heading }}
                >
                  {item.title}
                </h2>

                <div className="flex justify-center mt-3">
                  <img
                    src={borderImg}
                    alt=""
                    aria-hidden="true"
                    className="w-48 sm:w-72 lg:w-80 h-auto object-contain opacity-90 pointer-events-none"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              </div>

              {/* Alternating Split Content Row */}
              <div
                className={`flex flex-col ${
                  isEven ? "lg:flex-row" : "lg:flex-row-reverse"
                } items-center gap-8 lg:gap-12`}
              >
                {/* Framed Image Column */}
                {item.imageUrl && (
                  <div className="w-full lg:w-1/2 flex justify-center">
                    <div
                      className="w-full max-w-xl overflow-hidden rounded-2xl border-2 shadow-xl bg-black/20"
                      style={{ borderColor: "rgba(251, 191, 36, 0.45)" }}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title || "Hindu School of Kentucky"}
                        className="w-full h-72 sm:h-80 lg:h-[350px] object-cover transition-transform duration-500 hover:scale-[1.03]"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Description & CTA Column */}
                <div
                  className={`w-full ${
                    item.imageUrl ? "lg:w-1/2" : "lg:max-w-4xl mx-auto"
                  } flex flex-col justify-center space-y-6`}
                >
                  <p
                    className="text-sm sm:text-base lg:text-lg text-amber-50/95 text-justify leading-relaxed font-normal"
                    style={{ fontFamily: APP_FONTS.body }}
                  >
                    {item.description}
                  </p>

                  {Array.isArray(item.buttons) && item.buttons.length > 0 && (
                    <div className="pt-1 flex flex-wrap items-center justify-end gap-3 w-full">
                      {item.buttons.map((btn, idx) =>
                        btn.isExternal ? (
                          <a
                            key={idx}
                            href={btn.path}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${btn.label} (opens in a new tab)`}
                            className="group inline-flex h-10 items-center justify-center gap-2 px-6 rounded-lg text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-200 shadow-md hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2"
                            style={{
                              backgroundColor: APP_COLORS.secondary,
                              color: "#2A1700",
                              fontFamily: APP_FONTS.body,
                            }}
                          >
                            <span>{btn.label}</span>
                            <Send
                              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </a>
                        ) : (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => navigate(btn.path)}
                            className="group inline-flex h-10 items-center justify-center gap-2 px-6 rounded-lg text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-200 shadow-md hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2"
                            style={{
                              backgroundColor: APP_COLORS.secondary,
                              color: "#2A1700",
                              fontFamily: APP_FONTS.body,
                            }}
                          >
                            <span>{btn.label}</span>
                            <Send
                              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </button>
                        ),
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
