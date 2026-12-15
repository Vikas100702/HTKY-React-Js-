import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";
import { useUiStore } from "@/store/useUiStore";

const TOAST_VARIANT_STYLES = Object.freeze({
  success: Object.freeze({
    containerClass: "bg-white border-emerald-300/90 text-stone-900",
    accentBarClass: "bg-[#15803D]",
    iconClass: "text-[#15803D]",
    Icon: CheckCircle2,
    ariaLive: "polite",
  }),
  error: Object.freeze({
    containerClass: "bg-white border-red-300/90 text-stone-900",
    accentBarClass: "bg-[#900000]",
    iconClass: "text-[#900000]",
    Icon: AlertCircle,
    ariaLive: "assertive",
  }),
  warning: Object.freeze({
    containerClass: "bg-white border-amber-300/90 text-stone-900",
    accentBarClass: "bg-[#F59E0B]",
    iconClass: "text-[#B45309]",
    Icon: AlertTriangle,
    ariaLive: "polite",
  }),
  info: Object.freeze({
    containerClass: "bg-white border-amber-200/90 text-stone-900",
    accentBarClass: "bg-[#900000]",
    iconClass: "text-[#900000]",
    Icon: Info,
    ariaLive: "polite",
  }),
});

/**
 * Renders the active toast queue (maximum 2 visible notifications) anchored cleanly
 * in the bottom-right viewport on desktop/tablet and bottom-center on mobile.
 */
export const ToastContainer = () => {
  const toasts = useUiStore((state) => state.toasts);
  const dismissToast = useUiStore((state) => state.dismissToast);

  if (!Array.isArray(toasts) || toasts.length === 0) {
    return null;
  }

  return (
    <aside
      aria-label="Notifications"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2.5 pointer-events-none"
    >
      {toasts.map((toast) => {
        const variant =
          TOAST_VARIANT_STYLES[toast.type] || TOAST_VARIANT_STYLES.info;
        const { Icon } = variant;

        return (
          <div
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"}
            aria-live={variant.ariaLive}
            className={`pointer-events-auto relative overflow-hidden rounded-xl border shadow-lg transition-all duration-200 ${variant.containerClass}`}
          >
            <div
              aria-hidden="true"
              className={`absolute left-0 top-0 bottom-0 w-1 ${variant.accentBarClass}`}
            />

            <div className="flex items-start gap-3 p-3.5 pl-4">
              <Icon
                aria-hidden="true"
                className={`w-5 h-5 shrink-0 mt-0.5 ${variant.iconClass}`}
              />

              <div className="flex-1 min-w-0">
                {toast.title && (
                  <p className="text-xs font-bold tracking-wide text-stone-900 mb-0.5">
                    {toast.title}
                  </p>
                )}
                <p className="text-xs sm:text-sm text-stone-700 leading-snug break-words">
                  {toast.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-lg p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        );
      })}
    </aside>
  );
};

export default ToastContainer;
