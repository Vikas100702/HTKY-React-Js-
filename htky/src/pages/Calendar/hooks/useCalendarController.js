/**
 * @file htky/src/pages/Calendar/hooks/useCalendarController.js
 * @description State and business controller for the Temple Festival & Panchangam Calendar.
 * Manages active tabs, view modes (month/week/day), date navigation, multi-field event search,
 * past-date guards, and user-confirmed single-slot Calendar cart replacement/removal.
 */

import { useState, useMemo, useCallback } from "react";
import {
    useGetEventCalendar,
    useGetPanchangamCalendar,
    toMidnightKey,
} from "../../../hooks/queries/Calendar/useCalendar";
import { useCartStore } from "../../../store/useCartStore";

const buildCartItemId = (ev, dateKey) =>
    `${ev.id || ev.refDataName}_${dateKey}`;

/**
 * Identifies cart items originating either from the Calendar page or from the Events page
 * so they can be replaced when a new Calendar service is added, without touching regular
 * Services, Sponsorships, or Donations.
 */
const isCalendarOrEventCartItem = (item) => {
    if (!item) return false;
    if (item.isCalendarItem || item.source === "CALENDAR") return true;

    const category = String(item.category || "").trim().toUpperCase();
    const itemType = String(item.itemType || "").trim().toUpperCase();
    const serviceCat = String(item.serviceCategoryTypes || "")
        .trim()
        .toUpperCase();

    return (
        category === "EVENT" ||
        itemType === "EVENT" ||
        serviceCat === "EVENTS" ||
        serviceCat === "EVENT"
    );
};

