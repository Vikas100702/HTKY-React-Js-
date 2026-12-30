import { lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/MainLayout";
import { SectionErrorBoundary } from "@/components/common/ErrorBoundary";
import { HomePage } from "@/pages/Home/HomePage";
import { ROUTES } from "./constants/routes";
import { APP_COLORS } from "@/constants/appColors";
import { APP_ELEVATION, APP_FONTS, APP_STRINGS } from "@/constants/appTheme";
import AuthGuard from "./components/auth/AuthGuard";

// GALLERY PAGES
const GalleryPage = lazy(() =>
  import("@/pages/Gallery/GalleryPage").then((m) => ({
    default: m.GalleryPage,
  })),
);

const GalleryDetailPage = lazy(() =>
  import("@/pages/Gallery/GalleryDetailPage").then((m) => ({
    default: m.GalleryDetailPage,
  })),
);

// Events Pages
const EventsPage = lazy(() =>
  import("@/pages/Events/EventsPage").then((m) => ({
    default: m.EventsPage,
  })),
);

// Class Registration Page
const ClassRegistrationPage = lazy(() =>
  import("./pages/ClassRegistration/ClassRegistrationPage").then((m) => ({
    default: m.ClassRegistrationPage,
  })),
);

// About Hsky Pages
const HskyTeamPage = lazy(() =>
  import("./pages/About/HskyTeamPage").then((m) => ({
    default: m.HskyTeamPage,
  })),
);

const ParentGuidelinesPage = lazy(() =>
  import("./pages/About/ParentGuidelinesPage").then((m) => ({
    default: m.ParentGuidelinesPage,
  })),
);

const SchoolCalendarPage = lazy(() =>
  import("./pages/About/SchoolCalendarPage").then((m) => ({
    default: m.SchoolCalendarPage,
  })),
);

const SchoolBookPage = lazy(() =>
  import("./pages/About/SchoolBookPage").then((m) => ({
    default: m.SchoolBookPage,
  })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 15 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error?.isCanceled) {
          return false;
        }
        if (error?.status >= 400 && error?.status < 500) {
          return false;
        }
        return failureCount < 1;
      },
    },
    mutations: {
      retry: false,
    },
  },
});

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};

const RouteLoadingFallback = () => (
  <div
    role="status"
    aria-label="Loading page content"
    className="min-h-[60vh] w-full flex flex-col items-center justify-center gap-3 px-4 py-12"
    style={{ backgroundColor: APP_COLORS.canvas, fontFamily: APP_FONTS.body }}
  >
    <div
      className="h-9 w-9 rounded-full border-4 animate-spin"
      style={{
        borderColor: APP_COLORS.primary,
        borderTopColor: "transparent",
      }}
    />
    <p
      className="text-xs font-bold uppercase tracking-wider"
      style={{ color: APP_COLORS.primary, fontFamily: APP_FONTS.body }}
    >
      Loading {APP_STRINGS.schoolShortName} Content...
    </p>
  </div>
);

const NotFoundFallback = () => (
  <section
    className="w-full min-h-[60vh] flex flex-col items-center justify-center px-4 py-12 text-center"
    style={{ backgroundColor: APP_COLORS.canvas, fontFamily: APP_FONTS.body }}
  >
    <h1
      className="text-2xl sm:text-3xl font-bold"
      style={{ color: APP_COLORS.primary, fontFamily: APP_FONTS.heading }}
    >
      404 - Page Not Found
    </h1>
    <p className="mt-2 text-sm text-stone-600 max-w-md">
      The page you requested could not be found on {APP_STRINGS.schoolName}.
    </p>
    <Link
      to={ROUTES.HOME}
      className={`mt-5 inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-opacity hover:opacity-95 ${APP_ELEVATION.focusRingClass}`}
      style={{ backgroundColor: APP_COLORS.primary }}
    >
      Return to Home
    </Link>
  </section>
);

const AppRoutes = () => {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <SectionErrorBoundary sectionName="AppRouteTree" resetKey={location.key}>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route element={<MainLayout />}>
              {/* HOME PAGE ROUTE */}
              <Route path={ROUTES.HOME} element={<HomePage />} />

              {/* GALLERY ROUTES */}
              <Route
                path={ROUTES.GALLERY}
                element={
                  <SectionErrorBoundary
                    sectionName="GalleryPage"
                    resetKey={location.key}
                  >
                    <GalleryPage />
                  </SectionErrorBoundary>
                }
              />
              <Route
                path={ROUTES.GALLERY_DETAIL}
                element={
                  <SectionErrorBoundary
                    sectionName="GalleryDetailPage"
                    resetKey={location.key}
                  >
                    <GalleryDetailPage />
                  </SectionErrorBoundary>
                }
              />

              {/* EVENT ROUTES */}
              <Route
                path={ROUTES.EVENTS}
                element={
                  <SectionErrorBoundary
                    sectionName="EventsPage"
                    resetKey={location.key}
                  >
                    <EventsPage />
                  </SectionErrorBoundary>
                }
              />

              {/* ABOUT HSKY ROUTES */}
              <Route
                path={ROUTES.HSKY_TEAM}
                element={
                  <SectionErrorBoundary sectionName="HskyTeam">
                    <HskyTeamPage />
                  </SectionErrorBoundary>
                }
              />
              <Route
                path={ROUTES.PARENT_GUIDELINES}
                element={
                  <SectionErrorBoundary sectionName="ParentGuidelines">
                    <ParentGuidelinesPage />
                  </SectionErrorBoundary>
                }
              />
              <Route
                path={ROUTES.SCHOOL_CALENDAR}
                element={
                  <SectionErrorBoundary sectionName="SchoolCalendar">
                    <SchoolCalendarPage />
                  </SectionErrorBoundary>
                }
              />
              <Route
                path={ROUTES.SCHOOL_BOOK}
                element={
                  <AuthGuard>
                    <SectionErrorBoundary sectionName="SchoolBook">
                      <SchoolBookPage />
                    </SectionErrorBoundary>
                  </AuthGuard>
                }
              />

              {/* CLASS REGISTRATION ROUTES */}
              <Route
                path={ROUTES.CLASS_REGISTRATION}
                element={
                  <SectionErrorBoundary sectionName="ClassRegistration">
                    <ClassRegistrationPage />
                  </SectionErrorBoundary>
                }
              />
              <Route
                path={ROUTES.CLASS_REGISTRATION_BASE}
                element={
                  <SectionErrorBoundary sectionName="ClassRegistration">
                    <ClassRegistrationPage />
                  </SectionErrorBoundary>
                }
              />
              <Route path="/404" element={<NotFoundFallback />} />
              <Route
                path={ROUTES.NOT_FOUND}
                element={<Navigate to={ROUTES.HOME} replace />}
              />
            </Route>
          </Routes>
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
};

/**
 * Top-level HSKY application provider wrapper.
 */
export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
