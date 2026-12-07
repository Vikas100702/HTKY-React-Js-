import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sun,
  Sunset,
  Moon,
  Sparkles,
  Compass,
  Clock,
  AlertTriangle,
  Calendar,
} from "lucide-react";
import {
  useTempleScheduleData,
  useTodaysPanchangamData,
  useUpcomingEventsData,
} from "../../../hooks/queries/Home/useEventsData";
import { APP_COLORS } from "../../../constants/appColors";
import { APP_FONTS } from "../../../constants/appTheme";

const PanchangamSkeleton = () => (
  <div className="w-full border-b border-amber-900/15 bg-[#FAF4EA] overflow-hidden animate-pulse">
    <div
      className="h-12 w-full"
      style={{ backgroundColor: APP_COLORS.primary }}
    />
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3.5 px-4 sm:px-6 md:px-10 py-5">
      {[1, 2, 3, 4, 5, 6, 7].map((col) => (
        <div
          key={col}
          className="rounded-xl border border-amber-900/10 bg-white/80 p-4 space-y-2.5"
        >
          <div className="h-3 w-16 bg-amber-300/60 rounded" />
          <div className="h-4 w-4/5 bg-amber-900/10 rounded" />
          <div className="h-3 w-1/2 bg-amber-900/10 rounded" />
        </div>
      ))}
    </div>
  </div>
);

const ListCardSkeleton = () => (
  <div className="flex-1 divide-y divide-stone-200/80 w-full animate-pulse">
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="flex items-center gap-4 px-5 py-4">
        <div className="h-12 w-12 rounded-lg bg-stone-200/80 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 bg-stone-200 rounded w-3/4" />
          <div className="h-3 bg-stone-200/70 rounded w-1/3" />
        </div>
      </div>
    ))}
  </div>
);