const formatCartItemDate = (item) => {
    const firstDate = Array.isArray(item?.selectedDates)
        ? item.selectedDates[0]
        : item?.selectedDates || item?.eventDate;

    if (!firstDate) return "";
    const parsed = new Date(firstDate);
    if (isNaN(parsed.getTime())) return String(firstDate);

    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

export const useCalendarController = () => {
    const [activeTab, setActiveTab] = useState("calendar"); // 'calendar' | 'panchangam'
    const [viewMode, setViewMode] = useState("month"); // 'month' | 'week' | 'day'
    const [currentDate, setCurrentDate] = useState(() => new Date());
    const [selectedDate, setSelectedDate] = useState(() => new Date());
    const [searchQuery, setSearchQuery] = useState("");
    const [pendingCartAction, setPendingCartAction] = useState(null);

    const { data: eventMap = {}, isLoading: isEventsLoading } =
        useGetEventCalendar();
    const { data: panchangamMap = {}, isLoading: isPanchangamLoading } =
        useGetPanchangamCalendar();

    const cartItems = useCartStore((state) => state.items || []);
    const insertItem = useCartStore(
        (state) => state.insertItem || state.addItem || state.upsertItem,
    );
    const removeItem = useCartStore((state) => state.removeItem);

    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    // Navigation handlers
    const goToToday = useCallback(() => {
        const today = new Date();
        setCurrentDate(today);
        setSelectedDate(today);
    }, []);

    const goToPrevious = useCallback(() => {
        setCurrentDate((prev) => {
            const d = new Date(prev);
            if (viewMode === "day") {
                d.setDate(d.getDate() - 1);
                setSelectedDate(new Date(d));
            } else if (viewMode === "week") {
                d.setDate(d.getDate() - 7);
            } else {
                d.setMonth(d.getMonth() - 1);
            }
            return d;
        });
    }, [viewMode]);

    const goToNext = useCallback(() => {
        setCurrentDate((prev) => {
            const d = new Date(prev);
            if (viewMode === "day") {
                d.setDate(d.getDate() + 1);
                setSelectedDate(new Date(d));
            } else if (viewMode === "week") {
                d.setDate(d.getDate() + 7);
            } else {
                d.setMonth(d.getMonth() + 1);
            }
            return d;
        });
    }, [viewMode]);

    const selectDate = useCallback((date) => {
        setSelectedDate(date);
        setCurrentDate(date);
    }, []);

    // Month Grid Calculation
    const monthDays = useMemo(() => {
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const startDayIndex = new Date(currentYear, currentMonth, 1).getDay();
        const prevMonthDaysCount = new Date(currentYear, currentMonth, 0).getDate();
        const days = [];

        for (let i = startDayIndex - 1; i >= 0; i--) {
            const d = new Date(currentYear, currentMonth - 1, prevMonthDaysCount - i);
            const key = toMidnightKey(d);
            days.push({
                date: d,
                dayNumber: d.getDate(),
                key,
                isCurrentMonth: false,
                events: eventMap[key] || [],
                panchangam: panchangamMap[key] || null,
            });
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const d = new Date(currentYear, currentMonth, day);
            const key = toMidnightKey(d);
            days.push({
                date: d,
                dayNumber: day,
                key,
                isCurrentMonth: true,
                events: eventMap[key] || [],
                panchangam: panchangamMap[key] || null,
            });
        }

        const remainingCells = (7 - (days.length % 7)) % 7;
        for (let day = 1; day <= remainingCells; day++) {
            const d = new Date(currentYear, currentMonth + 1, day);
            const key = toMidnightKey(d);
            days.push({
                date: d,
                dayNumber: day,
                key,
                isCurrentMonth: false,
                events: eventMap[key] || [],
                panchangam: panchangamMap[key] || null,
            });
        }

        return days;
    }, [currentYear, currentMonth, eventMap, panchangamMap]);

    // Week View Days
    const weekDays = useMemo(() => {
        const startOfWeek = new Date(currentDate);
        const dayOfWeek = startOfWeek.getDay();
        startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);

        const days = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(startOfWeek);
            d.setDate(d.getDate() + i);
            const key = toMidnightKey(d);
            days.push({
                date: d,
                dayNumber: d.getDate(),
                key,
                events: eventMap[key] || [],
                panchangam: panchangamMap[key] || null,
            });
        }
        return days;
    }, [currentDate, eventMap, panchangamMap]);

    // Selected Day Details & Past-Date Check
    const selectedKey = toMidnightKey(selectedDate);
    const todayKey = toMidnightKey(new Date());
    const isPastSelectedDate = selectedKey < todayKey;

    const selectedEvents = useMemo(() => {
        const list = eventMap[selectedKey] || [];
        const q = searchQuery.trim().toLowerCase();
        if (!q) return list;
        return list.filter(
            (ev) =>
                (ev.refDataName || "").toLowerCase().includes(q) ||
                (ev.dayTypes || "").toLowerCase().includes(q) ||
                (ev.description || "").toLowerCase().includes(q),
        );
    }, [eventMap, selectedKey, searchQuery]);

    const selectedPanchangam = panchangamMap[selectedKey] || null;

    // Cart Lookup
    const calendarCartIdsSet = useMemo(() => {
        const set = new Set();
        cartItems.forEach((item) => {
            if (item?.id && (item.isCalendarItem || item.source === "CALENDAR")) {
                set.add(String(item.id));
            }
        });
        return set;
    }, [cartItems]);

    const isEventInCart = useCallback(
        (ev) => {
            if (!ev?.isServiceItem) return false;
            const scopedId = buildCartItemId(ev, selectedKey);
            return calendarCartIdsSet.has(scopedId);
        },
        [calendarCartIdsSet, selectedKey],
    );

    // Internal helper to insert a single Calendar item into cart
    const insertCalendarServiceToCart = useCallback(
        (ev, dateObj, dateKey) => {
            const scopedId = buildCartItemId(ev, dateKey);
            const upperCat = String(ev.serviceCategoryTypes || "").toUpperCase();
            const isSponsorshipItem = upperCat.includes("SPONSOR");
            const isEventItem = upperCat.includes("EVENT");

            const resolvedDisplayCategory = isSponsorshipItem
                ? "SPONSORSHIP"
                : isEventItem
                    ? "EVENT"
                    : "SERVICE";

            const resolvedItemType = isSponsorshipItem
                ? "SPONSORSHIP"
                : isEventItem
                    ? "EVENT"
                    : "SERVICE";

            const normalizedTime =
                ev.startTime && ev.startTime !== "ALL DAY" ? ev.startTime : "";

            const payload = {
                id: scopedId,
                serviceId: ev.id,
                source: "CALENDAR",
                isCalendarItem: true,
                title: ev.refDataName,
                refDataName: ev.refDataName,
                amount: Number(ev.serviceAmount || 0),
                quantity: 1,
                qtyCounterEnabled: false,
                image: ev.imageUrl || "",
                category: resolvedDisplayCategory,
                itemType: resolvedItemType,
                serviceCategoryTypes: ev.serviceCategoryTypes || "IN-TEMPLE",
                serviceTypes: ev.serviceTypes || "",
                bookingType: ev.bookingType || "PAY NOW",
                dayTypes: ev.dayTypes || "",
                selectedDates: [new Date(dateObj)],
                selectedTime: normalizedTime,
                selectedDiety: "",
                includeSankalpam: ev.includeSankalpam || "NO",
                rawItem: ev.rawItem || ev,
            };

            if (typeof insertItem === "function") {
                insertItem(payload);
            }
        },
        [insertItem],
    );

    // Triggered when user clicks "Add to Cart" or "Added to Cart" on a service card
    const handleToggleEventInCart = useCallback(
        (ev) => {
            if (
                !ev?.isServiceItem ||
                ev.isAvailable === false ||
                isPastSelectedDate
            ) {
                return;
            }

            const scopedId = buildCartItemId(ev, selectedKey);
            const alreadyInCart = calendarCartIdsSet.has(scopedId);

            // 1. User wants to remove the already-added Calendar service -> ask confirmation
            if (alreadyInCart) {
                const currentItem = cartItems.find(
                    (item) => String(item?.id) === scopedId,
                );
                setPendingCartAction({
                    type: "remove",
                    targetEvent: ev,
                    targetDate: new Date(selectedDate),
                    targetDateKey: selectedKey,
                    targetDateLabel: selectedDate.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                    }),
                    existingItems: currentItem
                        ? [
                            {
                                id: currentItem.id,
                                title: currentItem.title || currentItem.refDataName || ev.refDataName,
                                dateLabel: formatCartItemDate(currentItem),
                            },
                        ]
                        : [
                            {
                                id: scopedId,
                                title: ev.refDataName,
                                dateLabel: selectedDate.toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                }),
                            },
                        ],
                });
                return;
            }

            // 2. Check if any prior Calendar or Events-page item is already in the cart
            const conflictingItems = cartItems.filter(isCalendarOrEventCartItem);

            if (conflictingItems.length > 0) {
                setPendingCartAction({
                    type: "replace",
                    targetEvent: ev,
                    targetDate: new Date(selectedDate),
                    targetDateKey: selectedKey,
                    targetDateLabel: selectedDate.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                    }),
                    existingItems: conflictingItems.map((item) => ({
                        id: item.id,
                        title: item.title || item.refDataName || "Previous Service",
                        dateLabel: formatCartItemDate(item),
                    })),
                });
                return;
            }

            // 3. No prior Calendar/Event item in cart -> add directly
            insertCalendarServiceToCart(ev, selectedDate, selectedKey);
        },
        [
            isPastSelectedDate,
            selectedKey,
            calendarCartIdsSet,
            cartItems,
            selectedDate,
            insertCalendarServiceToCart,
        ],
    );

    // Confirmed in modal: execute replace or remove
    const confirmCartAction = useCallback(() => {
        if (!pendingCartAction) return;

        if (typeof removeItem === "function") {
            cartItems.forEach((existingItem) => {
                if (isCalendarOrEventCartItem(existingItem) && existingItem?.id) {
                    removeItem(existingItem.id);
                }
            });
        }

        if (pendingCartAction.type === "replace") {
            insertCalendarServiceToCart(
                pendingCartAction.targetEvent,
                pendingCartAction.targetDate,
                pendingCartAction.targetDateKey,
            );
        }

        setPendingCartAction(null);
    }, [pendingCartAction, removeItem, cartItems, insertCalendarServiceToCart]);

    const cancelCartAction = useCallback(() => {
        setPendingCartAction(null);
    }, []);

    return {
        activeTab,
        setActiveTab,
        viewMode,
        setViewMode,
        currentDate,
        selectedDate,
        searchQuery,
        setSearchQuery,
        currentYear,
        currentMonth,
        monthDays,
        weekDays,
        selectedEvents,
        selectedPanchangam,
        isPastSelectedDate,
        isEventsLoading,
        isPanchangamLoading,
        goToToday,
        goToPrevious,
        goToNext,
        selectDate,
        isEventInCart,
        handleToggleEventInCart,
        pendingCartAction,
        confirmCartAction,
        cancelCartAction,
    };
};

export default useCalendarController;