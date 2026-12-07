/**
 * @file htky/src/components/shared/CommonCartFooter.jsx
 * @description Flicker-free, responsive High-Contrast Deep Maroon Floating Cart Summary Bar for HTKY.
 * Keeps mobile view compact and overlap-free by using a concise single-line label and
 * right-aligned CTA button on narrow screens (`< 640px`), while preserving the full
 * descriptive readout on `sm:` and larger viewports.
 */

import { useNavigate } from "react-router-dom";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { useCartStore } from "../../store/useCartStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useModalStore } from "../../store/useModalStore";

export const CommonCartFooter = ({
  checkoutPath = "/checkout",
  buttonLabel = "Proceed to Checkout",
  onCheckoutClick = null,
}) => {
  const navigate = useNavigate();

  // Global Stores
  const totalCount = useCartStore((state) => state.totalCount);
  const totalAmount = useCartStore((state) => state.totalAmount);
  const currencySymbol = useCartStore((state) => state.currencySymbol || "$");
  const showToast = useCartStore((state) => state.showToast);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const openModal = useModalStore((state) => state.openModal);

  const handleProceedToCheckout = () => {
    if (totalCount === 0) {
      if (typeof showToast === "function") {
        showToast(
          "Please select at least one service or offering to proceed.",
          "warning",
        );
      } else {
        alert("Please select at least one service or offering to proceed.");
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
    <div className="sticky bottom-3 sm:bottom-4 z-40 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mt-6 pointer-events-none">
      <aside
        role="region"
        aria-label="Shopping Cart Summary"
        className="pointer-events-auto w-full rounded-2xl border-2 border-amber-400/75 bg-gradient-to-r from-[#4A0404] via-[#7A0000] to-[#4A0404] text-white shadow-[0_14px_34px_-6px_rgba(43,0,0,0.55)] px-3.5 py-2.5 sm:px-6 sm:py-3.5 transition-shadow duration-200"
      >
        <div className="flex items-center justify-between gap-3 sm:gap-4">
          {/* Cart Item Count & Total */}
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0 flex-1">
            <div className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-xl bg-white/10 border border-amber-300/45 flex items-center justify-center text-amber-300 shrink-0">
              <ShoppingBag
                className="w-4 h-4 sm:w-5 sm:h-5"
                aria-hidden="true"
              />
              <span
                aria-label={`${totalCount} items in cart`}
                className="absolute -top-1.5 -right-1.5 min-w-[18px] sm:min-w-[20px] h-[18px] sm:h-5 px-1 rounded-full bg-amber-400 text-[#3B0000] font-extrabold text-[10px] sm:text-[11px] flex items-center justify-center shadow-xs border border-[#4A0404]"
              >
                {totalCount}
              </span>
            </div>

            <div className="flex flex-col min-w-0">
              {/* Concise single-line label on mobile (< 640px) */}
              <span className="sm:hidden text-[10px] font-bold text-amber-300/90 uppercase tracking-wider truncate">
                Total Amount
              </span>
              {/* Full descriptive label on sm+ */}
              <span className="hidden sm:inline text-[11px] font-bold text-amber-300/90 uppercase tracking-[0.14em] truncate">
                {totalCount === 1
                  ? "1 Offering Selected"
                  : `${totalCount} Offerings Selected`}{" "}
                • Total Amount
              </span>

              <span className="text-lg sm:text-2xl font-serif font-extrabold text-white leading-tight truncate">
                {currencySymbol}
                {Number(totalAmount || 0).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Checkout Button */}
          <button
            type="button"
            onClick={handleProceedToCheckout}
            disabled={totalCount === 0}
            className={`px-4 sm:px-7 py-2.5 sm:py-3 rounded-xl font-extrabold text-xs sm:text-sm tracking-wider uppercase whitespace-nowrap transition-all duration-200 inline-flex items-center justify-center gap-1.5 sm:gap-2 shrink-0 ${
              totalCount > 0
                ? "bg-amber-400 text-[#3B0000] hover:bg-amber-300 hover:shadow-[0_6px_18px_-4px_rgba(251,191,36,0.5)] active:scale-95 cursor-pointer shadow-sm"
                : "bg-white/15 text-white/40 cursor-not-allowed shadow-none"
            }`}
          >
            <span className="sm:hidden">Checkout</span>
            <span className="hidden sm:inline">{buttonLabel}</span>
            <ArrowRight
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"
              aria-hidden="true"
            />
          </button>
        </div>
      </aside>
    </div>
  );
};
