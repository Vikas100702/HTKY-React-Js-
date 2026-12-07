import { lazy, Suspense } from "react";
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
  useRouteError,
  useNavigate,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MainLayout } from "./components/layout/MainLayout";
import { AuthGuard } from "./components/auth/AuthGuard";
import { APP_COLORS } from "./constants/appColors";
import { APP_FONTS } from "./constants/appTheme";
import { ROUTES, toRelativeRoute, toChildRoute } from "./constants/routes";
import { ErrorBoundary } from "./components/shared/ErrorBoundary";
import { AccountLayout } from "./components/layout/AccountLayout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

const GlobalErrorFallback = () => {
  const error = useRouteError();

  const errorTelemetry = {
    timestamp: new Date().toISOString(),
    module: "HTKY_ROUTER_ERROR_BOUNDARY",
    message:
      error?.message || error?.statusText || "Chunk loading or render failure",
    status: error?.status || 500,
    stack: error?.stack || null,
    url: typeof window !== "undefined" ? window.location.href : "unknown",
  };

  console.error("[HTKY_APM][ROUTE_CRASH]", errorTelemetry);

  return (
    <div
      className="w-full min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[#faf8f5]"
      style={{ fontFamily: APP_FONTS.body }}
    >
      <div className="w-16 h-16 rounded-full bg-red-50 text-[#900000] border border-red-200 flex items-center justify-center text-2xl font-serif font-bold mb-4 shadow-sm">
        ॐ
      </div>
      <h1
        className="text-2xl sm:text-3xl font-serif font-bold mb-3"
        style={{ color: APP_COLORS.primary }}
      >
        Page Failed to Load
      </h1>
      <p
        className="text-sm max-w-md mb-6 leading-relaxed"
        style={{ color: APP_COLORS.textSecondary || "#666" }}
      >
        We encountered a temporary issue displaying this section. Temple
        administrators have been alerted.
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 rounded-xl border border-gray-300 font-bold text-xs text-gray-700 bg-white hover:bg-gray-50 transition-colors shadow-xs cursor-pointer"
        >
          Reload Page
        </button>
        <a
          href={ROUTES.home}
          className="px-6 py-2.5 rounded-xl font-bold text-xs text-white shadow-sm transition-opacity hover:opacity-90"
          style={{
            backgroundColor: APP_COLORS.primary,
            color: APP_COLORS.textInverse,
          }}
        >
          Return to Home
        </a>
      </div>
    </div>
  );
};

const RouteSuspenseFallback = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full animate-pulse space-y-6">
    <div className="h-8 bg-gray-200 rounded-lg w-48 mx-auto" />
    <div className="h-10 bg-gray-200 rounded-full w-3/4 mx-auto" />
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
      {[1, 2, 3].map((n) => (
        <div key={n} className="h-72 bg-gray-200 rounded-2xl" />
      ))}
    </div>
  </div>
);

const NotFoundFallback = () => (
  <div
    className="w-full h-[60vh] flex flex-col items-center justify-center font-serif font-bold text-xl sm:text-2xl text-center px-4"
    style={{ color: APP_COLORS.primary }}
  >
    <span>404 - Page Not Found</span>
    <a
      href={ROUTES.home}
      className="mt-4 text-xs font-sans font-bold underline text-amber-700 hover:text-amber-900"
    >
      Return to Home
    </a>
  </div>
);

// LAZY LOADED ROUTE IMPORTS
const HomePage = lazy(() =>
  import("./pages/Home").catch(() => ({
    default: () => <div>Home Module Failed to Load</div>,
  })),
);

const EventDetailsPage = lazy(() =>
  import("./pages/Events/EventDetails").then((m) => ({
    default: m.EventDetails,
  })),
);

const MakePaymentPage = lazy(() =>
  import("./pages/MakePayment/MakePaymentPage").then((m) => ({
    default: m.MakePaymentPage,
  })),
);

const DashboardPage = lazy(() =>
  import("./pages/Dashboard/Dashboard").then((m) => ({ default: m.Dashboard })),
);

const MyPujaBookingsPage = lazy(() =>
  import("./pages/Dashboard/MyPujaBookings").then((m) => ({
    default: m.MyPujaBookings,
  })),
);

const MyDonationsPage = lazy(() =>
  import("./pages/Dashboard/MyDonations").then((m) => ({
    default: m.MyDonations,
  })),
);

