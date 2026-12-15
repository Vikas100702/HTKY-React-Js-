import { Suspense, useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/MainLayout";
import { SectionErrorBoundary } from "@/components/common/ErrorBoundary";
import { HomePage } from "@/pages/Home/HomePage";
import { ROUTES } from "@/constants/routes";
import { APP_COLORS } from "@/constants/appColors";
import { APP_FONTS } from "@/constants/appTheme";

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
      Loading Content...
    </p>
  </div>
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
              <Route path={ROUTES.HOME} element={<HomePage />} />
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
