import { create } from "zustand";
import { addBreadcrumb } from "../utils/logger";

const MAX_ACTIVE_TOASTS = 2;
const TOAST_DELAY_MS = 3000;
const DEFAULT_TOAST_DURATION_MS = 4500;

/**
 * Tracks active auto-dismiss timers outside Zustand reactive state to prevent
 * unnecessary re-renders and ensure deterministic cleanup.
 */
const toastTimers = new Map();

const recentToastSignatures = new Map(); // Tracks recent toast signatures to block rapid duplicate flooding.

export const useUiStore = create((set, get) => ({
    // --- Mobile Navigation Drawer State ---
    isMobileNavOpen: false,
    openMobileNav: () => {
        addBreadcrumb("ui", "Opened mobile navigation drawer");
        set({ isMobileNavOpen: true });
    },
    closeMobileNav: () => {
        addBreadcrumb("ui", "Closed mobile navigation drawer");
        set({ isMobileNavOpen: false });
    },
    toggleMobileNav: () => {
        const next = !get().isMobileNavOpen;
        addBreadcrumb("ui", next ? "Opened mobile navigation drawer" : "Closed mobile navigation drawer");
        set({ isMobileNavOpen: next });
    },

    // --- Modal State with Single-Active Stacking Lock ---
    activeModal: null, // { id: string, props: Record<string, unknown> } | null
    openModal: (modalId, modalProps = {}) => {
        if (!modalId) return false;

        const currentModal = get().activeModal;

        // Stacking Lock: Ignore if the same modal is already open, or prevent unforced overlay stacking
        if (currentModal) {
            if (currentModal.id === modalId) return false;
            addBreadcrumb("ui", `Modal stacking lock blocked '${modalId}' while '${currentModal.id}' is active`);
            return false;
        }

        addBreadcrumb("ui", `Opened modal: ${modalId}`);
        set({
            activeModal: Object.freeze({
                id: String(modalId),
                props: modalProps,
            }),
        });

        return true;
    },
    closeModal: () => {
        const current = get().activeModal;
        if (!current) return;
        addBreadcrumb("ui", `Closed modal: ${current.id}`);
        set({ activeModal: null });
    },

    // --- Toast Notification Queue with Deduplication & DOM Flood Lock ---
    toasts: [], // Array<{ id: string, type: 'info' | 'success' | 'warning' | 'error', title?: string, message: string }>
    pushToast: ({ type = "info", title = "", message, duration = DEFAULT_TOAST_DURATION_MS }) => {
        const cleanMessage = String(message || "").trim();
        if (!cleanMessage) return null;

        const now = Date.now();
        const signature = `${type}:${cleanMessage}`;
        const lastShownAt = recentToastSignatures.get(signature);

        // Deduplication Lock: Block identical toast messages triggered within 3 seconds
        if (lastShownAt && now - lastShownAt < TOAST_DELAY_MS) return null;
        recentToastSignatures.set(signature, now);

        // Prune stale signatures to prevent Map memory growth
        if (recentToastSignatures.size > 30) {
            for (const [key, timestamp] of recentToastSignatures.entries()) {
                if (now - timestamp >= TOAST_DELAY_MS) recentToastSignatures.delete(key);
            }
        }

        const id = `toast-${now}-${Math.random().toString(36).slice(2, 7)}`;
        const nextToast = Object.freeze({
            id, type, title: String(title || "").trim(), message: cleanMessage,
        });

        set((state) => {
            // Stacking Lock: Cap visible toasts at MAX_ACTIVE_TOASTS (2) and evict oldest
            const trimmedQueue =
                state.toasts.length >= MAX_ACTIVE_TOASTS
                    ? state.toasts.slice(state.toasts.length - (MAX_ACTIVE_TOASTS - 1))
                    : state.toasts;
            
            // Clear timer of any evicted toast
            state.toasts.forEach((existing) => {
                if (!trimmedQueue.some((kept) => kept.id === existing.id)) {
                    const timer = toastTimers.get(existing.id);
                    if (timer) {
                        clearTimeout(timer);
                        toastTimers.delete(existing.id);
                    }
                }
            });

            return { toasts: [...trimmedQueue, nextToast] };
        });

        if (duration > 0) {
            const timer = setTimeout(() => {
                get().dismissToast(id);
            }, duration);
            toastTimers.set(id, timer);
        }

        return id;
    },
    dismissToast: (id) => {
        const timer = toastTimers.get(id);
        if (timer) {
            clearTimeout(timer);
            toastTimers.delete(id);
        }

        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
        }));
    },
    clearAllToasts: () => {
        toastTimers.forEach((timer) => clearTimeout(timer));
        toastTimers.clear();
        set({ toasts: [] });
    },
}));