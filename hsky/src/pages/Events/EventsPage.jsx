import { useState } from "react";
import {
  Calendar,
  Clock,
  AlertCircle,
  RefreshCw,
  CalendarX2,
} from "lucide-react";
import { useGetSchoolEvents } from "@/hooks/queries/Events/useGetSchoolEvents";
import { APP_COLORS } from "@/constants/appColors";
import { APP_FONTS } from "@/constants/appTheme";
import { EventRegistrationTimeline } from "./registration/EventRegistrationTimeline";

const FALLBACK_EVENT_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="%23faf8f5"/><text x="50%" y="50%" font-family="sans-serif" font-size="18" font-weight="bold" fill="%23900000" text-anchor="middle" dominant-baseline="middle">HSKY EVENT</text></svg>';

const SchoolEventCard = ({ eventItem, onRegister }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  return (
    <article className="rounded-lg border border-stone-300 bg-white overflow-hidden">
      {/* Top Heritage Maroon & Gold Accent Line */}
      <div
        className="h-1 w-full"
        style={{
          background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
        }}
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 md:grid-cols-12 items-center">
        {/* Left: Event Image */}
        <div className="md:col-span-3 lg:col-span-2 p-5 flex items-center justify-center">
          <div className="w-28 h-28 sm:w-32 sm:h-32 overflow-hidden flex items-center justify-center shrink-0">
            <img
              src={
                !imageFailed && eventItem.imageUrl
                  ? eventItem.imageUrl
                  : FALLBACK_EVENT_IMAGE
              }
              alt={eventItem.title}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Center: Title, Date, Time & Description */}
        <div className="md:col-span-6 lg:col-span-7 px-5 pb-5 md:py-6 md:px-4 flex flex-col gap-2 min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-stone-900 leading-snug">
            {eventItem.title}
          </h2>

          {eventItem.dateRange && (
            <div className="inline-flex items-center gap-2 text-sm text-stone-800 tabular-nums">
              <Calendar
                className="w-4 h-4 shrink-0 text-stone-700"
                aria-hidden="true"
              />
              <span>{eventItem.dateRange}</span>
            </div>
          )}

          {eventItem.timeRange && (
            <div className="inline-flex items-center gap-2 text-sm text-stone-800 tabular-nums">
              <Clock
                className="w-4 h-4 shrink-0 text-stone-700"
                aria-hidden="true"
              />
              <span>{eventItem.timeRange}</span>
            </div>
          )}

          {eventItem.descriptionHtml && (
            <div
              className="pt-2 text-sm text-stone-700 leading-relaxed space-y-2 [&_a]:text-[#900000] [&_a]:underline"
              dangerouslySetInnerHTML={{ __html: eventItem.descriptionHtml }}
            />
          )}
        </div>

        {/* Right: Price & Action Button */}
        <div className="md:col-span-3 border-t md:border-t-0 md:border-l border-stone-200 px-5 py-5 md:py-8 flex flex-col items-center justify-center gap-3 shrink-0">
          {!eventItem.isFreeEvent && eventItem.studentFeeLabel && (
            <span
              className="text-xl font-bold tabular-nums"
              style={{ color: primaryColor }}
            >
              {eventItem.studentFeeLabel}
            </span>
          )}

          <button
            type="button"
            onClick={() => onRegister(eventItem)}
            className="inline-flex items-center justify-center px-6 py-2 rounded-full text-white text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: primaryColor }}
          >
            {eventItem.isFreeEvent ? "View Details" : "Register Now"}
          </button>
        </div>
      </div>
    </article>
  );
};

const EventsSkeletonList = () => (
  <div
    className="space-y-4 animate-pulse"
    aria-busy="true"
    aria-label="Loading HSKY School Events"
  >
    {[1, 2, 3].map((item) => (
      <div
        key={item}
        className="rounded-lg border border-stone-300 bg-white overflow-hidden"
      >
        <div className="h-1 w-full bg-stone-200" aria-hidden="true" />
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-3 lg:col-span-2 p-5 flex items-center justify-center">
            <div className="w-28 h-28 rounded bg-stone-200" />
          </div>
          <div className="md:col-span-6 lg:col-span-7 p-6 space-y-3">
            <div className="h-5 w-2/3 rounded bg-stone-200" />
            <div className="h-4 w-36 rounded bg-stone-200" />
            <div className="h-4 w-28 rounded bg-stone-200" />
            <div className="h-3.5 w-full rounded bg-stone-200" />
          </div>
          <div className="md:col-span-3 border-t md:border-t-0 md:border-l border-stone-200 p-6 flex flex-col items-center justify-center gap-3">
            <div className="h-6 w-20 rounded bg-stone-200" />
            <div className="h-8 w-28 rounded-full bg-stone-200" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export const EventsPage = () => {
  const [selectedEvent, setSelectedEvent] = useState(null);

  const {
    data: schoolEvents = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useGetSchoolEvents();

  const primaryColor = APP_COLORS?.primary || "#900000";

  return (
    <section
      className="w-full min-h-screen py-8 px-4 sm:px-6 lg:px-8 pb-16 bg-[#FAF8F5] text-stone-900"
      style={{ fontFamily: APP_FONTS?.body }}
      aria-labelledby="hsky-events-heading"
    >
      <div className="max-w-6xl mx-auto">
        <header className="mb-6">
          <h1
            id="hsky-events-heading"
            className="text-2xl sm:text-3xl font-bold"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            Upcoming School Events
          </h1>
        </header>

        <main>
          {isLoading ? (
            <EventsSkeletonList />
          ) : isError ? (
            <div
              role="alert"
              className="text-center py-12 rounded-lg border border-red-200 bg-white p-6 max-w-lg mx-auto space-y-3"
            >
              <AlertCircle
                className="w-6 h-6 mx-auto"
                style={{ color: primaryColor }}
                aria-hidden="true"
              />
              <h2 className="text-lg font-bold text-stone-900">
                Unable to load school events
              </h2>
              <p className="text-sm text-stone-600">
                {error?.message ||
                  "There was a temporary problem retrieving events. Please try again."}
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          ) : schoolEvents.length === 0 ? (
            <div className="text-center py-12 rounded-lg border border-stone-300 bg-white p-6 max-w-lg mx-auto space-y-2">
              <CalendarX2
                className="w-6 h-6 mx-auto text-stone-500"
                aria-hidden="true"
              />
              <h2 className="text-lg font-bold text-stone-900">
                No upcoming events right now
              </h2>
              <p className="text-sm text-stone-600">
                Please check back soon for new HSKY announcements.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {schoolEvents.map((eventItem) => (
                <SchoolEventCard
                  key={eventItem.id}
                  eventItem={eventItem}
                  onRegister={setSelectedEvent}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Modular 3-Step Timeline Registration Modal */}
      <EventRegistrationTimeline
        isOpen={Boolean(selectedEvent)}
        eventItem={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </section>
  );
};

export default EventsPage;
