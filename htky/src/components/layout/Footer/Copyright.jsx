import { useGetFooterSettings } from "../../../hooks/queries/Footer/useGetFooterSettings";
import { APP_COLORS } from "../../../constants/appColors";
import { APP_FONTS } from "../../../constants/appTheme";

export const Copyright = () => {
  const {
    data: footerData,
    isLoading,
    isError,
    refetch,
  } = useGetFooterSettings();

  if (isLoading) {
    return (
      <section
        aria-busy="true"
        aria-label="Loading Copyright and Disclaimer"
        className="w-full min-h-[60vh] bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] py-10 sm:py-14 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-4xl mx-auto rounded-2xl border border-amber-200/80 bg-white/90 p-6 sm:p-10 shadow-sm animate-pulse">
          <div className="h-8 bg-amber-100/70 rounded-lg w-56 mb-3" />
          <div className="h-1 bg-amber-200/70 rounded w-24 mb-8" />
          <div className="space-y-3">
            <div className="h-4 bg-stone-200/80 rounded w-full" />
            <div className="h-4 bg-stone-200/80 rounded w-11/12" />
            <div className="h-4 bg-stone-200/80 rounded w-full" />
            <div className="h-4 bg-stone-200/80 rounded w-4/5" />
          </div>
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section
        aria-label="Copyright and Disclaimer Error"
        className="w-full min-h-[50vh] bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center"
      >
        <div className="max-w-md w-full rounded-2xl border border-red-200 bg-white p-6 sm:p-8 text-center shadow-sm">
          <h1
            className="text-xl font-bold mb-2"
            style={{ color: APP_COLORS.primary, fontFamily: APP_FONTS.heading }}
          >
            Unable to Load Copyright Information
          </h1>
          <p className="text-sm text-stone-600 mb-5">
            Please check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            style={{ backgroundColor: APP_COLORS.primary }}
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="copyright-page-heading"
      className="w-full min-h-[60vh] bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] py-10 sm:py-14 px-4 sm:px-6 lg:px-8"
      style={{ fontFamily: APP_FONTS.body }}
    >
      <article className="max-w-4xl mx-auto overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-sm">
        {/* Top Heritage Maroon & Saffron Gold Accent Spine */}
        <div
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 50%, ${APP_COLORS.primary} 100%)`,
          }}
        />

        <div className="p-6 sm:p-10 md:p-12">
          <header className="mb-8 pb-5 border-b border-amber-200/70">
            <h1
              id="copyright-page-heading"
              className="text-2xl sm:text-3xl font-extrabold uppercase tracking-wide"
              style={{
                color: APP_COLORS.primary,
                fontFamily: APP_FONTS.heading,
              }}
            >
              Copyright & Disclaimer
            </h1>
            <div
              className="mt-2.5 h-1 w-20 rounded-full"
              style={{ backgroundColor: APP_COLORS.secondary }}
            />
          </header>

          {/* Direct sanitized HTML rendering from API */}
          <div
            className="prose prose-sm sm:prose-base max-w-none text-stone-700 leading-relaxed space-y-4 [&_strong]:text-stone-900 [&_strong]:font-bold [&_a]:text-[#900000] [&_a]:underline [&_a]:font-medium hover:[&_a]:opacity-80"
            dangerouslySetInnerHTML={{
              __html:
                footerData?.copyright ||
                "<p>Copyright information is currently unavailable.</p>",
            }}
          />
        </div>
      </article>
    </section>
  );
};
