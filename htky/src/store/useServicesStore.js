import { create } from "zustand";

const omitFieldError = (fieldErrorsMap, serviceKey, fieldName) => {
    if (!serviceKey || !fieldErrorsMap?.[serviceKey]) return fieldErrorsMap;
    const currentServiceErrors = { ...fieldErrorsMap[serviceKey] };
    if (!(fieldName in currentServiceErrors)) return fieldErrorsMap;

    delete currentServiceErrors[fieldName];
    const nextErrorsMap = { ...fieldErrorsMap };

    if (Object.keys(currentServiceErrors).length === 0) {
        delete nextErrorsMap[serviceKey];
    } else {
        nextErrorsMap[serviceKey] = currentServiceErrors;
    }

    return nextErrorsMap;
};

/**
 * Helper to immutably remove all field errors for a specific service.
 */
const omitAllServiceErrors = (fieldErrorsMap, serviceKey) => {
    if (!serviceKey || !fieldErrorsMap?.[serviceKey]) return fieldErrorsMap;
    const nextErrorsMap = { ...fieldErrorsMap };
    delete nextErrorsMap[serviceKey];
    return nextErrorsMap;
};

export const useServicesStore = create((set, get) => ({
    selectedCategory: "IN-TEMPLE",
    searchQuery: "",

    // Per-service lookup tables: serviceId -> value
    selectedDatesMap: {}, // serviceId -> Date[]
    selectedTimeMap: {}, // serviceId -> string ("10:30 AM")
    checkedCategoryMap: {}, // serviceId -> boolean
    categoryQuantitiesMap: {}, // serviceId -> number
    customAmountMap: {}, // serviceId -> number
    selectedDietyMap: {}, // serviceId -> string (Selected Deity Name)

    // Granular per-service, per-field inline validation errors:
    // serviceId -> { diety?: string, date?: string, time?: string, amount?: string }
    fieldErrorsMap: {},

    // Cache of selected service objects for persistent cart calculations
    cartItemsCache: {}, // serviceId -> { id, title, amount, qtyCounterEnabled }

    // Modal Stacking Locks (Rule #3)
    activeModal: null, // null | 'DATE_PICKER' | 'TIME_PICKER' | 'CHECKOUT'
    activeModalServiceId: null,
    activeToast: null, // Retained for backwards-compatibility with non-field alerts

    openModal: (modalType, serviceId = null) => {
        const { activeModal } = get();
        if (activeModal !== null) return false;
        set({ activeModal: modalType, activeModalServiceId: serviceId });
        return true;
    },

    closeModal: () => {
        set({ activeModal: null, activeModalServiceId: null });
    },

    setServiceFieldError: (serviceKey, fieldName, message) =>
        set((state) => {
            if (!serviceKey || !fieldName) return state;
            const cleanMessage = String(message || "").trim();
            if (!cleanMessage) {
                return {
                    fieldErrorsMap: omitFieldError(
                        state.fieldErrorsMap,
                        serviceKey,
                        fieldName,
                    ),
                };
            }
            return {
                fieldErrorsMap: {
                    ...state.fieldErrorsMap,
                    [serviceKey]: {
                        ...(state.fieldErrorsMap[serviceKey] || {}),
                        [fieldName]: cleanMessage,
                    },
                },
            };
        }),

    /**
     * Clears a single field validation error for a specific service item.
     */
    clearServiceFieldError: (serviceKey, fieldName) =>
        set((state) => ({
            fieldErrorsMap: omitFieldError(
                state.fieldErrorsMap,
                serviceKey,
                fieldName,
            ),
        })),

    /**
     * Clears all field validation errors for a specific service item.
     */
    clearServiceErrors: (serviceKey) =>
        set((state) => ({
            fieldErrorsMap: omitAllServiceErrors(state.fieldErrorsMap, serviceKey),
        })),

    showToast: (message, type = "error") => {
        const { activeToast } = get();
        const now = Date.now();
        if (
            activeToast &&
            activeToast.message === message &&
            now - activeToast.timestamp < 2000
        ) {
            return;
        }
        set({ activeToast: { message, type, timestamp: now } });
    },

    clearToast: () => set({ activeToast: null }),

    setSearchQuery: (query) => set({ searchQuery: String(query || "") }),

    setSelectedCategory: (categoryName) =>
        set({ selectedCategory: String(categoryName || "") }),

    /**
     * Atomically updates checkbox state, maintains cart items cache, and clears
     * any stale validation errors on the item.
     */
    toggleCheckbox: (service, isChecked) =>
        set((state) => {
            const serviceKey = service.id;
            const currentQty = state.categoryQuantitiesMap[serviceKey] || 0;

            const nextCheckedMap = {
                ...state.checkedCategoryMap,
                [serviceKey]: isChecked,
            };
            const nextQtyMap = {
                ...state.categoryQuantitiesMap,
                [serviceKey]: isChecked ? (currentQty < 1 ? 1 : currentQty) : 0,
            };

            const nextCache = { ...state.cartItemsCache };
            if (isChecked) {
                nextCache[serviceKey] = {
                    id: serviceKey,
                    title: service.title,
                    amount: Number(service.amount || 0),
                    qtyCounterEnabled: Boolean(service.qtyCounterEnabled),
                };
            } else {
                delete nextCache[serviceKey];
            }

            return {
                checkedCategoryMap: nextCheckedMap,
                categoryQuantitiesMap: nextQtyMap,
                cartItemsCache: nextCache,
                fieldErrorsMap: omitAllServiceErrors(state.fieldErrorsMap, serviceKey),
            };
        }),

    incrementQuantity: (serviceKey) =>
        set((state) => {
            const currentQty = state.categoryQuantitiesMap[serviceKey] || 0;
            return {
                checkedCategoryMap: { ...state.checkedCategoryMap, [serviceKey]: true },
                categoryQuantitiesMap: {
                    ...state.categoryQuantitiesMap,
                    [serviceKey]: currentQty + 1,
                },
            };
        }),

    decrementQuantity: (serviceKey) =>
        set((state) => {
            const currentQty = state.categoryQuantitiesMap[serviceKey] || 1;
            if (currentQty > 1) {
                return {
                    categoryQuantitiesMap: {
                        ...state.categoryQuantitiesMap,
                        [serviceKey]: currentQty - 1,
                    },
                };
            }
            return state;
        }),

    updateCustomAmount: (serviceKey, value) =>
        set((state) => {
            const parsedAmount = parseFloat(value);
            if (!isNaN(parsedAmount) && parsedAmount > 0) {
                return {
                    customAmountMap: {
                        ...state.customAmountMap,
                        [serviceKey]: parsedAmount,
                    },
                    fieldErrorsMap: omitFieldError(
                        state.fieldErrorsMap,
                        serviceKey,
                        "amount",
                    ),
                };
            }
            return {
                customAmountMap: { ...state.customAmountMap, [serviceKey]: 0.0 },
                checkedCategoryMap: {
                    ...state.checkedCategoryMap,
                    [serviceKey]: false,
                },
            };
        }),

    updateSelectedDates: (serviceKey, dates) =>
        set((state) => {
            const normalizedDates = Array.isArray(dates) ? dates : [];
            return {
                selectedDatesMap: {
                    ...state.selectedDatesMap,
                    [serviceKey]: normalizedDates,
                },
                fieldErrorsMap:
                    normalizedDates.length > 0
                        ? omitFieldError(state.fieldErrorsMap, serviceKey, "date")
                        : state.fieldErrorsMap,
            };
        }),

    updateSelectedTime: (serviceKey, time) =>
        set((state) => {
            const cleanTime = String(time || "");
            return {
                selectedTimeMap: {
                    ...state.selectedTimeMap,
                    [serviceKey]: cleanTime,
                },
                fieldErrorsMap: cleanTime
                    ? omitFieldError(state.fieldErrorsMap, serviceKey, "time")
                    : state.fieldErrorsMap,
            };
        }),

    updateSelectedDiety: (serviceKey, dietyName) =>
        set((state) => {
            const cleanDiety = String(dietyName || "");
            return {
                selectedDietyMap: {
                    ...state.selectedDietyMap,
                    [serviceKey]: cleanDiety,
                },
                fieldErrorsMap: cleanDiety
                    ? omitFieldError(state.fieldErrorsMap, serviceKey, "diety")
                    : state.fieldErrorsMap,
            };
        }),

    /**
     * Calculates total active items in cart with defensive fallback.
     */
    getTotalCartCount: () => {
        const { checkedCategoryMap, categoryQuantitiesMap, cartItemsCache } = get();
        let count = 0;

        Object.keys(checkedCategoryMap).forEach((key) => {
            if (checkedCategoryMap[key]) {
                const item = cartItemsCache[key];
                const isQtyEnabled = item?.qtyCounterEnabled;
                count += isQtyEnabled ? Math.max(1, categoryQuantitiesMap[key] || 1) : 1;
            }
        });

        return count;
    },

    /**
     * Calculates total cart dollar value with defensive type casting.
     */
    getTotalCartAmount: () => {
        const {
            checkedCategoryMap,
            categoryQuantitiesMap,
            customAmountMap,
            cartItemsCache,
        } = get();
        let total = 0.0;

        Object.keys(checkedCategoryMap).forEach((key) => {
            if (checkedCategoryMap[key]) {
                const item = cartItemsCache[key];
                if (item) {
                    const apiAmount = parseFloat(item.amount) || 0.0;
                    const basePrice =
                        apiAmount <= 0 ? parseFloat(customAmountMap[key]) || 0.0 : apiAmount;
                    const activeQty = item.qtyCounterEnabled
                        ? Math.max(1, categoryQuantitiesMap[key] || 1)
                        : 1;
                    total += basePrice * activeQty;
                }
            }
        });

        return isNaN(total) ? 0.0 : total;
    },

    /**
     * Clears all transient UI selections (date, time, deity, quantity, custom amount)
     * and any field validation errors for a specific service when removed from cart.
     */
    clearServiceSelection: (serviceKey) =>
        set((state) => {
            if (!serviceKey) return state;
            const nextDates = { ...state.selectedDatesMap };
            const nextTimes = { ...state.selectedTimeMap };
            const nextDieties = { ...state.selectedDietyMap };
            const nextQuantities = { ...state.categoryQuantitiesMap };
            const nextCustomAmounts = { ...state.customAmountMap };

            delete nextDates[serviceKey];
            delete nextTimes[serviceKey];
            delete nextDieties[serviceKey];
            delete nextQuantities[serviceKey];
            delete nextCustomAmounts[serviceKey];

            return {
                selectedDatesMap: nextDates,
                selectedTimeMap: nextTimes,
                selectedDietyMap: nextDieties,
                categoryQuantitiesMap: nextQuantities,
                customAmountMap: nextCustomAmounts,
                fieldErrorsMap: omitAllServiceErrors(state.fieldErrorsMap, serviceKey),
            };
        }),

    /**
     * Flushes all state maps, field errors, and mutex locks on module teardown.
     */
    clearStore: () =>
        set({
            selectedCategory: "IN-TEMPLE",
            searchQuery: "",
            selectedDatesMap: {},
            selectedTimeMap: {},
            selectedDietyMap: {},
            checkedCategoryMap: {},
            categoryQuantitiesMap: {},
            customAmountMap: {},
            fieldErrorsMap: {},
            cartItemsCache: {},
            activeModal: null,
            activeModalServiceId: null,
            activeToast: null,
        }),
}));