const MySponsorsPage = lazy(() =>
  import("./pages/Dashboard/MySponsors").then((m) => ({
    default: m.MySponsors,
  })),
);

const MyPaymentsPage = lazy(() =>
  import("./pages/Dashboard/MyPayments").then((m) => ({
    default: m.MyPayments,
  })),
);

const MyRecurringDonations = lazy(() =>
  import("./pages/Dashboard/MyRecurringDonations").then((m) => ({
    default: m.MyRecurringDonations,
  })),
);

const YearlyTaxLetterRouteModal = lazy(() =>
  import("./components/dashboard/YearlyTaxLetterModal").then((m) => {
    const ModalComp = m.YearlyTaxLetterModal;
    return {
      default: function YearlyTaxLetterRouteWrapper() {
        const navigate = useNavigate();
        return (
          <>
            <Suspense fallback={<RouteSuspenseFallback />}>
              <DashboardPage />
            </Suspense>
            <ModalComp
              isOpen={true}
              onClose={() =>
                navigate(ROUTES.accountDashboard, { replace: true })
              }
            />
          </>
        );
      },
    };
  }),
);

const PaymentReceiptViewPage = lazy(() =>
  import("./pages/Dashboard/PaymentReceiptView").then((m) => ({
    default: m.PaymentReceiptView,
  })),
);

const UserProfilePage = lazy(() =>
  import("./pages/Auth/UserProfile").then((m) => ({ default: m.UserProfile })),
);

const MembershipPage = lazy(() =>
  import("./pages/Membership/MembershipPage").then((m) => ({
    default: m.MembershipPage,
  })),
);

const ServicesPage = lazy(() =>
  import("./pages/Services/Services").then((m) => ({
    default: m.Services,
  })),
);

const SponsorshipsPage = lazy(() =>
  import("./pages/Sponsorships/Sponsorships").then((m) => ({
    default: m.Sponsorships,
  })),
);

const SponsorshipsCategoryPage = lazy(() =>
  import("./pages/Sponsorships/SponsorshipCategoryServices").then((m) => ({
    default: m.SponsorshipCategoryServices,
  })),
);

const FacilitiesPage = lazy(() =>
  import("./pages/Facilities/FacilitiesPage").then((m) => ({
    default: m.FacilitiesPage,
  })),
);

const CalendarPage = lazy(() =>
  import("./pages/Calendar/CalendarPage").then((m) => ({
    default: m.CalendarPage,
  })),
);

const CommunityEventsPage = lazy(() =>
  import("./pages/Calendar/CommunityEvents").then((m) => ({
    default: m.CommunityEvents,
  })),
);

const NewslettersPage = lazy(() =>
  import("./pages/Calendar/Newsletters").then((m) => ({
    default: m.Newsletters,
  })),
);

const GeneralDonationPage = lazy(() =>
  import("./pages/Donations/GeneralDonation").then((m) => ({
    default: m.GeneralDonation,
  })),
);

const RecurringDonationPage = lazy(() =>
  import("./pages/Donations/RecurringDonation").then((m) => ({
    default: m.RecurringDonation,
  })),
);

const RecurringDonationCheckoutPage = lazy(() =>
  import("./pages/Donations/RecurringDonationCheckout").then((m) => ({
    default: m.RecurringDonationCheckout,
  })),
);

const CartPage = lazy(() =>
  import("./pages/Checkout/Checkout").then((m) => ({
    default: m.CartPage,
  })),
);

const CheckoutPage = lazy(() =>
  import("./pages/Checkout/Checkout").then((m) => ({
    default: m.Checkout,
  })),
);

const PaymentSuccessPage = lazy(() =>
  import("./pages/Checkout/PaymentSuccess").then((m) => ({
    default: m.PaymentSuccess,
  })),
);

const AllClassesPage = lazy(() =>
  import("./pages/Education/AllClasses").then((m) => ({
    default: m.AllClasses,
  })),
);

const VolunteerSignupPage = lazy(() =>
  import("./pages/Seva/VolunteerSignUp").then((m) => ({
    default: m.VolunteerSignUp,
  })),
);

const SeniorProgramPage = lazy(() =>
  import("./pages/Seva/SeniorProgram").then((m) => ({
    default: m.SeniorProgram,
  })),
);

const GriefSupportPage = lazy(() =>
  import("./pages/Seva/GriefSupport").then((m) => ({
    default: m.GriefSupport,
  })),
);

