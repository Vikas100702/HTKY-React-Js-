import { useNavigate } from "react-router-dom";
import { ShoppingCart, ChevronRight } from "lucide-react";
import { useCartStore } from "../../store/useCartStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useModalStore } from "../../store/useModalStore";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

export const CommonCartFooter = ({
  checkoutPath = "/checkout",
  buttonLabel = "Proceed to Checkout",
  onCheckoutClick = null,
}) => {
  const navigate = useNavigate();

  // Global Stores
  const totalCount = useCartStore((state) => state.totalCount);
  const totalAmount = useCartStore((state) => state.totalAmount);
  const currencySymbol = useCartStore((state) => state.currencySymbol);
  const showToast = useCartStore((state) => state.showToast);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const openModal = useModalStore((state) => state.openModal);

  const primaryColor = APP_COLORS?.primary;
  const secondaryColor = APP_COLORS?.secondary;
  const hasItems = totalCount > 0;

  const handleProceedToCheckout = () => {
    if (totalCount === 0) {
      if (typeof showToast === "function") {
        showToast(
          "Please select at least one service or offering to proceed.",
          "warning",
        );
      }
      return;
    }

    if (!isAuthenticated) {
      openModal("SIGN_IN");
      return;
    }

    if (typeof onCheckoutClick === "function") {
      onCheckoutClick();
      return;
    }

    navigate(checkoutPath);
  };

  return (
    <div
      className="fixed bottom-4 right-4 sm:bottom-5 sm:right-6 z-40 pointer-events-none"
      style={{ fontFamily: APP_FONTS?.body }}
    >
      <aside
        role="region"
        aria-label="Shopping Cart Summary"
        className="pointer-events-auto"
      >
        <button
          type="button"
          onClick={handleProceedToCheckout}
          disabled={!hasItems}
          aria-disabled={!hasItems}
          aria-label={
            hasItems
              ? `${buttonLabel}: ${totalCount} ${
                  totalCount === 1 ? "offering" : "offerings"
                }, ${currencySymbol}${Number(totalAmount || 0).toFixed(2)}`
              : "Cart is empty. Select an offering to proceed."
          }
          className={`group relative inline-flex items-center gap-2.5 rounded-full border p-1.5 pr-3 sm:pr-3.5 backdrop-blur-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 ${
            hasItems
              ? "border-amber-400/45 shadow-[0_10px_28px_-6px_rgba(43,0,0,0.48)] hover:-translate-y-0.5 hover:border-amber-300/75 hover:shadow-[0_14px_32px_-6px_rgba(43,0,0,0.58)] active:scale-95 cursor-pointer"
              : "border-stone-300/90 bg-[#FFFDF9]/95 text-stone-400 shadow-[0_6px_18px_-6px_rgba(0,0,0,0.12)] cursor-not-allowed"
          }`}
          style={
            hasItems
              ? {
                  background: `linear-gradient(135deg, #4A0404 0%, ${primaryColor} 60%, #5C0000 100%)`,
                  color: APP_COLORS?.textInverse,
                }
              : undefined
          }
        >
          {/* Icon Container + Count Badge */}
          <span
            className={`relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
              hasItems
                ? "bg-white/10 border-amber-300/25 group-hover:bg-white/15"
                : "bg-stone-100 border-stone-200 text-stone-400"
            }`}
            style={hasItems ? { color: secondaryColor } : undefined}
          >
            <ShoppingCart
              className="w-4 h-4 sm:w-[18px] sm:h-[18px] stroke-[2.2]"
              aria-hidden="true"
            />
            <span
              aria-hidden="true"
              className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full font-extrabold text-[10px] leading-none flex items-center justify-center ${
                hasItems ? "shadow-xs" : "bg-stone-300 text-stone-600"
              }`}
              style={
                hasItems
                  ? {
                      backgroundColor: secondaryColor,
                      color: "#2A1700",
                    }
                  : undefined
              }
            >
              {totalCount}
            </span>
          </span>

          {/* Clean Subtotal Readout (No redundant "X ITEMS" label when active) */}
          <span className="flex items-center gap-2 text-left">
            {hasItems ? (
              <span
                className="text-base sm:text-lg font-extrabold text-white tabular-nums tracking-tight"
                style={{ fontFamily: APP_FONTS?.heading }}
              >
                {currencySymbol}
                {Number(totalAmount || 0).toFixed(2)}
              </span>
            ) : (
              <span className="flex flex-col leading-none">
                <span className="text-[9px] font-bold uppercase tracking-widest text-stone-400">
                  Cart Empty
                </span>
                <span
                  className="mt-0.5 text-sm font-bold text-stone-500 tabular-nums tracking-tight"
                  style={{ fontFamily: APP_FONTS?.heading }}
                >
                  {currencySymbol}
                  {Number(totalAmount || 0).toFixed(2)}
                </span>
              </span>
            )}

            {hasItems && (
              <>
                <span
                  className="h-5 w-px bg-amber-300/20 mx-0.5"
                  aria-hidden="true"
                />
                <span
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/15 text-amber-200 transition-all duration-200 group-hover:bg-amber-400 group-hover:text-[#3B0000] group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
              </>
            )}
          </span>
        </button>
      </aside>
    </div>
  );
};