const PanchangamItemTile = ({
  icon: Icon,
  label,
  primaryValue,
  secondaryValue,
  variant = "default",
}) => {
  const isCaution = variant === "caution";
  const isSolar = variant === "solar";

  return (
    <div
      className={`group relative rounded-xl border p-3.5 sm:p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between ${
        isCaution
          ? "bg-gradient-to-br from-[#FFF5F5] via-white to-[#FFE4E6]/60 border-rose-300/70"
          : isSolar
            ? "bg-gradient-to-br from-[#FFFBEB] via-white to-[#FEF3C7]/70 border-amber-400/50"
            : "bg-gradient-to-br from-white via-[#FFFDF9] to-[#FDF6E7] border-amber-900/15 hover:border-amber-500/60"
      }`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-3 top-0 h-[2.5px] rounded-b-full opacity-80"
        style={{
          backgroundColor: isCaution
            ? APP_COLORS.primary
            : APP_COLORS.secondary,
        }}
      />

      <div className="flex items-center justify-between gap-2 mb-2">
        <span
          className="text-[11px] font-extrabold uppercase tracking-[0.12em]"
          style={{
            color: isCaution ? APP_COLORS.primary : "#7C2D12",
            fontFamily: APP_FONTS.body,
          }}
        >
          {label}
        </span>

        <span
          className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0 border"
          style={
            isCaution
              ? {
                  backgroundColor: "rgba(144, 0, 0, 0.08)",
                  borderColor: "rgba(144, 0, 0, 0.2)",
                  color: APP_COLORS.primary,
                }
              : {
                  backgroundColor: APP_COLORS.surfaceLight || "#FEF3C7",
                  borderColor: "rgba(217, 119, 6, 0.35)",
                  color: APP_COLORS.primary,
                }
          }
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>

      <div style={{ fontFamily: APP_FONTS.body }}>
        <p
          className="text-sm sm:text-[15px] font-bold leading-snug"
          style={{
            color: isCaution ? APP_COLORS.primary : "#1C1917",
          }}
        >
          {primaryValue || "—"}
        </p>
        {secondaryValue && (
          <p className="mt-0.5 text-xs font-medium text-stone-600 leading-snug">
            {secondaryValue}
          </p>
        )}
      </div>
    </div>
  );
};

const TodaysPanchangamBanner = ({ panchangamData, isLoading }) => {
  if (isLoading) {
    return <PanchangamSkeleton />;
  }

  if (!panchangamData) {
    return (
      <div
        className="w-full border-b border-amber-900/15 bg-[#FAF4EA] px-4 sm:px-6 md:px-10 py-5 text-center"
        style={{ borderTopWidth: "3px", borderTopColor: APP_COLORS.secondary }}
      >
        <p
          className="text-sm font-semibold text-stone-600"
          style={{ fontFamily: APP_FONTS.body }}
        >
          No Panchangam data available for today.
        </p>
      </div>
    );
  }

  return (
    <article
      aria-label="Today's Panchangam"
      className="w-full border-b border-amber-900/20 shadow-[0_6px_24px_-10px_rgba(126,0,0,0.16)]"
      style={{
        background: "linear-gradient(180deg, #FDF5E6 0%, #F9EFE0 100%)",
      }}
    >
      {/* Heritage Maroon & Gold Top Header Bar (Date & Day) */}
      <div
        className="w-full px-4 sm:px-6 md:px-10 py-3 border-b-2 flex flex-wrap items-center justify-between gap-3"
        style={{
          background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, #5C0000 50%, ${APP_COLORS.primary} 100%)`,
          borderColor: APP_COLORS.secondary,
        }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="h-8 w-8 rounded-full flex items-center justify-center border shadow-xs shrink-0"
            style={{
              backgroundColor: "rgba(254, 243, 199, 0.14)",
              borderColor: APP_COLORS.secondary,
              color: APP_COLORS.secondary,
            }}
          >
            <Sun className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2
            className="text-base sm:text-lg md:text-xl font-bold uppercase text-white tracking-[0.08em]"
            style={{ fontFamily: APP_FONTS.heading }}
          >
            TODAY'S PANCHANGAM
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {panchangamData.date && (
            <div
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs sm:text-sm font-bold border shadow-2xs"
              style={{
                backgroundColor: "rgba(255, 253, 249, 0.96)",
                borderColor: APP_COLORS.secondary,
                color: APP_COLORS.primary,
                fontFamily: APP_FONTS.body,
              }}
            >
              <Calendar
                className="h-3.5 w-3.5 text-amber-600"
                aria-hidden="true"
              />
              <span className="uppercase text-[10px] tracking-wider text-stone-500">
                Date:
              </span>
              <span className="tabular-nums">{panchangamData.date}</span>
            </div>
          )}

          {panchangamData.day && (
            <div
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-2xs"
              style={{
                backgroundColor: APP_COLORS.secondary,
                color: "#2A1700",
                fontFamily: APP_FONTS.body,
              }}
            >
              <span>{panchangamData.day}</span>
            </div>
          )}
        </div>
      </div>

      {/* 7-Item Vibrant Panchangam Grid */}
      <div className="w-full px-4 sm:px-6 md:px-10 py-4 sm:py-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-[1fr_1.15fr_1fr_1.55fr_0.85fr_0.85fr_1.05fr] gap-3 sm:gap-3.5 items-stretch">
          <PanchangamItemTile
            icon={Moon}
            label="Tithi"
            primaryValue={
              panchangamData.tithiParts?.primary || panchangamData.tithi
            }
            secondaryValue={panchangamData.tithiParts?.secondary}
          />

          <PanchangamItemTile
            icon={Sparkles}
            label="Nakshatra"
            primaryValue={
              panchangamData.nakshatraParts?.primary || panchangamData.nakshatra
            }
            secondaryValue={panchangamData.nakshatraParts?.secondary}
          />

          <PanchangamItemTile
            icon={Compass}
            label="Yog"
            primaryValue={
              panchangamData.yogaParts?.primary || panchangamData.yoga
            }
            secondaryValue={panchangamData.yogaParts?.secondary}
          />

          <PanchangamItemTile
            icon={Clock}
            label="Karan"
            primaryValue={panchangamData.karana}
          />

          <PanchangamItemTile
            icon={Sun}
            label="Sunrise"
            primaryValue={panchangamData.sunRise}
            variant="solar"
          />

          <PanchangamItemTile
            icon={Sunset}
            label="Sunset"
            primaryValue={panchangamData.sunSet}
            variant="solar"
          />

          <PanchangamItemTile
            icon={AlertTriangle}
            label="Rahukalam"
            primaryValue={panchangamData.rahuKalam}
            variant="caution"
          />
        </div>
      </div>
    </article>
  );
};

export const EventsWidget = () => {
  const { data: events = [], isLoading, isError } = useTempleScheduleData();
  const [activeTab, setActiveTab] = useState("DAILY");
  const tabs = ["DAILY", "WEEKLY", "MONTHLY"];

  const { data: panchangamData, isLoading: isPanchangamLoading } =
    useTodaysPanchangamData();

  const { data: upcomingEventData = [], isLoading: isUpcomingEventLoading } =
    useUpcomingEventsData();

  if (isError) return null;

  const filteredEvents = events.filter(
    (event) => event.scheduleType === activeTab,
  );

  return (
    <section
      className="w-full"
      style={{
        background:
          "linear-gradient(180deg, #F7EFE4 0%, #FBF7F0 45%, #F6EDE0 100%)",
      }}
    >
      {/* 1. TOP FULL-WIDTH VIBRANT TODAY'S PANCHANGAM */}
      <TodaysPanchangamBanner
        panchangamData={panchangamData}
        isLoading={isPanchangamLoading}
      />

      {/* 2. CLEAN, UNCLUTTERED 2-COLUMN SECTION: UPCOMING EVENTS & TEMPLE SCHEDULES */}
      <div className="w-full px-4 sm:px-6 md:px-10 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">
          {/* CARD 1: UPCOMING EVENTS */}
          <div className="w-full min-h-[260px] max-h-[450px] flex flex-col rounded-xl border border-amber-900/15 bg-[#FFFDF9] shadow-sm overflow-hidden">
            <div
              className="px-5 py-3.5 border-b-2 flex items-center justify-between shrink-0"
              style={{
                backgroundColor: APP_COLORS.primary,
                borderColor: APP_COLORS.secondary,
              }}
            >
              <div className="flex items-center gap-2.5">
                <Calendar
                  className="w-4 h-4 text-amber-300 shrink-0"
                  aria-hidden="true"
                />
                <h2
                  className="text-base sm:text-lg font-bold uppercase text-white tracking-[0.07em]"
                  style={{ fontFamily: APP_FONTS.heading }}
                >
                  UPCOMING EVENTS
                </h2>
              </div>
            </div>

            <div className="w-full flex-1 flex overflow-hidden">
              {isUpcomingEventLoading ? (
                <ListCardSkeleton />
              ) : upcomingEventData.length > 0 ? (
                <ul className="flex flex-col w-full text-left h-full overflow-y-auto divide-y divide-stone-200/80">
                  {upcomingEventData.map((event) => {
                    const eventSlug = encodeURIComponent(
                      String(
                        event.refDataName || event.title || "event",
                      ).trim(),
                    ).replace(/%20/g, "+");
                    const detailHref = `/event/${eventSlug}/${encodeURIComponent(
                      event.id,
                    )}`;

                    return (
                      <li key={event.id}>
                        <Link
                          to={detailHref}
                          aria-label={`View details for ${event.title}`}
                          className="group px-5 py-4 hover:bg-amber-50/60 focus-visible:outline-none focus-visible:bg-amber-50/70 transition-colors duration-150 flex items-center gap-4"
                        >
                          {event.thumbnailImage && (
                            <div className="shrink-0 w-14 h-14 rounded-lg overflow-hidden border border-stone-200 bg-amber-50/50">
                              <img
                                src={event.thumbnailImage}
                                alt={event.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                onError={(e) => {
                                  e.target.style.display = "none";
                                }}
                              />
                            </div>
                          )}

                          <div className="flex-1 flex flex-col justify-center min-w-0">
                            <h3
                              className="text-sm sm:text-[15px] font-bold uppercase leading-snug group-hover:underline"
                              style={{
                                color: APP_COLORS.primary,
                                fontFamily: APP_FONTS.heading,
                              }}
                            >
                              {event.title}
                            </h3>

                            <p
                              className="mt-1 text-xs sm:text-[13px] text-stone-600 font-medium tabular-nums"
                              style={{ fontFamily: APP_FONTS.body }}
                            >
                              {event.date}
                              {event.timing && `  •  ${event.timing}`}
                            </p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="flex-1 flex items-center justify-center text-stone-500 font-medium italic p-6 text-center text-sm">
                  No Upcoming Events found.
                </div>
              )}
            </div>
          </div>

          {/* CARD 2: TEMPLE SCHEDULES */}
          <div className="w-full min-h-[260px] max-h-[450px] flex flex-col rounded-xl border border-amber-900/15 bg-[#FFFDF9] shadow-sm overflow-hidden">
            <div
              className="px-5 py-3.5 border-b-2 flex items-center justify-between gap-3 flex-wrap shrink-0"
              style={{
                backgroundColor: APP_COLORS.primary,
                borderColor: APP_COLORS.secondary,
              }}
            >
              <div className="flex items-center gap-2.5">
                <Clock
                  className="w-4 h-4 text-amber-300 shrink-0"
                  aria-hidden="true"
                />
                <h2
                  className="text-base sm:text-lg font-bold uppercase text-white tracking-[0.07em]"
                  style={{ fontFamily: APP_FONTS.heading }}
                >
                  TEMPLE SCHEDULES
                </h2>
              </div>

              {/* Clean Minimal Frequency Tabs */}
              <div
                role="tablist"
                aria-label="Temple schedule frequency"
                className="inline-flex items-center gap-1 rounded-lg p-0.5 bg-black/25"
              >
                {tabs.map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab)}
                      className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider transition-colors duration-150 rounded-md cursor-pointer ${
                        isActive
                          ? "shadow-2xs"
                          : "text-amber-100/80 hover:text-white"
                      }`}
                      style={
                        isActive
                          ? {
                              backgroundColor: APP_COLORS.secondary,
                              color: "#2A1700",
                              fontFamily: APP_FONTS.body,
                            }
                          : { fontFamily: APP_FONTS.body }
                      }
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean Divider-Separated Schedule Rows */}
            <div className="w-full flex-1 overflow-y-auto">
              {isLoading ? (
                <ListCardSkeleton />
              ) : filteredEvents.length > 0 ? (
                <ul className="flex flex-col divide-y divide-stone-200/80">
                  {filteredEvents.map((event) => (
                    <li
                      key={event.id}
                      className="px-5 py-3.5 hover:bg-amber-50/50 transition-colors duration-150"
                    >
                      <h3
                        className="text-xs sm:text-[13.5px] font-bold uppercase leading-snug"
                        style={{
                          color: APP_COLORS.primary,
                          fontFamily: APP_FONTS.heading,
                        }}
                      >
                        {event.title}
                      </h3>

                      {event.timing && (
                        <p
                          className="mt-1 text-xs sm:text-[13px] font-medium text-stone-600 tabular-nums"
                          style={{ fontFamily: APP_FONTS.body }}
                        >
                          {event.timing}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex items-center justify-center h-full text-stone-500 font-medium italic p-6 text-center text-sm">
                  No {activeTab.toLowerCase()} schedules found.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
