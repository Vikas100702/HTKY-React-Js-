import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  User,
  Flame,
  HandHeart,
  Sparkles,
  CreditCard,
  Repeat,
  FileSpreadsheet,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";
import patternBg from "../../assets/pattern-bg.jpg";

const ACCOUNT_MENU_ITEMS = [
  {
    id: "dashboard",
    label: "Devotee Dashboard",
    path: "/account/dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "puja-bookings",
    label: "My Puja Bookings",
    path: "/account/puja-bookings",
    icon: Flame,
  },
  {
    id: "donations",
    label: "My Donations",
    path: "/account/donations",
    icon: HandHeart,
  },
  {
    id: "sponsors",
    label: "My Sponsors",
    path: "/account/sponsors",
    icon: Sparkles,
  },
  {
    id: "payments",
    label: "My Payments",
    path: "/account/payments",
    icon: CreditCard,
  },
  {
    id: "recurring-donations",
    label: "Recurring Donations",
    path: "/account/recurring-donations",
    icon: Repeat,
  },
  {
    id: "yearly-tax-letter",
    label: "Yearly Tax Letter",
    path: "/account/yearly-tax-letter",
    icon: FileSpreadsheet,
  },
  {
    id: "profile",
    label: "My Profile",
    path: "/account/profile",
    icon: User,
  },
];

export const AccountLayout = () => {
  const user = useAuthStore((state) => state.user);
  const displayName = user?.firstName || user?.name || "Devotee";
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div
      className="w-full min-h-[82vh] bg-[#faf7f2] bg-no-repeat bg-cover bg-top bg-fixed py-6 px-3 sm:px-5 lg:px-8"
      style={{
        backgroundImage: `url(${patternBg})`,
        fontFamily: APP_FONTS.body,
      }}
    >
      <div className="w-full max-w-none flex flex-col md:flex-row gap-5 lg:gap-6 items-start">
        {/* ================= COLLAPSIBLE HERITAGE SIDEBAR ================= */}
        <aside
          aria-label="Account navigation sidebar"
          className={`w-full shrink-0 rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_8px_26px_-10px_rgba(126,0,0,0.14)] overflow-hidden md:sticky md:top-20 transition-all duration-300 ease-in-out ${
            isCollapsed ? "md:w-[76px]" : "md:w-64 lg:w-[272px]"
          }`}
        >
          {/* Top Maroon-to-Saffron Accent Spine */}
          <span
            aria-hidden="true"
            className="block h-1.5 w-full"
            style={{
              background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 100%)`,
            }}
          />

          {/* User Profile & Collapse/Expand Header */}
          <div
            className={`p-3.5 border-b border-amber-900/10 bg-[#FCF7EE]/80 flex items-center gap-2 ${
              isCollapsed ? "md:flex-col md:justify-center" : "justify-between"
            }`}
          >
            <div
              className={`flex items-center gap-3 min-w-0 ${
                isCollapsed ? "md:justify-center" : ""
              }`}
            >
              <div
                title={displayName}
                className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-xs ring-2 ring-amber-400/60"
                style={{
                  background: `linear-gradient(135deg, ${APP_COLORS.primary} 0%, #5c0000 100%)`,
                  color: "#FDE68A",
                  fontFamily: APP_FONTS.heading,
                }}
              >
                {displayName[0]?.toUpperCase() || "D"}
              </div>

              <div
                className={`min-w-0 transition-opacity duration-200 ${
                  isCollapsed ? "md:hidden" : "block"
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-800 block">
                  Welcome
                </span>
                <span
                  className="text-sm font-bold truncate block"
                  style={{
                    color: APP_COLORS.primary,
                    fontFamily: APP_FONTS.heading,
                  }}
                >
                  {displayName}
                </span>
              </div>
            </div>

            {/* Action Buttons: Return Home + Desktop Collapse/Expand Toggle */}
            <div
              className={`flex items-center gap-1 shrink-0 ${
                isCollapsed ? "md:mt-1.5" : ""
              }`}
            >         
              <button
                type="button"
                onClick={() => setIsCollapsed((prev) => !prev)}
                aria-expanded={!isCollapsed}
                aria-label={
                  isCollapsed
                    ? "Expand account sidebar"
                    : "Collapse account sidebar"
                }
                title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                className="hidden md:inline-flex p-2 rounded-xl border border-amber-900/15 bg-white text-[#900000] hover:bg-amber-50 hover:border-amber-400/70 shadow-2xs transition-all cursor-pointer"
              >
                {isCollapsed ? (
                  <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Navigation Links (Horizontal scrollable strip on mobile, Collapsible vertical rail on desktop) */}
          <nav
            aria-label="Account sections"
            className="flex md:flex-col overflow-x-auto md:overflow-visible p-2.5 gap-1.5"
          >
            {ACCOUNT_MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  title={isCollapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-xl text-xs sm:text-[13px] font-bold whitespace-nowrap transition-all duration-150 ${
                      isCollapsed
                        ? "px-3.5 py-2.5 md:px-0 md:py-3 md:justify-center"
                        : "px-3.5 py-2.5"
                    } ${
                      isActive
                        ? "text-white shadow-sm"
                        : "text-stone-700 hover:bg-amber-50/80 hover:text-[#900000]"
                    }`
                  }
                  style={({ isActive }) =>
                    isActive
                      ? {
                          background: `linear-gradient(135deg, ${APP_COLORS.primary} 0%, #630000 100%)`,
                          border: `1px solid ${APP_COLORS.secondary}`,
                        }
                      : { border: "1px solid transparent" }
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg shrink-0 transition-colors ${
                          isActive
                            ? "bg-white/15 text-amber-300"
                            : "bg-amber-50/80 text-[#900000] group-hover:bg-amber-100"
                        }`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>

                      <span
                        className={`truncate ${
                          isCollapsed ? "md:hidden" : "block"
                        }`}
                      >
                        {item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* ================= RIGHT CONTENT AREA ================= */}
        <section className="flex-1 w-full min-w-0">
          <Outlet />
        </section>
      </div>
    </div>
  );
};
