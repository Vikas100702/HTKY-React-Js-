import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { ArrowUpRight, ChevronDown, LogOut, Menu, X } from "lucide-react";
import { useGetNavbar } from "@/hooks/queries/useGetNavbar";
import { ParentLoginModal } from "@/components/auth/ParentLoginModal";
import { APP_COLORS } from "@/constants/appColors";
import { APP_ELEVATION, APP_FONTS } from "@/constants/appTheme";
import { ROUTES } from "@/constants/routes";
import { useAuthStore } from "@/store/useAuthStore";
import { useUiStore } from "@/store/useUiStore";
import borderImg from "@/assets/border-cropped.png";

const selectIsMobileNavOpen = (state) => Boolean(state?.isMobileNavOpen);
const selectSetMobileNavOpen = (state) => state?.setMobileNavOpen;
const selectToggleMobileNav = (state) => state?.toggleMobileNav;

const selectIsAuthenticated = (state) => Boolean(state?.isAuthenticated);
const selectAuthUser = (state) => state?.user;
const selectAuthLogout = (state) => state?.logout;

const STICKY_WRAPPER_STYLE = Object.freeze({
  backgroundColor: APP_COLORS.canvas,
});

const isParentLoginItem = (item) => {
  const ref = String(item?.refDataName || "")
    .trim()
    .toUpperCase();
  const label = String(item?.label || "")
    .trim()
    .toUpperCase();
  return ref === "PARENTLOGIN" || label === "PARENT LOGIN";
};

