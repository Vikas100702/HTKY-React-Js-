import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionErrorBoundary } from "@/components/common/ErrorBoundary";
import { ToastContainer } from "@/components/common/ToastContainer";
import { APP_COLORS } from "@/constants/appColors";
import { APP_FONTS, APP_STRINGS } from "@/constants/appTheme";
import headerBg from "@/assets/header-bg.png";

const HEADER_BACKDROP_STYLE = Object.freeze({
  backgroundImage: `url(${headerBg})`,
  backgroundColor: APP_COLORS.canvas,
});

const HEADER_OVERLAY_STYLE = Object.freeze({
  background:
    "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(255,251,235,0.92) 100%)",
});

/**
 * Pure presentational Suspense fallback while lazy route modules load.
 */
const OutletLoadingFallback = () => {
  return (
    <div
      role="status"
      aria-label="Loading page content"
      className="flex min-h-[55vh] w-full flex-col items-center justify-center gap-3 px-4 py-12"
      style={{ backgroundColor: APP_COLORS.canvas, fontFamily: APP_FONTS.body }}
    >
      <div
        className="h-10 w-10 rounded-full border-4 animate-spin"
        style={{
          borderColor: APP_COLORS.primary,
          borderTopColor: "transparent",
        }}
      />
      <p
        className="text-xs font-bold uppercase tracking-[0.16em]"
        style={{ color: APP_COLORS.primary }}
      >
        Loading {APP_STRINGS.schoolShortName} Content...
      </p>
    </div>
  );
};

/**
 * Persistent SPA shell mounting Header, Navbar, dynamic route outlet, Footer,
 * and ToastContainer once across navigation transitions.
 */
export const MainLayout = ({ children }) => {
  const location = useLocation();

  return (
    <div
      className="min-h-screen flex flex-col antialiased selection:bg-[#900000] selection:text-white transition-colors duration-200"
      style={{
        backgroundColor: APP_COLORS.canvas,
        color: APP_COLORS.textPrimary,
        fontFamily: APP_FONTS.body,
      }}
    >
      {/* Scrollable Heritage Ivory Header Backdrop */}
      <div className="w-full bg-repeat bg-center" style={HEADER_BACKDROP_STYLE}>
        <div
          className="w-full backdrop-blur-[1.5px]"
          style={HEADER_OVERLAY_STYLE}
        >
          <Header />
        </div>
      </div>

      {/* Sticky Floating Pill Navbar */}
      <Navbar />

      {/* Dynamic Route Outlet with Isolated Error & Suspense Boundaries */}
      <main className="flex-1 w-full">
        <SectionErrorBoundary
          sectionName="MainRouteOutlet"
          resetKey={location.key}
        >
          <Suspense fallback={<OutletLoadingFallback />}>
            {children ?? <Outlet />}
          </Suspense>
        </SectionErrorBoundary>
      </main>

      <Footer />
      <ToastContainer />
    </div>
  );
};
