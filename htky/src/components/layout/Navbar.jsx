/**
 * @file htky/src/components/layout/Navbar.jsx
 * @description Sticky Floating Sacred Pill Navigation Bar for HTKY.
 * Uses `lg:` (1024px+) for horizontal desktop links and `< 1024px` (`lg:hidden`)
 * for the collapsible mobile/tablet drawer so tablet viewports never clip
 * `HOME` or the Cart pill.
 */

import { useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { ShoppingCart, ChevronDown, ArrowUpRight, Menu, X } from "lucide-react";
import { useGetNavMenu } from "../../hooks/queries/useGetNavMenu";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";
import { useCartStore } from "../../store/useCartStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useModalStore } from "../../store/useModalStore";
import { ROUTES } from "../../constants/routes";
import borderImg from "../../assets/border-cropped.png";
import headerBg from "../../assets/header-bg.png";

export const Navbar = () => {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);
  const openModal = useModalStore((state) => state.openModal);

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const totalCartCount = useCartStore((state) => state.totalCount);

  const { data: navItems, isLoading } = useGetNavMenu();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.home);
  };

  const handleCartClick = () => {
    if (!isAuthenticated) {
      openModal("SIGN_IN");
      return;
    }
    navigate(ROUTES.checkout);
  };

  const toggleMobileDropdown = (id) => {
    setOpenDropdownId((prevId) => (prevId === id ? null : id));
  };

  const stickyWrapperStyle = {
    backgroundImage: `url(${headerBg})`,
    backgroundColor: APP_COLORS.background,
  };

  if (isLoading) {
    return (
      <div
        className="sticky top-0 z-50 w-full bg-repeat bg-center shadow-[0_6px_20px_-8px_rgba(126,0,0,0.18)]"
        style={stickyWrapperStyle}
      >
        <div
          className="w-full px-4 sm:px-6 lg:px-10 py-2 flex items-center justify-center gap-3 lg:gap-5 backdrop-blur-md"
          style={{ backgroundColor: "rgba(255, 251, 235, 0.94)" }}
        >
          <div
            aria-hidden="true"
            className="hidden lg:block flex-1 h-10 xl:h-12 bg-no-repeat bg-right opacity-90 pointer-events-none select-none"
            style={{
              backgroundImage: `url(${borderImg})`,
              backgroundSize: "contain",
              maxHeight: "36px",
            }}
          />
          <nav
            className="w-full lg:w-fit shrink-0 rounded-full px-6 h-11 flex items-center justify-between lg:justify-center gap-5 shadow-md animate-pulse"
            style={{ backgroundColor: APP_COLORS.primary }}
            aria-busy="true"
          >
            <div className="h-3.5 w-14 bg-white/20 rounded-full" />
            <div className="h-3.5 w-16 bg-white/20 rounded-full hidden lg:block" />
            <div className="h-3.5 w-20 bg-white/20 rounded-full hidden lg:block" />
            <div className="h-3.5 w-16 bg-white/20 rounded-full hidden lg:block" />
            <div className="h-3.5 w-20 bg-white/20 rounded-full hidden xl:block" />
            <div className="h-7 w-14 bg-white/15 rounded-full" />
          </nav>
          <div
            aria-hidden="true"
            className="hidden lg:block flex-1 h-10 xl:h-12 bg-no-repeat bg-left scale-x-[-1] opacity-90 pointer-events-none select-none"
            style={{
              backgroundImage: `url(${borderImg})`,
              backgroundSize: "contain",
              maxHeight: "36px",
            }}
          />
        </div>
        <div
          className="h-[2px] w-full"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${APP_COLORS.secondary} 50%, transparent 100%)`,
          }}
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div
      className="sticky top-0 z-50 w-full bg-repeat bg-center shadow-[0_6px_20px_-8px_rgba(126,0,0,0.18)]"
      style={stickyWrapperStyle}
    >
      <div
        className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-1.5 flex items-center justify-center gap-3 xl:gap-5 backdrop-blur-md"
        style={{ backgroundColor: "rgba(255, 251, 235, 0.94)" }}
      >
        {/* LEFT DECORATIVE BORDER (Desktop 1024px+ only) */}
        <div
          aria-hidden="true"
          className="hidden lg:block flex-1 h-10 xl:h-12 bg-no-repeat bg-right opacity-90 pointer-events-none select-none"
          style={{
            backgroundImage: `url(${borderImg})`,
            backgroundSize: "contain",
            maxHeight: "36px",
          }}
        />

        <nav
          aria-label="Primary Navigation"
          className="w-full lg:w-fit max-w-full shrink-0 rounded-2xl lg:rounded-full border shadow-[0_6px_18px_-5px_rgba(126,0,0,0.4)] transition-all"
          style={{
            background: `linear-gradient(135deg, ${APP_COLORS.primary} 0%, #5c0000 50%, ${APP_COLORS.primary} 100%)`,
            borderColor: "rgba(251, 191, 36, 0.35)",
            color: APP_COLORS.textInverse,
            fontFamily: APP_FONTS.body,
          }}
        >
          <div className="px-3.5 lg:px-4">
            <div className="flex items-center justify-between lg:justify-center h-11">
              {/* MOBILE & TABLET VIEW (< 1024px): Slim "Menu" Pill Trigger */}
              <div className="flex items-center lg:hidden">
                <button
                  type="button"
                  onClick={() => setIsMobileOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold tracking-wide transition-all duration-200 hover:bg-white/15 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2"
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.08)",
                    borderColor: "rgba(251, 191, 36, 0.35)",
                    color: APP_COLORS.textInverse,
                  }}
                  aria-label="Toggle Navigation Menu"
                  aria-expanded={isMobileOpen}
                >
                  {isMobileOpen ? (
                    <X
                      className="w-3.5 h-3.5"
                      style={{ color: APP_COLORS.secondary }}
                      aria-hidden="true"
                    />
                  ) : (
                    <Menu
                      className="w-3.5 h-3.5"
                      style={{ color: APP_COLORS.secondary }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{isMobileOpen ? "Close" : "Menu"}</span>
                </button>
              </div>

              {/* DESKTOP VIEW (1024px+): Compact, Evenly Spaced Centered Links */}
              <div className="hidden lg:flex lg:items-center lg:justify-center lg:gap-0.5 xl:gap-1.5 text-[11px] xl:text-xs font-bold tracking-wider">
                {navItems?.map((item) => {
                  if (
                    (item.title || "").trim().toUpperCase() === "MY ACCOUNT" &&
                    !isAuthenticated
                  ) {
                    return null;
                  }

                  const hasSubMenu =
                    Array.isArray(item?.subMenu) && item.subMenu.length > 0;
                  const targetPath = item.path || ROUTES.home;
                  const isSchoolHighlight =
                    item.isExternal ||
                    (item.title || "").trim().toUpperCase() === "EDUCATION";

                  return (
                    <div
                      key={item.id}
                      className="relative group h-11 flex items-center"
                    >
                      {item.isExternal ? (
                        <a
                          href={targetPath}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative flex items-center gap-1 rounded-full px-2.5 xl:px-3 py-1.5 uppercase tracking-wider whitespace-nowrap transition-all duration-200 hover:bg-white/10"
                          style={{ color: APP_COLORS.secondary }}
                        >
                          <span>{item.title}</span>
                          <ArrowUpRight
                            className="w-3 h-3 shrink-0"
                            aria-hidden="true"
                          />
                        </a>
                      ) : (
                        <NavLink
                          to={targetPath}
                          end
                          className="relative flex items-center gap-1 rounded-full px-2.5 xl:px-3.5 py-1.5 uppercase tracking-wider whitespace-nowrap transition-all duration-200 hover:bg-white/10 hover:text-amber-300"
                          style={({ isActive }) => {
                            const active =
                              isActive && !targetPath.startsWith("#");
                            return {
                              color: active
                                ? APP_COLORS.secondary
                                : APP_COLORS.textInverse,
                              backgroundColor: active
                                ? "rgba(251, 191, 36, 0.16)"
                                : undefined,
                            };
                          }}
                        >
                          {({ isActive }) => {
                            const active =
                              isActive && !targetPath.startsWith("#");
                            return (
                              <>
                                <span>{item.title}</span>
                                {isSchoolHighlight && !hasSubMenu && (
                                  <ArrowUpRight
                                    className="w-3 h-3 shrink-0"
                                    style={{ color: APP_COLORS.secondary }}
                                    aria-hidden="true"
                                  />
                                )}
                                {hasSubMenu && (
                                  <ChevronDown
                                    className="w-3 h-3 shrink-0 transition-transform duration-200 group-hover:rotate-180"
                                    style={{ color: APP_COLORS.secondary }}
                                    aria-hidden="true"
                                  />
                                )}
                                {active && (
                                  <span
                                    className="absolute bottom-0.5 left-3 right-3 h-[2px] rounded-full"
                                    style={{
                                      backgroundColor: APP_COLORS.secondary,
                                    }}
                                    aria-hidden="true"
                                  />
                                )}
                              </>
                            );
                          }}
                        </NavLink>
                      )}

                      {/* High-Contrast Warm Ivory Floating Dropdown Card */}
                      {hasSubMenu && (
                        <div
                          className="invisible opacity-0 translate-y-1.5 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 absolute left-0 top-[calc(100%+4px)] w-56 rounded-2xl border shadow-2xl overflow-hidden z-50 transition-all duration-200"
                          style={{
                            backgroundColor: APP_COLORS.surfaceLight,
                            borderColor: "rgba(180, 83, 9, 0.22)",
                            color: APP_COLORS.textPrimary,
                          }}
                        >
                          <div
                            className="h-1 w-full"
                            style={{
                              background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 100%)`,
                            }}
                            aria-hidden="true"
                          />

                          <div className="p-1.5 space-y-0.5">
                            {item.subMenu.map((sub) => {
                              const subPath = sub.path || ROUTES.home;

                              if (sub.isExternal) {
                                return (
                                  <a
                                    key={sub.id}
                                    href={subPath}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group/item flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-150 hover:bg-amber-100/70 hover:translate-x-0.5"
                                    style={{ color: APP_COLORS.primary }}
                                  >
                                    <span>{sub.title}</span>
                                    <ArrowUpRight
                                      className="w-3.5 h-3.5 shrink-0"
                                      style={{ color: APP_COLORS.primaryDark }}
                                      aria-hidden="true"
                                    />
                                  </a>
                                );
                              }

                              return (
                                <NavLink
                                  key={sub.id}
                                  to={subPath}
                                  end
                                  onClick={(e) => {
                                    if (subPath === "#logout") {
                                      e.preventDefault();
                                      handleLogout();
                                    }
                                  }}
                                  className="block rounded-xl px-3 py-2 text-xs uppercase tracking-wider transition-all duration-150 hover:bg-amber-100/70 hover:translate-x-0.5"
                                  style={({ isActive }) => {
                                    const active =
                                      isActive && !subPath.startsWith("#");
                                    return {
                                      color: active
                                        ? APP_COLORS.primary
                                        : APP_COLORS.textPrimary,
                                      fontWeight: active ? "700" : "600",
                                      backgroundColor: active
                                        ? "rgba(251, 191, 36, 0.25)"
                                        : undefined,
                                    };
                                  }}
                                >
                                  {sub.title}
                                </NavLink>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* RIGHT SIDE: Compact Cart Pill */}
              <div className="flex items-center gap-2 lg:ml-1.5 xl:ml-2">
                <span
                  className="hidden lg:inline-block h-5 w-px"
                  style={{ backgroundColor: "rgba(251, 191, 36, 0.3)" }}
                  aria-hidden="true"
                />

                <button
                  type="button"
                  onClick={handleCartClick}
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-all duration-200 hover:bg-white/15 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2"
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.08)",
                    borderColor: "rgba(251, 191, 36, 0.38)",
                    color: APP_COLORS.textInverse,
                  }}
                  aria-label={`Donation Cart containing ${totalCartCount} items`}
                >
                  <ShoppingCart
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                    strokeWidth={2.3}
                    style={{ color: APP_COLORS.secondary }}
                    aria-hidden="true"
                  />
                  <span
                    className="inline-flex h-4.5 min-w-[18px] items-center justify-center rounded-full px-1 text-[11px] font-extrabold leading-none shadow-sm"
                    style={{
                      backgroundColor: APP_COLORS.secondary,
                      color: APP_COLORS.primary,
                    }}
                  >
                    {totalCartCount}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* MOBILE & TABLET VIEW (< 1024px): Smooth Collapsible Accordion Drawer */}
          {isMobileOpen && (
            <div
              className="lg:hidden border-t px-4 pt-2 pb-3 space-y-1 rounded-b-2xl max-h-[75vh] overflow-y-auto"
              style={{
                backgroundColor: "rgba(58, 0, 0, 0.96)",
                borderColor: "rgba(251, 191, 36, 0.25)",
              }}
            >
              {navItems?.map((item) => {
                if (
                  (item.title || "").trim().toUpperCase() === "MY ACCOUNT" &&
                  !isAuthenticated
                ) {
                  return null;
                }

                const hasSubMenu =
                  Array.isArray(item?.subMenu) && item.subMenu.length > 0;
                const isSubMenuOpen = openDropdownId === item.id;
                const targetPath = item.path || ROUTES.home;

                return (
                  <div
                    key={item.id}
                    className="border-b border-white/10 last:border-none"
                  >
                    <div className="flex items-center justify-between py-2">
                      {item.isExternal ? (
                        <a
                          href={targetPath}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setIsMobileOpen(false)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider transition-opacity hover:opacity-85"
                          style={{ color: APP_COLORS.secondary }}
                        >
                          <span>{item.title}</span>
                          <ArrowUpRight
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      ) : (
                        <NavLink
                          to={targetPath}
                          end
                          onClick={() => setIsMobileOpen(false)}
                          className="text-xs uppercase tracking-wider transition-opacity hover:opacity-85"
                          style={({ isActive }) => {
                            const active =
                              isActive && !targetPath.startsWith("#");
                            return {
                              color: active
                                ? APP_COLORS.secondary
                                : APP_COLORS.textInverse,
                              fontWeight: active ? "700" : "600",
                            };
                          }}
                        >
                          {item.title}
                        </NavLink>
                      )}

                      {hasSubMenu && (
                        <button
                          type="button"
                          onClick={() => toggleMobileDropdown(item.id)}
                          className="p-1.5 rounded-lg hover:bg-white/10 focus:outline-none transition-colors cursor-pointer"
                          style={{ color: APP_COLORS.secondary }}
                          aria-label={`Toggle ${item.title} submenu`}
                          aria-expanded={isSubMenuOpen}
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isSubMenuOpen ? "rotate-180" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>

                    {hasSubMenu && isSubMenuOpen && (
                      <div
                        className="ml-2 pl-3 pr-2 py-1.5 mb-2 space-y-1 rounded-xl border-l-2"
                        style={{
                          backgroundColor: "rgba(0, 0, 0, 0.25)",
                          borderColor: APP_COLORS.secondary,
                        }}
                      >
                        {item.subMenu.map((sub) => {
                          const subPath = sub.path || ROUTES.home;

                          if (sub.isExternal) {
                            return (
                              <a
                                key={sub.id}
                                href={subPath}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setIsMobileOpen(false)}
                                className="flex items-center justify-between py-1.5 text-[11px] font-bold uppercase tracking-wider transition-opacity hover:opacity-85"
                                style={{ color: APP_COLORS.secondary }}
                              >
                                <span>{sub.title}</span>
                                <ArrowUpRight
                                  className="w-3 h-3"
                                  aria-hidden="true"
                                />
                              </a>
                            );
                          }

                          return (
                            <NavLink
                              key={sub.id}
                              to={subPath}
                              end
                              onClick={(e) => {
                                setIsMobileOpen(false);
                                if (subPath === "#logout") {
                                  e.preventDefault();
                                  handleLogout();
                                }
                              }}
                              className="block py-1.5 text-[11px] uppercase tracking-wider transition-opacity hover:opacity-85"
                              style={({ isActive }) => {
                                const active =
                                  isActive && !subPath.startsWith("#");
                                return {
                                  color: active
                                    ? APP_COLORS.secondary
                                    : "rgba(255, 255, 255, 0.85)",
                                  fontWeight: active ? "bold" : "normal",
                                };
                              }}
                            >
                              {sub.title}
                            </NavLink>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </nav>

        {/* RIGHT DECORATIVE BORDER (Desktop 1024px+ only) */}
        <div
          aria-hidden="true"
          className="hidden lg:block flex-1 h-10 xl:h-12 bg-no-repeat bg-left scale-x-[-1] opacity-90 pointer-events-none select-none"
          style={{
            backgroundImage: `url(${borderImg})`,
            backgroundSize: "contain",
            maxHeight: "36px",
          }}
        />
      </div>

      {/* Subtle Warm Gold Bottom Hairline Accent */}
      <div
        className="h-[2px] w-full"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${APP_COLORS.secondary} 50%, transparent 100%)`,
        }}
        aria-hidden="true"
      />
    </div>
  );
};