const NavbarSkeleton = () => {
  return (
    <div
      className="sticky top-0 z-50 w-full bg-repeat bg-center shadow-[0_6px_20px_-8px_rgba(126,0,0,0.18)]"
      style={STICKY_WRAPPER_STYLE}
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
          aria-label="Primary School Navigation"
          aria-busy="true"
          className="w-full lg:w-fit shrink-0 rounded-full px-6 h-11 flex items-center justify-between lg:justify-center gap-5 shadow-md animate-pulse"
          style={{ backgroundColor: APP_COLORS.primary }}
        >
          <div className="h-3.5 w-14 bg-white/20 rounded-full" />
          <div className="h-3.5 w-16 bg-white/20 rounded-full hidden lg:block" />
          <div className="h-3.5 w-20 bg-white/20 rounded-full hidden lg:block" />
          <div className="h-3.5 w-24 bg-white/20 rounded-full hidden lg:block" />
          <div className="h-3.5 w-20 bg-white/20 rounded-full hidden xl:block" />
          <div className="lg:hidden h-7 w-16 bg-white/15 rounded-full" />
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
};

export const Navbar = () => {
  const isMobileNavOpen = useUiStore(selectIsMobileNavOpen);
  const setMobileNavOpen = useUiStore(selectSetMobileNavOpen);
  const toggleMobileNav = useUiStore(selectToggleMobileNav);

  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const authUser = useAuthStore(selectAuthUser);
  const logout = useAuthStore(selectAuthLogout);

  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const navContainerRef = useRef(null);

  const { data: navItems = [], isLoading } = useGetNavbar();

  const parentDisplayName =
    authUser?.firstName || authUser?.refDataName?.split(" ")[0] || "Parent";

  useEffect(() => {
    const handleDocumentPointerDown = (event) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target)
      ) {
        setOpenDropdownId(null);
      }
    };

    const handleDocumentKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpenDropdownId(null);
        if (typeof setMobileNavOpen === "function") {
          setMobileNavOpen(false);
        }
      }
    };

    document.addEventListener("pointerdown", handleDocumentPointerDown);
    document.addEventListener("keydown", handleDocumentKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handleDocumentPointerDown);
      document.removeEventListener("keydown", handleDocumentKeyDown);
    };
  }, [setMobileNavOpen]);

  const handleCloseAllMenus = () => {
    setOpenDropdownId(null);
    if (typeof setMobileNavOpen === "function") {
      setMobileNavOpen(false);
    }
  };

  const handleOpenLoginModal = () => {
    handleCloseAllMenus();
    setIsLoginModalOpen(true);
  };

  const handleLogout = () => {
    handleCloseAllMenus();
    if (typeof logout === "function") {
      logout();
    }
  };

  const handleToggleMobileMenu = () => {
    setOpenDropdownId(null);
    if (typeof toggleMobileNav === "function") {
      toggleMobileNav();
      return;
    }
    if (typeof setMobileNavOpen === "function") {
      setMobileNavOpen(!isMobileNavOpen);
    }
  };

  const handleToggleDropdown = (itemId) => {
    setOpenDropdownId((prev) => (prev === itemId ? null : itemId));
  };

  if (isLoading) {
    return <NavbarSkeleton />;
  }

  return (
    <>
      <div
        ref={navContainerRef}
        className="sticky top-0 z-50 w-full bg-repeat bg-center shadow-[0_6px_20px_-8px_rgba(126,0,0,0.18)]"
        style={STICKY_WRAPPER_STYLE}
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
            aria-label="Primary School Navigation"
            className="w-full lg:w-fit max-w-full shrink-0 rounded-2xl lg:rounded-full border shadow-[0_6px_18px_-5px_rgba(126,0,0,0.4)] transition-all"
            style={{
              background: `linear-gradient(135deg, ${APP_COLORS.primary} 0%, #5c0000 50%, ${APP_COLORS.primary} 100%)`,
              borderColor: "rgba(251, 191, 36, 0.35)",
              color: APP_COLORS.textInverse,
              fontFamily: APP_FONTS.body,
            }}
          >
            <div className="px-3.5 lg:px-5">
              <div className="flex items-center justify-between lg:justify-center h-11">
                {/* MOBILE & TABLET VIEW (< 1024px): Slim "Menu" Pill Trigger */}
                <div className="flex items-center lg:hidden">
                  <button
                    type="button"
                    onClick={handleToggleMobileMenu}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold tracking-wide transition-all duration-200 hover:bg-white/15 active:scale-95 cursor-pointer ${APP_ELEVATION.focusRingClass}`}
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.08)",
                      borderColor: "rgba(251, 191, 36, 0.35)",
                      color: APP_COLORS.textInverse,
                    }}
                    aria-label={
                      isMobileNavOpen
                        ? "Close navigation menu"
                        : "Open navigation menu"
                    }
                    aria-expanded={isMobileNavOpen}
                  >
                    {isMobileNavOpen ? (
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
                    <span>{isMobileNavOpen ? "Close" : "Menu"}</span>
                  </button>
                </div>

                {/* DESKTOP VIEW (1024px+): Clean HTKY-Style Flat Uppercase Links */}
                <div className="hidden lg:flex lg:items-center lg:justify-center lg:gap-1 xl:gap-2 text-[11px] xl:text-xs font-bold tracking-wider">
                  {navItems.map((item) => {
                    const hasChildren =
                      Array.isArray(item.children) && item.children.length > 0;
                    const isDropdownOpen = openDropdownId === item.id;
                    const isLoginTrigger = isParentLoginItem(item);

                    return (
                      <div
                        key={item.id}
                        className="relative group h-11 flex items-center"
                        onMouseLeave={() => {
                          if (isDropdownOpen) {
                            setOpenDropdownId(null);
                          }
                        }}
                      >
                        {isLoginTrigger ? (
                          isAuthenticated ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleDropdown(item.id)}
                                aria-haspopup="true"
                                aria-expanded={isDropdownOpen}
                                className={`relative flex items-center gap-1 rounded-full px-3 xl:px-3.5 py-1.5 uppercase tracking-wider whitespace-nowrap no-underline bg-transparent border-0 transition-all duration-200 hover:bg-white/10 hover:text-amber-300 cursor-pointer ${APP_ELEVATION.focusRingClass}`}
                                style={{ color: APP_COLORS.secondary }}
                              >
                                <span>Hi, {parentDisplayName}</span>
                                <ChevronDown
                                  className={`w-3 h-3 shrink-0 transition-transform duration-200 group-hover:rotate-180 ${
                                    isDropdownOpen ? "rotate-180" : ""
                                  }`}
                                  style={{ color: APP_COLORS.secondary }}
                                  aria-hidden="true"
                                />
                              </button>

                              <div
                                className={`absolute right-0 top-[calc(100%+4px)] w-48 rounded-2xl border shadow-2xl overflow-hidden z-50 transition-all duration-200 ${
                                  isDropdownOpen
                                    ? "visible opacity-100 translate-y-0"
                                    : "invisible opacity-0 translate-y-1.5 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0"
                                }`}
                                style={{
                                  backgroundColor: APP_COLORS.surfaceIvory,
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
                                  <button
                                    type="button"
                                    onClick={handleLogout}
                                    className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider bg-transparent border-0 text-left transition-all duration-150 hover:bg-amber-100/70 cursor-pointer ${APP_ELEVATION.focusRingClass}`}
                                    style={{ color: APP_COLORS.primary }}
                                  >
                                    <span>Logout</span>
                                    <LogOut
                                      className="w-3.5 h-3.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                  </button>
                                </div>
                              </div>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={handleOpenLoginModal}
                              className={`relative flex items-center gap-1 rounded-full px-3 xl:px-3.5 py-1.5 uppercase tracking-wider whitespace-nowrap no-underline bg-transparent border-0 transition-all duration-200 hover:bg-white/10 hover:text-amber-300 cursor-pointer ${APP_ELEVATION.focusRingClass}`}
                              style={{ color: APP_COLORS.textInverse }}
                            >
                              <span>{item.label}</span>
                            </button>
                          )
                        ) : hasChildren ? (
                          <button
                            type="button"
                            onClick={() => handleToggleDropdown(item.id)}
                            aria-haspopup="true"
                            aria-expanded={isDropdownOpen}
                            className={`relative flex items-center gap-1 rounded-full px-3 xl:px-3.5 py-1.5 uppercase tracking-wider whitespace-nowrap no-underline bg-transparent border-0 transition-all duration-200 hover:bg-white/10 hover:text-amber-300 cursor-pointer ${APP_ELEVATION.focusRingClass}`}
                            style={{
                              color: isDropdownOpen
                                ? APP_COLORS.secondary
                                : APP_COLORS.textInverse,
                              backgroundColor: isDropdownOpen
                                ? "rgba(251, 191, 36, 0.16)"
                                : "transparent",
                            }}
                          >
                            <span>{item.label}</span>
                            <ChevronDown
                              className={`w-3 h-3 shrink-0 transition-transform duration-200 group-hover:rotate-180 ${
                                isDropdownOpen ? "rotate-180" : ""
                              }`}
                              style={{ color: APP_COLORS.secondary }}
                              aria-hidden="true"
                            />
                          </button>
                        ) : item.isExternal ? (
                          <a
                            href={item.path}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={handleCloseAllMenus}
                            className={`relative flex items-center gap-1 rounded-full px-3 xl:px-3.5 py-1.5 uppercase tracking-wider whitespace-nowrap no-underline transition-all duration-200 hover:bg-white/10 ${APP_ELEVATION.focusRingClass}`}
                            style={{ color: APP_COLORS.secondary }}
                          >
                            <span>{item.label}</span>
                            <ArrowUpRight
                              className="w-3 h-3 shrink-0"
                              aria-hidden="true"
                            />
                          </a>
                        ) : (
                          <NavLink
                            to={item.path}
                            end={item.path === ROUTES.HOME}
                            onClick={handleCloseAllMenus}
                            className={`relative flex items-center gap-1 rounded-full px-3 xl:px-3.5 py-1.5 uppercase tracking-wider whitespace-nowrap no-underline transition-all duration-200 hover:bg-white/10 hover:text-amber-300 ${APP_ELEVATION.focusRingClass}`}
                            style={({ isActive }) => {
                              const active =
                                isActive &&
                                item.path === ROUTES.HOME &&
                                item.refDataName === "home";
                              return {
                                color: active
                                  ? APP_COLORS.secondary
                                  : APP_COLORS.textInverse,
                                backgroundColor: active
                                  ? "rgba(251, 191, 36, 0.16)"
                                  : "transparent",
                              };
                            }}
                          >
                            {({ isActive }) => {
                              const active =
                                isActive &&
                                item.path === ROUTES.HOME &&
                                item.refDataName === "home";
                              return (
                                <>
                                  <span>{item.label}</span>
                                  {active && (
                                    <span
                                      className="absolute bottom-0.5 left-3.5 right-3.5 h-[2px] rounded-full"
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

                        {/* HTKY-Style Warm Ivory Floating Dropdown Card */}
                        {!isLoginTrigger && hasChildren && (
                          <div
                            className={`absolute left-0 top-[calc(100%+4px)] w-56 rounded-2xl border shadow-2xl overflow-hidden z-50 transition-all duration-200 ${
                              isDropdownOpen
                                ? "visible opacity-100 translate-y-0"
                                : "invisible opacity-0 translate-y-1.5 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0"
                            }`}
                            style={{
                              backgroundColor: APP_COLORS.surfaceIvory,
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
                              {item.children.map((child) => {
                                if (child.isExternal) {
                                  return (
                                    <a
                                      key={child.id}
                                      href={child.path}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={handleCloseAllMenus}
                                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider no-underline transition-all duration-150 hover:bg-amber-100/70 hover:translate-x-0.5 ${APP_ELEVATION.focusRingClass}`}
                                      style={{ color: APP_COLORS.primary }}
                                    >
                                      <span>{child.label}</span>
                                      <ArrowUpRight
                                        className="w-3.5 h-3.5 shrink-0"
                                        style={{
                                          color: APP_COLORS.primaryDark,
                                        }}
                                        aria-hidden="true"
                                      />
                                    </a>
                                  );
                                }

                                return (
                                  <NavLink
                                    key={child.id}
                                    to={child.path}
                                    end={child.path === ROUTES.HOME}
                                    onClick={handleCloseAllMenus}
                                    className={`block rounded-xl px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider no-underline transition-all duration-150 hover:bg-amber-100/70 hover:translate-x-0.5 ${APP_ELEVATION.focusRingClass}`}
                                    style={{
                                      color: APP_COLORS.textPrimary,
                                    }}
                                  >
                                    {child.label}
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
              </div>
            </div>

            {/* MOBILE & TABLET VIEW (< 1024px): Smooth Collapsible Accordion Drawer */}
            {isMobileNavOpen && (
              <div
                className="lg:hidden border-t px-4 pt-2 pb-3 space-y-1 rounded-b-2xl max-h-[75vh] overflow-y-auto"
                style={{
                  backgroundColor: "rgba(58, 0, 0, 0.96)",
                  borderColor: "rgba(251, 191, 36, 0.25)",
                }}
              >
                {navItems.map((item) => {
                  const hasChildren =
                    Array.isArray(item.children) && item.children.length > 0;
                  const isSubMenuOpen = openDropdownId === item.id;
                  const isLoginTrigger = isParentLoginItem(item);

                  return (
                    <div
                      key={item.id}
                      className="border-b border-white/10 last:border-none"
                    >
                      <div className="flex items-center justify-between py-2">
                        {isLoginTrigger ? (
                          isAuthenticated ? (
                            <div className="flex flex-1 items-center justify-between">
                              <span
                                className="text-xs font-bold uppercase tracking-wider"
                                style={{ color: APP_COLORS.secondary }}
                              >
                                Hi, {parentDisplayName}
                              </span>
                              <button
                                type="button"
                                onClick={handleLogout}
                                className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-transparent border-0 text-white hover:opacity-85 cursor-pointer ${APP_ELEVATION.focusRingClass}`}
                              >
                                <span>Logout</span>
                                <LogOut
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={handleOpenLoginModal}
                              className={`flex-1 text-left text-xs font-semibold uppercase tracking-wider bg-transparent border-0 transition-opacity hover:opacity-85 cursor-pointer ${APP_ELEVATION.focusRingClass}`}
                              style={{ color: APP_COLORS.textInverse }}
                            >
                              {item.label}
                            </button>
                          )
                        ) : hasChildren ? (
                          <button
                            type="button"
                            onClick={() => handleToggleDropdown(item.id)}
                            aria-expanded={isSubMenuOpen}
                            className={`flex flex-1 items-center justify-between text-left text-xs font-bold uppercase tracking-wider bg-transparent border-0 transition-opacity hover:opacity-85 cursor-pointer ${APP_ELEVATION.focusRingClass}`}
                            style={{
                              color: isSubMenuOpen
                                ? APP_COLORS.secondary
                                : APP_COLORS.textInverse,
                            }}
                          >
                            <span>{item.label}</span>
                            <ChevronDown
                              className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                                isSubMenuOpen ? "rotate-180" : ""
                              }`}
                              style={{ color: APP_COLORS.secondary }}
                              aria-hidden="true"
                            />
                          </button>
                        ) : item.isExternal ? (
                          <a
                            href={item.path}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={handleCloseAllMenus}
                            className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider no-underline transition-opacity hover:opacity-85 ${APP_ELEVATION.focusRingClass}`}
                            style={{ color: APP_COLORS.secondary }}
                          >
                            <span>{item.label}</span>
                            <ArrowUpRight
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        ) : (
                          <NavLink
                            to={item.path}
                            end={item.path === ROUTES.HOME}
                            onClick={handleCloseAllMenus}
                            className={`flex-1 text-xs font-semibold uppercase tracking-wider no-underline transition-opacity hover:opacity-85 ${APP_ELEVATION.focusRingClass}`}
                            style={({ isActive }) => {
                              const active =
                                isActive &&
                                item.path === ROUTES.HOME &&
                                item.refDataName === "home";
                              return {
                                color: active
                                  ? APP_COLORS.secondary
                                  : APP_COLORS.textInverse,
                                fontWeight: active ? "700" : "600",
                              };
                            }}
                          >
                            {item.label}
                          </NavLink>
                        )}
                      </div>

                      {!isLoginTrigger && hasChildren && isSubMenuOpen && (
                        <div
                          className="ml-2 pl-3 pr-2 py-1.5 mb-2 space-y-1 rounded-xl border-l-2"
                          style={{
                            backgroundColor: "rgba(0, 0, 0, 0.25)",
                            borderColor: APP_COLORS.secondary,
                          }}
                        >
                          {item.children.map((child) => {
                            if (child.isExternal) {
                              return (
                                <a
                                  key={child.id}
                                  href={child.path}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={handleCloseAllMenus}
                                  className={`flex items-center justify-between py-1.5 text-[11px] font-bold uppercase tracking-wider no-underline transition-opacity hover:opacity-85 ${APP_ELEVATION.focusRingClass}`}
                                  style={{ color: APP_COLORS.secondary }}
                                >
                                  <span>{child.label}</span>
                                  <ArrowUpRight
                                    className="w-3 h-3"
                                    aria-hidden="true"
                                  />
                                </a>
                              );
                            }

                            return (
                              <NavLink
                                key={child.id}
                                to={child.path}
                                end={child.path === ROUTES.HOME}
                                onClick={handleCloseAllMenus}
                                className={`block py-1.5 text-[11px] font-medium uppercase tracking-wider no-underline transition-opacity hover:opacity-85 ${APP_ELEVATION.focusRingClass}`}
                                style={{
                                  color: "rgba(255, 255, 255, 0.88)",
                                }}
                              >
                                {child.label}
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

      {/* Standalone HSKY Parent Login Modal */}
      <ParentLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={() => setIsLoginModalOpen(false)}
        onRegisterClick={() => {
          setIsLoginModalOpen(false);
          // Registration modal will be connected next
        }}
      />
    </>
  );
};