const LostFoundPage = lazy(() =>
  import("./pages/Seva/LostFound").then((m) => ({
    default: m.LostFound,
  })),
);

const AboutTemplePage = lazy(() =>
  import("./pages/About/AboutTemple").then((m) => ({ default: m.AboutTemple })),
);

const AboutDeityPage = lazy(() =>
  import("./pages/About/AboutDeity").then((m) => ({ default: m.AboutDeity })),
);

const AboutPriestPage = lazy(() =>
  import("./pages/About/AboutPriest").then((m) => ({ default: m.AboutPriest })),
);

const AboutLandDonorPage = lazy(() =>
  import("./pages/About/AboutLandDonors").then((m) => ({
    default: m.AboutLandDonors,
  })),
);

const AboutBoardCommitteePage = lazy(() =>
  import("./pages/About/AboutBoardCommittee").then((m) => ({
    default: m.AboutBoardCommittee,
  })),
);

const AboutEtiquetteVisitsPage = lazy(() =>
  import("./pages/About/AboutEtiquetteVisits").then((m) => ({
    default: m.AboutEtiquetteVisit,
  })),
);

const AboutJainSanghPage = lazy(() =>
  import("./pages/About/AboutJainSangh").then((m) => ({
    default: m.AboutJainSangh,
  })),
);

const AboutShirdiSaiSatsangPage = lazy(() =>
  import("./pages/About/AboutShirdiSaiSatsang").then((m) => ({
    default: m.AboutShirdiSaiSatsang,
  })),
);

const GalleryPage = lazy(() =>
  import("./pages/Gallery/GalleryPage").then((m) => ({
    default: m.GalleryPage,
  })),
);

const GalleryDetailPage = lazy(() =>
  import("./pages/Gallery/GalleryDetailPage").then((m) => ({
    default: m.GalleryDetailPage,
  })),
);

// Policy Pages

const PrivacyPolicyPage = lazy(() =>
  import("./components/layout/Footer/PrivacyPolicy").then((m) => ({
    default: m.PrivacyPolicy,
  })),
);

const TermsOfUsePage = lazy(() =>
  import("./components/layout/Footer/TermsOfUse").then((m) => ({
    default: m.TermsOfUse,
  })),
);

const SecurityPage = lazy(() =>
  import("./components/layout/Footer/Security").then((m) => ({
    default: m.Security,
  })),
);

const CopyrightPage = lazy(() =>
  import("./components/layout/Footer/Copyright").then((m) => ({
    default: m.Copyright,
  })),
);

// Contact Us Page
const ContactUsPage = lazy(() =>
  import("./components/layout/Footer/ContactUs").then((m) => ({
    default: m.ContactUs,
  })),
);

