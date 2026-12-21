import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { APP_COLORS } from "@/constants/appColors";
import { APP_FONTS } from "@/constants/appTheme";

const SCROLL_BOTTOM_THRESHOLD_PX = 8;

const ConsentPolicyModalContent = ({ policy, onAccept, onCancel }) => {
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const scrollContainerRef = useRef(null);

  const primaryColor = APP_COLORS?.primary || "#900000";

  // Escape key & body scroll lock cleanup
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCancel?.();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onCancel]);

  // If the content fits without needing a scrollbar, unlock
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return undefined;

    const frameId = window.requestAnimationFrame(() => {
      if (el.scrollHeight <= el.clientHeight + SCROLL_BOTTOM_THRESHOLD_PX) {
        setHasScrolledToBottom(true);
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const handleScroll = (e) => {
    if (hasScrolledToBottom) return;
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollTop + clientHeight >= scrollHeight - SCROLL_BOTTOM_THRESHOLD_PX) {
      setHasScrolledToBottom(true);
    }
  };

  const canAccept = hasScrolledToBottom && isChecked;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`consent-modal-title-${policy.id}`}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-stone-950/65 backdrop-blur-xs p-4"
      style={{ fontFamily: APP_FONTS?.body }}
    >
      <div className="fixed inset-0" onClick={onCancel} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-2xl rounded-xl border border-stone-300 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-stone-200 bg-[#FAF8F5] shrink-0">
          <h3
            id={`consent-modal-title-${policy.id}`}
            className="text-base sm:text-lg font-bold"
            style={{ color: primaryColor, fontFamily: APP_FONTS?.heading }}
          >
            {policy.title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close consent dialog"
            className="w-8 h-8 rounded-full border border-stone-300 bg-white text-stone-600 hover:text-stone-900 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Policy Text */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="px-5 py-4 overflow-y-auto flex-1 text-sm sm:text-base text-stone-800 leading-relaxed space-y-3"
        >
          <div
            className="space-y-3"
            dangerouslySetInnerHTML={{ __html: policy.contentHtml }}
          />
        </div>

        {/* Footer: Scroll Hint, Checkbox & Actions */}
        <div className="px-5 py-4 border-t border-stone-200 bg-white space-y-3 shrink-0">
          {!hasScrolledToBottom && (
            <p className="text-xs font-medium text-amber-700">
              Please scroll to the bottom to read the full text before
              accepting.
            </p>
          )}

          <label
            className={`flex items-start gap-2.5 text-xs font-bold uppercase tracking-wide ${
              hasScrolledToBottom
                ? "text-stone-900 cursor-pointer"
                : "text-stone-400 cursor-not-allowed"
            }`}
          >
            <input
              type="checkbox"
              disabled={!hasScrolledToBottom}
              checked={isChecked}
              onChange={(e) => setIsChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-stone-300 accent-[#900000] disabled:cursor-not-allowed"
            />
            <span>{policy.checkboxLabel}</span>
          </label>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={!canAccept}
              onClick={onAccept}
              className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              Accept
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ConsentPolicyModal = ({ isOpen, policy, onAccept, onCancel }) => {
  if (!isOpen || !policy) return null;

  return (
    <ConsentPolicyModalContent
      key={policy.id}
      policy={policy}
      onAccept={onAccept}
      onCancel={onCancel}
    />
  );
};

export default ConsentPolicyModal;
