import { useEffect, useState } from "react";
import {
  Calendar,
  Eye,
  FileText,
  ExternalLink,
  ChevronRight,
  X,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { useGetCommunityEvents } from "../../hooks/queries/Calendar/useGetCommunityEvents";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

const FALLBACK_FLYER_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500"><rect width="400" height="500" fill="%23fdf6ee"/><text x="50%" y="46%" font-family="serif" font-size="22" font-weight="bold" fill="%23900000" text-anchor="middle">HTKY TEMPLE</text><text x="50%" y="54%" font-family="sans-serif" font-size="13" fill="%23854d0e" text-anchor="middle">Community Event Flyer</text></svg>';

const CommunityEventCard = ({ eventItem, onPreview }) => {
  const [imageError, setImageError] = useState(false);
  const primaryColor = APP_COLORS?.primary || "#900000";

  const categoryLabel = eventItem.category || "Community Gathering";

  return (
    <article className="group rounded-2xl border border-amber-900/15 bg-[#FFFDF9] overflow-hidden shadow-[0_6px_22px_-8px_rgba(126,0,0,0.12)] hover:border-amber-500/60 hover:shadow-[0_14px_32px_-10px_rgba(126,0,0,0.22)] transition-all duration-200 flex flex-col justify-between">
      {/* Poster Artwork Button */}
      <button
        type="button"
        onClick={() => onPreview(eventItem)}
        aria-label={`View flyer for ${eventItem.title}`}
        className="relative w-full aspect-[4/5] bg-[#FAF6F0] overflow-hidden text-left block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#900000]"
      >
        <img
          src={
            !imageError && eventItem.imageUrl
              ? eventItem.imageUrl
              : FALLBACK_FLYER_IMAGE
          }
          alt=""
          loading="lazy"
          onError={() => setImageError(true)}
          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {/* Subtle Bottom Gradient Caption Scrim (Reference Pattern) */}
        <div
          className="absolute inset-x-0 bottom-0 pt-16 pb-4 px-4 flex items-end justify-between gap-3"
          style={{
            background:
              "linear-gradient(180deg, rgba(24,6,6,0) 0%, rgba(28,5,5,0.78) 58%, rgba(24,4,4,0.94) 100%)",
          }}
        >
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-300 truncate">
              {categoryLabel}
            </span>
            <h2
              className="mt-0.5 text-lg sm:text-xl font-bold text-white leading-snug line-clamp-2"
              style={{ fontFamily: APP_FONTS?.heading }}
            >
              {eventItem.title}
            </h2>
          </div>

          {eventItem.dateLabel && (
            <span className="shrink-0 pl-2.5 border-l border-amber-400/50 text-[11px] font-extrabold uppercase tracking-wider text-amber-200 whitespace-nowrap">
              {eventItem.dateLabel}
            </span>
          )}
        </div>

        {/* Center Hover Overlay ("View Flyer") */}
        <div className="absolute inset-0 bg-stone-950/0 group-hover:bg-stone-950/30 transition-colors duration-200 flex items-center justify-center">
          <span
            className="opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white text-xs font-extrabold uppercase tracking-wider shadow-lg border border-amber-300/40"
            style={{ backgroundColor: primaryColor }}
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>View Flyer</span>
          </span>
        </div>
      </button>

      {/* Card Footer Bar */}
      <footer className="px-4 py-3 bg-[#FFFDF9] border-t border-amber-900/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Calendar
            className="w-4 h-4 shrink-0"
            style={{ color: primaryColor }}
            aria-hidden="true"
          />
          <div className="min-w-0 leading-tight">
            <span className="block text-[9px] font-extrabold uppercase tracking-wider text-stone-400 truncate">
              {categoryLabel}
            </span>
            <strong className="block text-xs font-bold text-stone-800 truncate mt-0.5">
              {eventItem.dateLabel || "Temple Community Program"}
            </strong>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onPreview(eventItem)}
          aria-label={`View full flyer for ${eventItem.title}`}
          className="inline-flex items-center gap-1 text-xs font-extrabold hover:underline shrink-0 cursor-pointer"
          style={{ color: primaryColor }}
        >
          <span>Enlarge</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
};

export const CommunityEvents = () => {
  const {
    data: communityEvents = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useGetCommunityEvents();

  const [selectedFlyer, setSelectedFlyer] = useState(null);

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  // Escape key listener for full-screen flyer preview modal with strict cleanup
  useEffect(() => {
    if (!selectedFlyer) return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedFlyer(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedFlyer]);

  return (
    <section
      className="w-full min-h-screen py-8 sm:py-10 px-4 sm:px-6 lg:px-8 pb-20 text-stone-900 antialiased selection:bg-[#FEF3C7] selection:text-[#900000]"
      style={{
        background:
          "linear-gradient(180deg, #F7EFE4 0%, #FBF7F0 45%, #F6EDE0 100%)",
        fontFamily: APP_FONTS?.body,
      }}
      aria-labelledby="community-events-heading"
    >
      {/* 1. Reference-Inspired Heritage Page Header */}
      <header className="max-w-7xl mx-auto text-center">
        <span
          className="inline-block text-[11px] font-extrabold uppercase tracking-[0.18em] mb-2"
          style={{ color: "#855300" }}
        >
          What’s Happening
        </span>
        <h1
          id="community-events-heading"
          className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight"
          style={{
            color: primaryColor,
            fontFamily: APP_FONTS?.heading,
          }}
        >
          Community Events
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 mt-2.5 font-medium max-w-2xl mx-auto">
          Explore cultural gatherings, special announcements, and upcoming
          temple community programs.
        </p>

        {/* Sacred Ornamental Divider */}
        <div
          className="inline-flex items-center justify-center gap-2.5 mt-4"
          aria-hidden="true"
        >
          <span className="h-[1.5px] w-12 bg-gradient-to-r from-transparent to-amber-500 rounded-full" />
          <span
            className="w-2 h-2 rotate-45 border"
            style={{
              backgroundColor: secondaryColor,
              borderColor: primaryColor,
            }}
          />
          <span className="h-[1.5px] w-12 bg-gradient-to-l from-transparent to-amber-500 rounded-full" />
        </div>
      </header>

      {/* 2. Section Toolbar Subheader (Reference Pattern) */}
      <div className="max-w-7xl mx-auto mt-8 mb-6 pb-3.5 border-b border-amber-900/15 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-800 block">
            Upcoming at HTKY
          </span>
          <h2
            className="text-xl sm:text-2xl font-bold mt-0.5"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            Gather. Celebrate. Belong.
          </h2>
        </div>
        {!isLoading && !isError && communityEvents.length > 0 && (
          <p className="text-xs font-medium text-stone-500">
            Select any flyer to inspect full details or open PDF
          </p>
        )}
      </div>

      {/* 3. Responsive Flyer Grid */}
      <main className="max-w-7xl mx-auto">
        {isLoading ? (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            aria-busy="true"
            aria-label="Loading Community Events"
          >
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-2xl border border-amber-900/15 bg-[#FFFDF9] overflow-hidden shadow-xs animate-pulse"
              >
                <div className="aspect-[4/5] bg-amber-100/50 w-full" />
                <div className="p-4 flex items-center justify-between">
                  <div className="space-y-1.5 w-1/2">
                    <div className="h-2.5 bg-stone-200 rounded w-2/3" />
                    <div className="h-3.5 bg-stone-200 rounded w-full" />
                  </div>
                  <div className="h-4 bg-amber-100 rounded w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="text-center py-14 rounded-2xl border border-red-200 bg-[#FFFDF9] p-8 shadow-xs max-w-xl mx-auto space-y-3"
          >
            <div className="w-11 h-11 rounded-full bg-red-50 border border-red-200 text-[#900000] flex items-center justify-center mx-auto">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2
              className="text-xl font-bold"
              style={{
                color: primaryColor,
                fontFamily: APP_FONTS?.heading,
              }}
            >
              We couldn’t load the flyers
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
              {error?.message ||
                "There was a temporary problem retrieving community events. Please try again."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-2 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider shadow-xs transition-opacity hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : communityEvents.length === 0 ? (
          <div className="text-center py-14 rounded-2xl border border-amber-900/15 bg-[#FFFDF9] p-8 shadow-xs max-w-xl mx-auto space-y-2.5">
            <div className="w-12 h-12 rounded-full bg-[#FEF3C7] border border-amber-300/80 text-[#900000] flex items-center justify-center mx-auto">
              <Calendar className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2
              className="text-xl font-bold"
              style={{
                color: primaryColor,
                fontFamily: APP_FONTS?.heading,
              }}
            >
              New gatherings coming soon
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
              Please check back soon for upcoming cultural programs and
              community announcements.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {communityEvents.map((eventItem) => (
              <CommunityEventCard
                key={eventItem.id}
                eventItem={eventItem}
                onPreview={setSelectedFlyer}
              />
            ))}
          </div>
        )}
      </main>

      {/* 4. Split-View Lightbox Modal (Reference Layout + Heritage Theme) */}
      {selectedFlyer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="community-flyer-modal-title"
          onMouseDown={() => setSelectedFlyer(null)}
          className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onMouseDown={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-2xl border border-amber-200/90 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
          >
            {/* Top Heritage Maroon & Gold Accent Spine */}
            <div
              className="h-1.5 w-full"
              style={{
                background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
              }}
            />

            <button
              type="button"
              onClick={() => setSelectedFlyer(null)}
              aria-label="Close Flyer Preview"
              className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full border border-amber-200/80 bg-white/95 text-stone-600 hover:text-[#900000] hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 max-h-[88vh] overflow-y-auto">
              {/* Left Flyer Image Column */}
              <div className="relative md:col-span-6 bg-[#FAF6F0] border-b md:border-b-0 md:border-r border-amber-900/15 p-4 sm:p-5 flex items-center justify-center">
                <img
                  src={selectedFlyer.imageUrl || FALLBACK_FLYER_IMAGE}
                  alt={selectedFlyer.title}
                  className="max-h-[68vh] w-auto object-contain rounded-xl border border-amber-900/10 shadow-sm bg-white"
                />
                {selectedFlyer.dateLabel && (
                  <span className="absolute top-6 left-6 px-2.5 py-1 rounded-md bg-[#FFFDF9]/95 border border-amber-300/80 text-[10px] font-extrabold uppercase tracking-wider text-stone-900 shadow-xs">
                    {selectedFlyer.dateLabel}
                  </span>
                )}
              </div>

              {/* Right Details & Open PDF CTA Column */}
              <div className="md:col-span-6 p-6 sm:p-7 flex flex-col justify-center">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-800">
                  {selectedFlyer.category || "Community Event"}
                </span>

                <h2
                  id="community-flyer-modal-title"
                  className="mt-1.5 text-2xl sm:text-3xl font-bold leading-tight"
                  style={{
                    color: primaryColor,
                    fontFamily: APP_FONTS?.heading,
                  }}
                >
                  {selectedFlyer.title}
                </h2>

                {selectedFlyer.dateLabel && (
                  <div
                    className="mt-3 inline-flex items-center gap-2 text-xs sm:text-sm font-bold"
                    style={{ color: primaryColor }}
                  >
                    <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{selectedFlyer.dateLabel}</span>
                  </div>
                )}

                <p className="mt-3 text-xs sm:text-sm text-stone-600 leading-relaxed">
                  {selectedFlyer.description ||
                    "Join the HTKY community for a meaningful program of tradition, fellowship, and celebration. Everyone is welcome."}
                </p>

                {selectedFlyer.pdfUrl && (
                  <div className="mt-6">
                    <a
                      href={selectedFlyer.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-md transition-all hover:opacity-95 active:scale-[0.99]"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <FileText className="w-4 h-4" aria-hidden="true" />
                      <span>Open PDF</span>
                      <ExternalLink
                        className="w-3.5 h-3.5"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default CommunityEvents;
