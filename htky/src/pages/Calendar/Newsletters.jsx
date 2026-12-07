import { useEffect, useState } from "react";
import {
  FileText,
  ExternalLink,
  Eye,
  X,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import {
  useGetYearNewsletters,
  NEWSLETTER_MONTHS,
  NEWSLETTER_QUARTERS,
} from "../../hooks/queries/Calendar/useGetNewsletters";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

const YearNewsletterTable = ({ year, onPreviewFlyer }) => {
  const { data, isLoading, isError, refetch } = useGetYearNewsletters(year);
  const monthlyMap = data?.monthlyMap || {};
  const quarterlyMap = data?.quarterlyMap || {};

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  return (
    <section
      aria-labelledby={`newsletter-year-${year}`}
      className="rounded-2xl border border-amber-900/15 bg-[#FFFDF9] shadow-[0_8px_28px_-10px_rgba(126,0,0,0.12)] overflow-hidden"
    >
      {/* Mobile / Tablet Year Section Strip */}
      <div
        id={`newsletter-year-${year}`}
        className="sm:hidden px-4 py-2.5 bg-[#FAF6F0] border-b border-amber-900/15 flex items-center justify-between"
      >
        <span
          className="text-sm font-extrabold uppercase tracking-wider"
          style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
        >
          {year} Archive
        </span>
        <span className="text-[11px] font-semibold text-amber-800">
          Monthly & Quarterly
        </span>
      </div>

      {/* Error Banner if a specific year failed */}
      {isError && (
        <div
          role="alert"
          className="px-5 py-3.5 bg-red-50/90 border-b border-red-200 flex flex-wrap items-center justify-between gap-3 text-xs text-red-900"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-red-100 text-[#900000] font-extrabold flex items-center justify-center shrink-0">
              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <div>
              <strong className="font-bold block">
                Unable to load {year} flyers.
              </strong>
              <span className="text-red-700/90">
                The remaining archive is still available. Try refreshing for the
                latest editions.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider shadow-2xs transition-opacity hover:opacity-95 cursor-pointer"
            style={{ backgroundColor: primaryColor }}
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-center">
          <thead>
            <tr
              className="text-white text-xs sm:text-[13px] uppercase tracking-wider border-b-2"
              style={{
                background: `linear-gradient(90deg, ${primaryColor} 0%, #5C0000 50%, ${primaryColor} 100%)`,
                borderColor: secondaryColor,
                fontFamily: APP_FONTS?.heading,
              }}
            >
              <th
                scope="col"
                className="py-3.5 px-4 font-bold border-r border-amber-300/20 w-[22%]"
              >
                Year
              </th>
              <th
                scope="col"
                className="py-3.5 px-4 font-bold border-r border-amber-300/20 w-[22%]"
              >
                Month
              </th>
              <th
                scope="col"
                className="py-3.5 px-4 font-bold border-r border-amber-300/20 w-[28%]"
              >
                Monthly Flyers
              </th>
              <th scope="col" className="py-3.5 px-4 font-bold w-[28%]">
                Quarterly Newsletters
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-amber-900/10 text-xs sm:text-sm">
            {NEWSLETTER_MONTHS.map((monthMeta, rowIdx) => {
              const flyer = monthlyMap[monthMeta.index] || null;
              const isQuarterStart = monthMeta.index % 3 === 0;
              const quarterMeta =
                NEWSLETTER_QUARTERS[monthMeta.quarterIndex] || null;
              const quarterlyItem =
                quarterlyMap[monthMeta.quarterIndex] || null;

              return (
                <tr
                  key={`${year}-${monthMeta.shortName}`}
                  className="hover:bg-[#FEF3C7]/35 transition-colors"
                >
                  {/* Column 1: Year (Row-spanned across all 12 months) */}
                  {rowIdx === 0 && (
                    <th
                      scope="rowgroup"
                      rowSpan={12}
                      className="py-6 px-4 font-extrabold text-2xl sm:text-3xl bg-gradient-to-b from-[#FAF6F0] via-[#FFFDF9] to-[#FAF6F0] border-r border-amber-900/15 align-middle"
                      style={{
                        color: primaryColor,
                        fontFamily: APP_FONTS?.heading,
                      }}
                    >
                      <span>{year}</span>
                      <span className="block mt-1 text-[10px] font-sans font-extrabold uppercase tracking-[0.16em] text-amber-800/80">
                        Archive
                      </span>
                    </th>
                  )}

                  {/* Column 2: Month Name */}
                  <th
                    scope="row"
                    className="py-3 px-4 font-bold text-stone-800 border-r border-amber-900/10"
                  >
                    <span className="hidden sm:inline">
                      {monthMeta.fullName}
                    </span>
                    <span className="sm:hidden">{monthMeta.shortName}</span>
                  </th>

                  {/* Column 3: Monthly Flyer Link */}
                  <td className="py-3 px-4 border-r border-amber-900/10">
                    {isLoading ? (
                      <div className="h-4 w-24 bg-amber-100/70 rounded-full animate-pulse mx-auto" />
                    ) : flyer?.targetUrl ? (
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <a
                          href={flyer.targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${monthMeta.fullName} ${year} Flyer PDF in new tab`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold text-[#900000] hover:bg-[#FEF3C7]/70 hover:text-[#690000] transition-colors"
                        >
                          <FileText
                            className="w-3.5 h-3.5 shrink-0 text-amber-700"
                            aria-hidden="true"
                          />
                          <span>{monthMeta.fullName} Flyer</span>
                          <ExternalLink
                            className="w-3 h-3 opacity-75 shrink-0"
                            aria-hidden="true"
                          />
                        </a>

                        {flyer.previewUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              onPreviewFlyer({
                                ...flyer,
                                displayTitle: `${monthMeta.fullName} ${year}`,
                                periodLabel: `Monthly Flyer · ${monthMeta.fullName} ${year}`,
                              })
                            }
                            title={`Preview ${monthMeta.fullName} ${year} Flyer`}
                            aria-label={`Preview ${monthMeta.fullName} ${year} Flyer`}
                            className="p-1.5 rounded-lg border border-amber-900/15 bg-white text-stone-600 hover:text-[#900000] hover:border-amber-400 hover:bg-amber-50 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    ) : (
                      <span
                        className="text-stone-300 font-semibold select-none"
                        aria-label="Not available"
                      >
                        —
                      </span>
                    )}
                  </td>

                  {/* Column 4: Quarterly Newsletters (Row-spanned every 3 months) */}
                  {isQuarterStart && quarterMeta && (
                    <td
                      rowSpan={3}
                      className="py-3 px-4 align-middle bg-[#FFFDF9]"
                    >
                      {isLoading ? (
                        <div className="h-4 w-28 bg-amber-100/70 rounded-full animate-pulse mx-auto" />
                      ) : quarterlyItem?.targetUrl ? (
                        <a
                          href={quarterlyItem.targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${quarterMeta.label} ${year} Quarterly Newsletter PDF in new tab`}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-300/70 bg-[#FEF3C7]/60 hover:bg-[#FEF3C7] font-bold text-[#900000] transition-colors"
                        >
                          <FileText
                            className="w-3.5 h-3.5 shrink-0 text-amber-800"
                            aria-hidden="true"
                          />
                          <span>{quarterMeta.label}</span>
                          <ExternalLink
                            className="w-3 h-3 opacity-75 shrink-0"
                            aria-hidden="true"
                          />
                        </a>
                      ) : (
                        <span
                          className="text-stone-300 font-semibold select-none"
                          aria-label="Not available"
                        >
                          —
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export const Newsletters = () => {
  const currentYear = new Date().getFullYear();
  const displayYears = [currentYear, currentYear - 1];

  const [previewFlyer, setPreviewFlyer] = useState(null);

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  // Escape key listener for flyer preview modal with strict cleanup
  useEffect(() => {
    if (!previewFlyer) return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setPreviewFlyer(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [previewFlyer]);

  return (
    <section
      className="w-full min-h-screen py-8 sm:py-10 px-4 sm:px-6 lg:px-8 pb-20 text-stone-900 antialiased selection:bg-[#FEF3C7] selection:text-[#900000]"
      style={{
        background:
          "linear-gradient(180deg, #F7EFE4 0%, #FBF7F0 45%, #F6EDE0 100%)",
        fontFamily: APP_FONTS?.body,
      }}
      aria-labelledby="newsletters-page-heading"
    >
      {/* 1. Reference-Inspired Heritage Page Header */}
      <header className="max-w-6xl mx-auto text-center">
        <span
          className="inline-block text-[11px] font-extrabold uppercase tracking-[0.18em] mb-2"
          style={{ color: "#855300" }}
        >
          Temple Publications
        </span>
        <h1
          id="newsletters-page-heading"
          className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight"
          style={{
            color: primaryColor,
            fontFamily: APP_FONTS?.heading,
          }}
        >
          Monthly Flyers & Newsletters
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 mt-2.5 font-medium max-w-2xl mx-auto">
          Tap any active month or quarterly edition to open the official temple
          PDF flyer.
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

      {/* 2. Archive Section Subheader (Reference Pattern) */}
      <div className="max-w-6xl mx-auto mt-8 mb-5 pb-3.5 border-b border-amber-900/15 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-800 block">
            Publication archive
          </span>
          <h2
            className="text-xl sm:text-2xl font-bold mt-0.5"
            style={{
              color: primaryColor,
              fontFamily: APP_FONTS?.heading,
            }}
          >
            Browse by year
          </h2>
        </div>
        <p className="text-xs font-medium text-stone-500">
          PDF files open in a new browser tab.
        </p>
      </div>

      {/* 3. Stacked Year Matrices (Current Year & Previous Year) */}
      <main className="max-w-6xl mx-auto space-y-8">
        {displayYears.map((yr) => (
          <YearNewsletterTable
            key={yr}
            year={yr}
            onPreviewFlyer={setPreviewFlyer}
          />
        ))}
      </main>

      {/* 4. Split-View Flyer Preview Modal (Reference Layout + Heritage Theme) */}
      {previewFlyer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="newsletter-preview-modal-title"
          onMouseDown={() => setPreviewFlyer(null)}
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
              onClick={() => setPreviewFlyer(null)}
              aria-label="Close Flyer Preview"
              className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full border border-amber-200/80 bg-white/95 text-stone-600 hover:text-[#900000] hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 max-h-[88vh] overflow-y-auto">
              {/* Left Flyer Image Column */}
              <div className="md:col-span-6 bg-[#FAF6F0] border-b md:border-b-0 md:border-r border-amber-900/15 p-4 sm:p-5 flex items-center justify-center">
                <img
                  src={previewFlyer.previewUrl}
                  alt={previewFlyer.displayTitle || previewFlyer.title}
                  className="max-h-[68vh] w-auto object-contain rounded-xl border border-amber-900/10 shadow-sm bg-white"
                />
              </div>

              {/* Right Details & Open PDF Action Column */}
              <div className="md:col-span-6 p-6 sm:p-7 flex flex-col justify-center">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-800">
                  {previewFlyer.periodLabel || "Monthly Flyer"}
                </span>

                <h2
                  id="newsletter-preview-modal-title"
                  className="mt-1.5 text-2xl sm:text-3xl font-bold leading-tight"
                  style={{
                    color: primaryColor,
                    fontFamily: APP_FONTS?.heading,
                  }}
                >
                  {previewFlyer.displayTitle || previewFlyer.title}
                </h2>

                <p className="mt-3 text-xs sm:text-sm text-stone-600 leading-relaxed">
                  A preview of this edition’s worship schedule, celebrations,
                  classes, and temple community announcements.
                </p>

                {previewFlyer.pdfUrl && (
                  <div className="mt-6">
                    <a
                      href={previewFlyer.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-md transition-all hover:opacity-95 active:scale-[0.99]"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <FileText className="w-4 h-4" aria-hidden="true" />
                      <span>Open PDF</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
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

export default Newsletters;