// ROUTER CONFIGURATION (100% Powered by ROUTES)
const router = createBrowserRouter([
  {
    path: ROUTES.home,
    element: <MainLayout />,
    errorElement: <GlobalErrorFallback />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<RouteSuspenseFallback />}>
            <HomePage />
          </Suspense>
        ),
      },

      // Events Details Page
      {
        path: toRelativeRoute(ROUTES.eventDetails),
        element: (
          <ErrorBoundary name="EventDetailsPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <EventDetailsPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Make a Payment Page
      {
        path: toRelativeRoute(ROUTES.makePayment),
        element: (
          <ErrorBoundary name="MakePaymentPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <MakePaymentPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // General Donation Page Route
      {
        path: toRelativeRoute(ROUTES.generalDonations),
        element: (
          <Suspense fallback={<RouteSuspenseFallback />}>
            <GeneralDonationPage />
          </Suspense>
        ),
      },

      // Recurring Donation Page Route
      {
        path: toRelativeRoute(ROUTES.recurringDonations),
        element: (
          <ErrorBoundary name="RecurringDonationPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <RecurringDonationPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Dedicated Recurring Donation Checkout Route
      {
        path: toRelativeRoute(ROUTES.recurringDonationCheckout),
        element: (
          <ErrorBoundary name="RecurringDonationCheckoutPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <RecurringDonationCheckoutPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Cart Page Route
      {
        path: toRelativeRoute(ROUTES.cart),
        element: (
          <Suspense fallback={<RouteSuspenseFallback />}>
            <CartPage />
          </Suspense>
        ),
      },

      // Checkout Page Route
      {
        path: toRelativeRoute(ROUTES.checkout),
        element: (
          <ErrorBoundary name="CheckoutPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <CheckoutPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Payment Success & Receipt Route
      {
        path: toRelativeRoute(ROUTES.checkoutSuccess),
        element: (
          <ErrorBoundary name="PaymentSuccessPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <PaymentSuccessPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Services & Sponsorships Routes
      {
        path: toRelativeRoute(ROUTES.services),
        element: (
          <Suspense fallback={<RouteSuspenseFallback />}>
            <ServicesPage />
          </Suspense>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.sponsorships),
        element: (
          <ErrorBoundary name="SponsorshipsPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <SponsorshipsPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.sponsorshipsCategory),
        element: (
          <ErrorBoundary name="SponsorshipsCategoryPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <SponsorshipsCategoryPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.bookService),
        element: <Navigate to={ROUTES.services} replace />,
      },

      // Protected Account Dashboard Routes
      {
        path: toRelativeRoute(ROUTES.account),
        element: (
          <AuthGuard>
            <AccountLayout />
          </AuthGuard>
        ),
        children: [
          {
            index: true,
            element: <Navigate to={ROUTES.accountDashboard} replace />,
          },
          {
            path: toChildRoute(ROUTES.accountDashboard, ROUTES.account),
            element: (
              <ErrorBoundary name="DashboardPage">
                <Suspense fallback={<RouteSuspenseFallback />}>
                  <DashboardPage />
                </Suspense>
              </ErrorBoundary>
            ),
          },
          {
            path: toChildRoute(ROUTES.accountPujaBookings, ROUTES.account),
            element: (
              <ErrorBoundary name="MyPujaBookingsPage">
                <Suspense fallback={<RouteSuspenseFallback />}>
                  <MyPujaBookingsPage />
                </Suspense>
              </ErrorBoundary>
            ),
          },
          {
            path: toChildRoute(ROUTES.accountDonations, ROUTES.account),
            element: (
              <ErrorBoundary name="MyDonationsPage">
                <Suspense fallback={<RouteSuspenseFallback />}>
                  <MyDonationsPage />
                </Suspense>
              </ErrorBoundary>
            ),
          },
          {
            path: toChildRoute(ROUTES.accountSponsors, ROUTES.account),
            element: (
              <ErrorBoundary name="MySponsorsPage">
                <Suspense fallback={<RouteSuspenseFallback />}>
                  <MySponsorsPage />
                </Suspense>
              </ErrorBoundary>
            ),
          },
          {
            path: toChildRoute(ROUTES.accountPayments, ROUTES.account),
            element: (
              <ErrorBoundary name="MyPaymentsPage">
                <Suspense fallback={<RouteSuspenseFallback />}>
                  <MyPaymentsPage />
                </Suspense>
              </ErrorBoundary>
            ),
          },
          {
            path: toChildRoute(
              ROUTES.accountRecurringDonations,
              ROUTES.account,
            ),
            element: (
              <ErrorBoundary name="MyRecurringDonations">
                <Suspense fallback={<RouteSuspenseFallback />}>
                  <MyRecurringDonations />
                </Suspense>
              </ErrorBoundary>
            ),
          },
          {
            path: toChildRoute(ROUTES.accountYearlyTaxLetter, ROUTES.account),
            element: (
              <ErrorBoundary name="YearlyTaxLetterModal">
                <Suspense fallback={null}>
                  <YearlyTaxLetterRouteModal />
                </Suspense>
              </ErrorBoundary>
            ),
          },
          {
            path: toChildRoute(ROUTES.accountPaymentReceipt, ROUTES.account),
            element: (
              <ErrorBoundary name="PaymentReceiptViewPage">
                <Suspense fallback={<RouteSuspenseFallback />}>
                  <PaymentReceiptViewPage />
                </Suspense>
              </ErrorBoundary>
            ),
          },
          {
            path: toChildRoute(ROUTES.accountProfile, ROUTES.account),
            element: (
              <ErrorBoundary name="UserProfilePage">
                <Suspense fallback={<RouteSuspenseFallback />}>
                  <UserProfilePage />
                </Suspense>
              </ErrorBoundary>
            ),
          },
        ],
      },

      // Legacy /profile and /dashboard redirects
      {
        path: toRelativeRoute(ROUTES.legacyProfile),
        element: <Navigate to={ROUTES.accountProfile} replace />,
      },
      {
        path: toRelativeRoute(ROUTES.legacyDashboard),
        element: <Navigate to={ROUTES.accountDashboard} replace />,
      },

      // Membership
      {
        path: toRelativeRoute(ROUTES.membership),
        element: (
          <AuthGuard>
            <ErrorBoundary name="MembershipPage">
              <Suspense fallback={<RouteSuspenseFallback />}>
                <MembershipPage />
              </Suspense>
            </ErrorBoundary>
          </AuthGuard>
        ),
      },

      // Calendar & Community
      {
        path: toRelativeRoute(ROUTES.calendar),
        element: (
          <Suspense fallback={<RouteSuspenseFallback />}>
            <CalendarPage />
          </Suspense>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.communityEvents),
        element: (
          <ErrorBoundary name="CommunityEventsPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <CommunityEventsPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.newsletters),
        element: (
          <ErrorBoundary name="NewslettersPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <NewslettersPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Facilities
      {
        path: toRelativeRoute(ROUTES.facilities),
        element: (
          <AuthGuard>
            <ErrorBoundary name="FacilitiesPage">
              <Suspense fallback={<RouteSuspenseFallback />}>
                <FacilitiesPage />
              </Suspense>
            </ErrorBoundary>
          </AuthGuard>
        ),
      },

      // Education
      {
        path: toRelativeRoute(ROUTES.allClasses),
        element: (
          <ErrorBoundary name="AllClassesPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <AllClassesPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Seva
      {
        path: toRelativeRoute(ROUTES.volunteerSignUp),
        element: (
          <ErrorBoundary name="VolunteerSignupPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <VolunteerSignupPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.seniorPage),
        element: (
          <ErrorBoundary name="SeniorProgramPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <SeniorProgramPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.griefSupport),
        element: (
          <ErrorBoundary name="GriefSupportPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <GriefSupportPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.lostAndFound),
        element: (
          <ErrorBoundary name="LostFoundPage" >
            <Suspense fallback={<RouteSuspenseFallback />}>
              <LostFoundPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // About Section
      {
        path: toRelativeRoute(ROUTES.aboutTemple),
        element: (
          <ErrorBoundary name="AboutTemplePage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <AboutTemplePage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.aboutDeities),
        element: (
          <ErrorBoundary name="AboutDeityPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <AboutDeityPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.aboutPriests),
        element: (
          <ErrorBoundary name="AboutPriestPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <AboutPriestPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.landDonors),
        element: (
          <ErrorBoundary name="AboutLandDonorPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <AboutLandDonorPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.committeeMembers),
        element: (
          <ErrorBoundary name="AboutBoardCommitteePage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <AboutBoardCommitteePage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.etiquetteAndVisits),
        element: (
          <ErrorBoundary name="AboutEtiquetteVisitsPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <AboutEtiquetteVisitsPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.jainSangh),
        element: (
          <ErrorBoundary name="AboutJainSanghPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <AboutJainSanghPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.shirsiSaiSatsang),
        element: (
          <ErrorBoundary name="AboutShirdiSaiSatsangPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <AboutShirdiSaiSatsangPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Temple Gallery Routes
      {
        path: toRelativeRoute(ROUTES.gallery),
        element: (
          <ErrorBoundary name="GalleryPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <GalleryPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.galleryDetail),
        element: (
          <ErrorBoundary name="GalleryDetailPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <GalleryDetailPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Policy Pages
      {
        path: toRelativeRoute(ROUTES.privacyPolicy),
        element: (
          <ErrorBoundary name="PrivacyPolicyPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <PrivacyPolicyPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.termsOfUse),
        element: (
          <ErrorBoundary name="TermsOfUsePage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <TermsOfUsePage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.security),
        element: (
          <ErrorBoundary name="SecurityPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <SecurityPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: toRelativeRoute(ROUTES.copyright),
        element: (
          <ErrorBoundary name="CopyrightPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <CopyrightPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Contact Us Page
      {
        path: toRelativeRoute(ROUTES.contactUs),
        element: (
          <ErrorBoundary name="ContactUsPage">
            <Suspense fallback={<RouteSuspenseFallback />}>
              <ContactUsPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // 404 Fallback
      {
        path: ROUTES.notFound,
        element: <NotFoundFallback />,
      },
    ],
  },
]);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

export default App;
