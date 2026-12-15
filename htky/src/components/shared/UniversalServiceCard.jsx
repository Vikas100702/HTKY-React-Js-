// import { useState, useRef, useEffect, useMemo } from "react";
// import { Check, Sparkles, AlertCircle } from "lucide-react";
// import { ENV_CONFIG } from "@shared/config/envConfig";
// import { useServicesStore } from "../../store/useServicesStore";
// import { useGetDieties } from "../../hooks/queries/Services/Book_Services/useGetDieties";
// import { useCartStore } from "../../store/useCartStore";
// import {
//   checkIsServiceGreyScale,
//   calculateAvailableDates,
//   getSelectedOccurrences,
//   formatSlashDate,
// } from "../../utils/serviceDateUtils";
// import {
//   fetchServiceAvailability,
//   fetchTithiDates,
//   IN_TEMPLE_CATEGORY,
// } from "../../hooks/queries/Services/Book_Services/useGetServices";
// import { ServiceDatePickerModal } from "../services/ServiceDatePickerModal";
// import { ServiceTimePickerModal } from "../services/ServiceTimePickerModal";
// import useRecurringCartStore from "../../store/useRecurringCartStore";

// const EMPTY_FIELD_ERRORS = Object.freeze({});
// const EMPTY_STRING_MAP = Object.freeze({});

// const TITHI_KEYWORDS = Object.freeze([
//   "PRATIPADA",
//   "DWITIYA",
//   "TRITIYA",
//   "CHATURTHI",
//   "PANCHAMI",
//   "SHASHDI",
//   "SAPTAMI",
//   "ASHTAMI",
//   "NAVAMI",
//   "DASHAMI",
//   "EKADASHI",
//   "DWADASHI",
//   "TRAYODASHI",
//   "CHATURDASHI",
//   "PURNIMA",
//   "AMAVASYA",
// ]);

// const resolveMediaUrl = (rawPath) => {
//   if (!rawPath || typeof rawPath !== "string" || !rawPath.trim()) return "";
//   const trimmed = rawPath.trim();
//   if (
//     trimmed.startsWith("http://") ||
//     trimmed.startsWith("https://") ||
//     trimmed.startsWith("data:") ||
//     trimmed.startsWith("blob:")
//   ) {
//     return trimmed;
//   }
//   const base = String(ENV_CONFIG?.BASE_URL || "").replace(/\/+$/, "");
//   const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
//   return base ? `${base}${cleanPath}` : cleanPath;
// };

// const InlineFieldError = ({ message, id }) => {
//   if (!message) return null;
//   return (
//     <p
//       id={id}
//       role="alert"
//       className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-red-600 leading-tight"
//     >
//       <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
//       <span>{message}</span>
//     </p>
//   );
// };

// export const UniversalServiceCard = ({
//   service,
//   currencySymbol = "$",
//   facilityControl = null,
// }) => {
//   const serviceKey = service.id;
//   const isFacilityMode = Boolean(facilityControl);
//   const isGrey = isFacilityMode
//     ? Boolean(facilityControl.isBlocked)
//     : checkIsServiceGreyScale(service);
//   const abortControllerRef = useRef(null);
//   const isMountedRef = useRef(true);

//   const resolvedCategoryRaw = String(
//     service.serviceCategoryTypes || service.rawItem?.serviceCategoryTypes || "",
//   ).toUpperCase();
//   const resolvedServiceTypeRaw = String(
//     service.serviceTypes || service.rawItem?.serviceTypes || "",
//   ).toUpperCase();

//   const isDonationItem =
//     !isFacilityMode &&
//     (resolvedCategoryRaw.includes("DONATION") ||
//       resolvedServiceTypeRaw.includes("DONATION"));
//   const isRecurringDonation =
//     !isFacilityMode &&
//     (resolvedServiceTypeRaw.includes("RECURRING") ||
//       resolvedCategoryRaw.includes("RECURRING"));

//   const globalInsertItem = useCartStore(
//     (state) => state.insertItem || state.addItem || state.upsertItem,
//   );
//   const globalRemoveItem = useCartStore((state) => state.removeItem);
//   const globalUpdateQuantity = useCartStore((state) => state.updateQuantity);
//   const globalCartItems = useCartStore((state) => state.items || []);

//   const recurringInsertItem = useRecurringCartStore(
//     (state) => state.insertItem || state.addItem,
//   );
//   const recurringRemoveItem = useRecurringCartStore(
//     (state) => state.removeItem,
//   );
//   const recurringCartItems = useRecurringCartStore(
//     (state) => state.items || [],
//   );

//   const insertItem = isRecurringDonation
//     ? recurringInsertItem
//     : globalInsertItem;
//   const removeItemFromCart = isRecurringDonation
//     ? recurringRemoveItem
//     : globalRemoveItem;
//   const updateQuantityInCart = isRecurringDonation
//     ? () => {}
//     : globalUpdateQuantity;
//   const cartItems = isRecurringDonation ? recurringCartItems : globalCartItems;

//   const showQtyCounter = isFacilityMode
//     ? !isGrey && Boolean(service.qtyCounterEnabled)
//     : !isDonationItem && Boolean(service.qtyCounterEnabled);

//   const isCheckedInCart = isFacilityMode
//     ? Boolean(facilityControl.isChecked)
//     : cartItems.some((item) => item.id === serviceKey);

//   // Master Diety list from API
//   const { data: masterDieties = [], isLoading: isDietiesLoading } =
//     useGetDieties();

//   // Zustand State Selectors (Stable references for React 19 useSyncExternalStore)
//   const categoryQuantitiesMap = useServicesStore(
//     (state) => state.categoryQuantitiesMap,
//   );
//   const selectedDatesMap = useServicesStore((state) => state.selectedDatesMap);
//   const selectedTimeMap = useServicesStore((state) => state.selectedTimeMap);
//   const selectedDietyMap = useServicesStore(
//     (state) => state.selectedDietyMap || EMPTY_STRING_MAP,
//   );
//   const fieldErrors = useServicesStore(
//     (state) => state.fieldErrorsMap?.[serviceKey] || EMPTY_FIELD_ERRORS,
//   );
//   const activeModal = useServicesStore((state) => state.activeModal);
//   const activeModalServiceId = useServicesStore(
//     (state) => state.activeModalServiceId,
//   );
//   const customAmountMap = useServicesStore((state) => state.customAmountMap);
//   const updateCustomAmount = useServicesStore(
//     (state) => state.updateCustomAmount,
//   );

//   const parsedServiceAmount = isFacilityMode
//     ? isGrey
//       ? 0
//       : Number(facilityControl.unitPrice ?? service.amount ?? 0) || 0
//     : parseFloat(
//         String(service?.amount ?? service?.serviceAmount ?? "0").replace(
//           /[^0-9.]/g,
//           "",
//         ),
//       ) || 0;
//   const isCustomAmount = !isFacilityMode && parsedServiceAmount <= 0;

//   // Zustand Store Actions
//   const toggleCheckbox = useServicesStore((state) => state.toggleCheckbox);
//   const incrementQuantity = useServicesStore(
//     (state) => state.incrementQuantity,
//   );
//   const decrementQuantity = useServicesStore(
//     (state) => state.decrementQuantity,
//   );
//   const updateSelectedDates = useServicesStore(
//     (state) => state.updateSelectedDates,
//   );
//   const updateSelectedTime = useServicesStore(
//     (state) => state.updateSelectedTime,
//   );
//   const updateSelectedDiety = useServicesStore(
//     (state) => state.updateSelectedDiety,
//   );
//   const clearServiceSelection = useServicesStore(
//     (state) => state.clearServiceSelection,
//   );
//   const setServiceFieldError = useServicesStore(
//     (state) => state.setServiceFieldError,
//   );
//   const clearServiceErrors = useServicesStore(
//     (state) => state.clearServiceErrors,
//   );

//   const openModal = useServicesStore((state) => state.openModal);
//   const closeModal = useServicesStore((state) => state.closeModal);
//   const showToast = useServicesStore((state) => state.showToast);

//   const cartItem = cartItems.find(
//     (item) => (item.id || item._id) === serviceKey,
//   );
//   const quantity = isFacilityMode
//     ? Number(facilityControl.quantity) || 1
//     : cartItem
//       ? Number(cartItem.quantity) || 1
//       : categoryQuantitiesMap[serviceKey] || 1;
//   const selectedDates = selectedDatesMap[serviceKey] || [];
//   const selectedTime = selectedTimeMap[serviceKey] || "";
//   const selectedDiety = selectedDietyMap[serviceKey] || "";

//   const [availableDatesList, setAvailableDatesList] = useState([]);
//   const [availabilityMap, setAvailabilityMap] = useState({});
//   const [isSlotLoading, setIsSlotLoading] = useState(false);
//   const [failedImageSrc, setFailedImageSrc] = useState("");

//   const rawImageCandidate =
//     service.imageUrl ||
//     service.image ||
//     service.Image ||
//     service.rawItem?.Image ||
//     service.rawItem?.image ||
//     "";
//   const resolvedImageSrc = useMemo(
//     () => resolveMediaUrl(rawImageCandidate),
//     [rawImageCandidate],
//   );

//   const isDTVisible = !isFacilityMode && Boolean(service?.isDTVisible);
//   const isTimeVisible = !isFacilityMode && Boolean(service?.isTimeVisible);
//   const isDietyDropdownVisible =
//     !isFacilityMode && Boolean(service?.isDietySelected);

//   // Compute Diety Dropdown Options
//   const dietyOptions = useMemo(() => {
//     if (!isDietyDropdownVisible) return [];

//     const rawDiety = service?.dietyName;
//     if (typeof rawDiety === "string" && rawDiety.trim().length > 0) {
//       return rawDiety
//         .split(/[,&]/)
//         .map((d) => d.trim())
//         .filter(Boolean);
//     }

//     if (Array.isArray(rawDiety) && rawDiety.length > 0) {
//       return rawDiety.map((d) => String(d).trim()).filter(Boolean);
//     }

//     return masterDieties
//       .map((d) => (typeof d === "string" ? d : d?.name || d?.refDataName || ""))
//       .map((name) => String(name).trim())
//       .filter(Boolean);
//   }, [isDietyDropdownVisible, service?.dietyName, masterDieties]);

//   useEffect(() => {
//     isMountedRef.current = true;
//     return () => {
//       isMountedRef.current = false;
//       if (abortControllerRef.current) abortControllerRef.current.abort();
//     };
//   }, []);

//   const handleDateTap = async () => {
//     if (abortControllerRef.current) abortControllerRef.current.abort();
//     abortControllerRef.current = new AbortController();
//     const signal = abortControllerRef.current.signal;

//     try {
//       setIsSlotLoading(true);
//       let slotsMap = {};

//       if (service.bookingLimitPerDay > 0) {
//         slotsMap = await fetchServiceAvailability(
//           {
//             serviceSetup: service.title,
//             startDate: service.startDate || "",
//             endDate: service.endDate || "",
//             serviceTypes: service.serviceTypes || IN_TEMPLE_CATEGORY,
//           },
//           signal,
//         );
//         if (isMountedRef.current) setAvailabilityMap(slotsMap);
//       }

//       const dayTypesUpper = (service.dayTypes || "").toUpperCase();
//       const matchedTithi = TITHI_KEYWORDS.find((t) =>
//         dayTypesUpper.includes(t),
//       );

//       let dates = [];
//       if (matchedTithi) {
//         dates = await fetchTithiDates(matchedTithi, signal);
//       } else {
//         dates = calculateAvailableDates({
//           dayTypes: service.dayTypes,
//           startDate: service.startDate,
//           endDate: service.endDate,
//           bookingLimitPerDay: service.bookingLimitPerDay,
//           holdingDates: service.holdingDates,
//           availabilityMap: slotsMap,
//         });
//       }

//       if (isMountedRef.current) {
//         setAvailableDatesList(dates);
//         openModal("DATE_PICKER", serviceKey);
//       }
//     } catch (err) {
//       if (err?.name !== "AbortError" && err?.name !== "CanceledError") {
//         showToast("Unable to load booking slots. Please try again.", "error");
//       }
//     } finally {
//       if (isMountedRef.current) setIsSlotLoading(false);
//     }
//   };

//   const handleTimeTap = () => {
//     if (isDTVisible && selectedDates.length === 0) {
//       setServiceFieldError(
//         serviceKey,
//         "date",
//         "Please select a date before choosing a time.",
//       );
//       return;
//     }
//     openModal("TIME_PICKER", serviceKey);
//   };

//   const handleCheckboxChange = (e) => {
//     if (isFacilityMode) {
//       if (!isGrey && typeof facilityControl.onToggleSelect === "function") {
//         facilityControl.onToggleSelect();
//       }
//       return;
//     }

//     const checked = e.target.checked;

//     if (checked) {
//       let hasValidationError = false;

//       if (isDietyDropdownVisible && !selectedDiety) {
//         setServiceFieldError(
//           serviceKey,
//           "diety",
//           "Please select a diety from the dropdown.",
//         );
//         hasValidationError = true;
//       }

//       if (isDTVisible && selectedDates.length === 0) {
//         setServiceFieldError(
//           serviceKey,
//           "date",
//           "Please select a date to proceed.",
//         );
//         hasValidationError = true;
//       }

//       if (isTimeVisible && !selectedTime) {
//         setServiceFieldError(
//           serviceKey,
//           "time",
//           "Please select a preferred time.",
//         );
//         hasValidationError = true;
//       }

//       const rawInputAmt =
//         customAmountMap[serviceKey] !== undefined
//           ? customAmountMap[serviceKey]
//           : cartItem?.amount || 0;
//       const finalPrice =
//         parsedServiceAmount > 0
//           ? parsedServiceAmount
//           : parseFloat(rawInputAmt || 0);

//       if (isCustomAmount && (!Number.isFinite(finalPrice) || finalPrice <= 0)) {
//         setServiceFieldError(
//           serviceKey,
//           "amount",
//           "Please enter a valid offering amount.",
//         );
//         hasValidationError = true;
//       }

//       if (hasValidationError) {
//         return;
//       }

//       clearServiceErrors(serviceKey);

//       const resolvedCategoryType =
//         service.serviceCategoryTypes ||
//         service.rawItem?.serviceCategoryTypes ||
//         "IN-TEMPLE";
//       const upperCat = String(resolvedCategoryType).toUpperCase();
//       const isSponsorshipItem = upperCat.includes("SPONSOR");
//       const isEventItem = upperCat.includes("EVENT");

//       const resolvedDisplayCategory = isSponsorshipItem
//         ? "SPONSORSHIP"
//         : isDonationItem
//           ? String(service.serviceTypes || "RECURRING DONATIONS").toUpperCase()
//           : isEventItem
//             ? "EVENT"
//             : "SERVICE";

//       const resolvedItemType = isSponsorshipItem
//         ? "SPONSORSHIP"
//         : isDonationItem
//           ? "DONATION"
//           : isEventItem
//             ? "EVENT"
//             : "SERVICE";

//       const cartPayload = {
//         id: service.id,
//         title: service.title,
//         refDataName: service.title,
//         amount: finalPrice,
//         quantity: isDonationItem ? 0 : quantity || 1,
//         qtyCounterEnabled: isDonationItem
//           ? false
//           : Boolean(service.qtyCounterEnabled),
//         image: resolvedImageSrc,
//         category: resolvedDisplayCategory,
//         itemType: resolvedItemType,
//         serviceCategoryTypes: resolvedCategoryType,
//         serviceTypes:
//           service.serviceTypes || service.rawItem?.serviceTypes || "",
//         bookingType: service.bookingType || service.rawItem?.bookingType || "",
//         dayTypes: service?.dayTypes || service.rawItem?.dayTypes || "",
//         selectedDates: selectedDates || [],
//         selectedTime: selectedTime || "",
//         selectedDiety: selectedDiety || "",
//         includeSankalpam:
//           service.includeSankalpam || service.rawItem?.includeSankalpam || "",
//         rawItem: service.rawItem || service,
//       };

//       if (typeof insertItem === "function") {
//         insertItem(cartPayload);
//       }
//     } else {
//       if (typeof removeItemFromCart === "function") {
//         removeItemFromCart(serviceKey);
//       }
//       clearServiceSelection(serviceKey);
//       return;
//     }

//     toggleCheckbox(service, checked);
//   };

//   const handleQuantityIncrease = () => {
//     if (isFacilityMode) {
//       if (!isGrey && typeof facilityControl.onIncreaseQty === "function") {
//         facilityControl.onIncreaseQty();
//       }
//       return;
//     }

//     const nextQty = quantity + 1;
//     incrementQuantity(serviceKey);
//     if (isCheckedInCart && typeof updateQuantityInCart === "function") {
//       updateQuantityInCart(serviceKey, nextQty);
//     }
//   };

//   const handleQuantityDecrease = () => {
//     if (isFacilityMode) {
//       if (!isGrey && typeof facilityControl.onDecreaseQty === "function") {
//         facilityControl.onDecreaseQty();
//       }
//       return;
//     }

//     const nextQty = Math.max(1, quantity - 1);
//     decrementQuantity(serviceKey);
//     if (isCheckedInCart && typeof updateQuantityInCart === "function") {
//       updateQuantityInCart(serviceKey, nextQty);
//     }
//   };

//   const isDatePickerOpen =
//     !isFacilityMode &&
//     activeModal === "DATE_PICKER" &&
//     activeModalServiceId === serviceKey;
//   const isTimePickerOpen =
//     !isFacilityMode &&
//     activeModal === "TIME_PICKER" &&
//     activeModalServiceId === serviceKey;

//   const displayAmount = isFacilityMode
//     ? parsedServiceAmount * quantity
//     : parsedServiceAmount;

//   const showFacilityTimeRange =
//     isFacilityMode &&
//     !isGrey &&
//     Boolean(facilityControl.isDTVisible) &&
//     Boolean(facilityControl.selectedTierKey);

//   const dateButtonLabel = isSlotLoading
//     ? "Checking..."
//     : selectedDates.length === 1
//       ? formatSlashDate(selectedDates[0])
//       : selectedDates.length > 1
//         ? `${formatSlashDate(selectedDates[0])} - ${formatSlashDate(
//             selectedDates[selectedDates.length - 1],
//           )}`
//         : "Choose Date";

//   const hasValidImage =
//     Boolean(resolvedImageSrc) && failedImageSrc !== resolvedImageSrc;

//   const hasAnyFieldError = Boolean(
//     fieldErrors.diety ||
//     fieldErrors.date ||
//     fieldErrors.time ||
//     fieldErrors.amount,
//   );

//   const hasInteractiveControls =
//     isDietyDropdownVisible ||
//     isDTVisible ||
//     isTimeVisible ||
//     isCustomAmount ||
//     showQtyCounter ||
//     (isFacilityMode &&
//       !isGrey &&
//       ((Array.isArray(facilityControl.priceTypes) &&
//         facilityControl.priceTypes.length > 0) ||
//         showFacilityTimeRange ||
//         Boolean(facilityControl.timeError)));

//   return (
//     <div
//       className={`group relative rounded-2xl border transition-shadow duration-200 flex flex-col justify-between ${
//         isGrey
//           ? "opacity-60 grayscale pointer-events-none select-none border-stone-200 bg-stone-100/80"
//           : hasAnyFieldError
//             ? "bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFF8F6] border-red-400 ring-2 ring-red-500/20 shadow-[0_8px_22px_-8px_rgba(220,38,38,0.18)]"
//             : isCheckedInCart
//               ? "bg-gradient-to-b from-[#FFF8EB] via-white to-[#FFF8EB] border-amber-500 ring-2 ring-amber-400/35 shadow-[0_10px_24px_-8px_rgba(144,0,0,0.2)]"
//               : "bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] border-amber-900/15 shadow-[0_3px_14px_-5px_rgba(126,0,0,0.09)] hover:border-amber-500/60 hover:shadow-[0_10px_24px_-8px_rgba(126,0,0,0.16)]"
//       }`}
//     >
//       {/* Top Heritage Maroon & Saffron Accent Bar */}
//       <span
//         aria-hidden="true"
//         className={`h-1.5 w-full rounded-t-2xl block transition-colors duration-200 ${
//           isGrey
//             ? "bg-stone-300"
//             : hasAnyFieldError
//               ? "bg-gradient-to-r from-red-600 via-amber-500 to-red-600"
//               : isCheckedInCart
//                 ? "bg-gradient-to-r from-[#900000] via-amber-500 to-[#900000]"
//                 : "bg-gradient-to-r from-[#900000]/80 to-amber-500/70 group-hover:from-[#900000] group-hover:to-amber-500"
//         }`}
//       />

//       {/* Upper Identity & Pricing Header */}
//       <div className="p-4 sm:p-5 pb-3.5">
//         <div className="flex items-start justify-between gap-2.5">
//           {/* Compact Left Thumbnail / Emblem + Maroon Serif Title */}
//           <div className="flex items-start gap-3 min-w-0 flex-1">
//             {hasValidImage ? (
//               <div className="h-12 w-12 shrink-0 rounded-xl bg-amber-50 p-0.5 overflow-hidden border border-amber-400/50 shadow-2xs">
//                 <img
//                   src={resolvedImageSrc}
//                   alt={service.title}
//                   loading="lazy"
//                   onError={() => setFailedImageSrc(resolvedImageSrc)}
//                   className="w-full h-full rounded-[10px] object-cover object-center"
//                 />
//               </div>
//             ) : (
//               <div
//                 aria-hidden="true"
//                 className="h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/80 border border-amber-400/50 flex items-center justify-center text-[#900000] font-serif font-bold text-base shadow-2xs"
//               >
//                 ॐ
//               </div>
//             )}

//             <div className="min-w-0 flex-1">
//               <div className="flex items-center gap-2 flex-wrap">
//                 <h3
//                   title={service.title}
//                   className="font-serif font-bold text-[#900000] text-[15px] sm:text-base leading-snug line-clamp-2"
//                 >
//                   {service.title}
//                 </h3>

//                 {isFacilityMode && isGrey && (
//                   <span className="bg-stone-800/90 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
//                     Not Available
//                   </span>
//                 )}

//                 {isFacilityMode &&
//                   !isGrey &&
//                   Number(facilityControl.isAvailableCode) === 3 && (
//                     <span
//                       className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-xs ${
//                         Number(facilityControl.availableCount) > 0
//                           ? "bg-emerald-600 text-white"
//                           : "bg-red-600 text-white"
//                       }`}
//                     >
//                       Avl. {Number(facilityControl.availableCount) || 0}
//                     </span>
//                   )}
//               </div>

//               {service.dayTypes && (
//                 <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-800">
//                   <Sparkles className="w-3 h-3 text-amber-600 shrink-0" />
//                   <span>{service.dayTypes}</span>
//                 </p>
//               )}
//             </div>
//           </div>

//           {/* Right Action Cluster: Price Pill + Tactile Maroon Checkbox */}
//           <div className="flex items-center gap-2 shrink-0 pt-0.5">
//             {isCustomAmount ? (
//               <span className="inline-block bg-amber-100/90 text-amber-900 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider whitespace-nowrap">
//                 Flexible Amount
//               </span>
//             ) : (
//               <span
//                 className={`inline-flex items-center justify-center min-w-[66px] text-xs font-extrabold px-2.5 py-1 rounded-full shadow-2xs whitespace-nowrap border ${
//                   isGrey
//                     ? "bg-stone-500 text-white border-stone-500"
//                     : isCheckedInCart
//                       ? "bg-[#900000] text-amber-200 border-amber-400/60"
//                       : "bg-[#FEF3C7] text-[#900000] border-amber-400/70"
//                 }`}
//               >
//                 {currencySymbol}
//                 {displayAmount.toFixed(2)}
//               </span>
//             )}

//             {isFacilityMode && isGrey ? (
//               <span
//                 title={facilityControl.availabilityMessage || "Not Available"}
//                 className="w-6 h-6 rounded-full border-2 border-red-400 text-red-500 flex items-center justify-center text-xs font-extrabold"
//                 aria-label="Unavailable"
//               >
//                 ✕
//               </span>
//             ) : (
//               <label
//                 className={`relative inline-flex items-center justify-center ${
//                   isGrey ||
//                   (isFacilityMode && facilityControl.isCheckboxDisabled)
//                     ? "cursor-not-allowed opacity-50"
//                     : "cursor-pointer"
//                 }`}
//               >
//                 <input
//                   type="checkbox"
//                   checked={isCheckedInCart}
//                   disabled={Boolean(
//                     isGrey ||
//                     (isFacilityMode && facilityControl.isCheckboxDisabled),
//                   )}
//                   onChange={handleCheckboxChange}
//                   aria-label={`Select ${service.title}`}
//                   className="peer sr-only"
//                 />
//                 <span
//                   className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-150 ${
//                     isCheckedInCart
//                       ? "bg-[#900000] border-[#900000] text-amber-200 shadow-xs scale-105"
//                       : "bg-white border-[#900000]/45 peer-hover:border-[#900000] peer-hover:bg-amber-50/70"
//                   }`}
//                 >
//                   {isCheckedInCart && (
//                     <Check className="w-3.5 h-3.5 stroke-[3]" />
//                   )}
//                 </span>
//               </label>
//             )}
//           </div>
//         </div>

//         {/* Concise Description */}
//         {service.description && (
//           <p
//             title={service.description}
//             className="mt-2.5 text-xs text-stone-600 leading-relaxed line-clamp-2"
//           >
//             {service.description}
//           </p>
//         )}

//         {/* Facility Availability Warning */}
//         {isFacilityMode && isGrey && facilityControl.availabilityMessage && (
//           <p className="mt-2 text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
//             {facilityControl.availabilityMessage}
//           </p>
//         )}
//       </div>

//       {/* Bottom Functional Controls Zone with Field-Level Inline Validation */}
//       {hasInteractiveControls && (
//         <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-amber-900/10 space-y-2.5 bg-[#FAF6F0]/40 rounded-b-2xl">
//           {/* Facility Tier (`Select Type`) Dropdown */}
//           {isFacilityMode &&
//             !isGrey &&
//             Array.isArray(facilityControl.priceTypes) &&
//             facilityControl.priceTypes.length > 0 && (
//               <select
//                 value={facilityControl.selectedTierKey || ""}
//                 onChange={(e) => facilityControl.onSelectTier?.(e.target.value)}
//                 aria-label="Select Duration Type"
//                 className="w-full h-9 bg-white border border-amber-900/15 rounded-xl px-3 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#900000]/20 focus:border-[#900000] cursor-pointer"
//               >
//                 <option value="" disabled>
//                   Select Type
//                 </option>
//                 {facilityControl.priceTypes.map((tier) => (
//                   <option key={tier.key} value={tier.key}>
//                     {tier.key} ({currencySymbol}
//                     {tier.value})
//                   </option>
//                 ))}
//               </select>
//             )}

//           {/* Facility Shift Time (`From` / `To`) */}
//           {showFacilityTimeRange && (
//             <div className="space-y-2">
//               <div className="flex items-center justify-between">
//                 <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
//                   {facilityControl.isShiftLocked
//                     ? `${facilityControl.selectedTierKey} Shift`
//                     : facilityControl.minHours > 0 &&
//                         facilityControl.maxHours > facilityControl.minHours
//                       ? `Min ${facilityControl.minHours}h – Max ${facilityControl.maxHours}h`
//                       : facilityControl.minHours > 0
//                         ? `Duration: ${facilityControl.minHours} hr${
//                             facilityControl.minHours > 1 ? "s" : ""
//                           }`
//                         : "Rental Timing"}
//                 </span>
//               </div>

//               <div className="grid grid-cols-2 gap-2">
//                 <div>
//                   <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">
//                     From Time
//                   </label>
//                   <input
//                     type="time"
//                     readOnly
//                     disabled
//                     aria-readonly="true"
//                     title="Change Event Time in Step 1 (Event Details)"
//                     value={facilityControl.startTime || ""}
//                     className="w-full h-9 border border-gray-200 rounded-xl px-2.5 text-xs font-semibold outline-none bg-stone-100 text-stone-600 cursor-not-allowed"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">
//                     To Time
//                   </label>
//                   {!facilityControl.isShiftLocked &&
//                   Array.isArray(facilityControl.endTimeSlots) &&
//                   facilityControl.endTimeSlots.length > 1 ? (
//                     <select
//                       value={facilityControl.endTime || ""}
//                       onChange={(e) =>
//                         facilityControl.onChangeTime?.(
//                           "endTime",
//                           e.target.value,
//                         )
//                       }
//                       className="w-full h-9 bg-white border border-amber-900/15 rounded-xl px-2.5 text-xs font-semibold text-gray-800 outline-none focus:border-[#900000] cursor-pointer"
//                     >
//                       {facilityControl.endTimeSlots.map((slot) => (
//                         <option key={slot.value24} value={slot.value24}>
//                           {slot.label12}
//                         </option>
//                       ))}
//                     </select>
//                   ) : (
//                     <input
//                       type="time"
//                       disabled={
//                         Boolean(facilityControl.isShiftLocked) ||
//                         (facilityControl.minHours > 0 &&
//                           facilityControl.minHours === facilityControl.maxHours)
//                       }
//                       value={facilityControl.endTime || ""}
//                       onChange={(e) =>
//                         facilityControl.onChangeTime?.(
//                           "endTime",
//                           e.target.value,
//                         )
//                       }
//                       className={`w-full h-9 border border-gray-200 rounded-xl px-2.5 text-xs font-semibold outline-none ${
//                         facilityControl.isShiftLocked ||
//                         (facilityControl.minHours > 0 &&
//                           facilityControl.minHours === facilityControl.maxHours)
//                           ? "bg-stone-100 text-stone-600 cursor-not-allowed"
//                           : "bg-white text-gray-800 focus:border-[#900000]"
//                       }`}
//                     />
//                   )}
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Facility Shift Overlap / Temple Hours Error */}
//           {isFacilityMode && !isGrey && facilityControl.timeError && (
//             <InlineFieldError message={facilityControl.timeError} />
//           )}

//           {/* Diety Dropdown + Inline Diety Validation Error */}
//           {isDietyDropdownVisible && (
//             <div>
//               <select
//                 value={selectedDiety}
//                 onChange={(e) =>
//                   updateSelectedDiety(serviceKey, e.target.value)
//                 }
//                 disabled={isDietiesLoading}
//                 aria-label="Select Diety"
//                 aria-invalid={Boolean(fieldErrors.diety)}
//                 aria-describedby={
//                   fieldErrors.diety ? `diety-err-${serviceKey}` : undefined
//                 }
//                 className={`w-full h-9 rounded-xl border px-3 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 cursor-pointer ${
//                   fieldErrors.diety
//                     ? "bg-red-50/60 border-red-500 text-red-900 focus:ring-red-500/20 focus:border-red-600"
//                     : selectedDiety
//                       ? "bg-amber-50 border-amber-400/80 text-[#900000] focus:ring-[#900000]/20 focus:border-[#900000]"
//                       : "bg-white border-amber-900/15 text-gray-800 hover:border-amber-400 focus:ring-[#900000]/20 focus:border-[#900000]"
//                 }`}
//               >
//                 <option value="">--select diety--</option>
//                 {dietyOptions.map((name, i) => (
//                   <option key={`${name}-${i}`} value={name}>
//                     {name}
//                   </option>
//                 ))}
//               </select>
//               <InlineFieldError
//                 id={`diety-err-${serviceKey}`}
//                 message={fieldErrors.diety}
//               />
//             </div>
//           )}

//           {/* Date & Time Trigger Buttons + Inline Date/Time Validation Errors */}
//           {(isDTVisible || isTimeVisible) && (
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//               {isDTVisible && (
//                 <div className={!isTimeVisible ? "sm:col-span-2" : ""}>
//                   <button
//                     type="button"
//                     disabled={isSlotLoading}
//                     onClick={handleDateTap}
//                     aria-invalid={Boolean(fieldErrors.date)}
//                     aria-describedby={
//                       fieldErrors.date ? `date-err-${serviceKey}` : undefined
//                     }
//                     title={
//                       selectedDates.length > 0
//                         ? "Click to change date"
//                         : "Choose Date"
//                     }
//                     className={`w-full h-9 px-3 rounded-xl border text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50 ${
//                       fieldErrors.date
//                         ? "bg-red-50/70 border-red-500 text-red-700 ring-2 ring-red-500/15"
//                         : selectedDates.length > 0
//                           ? "bg-amber-50 border-amber-400/80 text-[#900000]"
//                           : "bg-white border-amber-900/15 text-gray-700 hover:bg-amber-50 hover:border-amber-400"
//                     }`}
//                   >
//                     <svg
//                       className={`w-3.5 h-3.5 shrink-0 ${
//                         fieldErrors.date ? "text-red-600" : "text-[#900000]"
//                       }`}
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth="2"
//                         d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
//                       />
//                     </svg>
//                     <span className="truncate">{dateButtonLabel}</span>
//                   </button>
//                   <InlineFieldError
//                     id={`date-err-${serviceKey}`}
//                     message={fieldErrors.date}
//                   />
//                 </div>
//               )}

//               {isTimeVisible && (
//                 <div className={!isDTVisible ? "sm:col-span-2" : ""}>
//                   <button
//                     type="button"
//                     onClick={handleTimeTap}
//                     aria-invalid={Boolean(fieldErrors.time)}
//                     aria-describedby={
//                       fieldErrors.time ? `time-err-${serviceKey}` : undefined
//                     }
//                     title={
//                       selectedTime ? "Click to change time" : "Choose Time"
//                     }
//                     className={`w-full h-9 px-3 rounded-xl border text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
//                       fieldErrors.time
//                         ? "bg-red-50/70 border-red-500 text-red-700 ring-2 ring-red-500/15"
//                         : selectedTime
//                           ? "bg-amber-50 border-amber-400/80 text-[#900000]"
//                           : "bg-white border-amber-900/15 text-gray-700 hover:bg-amber-50 hover:border-amber-400"
//                     }`}
//                   >
//                     <svg
//                       className={`w-3.5 h-3.5 shrink-0 ${
//                         fieldErrors.time ? "text-red-600" : "text-[#900000]"
//                       }`}
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth="2"
//                         d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                       />
//                     </svg>
//                     <span className="truncate">
//                       {selectedTime || "Choose Time"}
//                     </span>
//                   </button>
//                   <InlineFieldError
//                     id={`time-err-${serviceKey}`}
//                     message={fieldErrors.time}
//                   />
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Custom Amount Input (+ Inline Amount Error) & Quantity Stepper Row */}
//           {(isCustomAmount || showQtyCounter) && (
//             <div className="space-y-1">
//               <div className="flex items-center justify-between gap-2.5">
//                 {isCustomAmount && (
//                   <div className="relative flex-1">
//                     <span
//                       className={`absolute left-3 top-2.5 text-xs font-bold ${
//                         fieldErrors.amount ? "text-red-600" : "text-amber-700"
//                       }`}
//                     >
//                       {currencySymbol}
//                     </span>
//                     <input
//                       type="number"
//                       min="1"
//                       step="any"
//                       aria-label={`Offering Amount (${currencySymbol})`}
//                       aria-invalid={Boolean(fieldErrors.amount)}
//                       aria-describedby={
//                         fieldErrors.amount
//                           ? `amount-err-${serviceKey}`
//                           : undefined
//                       }
//                       value={
//                         customAmountMap[serviceKey] !== undefined
//                           ? customAmountMap[serviceKey]
//                           : isCheckedInCart && cartItem?.amount > 0
//                             ? String(cartItem.amount)
//                             : ""
//                       }
//                       onChange={(e) => {
//                         const nextVal = e.target.value;
//                         updateCustomAmount(serviceKey, nextVal);
//                         const parsedNext = parseFloat(nextVal);
//                         if (
//                           isCheckedInCart &&
//                           Number.isFinite(parsedNext) &&
//                           parsedNext > 0 &&
//                           typeof insertItem === "function"
//                         ) {
//                           insertItem({
//                             ...cartItem,
//                             id: serviceKey,
//                             amount: parsedNext,
//                           });
//                         }
//                       }}
//                       placeholder="Enter custom amount"
//                       className={`w-full h-9 pl-7 pr-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition-all ${
//                         fieldErrors.amount
//                           ? "bg-red-50/60 border-red-500 text-red-900 placeholder:text-red-400 focus:ring-red-500/20 focus:border-red-600"
//                           : "bg-white border-amber-900/15 text-gray-800 focus:ring-[#900000]/25 focus:border-[#900000]"
//                       }`}
//                     />
//                   </div>
//                 )}

//                 {showQtyCounter && (
//                   <div
//                     className={`flex items-center justify-between ${
//                       isCustomAmount ? "shrink-0" : "w-full"
//                     }`}
//                   >
//                     {!isCustomAmount && (
//                       <span className="text-xs font-semibold text-stone-600">
//                         Quantity
//                       </span>
//                     )}
//                     <div className="h-9 inline-flex items-center border border-amber-900/15 rounded-xl bg-white overflow-hidden shadow-2xs">
//                       <button
//                         type="button"
//                         onClick={handleQuantityDecrease}
//                         aria-label="Decrease quantity"
//                         className="h-full px-3 text-xs font-bold text-[#900000] hover:bg-amber-100/70 transition-colors cursor-pointer"
//                       >
//                         −
//                       </button>
//                       <span className="px-3.5 h-full flex items-center text-xs font-extrabold text-gray-900 bg-[#FAF6F0]/60 border-x border-amber-900/10">
//                         {quantity}
//                       </span>
//                       <button
//                         type="button"
//                         onClick={handleQuantityIncrease}
//                         aria-label="Increase quantity"
//                         className="h-full px-3 text-xs font-bold text-[#900000] hover:bg-amber-100/70 transition-colors cursor-pointer"
//                       >
//                         +
//                       </button>
//                     </div>
//                   </div>
//                 )}
//               </div>

//               {isCustomAmount && (
//                 <InlineFieldError
//                   id={`amount-err-${serviceKey}`}
//                   message={fieldErrors.amount}
//                 />
//               )}
//             </div>
//           )}
//         </div>
//       )}

//       {/* Date Picker Modal */}
//       {!isFacilityMode && (
//         <ServiceDatePickerModal
//           isOpen={isDatePickerOpen}
//           onClose={closeModal}
//           serviceTitle={service.title}
//           availableDates={availableDatesList}
//           bookingLimitPerDay={service.bookingLimitPerDay}
//           availabilityMap={availabilityMap}
//           serviceOccurrencesNo={service.serviceOccurrencesNo}
//           onSelectDate={(userSelectedDate) => {
//             const finalDates = getSelectedOccurrences(
//               userSelectedDate,
//               service.serviceOccurrencesNo,
//               availableDatesList,
//             );
//             updateSelectedDates(serviceKey, finalDates);
//             closeModal();
//           }}
//         />
//       )}

//       {/* Time Picker Modal */}
//       {!isFacilityMode && (
//         <ServiceTimePickerModal
//           isOpen={isTimePickerOpen}
//           onClose={closeModal}
//           selectedDate={selectedDates[0]}
//           onSelectTime={(timeStr) => {
//             updateSelectedTime(serviceKey, timeStr);
//             closeModal();
//           }}
//         />
//       )}
//     </div>
//   );
// };


/**
 * @file htky/src/components/shared/UniversalServiceCard.jsx
 * @description Elevated Heritage Grid Card component for HTKY Services, Facilities,
 * Sponsorships, and Donations. Supports both single-select (`multiSelectDeity` empty/"NO")
 * and multi-select (`multiSelectDeity === "YES"`) deity dropdowns with `maxDeitySelection`
 * limit enforcement, live cart sync when checked, and granular inline validation errors.
 */

import { useState, useRef, useEffect, useMemo } from "react";
import { Check, Sparkles, AlertCircle, ChevronDown } from "lucide-react";
import { ENV_CONFIG } from "@shared/config/envConfig";
import { useServicesStore } from "../../store/useServicesStore";
import { useGetDieties } from "../../hooks/queries/Services/Book_Services/useGetDieties";
import { useCartStore } from "../../store/useCartStore";
import {
  checkIsServiceGreyScale,
  calculateAvailableDates,
  getSelectedOccurrences,
  formatSlashDate,
} from "../../utils/serviceDateUtils";
import {
  fetchServiceAvailability,
  fetchTithiDates,
  IN_TEMPLE_CATEGORY,
} from "../../hooks/queries/Services/Book_Services/useGetServices";
import { ServiceDatePickerModal } from "../services/ServiceDatePickerModal";
import { ServiceTimePickerModal } from "../services/ServiceTimePickerModal";
import useRecurringCartStore from "../../store/useRecurringCartStore";

const EMPTY_FIELD_ERRORS = Object.freeze({});
const EMPTY_STRING_MAP = Object.freeze({});

const TITHI_KEYWORDS = Object.freeze([
  "PRATIPADA",
  "DWITIYA",
  "TRITIYA",
  "CHATURTHI",
  "PANCHAMI",
  "SHASHDI",
  "SAPTAMI",
  "ASHTAMI",
  "NAVAMI",
  "DASHAMI",
  "EKADASHI",
  "DWADASHI",
  "TRAYODASHI",
  "CHATURDASHI",
  "PURNIMA",
  "AMAVASYA",
]);

const resolveMediaUrl = (rawPath) => {
  if (!rawPath || typeof rawPath !== "string" || !rawPath.trim()) return "";
  const trimmed = rawPath.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  const base = String(ENV_CONFIG?.BASE_URL || "").replace(/\/+$/, "");
  const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return base ? `${base}${cleanPath}` : cleanPath;
};

const InlineFieldError = ({ message, id }) => {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-red-600 leading-tight"
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
};

export const UniversalServiceCard = ({
  service,
  currencySymbol = "$",
  facilityControl = null,
}) => {
  const serviceKey = service.id;
  const isFacilityMode = Boolean(facilityControl);
  const isGrey = isFacilityMode
    ? Boolean(facilityControl.isBlocked)
    : checkIsServiceGreyScale(service);
  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(true);
  const multiDeityDropdownRef = useRef(null);

  const resolvedCategoryRaw = String(
    service.serviceCategoryTypes || service.rawItem?.serviceCategoryTypes || "",
  ).toUpperCase();
  const resolvedServiceTypeRaw = String(
    service.serviceTypes || service.rawItem?.serviceTypes || "",
  ).toUpperCase();

  const isDonationItem =
    !isFacilityMode &&
    (resolvedCategoryRaw.includes("DONATION") ||
      resolvedServiceTypeRaw.includes("DONATION"));
  const isRecurringDonation =
    !isFacilityMode &&
    (resolvedServiceTypeRaw.includes("RECURRING") ||
      resolvedCategoryRaw.includes("RECURRING"));

  const globalInsertItem = useCartStore(
    (state) => state.insertItem || state.addItem || state.upsertItem,
  );
  const globalRemoveItem = useCartStore((state) => state.removeItem);
  const globalUpdateQuantity = useCartStore((state) => state.updateQuantity);
  const globalCartItems = useCartStore((state) => state.items || []);

  const recurringInsertItem = useRecurringCartStore(
    (state) => state.insertItem || state.addItem,
  );
  const recurringRemoveItem = useRecurringCartStore(
    (state) => state.removeItem,
  );
  const recurringCartItems = useRecurringCartStore(
    (state) => state.items || [],
  );

  const insertItem = isRecurringDonation
    ? recurringInsertItem
    : globalInsertItem;
  const removeItemFromCart = isRecurringDonation
    ? recurringRemoveItem
    : globalRemoveItem;
  const updateQuantityInCart = isRecurringDonation
    ? () => {}
    : globalUpdateQuantity;
  const cartItems = isRecurringDonation ? recurringCartItems : globalCartItems;

  const showQtyCounter = isFacilityMode
    ? !isGrey && Boolean(service.qtyCounterEnabled)
    : !isDonationItem && Boolean(service.qtyCounterEnabled);

  const isCheckedInCart = isFacilityMode
    ? Boolean(facilityControl.isChecked)
    : cartItems.some((item) => (item.id || item._id) === serviceKey);

  // Master Diety list from API
  const { data: masterDieties = [], isLoading: isDietiesLoading } =
    useGetDieties();

  // Zustand State Selectors (Stable references for React 19 useSyncExternalStore)
  const categoryQuantitiesMap = useServicesStore(
    (state) => state.categoryQuantitiesMap,
  );
  const selectedDatesMap = useServicesStore((state) => state.selectedDatesMap);
  const selectedTimeMap = useServicesStore((state) => state.selectedTimeMap);
  const selectedDietyMap = useServicesStore(
    (state) => state.selectedDietyMap || EMPTY_STRING_MAP,
  );
  const fieldErrors = useServicesStore(
    (state) => state.fieldErrorsMap?.[serviceKey] || EMPTY_FIELD_ERRORS,
  );
  const activeModal = useServicesStore((state) => state.activeModal);
  const activeModalServiceId = useServicesStore(
    (state) => state.activeModalServiceId,
  );
  const customAmountMap = useServicesStore((state) => state.customAmountMap);
  const updateCustomAmount = useServicesStore(
    (state) => state.updateCustomAmount,
  );

  const parsedServiceAmount = isFacilityMode
    ? isGrey
      ? 0
      : Number(facilityControl.unitPrice ?? service.amount ?? 0) || 0
    : parseFloat(
        String(service?.amount ?? service?.serviceAmount ?? "0").replace(
          /[^0-9.]/g,
          "",
        ),
      ) || 0;
  const isCustomAmount = !isFacilityMode && parsedServiceAmount <= 0;

  // Zustand Store Actions
  const toggleCheckbox = useServicesStore((state) => state.toggleCheckbox);
  const incrementQuantity = useServicesStore(
    (state) => state.incrementQuantity,
  );
  const decrementQuantity = useServicesStore(
    (state) => state.decrementQuantity,
  );
  const updateSelectedDates = useServicesStore(
    (state) => state.updateSelectedDates,
  );
  const updateSelectedTime = useServicesStore(
    (state) => state.updateSelectedTime,
  );
  const updateSelectedDiety = useServicesStore(
    (state) => state.updateSelectedDiety,
  );
  const clearServiceSelection = useServicesStore(
    (state) => state.clearServiceSelection,
  );
  const setServiceFieldError = useServicesStore(
    (state) => state.setServiceFieldError,
  );
  const clearServiceErrors = useServicesStore(
    (state) => state.clearServiceErrors,
  );

  const openModal = useServicesStore((state) => state.openModal);
  const closeModal = useServicesStore((state) => state.closeModal);
  const showToast = useServicesStore((state) => state.showToast);

  const cartItem = cartItems.find(
    (item) => (item.id || item._id) === serviceKey,
  );
  const quantity = isFacilityMode
    ? Number(facilityControl.quantity) || 1
    : cartItem
      ? Number(cartItem.quantity) || 1
      : categoryQuantitiesMap[serviceKey] || 1;
  const selectedDates = selectedDatesMap[serviceKey] || [];
  const selectedTime = selectedTimeMap[serviceKey] || "";

  // Deity Selection Rules (`multiSelectDeity` & `maxDeitySelection`)
  const isDTVisible = !isFacilityMode && Boolean(service?.isDTVisible);
  const isTimeVisible = !isFacilityMode && Boolean(service?.isTimeVisible);
  const isDietyDropdownVisible =
    !isFacilityMode && Boolean(service?.isDietySelected);

  const isMultiSelectDeity = useMemo(() => {
    if (!isDietyDropdownVisible) return false;
    if (typeof service?.isMultiSelectDeity === "boolean") {
      return service.isMultiSelectDeity;
    }
    const rawFlag = String(
      service?.multiSelectDeity ?? service?.rawItem?.multiSelectDeity ?? "",
    )
      .trim()
      .toUpperCase();
    return rawFlag === "YES";
  }, [
    isDietyDropdownVisible,
    service?.isMultiSelectDeity,
    service?.multiSelectDeity,
    service?.rawItem?.multiSelectDeity,
  ]);

  const rawMaxDeitySelection =
    service?.maxDeitySelection ?? service?.rawItem?.maxDeitySelection ?? "";
  const parsedMaxDeitySelection = parseInt(
    String(rawMaxDeitySelection).trim(),
    10,
  );
  const maxDeitySelection = !isMultiSelectDeity
    ? 1
    : Number.isFinite(parsedMaxDeitySelection) && parsedMaxDeitySelection > 0
      ? parsedMaxDeitySelection
      : 0; // 0 = unlimited

  const rawSelectedDiety = selectedDietyMap[serviceKey];

  const selectedDietiesList = useMemo(() => {
    if (Array.isArray(rawSelectedDiety)) {
      return rawSelectedDiety.map((d) => String(d).trim()).filter(Boolean);
    }
    if (typeof rawSelectedDiety === "string" && rawSelectedDiety.trim()) {
      return isMultiSelectDeity
        ? rawSelectedDiety
            .split(",")
            .map((d) => d.trim())
            .filter(Boolean)
        : [rawSelectedDiety.trim()];
    }
    return [];
  }, [rawSelectedDiety, isMultiSelectDeity]);

  const selectedDietySingle = selectedDietiesList[0] || "";
  const formattedSelectedDiety = selectedDietiesList.join(", ");
  const hasSelectedDiety = selectedDietiesList.length > 0;

  const [availableDatesList, setAvailableDatesList] = useState([]);
  const [availabilityMap, setAvailabilityMap] = useState({});
  const [isSlotLoading, setIsSlotLoading] = useState(false);
  const [failedImageSrc, setFailedImageSrc] = useState("");
  const [isMultiDeityOpen, setIsMultiDeityOpen] = useState(false);

  const rawImageCandidate =
    service.imageUrl ||
    service.image ||
    service.Image ||
    service.rawItem?.Image ||
    service.rawItem?.image ||
    "";
  const resolvedImageSrc = useMemo(
    () => resolveMediaUrl(rawImageCandidate),
    [rawImageCandidate],
  );

  // Compute Diety Dropdown Options
  const dietyOptions = useMemo(() => {
    if (!isDietyDropdownVisible) return [];

    const rawDiety = service?.dietyName;
    if (typeof rawDiety === "string" && rawDiety.trim().length > 0) {
      return rawDiety
        .split(/[,&]/)
        .map((d) => d.trim())
        .filter(Boolean);
    }

    if (Array.isArray(rawDiety) && rawDiety.length > 0) {
      return rawDiety.map((d) => String(d).trim()).filter(Boolean);
    }

    return masterDieties
      .map((d) => (typeof d === "string" ? d : d?.name || d?.refDataName || ""))
      .map((name) => String(name).trim())
      .filter(Boolean);
  }, [isDietyDropdownVisible, service.dietyName, masterDieties]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  // Close multi-select deity dropdown on outside click or Escape key
  useEffect(() => {
    if (!isMultiDeityOpen) return;

    const handleOutsideClick = (event) => {
      if (
        multiDeityDropdownRef.current &&
        !multiDeityDropdownRef.current.contains(event.target)
      ) {
        setIsMultiDeityOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsMultiDeityOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isMultiDeityOpen]);

  const syncCartDeitySelection = (nextDeityString) => {
    if (isCheckedInCart && cartItem && typeof insertItem === "function") {
      insertItem({
        ...cartItem,
        id: serviceKey,
        selectedDiety: nextDeityString,
        dietyName: nextDeityString,
      });
    }
  };

  const handleSingleDietyChange = (e) => {
    const nextVal = e.target.value;
    updateSelectedDiety(serviceKey, nextVal);
    syncCartDeitySelection(nextVal);
  };

  const handleMultiDietyToggle = (deityName) => {
    const isAlreadySelected = selectedDietiesList.includes(deityName);
    let nextList;

    if (isAlreadySelected) {
      nextList = selectedDietiesList.filter((item) => item !== deityName);
    } else {
      if (
        maxDeitySelection > 0 &&
        selectedDietiesList.length >= maxDeitySelection
      ) {
        setServiceFieldError(
          serviceKey,
          "diety",
          `Maximum ${maxDeitySelection} ${maxDeitySelection === 1 ? "deity" : "deities"} can be selected.`,
        );
        return;
      }
      nextList = [...selectedDietiesList, deityName];
    }

    updateSelectedDiety(serviceKey, nextList);
    syncCartDeitySelection(nextList.join(", "));
  };

  const handleDateTap = async () => {
    if (abortControllerRef.current) abortControllerRef.current.abort();
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    try {
      setIsSlotLoading(true);
      let slotsMap = {};

      if (service.bookingLimitPerDay > 0) {
        slotsMap = await fetchServiceAvailability(
          {
            serviceSetup: service.title,
            startDate: service.startDate || "",
            endDate: service.endDate || "",
            serviceTypes: service.serviceTypes || IN_TEMPLE_CATEGORY,
          },
          signal,
        );
        if (isMountedRef.current) setAvailabilityMap(slotsMap);
      }

      const dayTypesUpper = (service.dayTypes || "").toUpperCase();
      const matchedTithi = TITHI_KEYWORDS.find((t) =>
        dayTypesUpper.includes(t),
      );

      let dates = [];
      if (matchedTithi) {
        dates = await fetchTithiDates(matchedTithi, signal);
      } else {
        dates = calculateAvailableDates({
          dayTypes: service.dayTypes,
          startDate: service.startDate,
          endDate: service.endDate,
          bookingLimitPerDay: service.bookingLimitPerDay,
          holdingDates: service.holdingDates,
          availabilityMap: slotsMap,
        });
      }

      if (isMountedRef.current) {
        setAvailableDatesList(dates);
        openModal("DATE_PICKER", serviceKey);
      }
    } catch (err) {
      if (err?.name !== "AbortError" && err?.name !== "CanceledError") {
        showToast("Unable to load booking slots. Please try again.", "error");
      }
    } finally {
      if (isMountedRef.current) setIsSlotLoading(false);
    }
  };

  const handleTimeTap = () => {
    if (isDTVisible && selectedDates.length === 0) {
      setServiceFieldError(
        serviceKey,
        "date",
        "Please select a date before choosing a time.",
      );
      return;
    }
    openModal("TIME_PICKER", serviceKey);
  };

  const handleCheckboxChange = (e) => {
    if (isFacilityMode) {
      if (!isGrey && typeof facilityControl.onToggleSelect === "function") {
        facilityControl.onToggleSelect();
      }
      return;
    }

    const checked = e.target.checked;

    if (checked) {
      let hasValidationError = false;

      if (isDietyDropdownVisible && !hasSelectedDiety) {
        setServiceFieldError(
          serviceKey,
          "diety",
          isMultiSelectDeity
            ? "Please select at least one deity."
            : "Please select a diety from the dropdown.",
        );
        hasValidationError = true;
      } else if (
        isDietyDropdownVisible &&
        isMultiSelectDeity &&
        maxDeitySelection > 0 &&
        selectedDietiesList.length > maxDeitySelection
      ) {
        setServiceFieldError(
          serviceKey,
          "diety",
          `Maximum ${maxDeitySelection} deities allowed.`,
        );
        hasValidationError = true;
      }

      if (isDTVisible && selectedDates.length === 0) {
        setServiceFieldError(
          serviceKey,
          "date",
          "Please select a date to proceed.",
        );
        hasValidationError = true;
      }

      if (isTimeVisible && !selectedTime) {
        setServiceFieldError(
          serviceKey,
          "time",
          "Please select a preferred time.",
        );
        hasValidationError = true;
      }

      const rawInputAmt =
        customAmountMap[serviceKey] !== undefined
          ? customAmountMap[serviceKey]
          : cartItem?.amount || 0;
      const finalPrice =
        parsedServiceAmount > 0
          ? parsedServiceAmount
          : parseFloat(rawInputAmt || 0);

      if (isCustomAmount && (!Number.isFinite(finalPrice) || finalPrice <= 0)) {
        setServiceFieldError(
          serviceKey,
          "amount",
          "Please enter a valid offering amount.",
        );
        hasValidationError = true;
      }

      if (hasValidationError) {
        return;
      }

      clearServiceErrors(serviceKey);
      setIsMultiDeityOpen(false);

      const resolvedCategoryType =
        service.serviceCategoryTypes ||
        service.rawItem?.serviceCategoryTypes ||
        "IN-TEMPLE";
      const upperCat = String(resolvedCategoryType).toUpperCase();
      const isSponsorshipItem = upperCat.includes("SPONSOR");
      const isEventItem = upperCat.includes("EVENT");

      const resolvedDisplayCategory = isSponsorshipItem
        ? "SPONSORSHIP"
        : isDonationItem
          ? String(service.serviceTypes || "RECURRING DONATIONS").toUpperCase()
          : isEventItem
            ? "EVENT"
            : "SERVICE";

      const resolvedItemType = isSponsorshipItem
        ? "SPONSORSHIP"
        : isDonationItem
          ? "DONATION"
          : isEventItem
            ? "EVENT"
            : "SERVICE";

      const cartPayload = {
        id: service.id,
        title: service.title,
        refDataName: service.title,
        amount: finalPrice,
        quantity: isDonationItem ? 0 : quantity || 1,
        qtyCounterEnabled: isDonationItem
          ? false
          : Boolean(service.qtyCounterEnabled),
        image: resolvedImageSrc,
        category: resolvedDisplayCategory,
        itemType: resolvedItemType,
        serviceCategoryTypes: resolvedCategoryType,
        serviceTypes:
          service.serviceTypes || service.rawItem?.serviceTypes || "",
        bookingType: service.bookingType || service.rawItem?.bookingType || "",
        dayTypes: service?.dayTypes || service.rawItem?.dayTypes || "",
        selectedDates: selectedDates || [],
        selectedTime: selectedTime || "",
        selectedDiety: formattedSelectedDiety,
        dietyName: formattedSelectedDiety,
        includeSankalpam:
          service.includeSankalpam || service.rawItem?.includeSankalpam || "",
        rawItem: service.rawItem || service,
      };

      if (typeof insertItem === "function") {
        insertItem(cartPayload);
      }
    } else {
      if (typeof removeItemFromCart === "function") {
        removeItemFromCart(serviceKey);
      }
      setIsMultiDeityOpen(false);
      clearServiceSelection(serviceKey);
      return;
    }

    toggleCheckbox(service, checked);
  };

  const handleQuantityIncrease = () => {
    if (isFacilityMode) {
      if (!isGrey && typeof facilityControl.onIncreaseQty === "function") {
        facilityControl.onIncreaseQty();
      }
      return;
    }

    const nextQty = quantity + 1;
    incrementQuantity(serviceKey);
    if (isCheckedInCart && typeof updateQuantityInCart === "function") {
      updateQuantityInCart(serviceKey, nextQty);
    }
  };

  const handleQuantityDecrease = () => {
    if (isFacilityMode) {
      if (!isGrey && typeof facilityControl.onDecreaseQty === "function") {
        facilityControl.onDecreaseQty();
      }
      return;
    }

    const nextQty = Math.max(1, quantity - 1);
    decrementQuantity(serviceKey);
    if (isCheckedInCart && typeof updateQuantityInCart === "function") {
      updateQuantityInCart(serviceKey, nextQty);
    }
  };

  const isDatePickerOpen =
    !isFacilityMode &&
    activeModal === "DATE_PICKER" &&
    activeModalServiceId === serviceKey;
  const isTimePickerOpen =
    !isFacilityMode &&
    activeModal === "TIME_PICKER" &&
    activeModalServiceId === serviceKey;

  const displayAmount = isFacilityMode
    ? parsedServiceAmount * quantity
    : parsedServiceAmount;

  const showFacilityTimeRange =
    isFacilityMode &&
    !isGrey &&
    Boolean(facilityControl.isDTVisible) &&
    Boolean(facilityControl.selectedTierKey);

  const dateButtonLabel = isSlotLoading
    ? "Checking..."
    : selectedDates.length === 1
      ? formatSlashDate(selectedDates[0])
      : selectedDates.length > 1
        ? `${formatSlashDate(selectedDates[0])} - ${formatSlashDate(
            selectedDates[selectedDates.length - 1],
          )}`
        : "Choose Date";

  const hasValidImage =
    Boolean(resolvedImageSrc) && failedImageSrc !== resolvedImageSrc;

  const hasAnyFieldError = Boolean(
    fieldErrors.diety ||
      fieldErrors.date ||
      fieldErrors.time ||
      fieldErrors.amount,
  );

  const multiDeityTriggerLabel = useMemo(() => {
    if (selectedDietiesList.length === 0) {
      return maxDeitySelection > 0
        ? `--select deities (max ${maxDeitySelection})--`
        : "--select deities--";
    }
    if (selectedDietiesList.length === 1) {
      return selectedDietiesList[0];
    }
    return `${selectedDietiesList.length} Deities Selected`;
  }, [selectedDietiesList, maxDeitySelection]);

  const isMaxLimitReached =
    isMultiSelectDeity &&
    maxDeitySelection > 0 &&
    selectedDietiesList.length >= maxDeitySelection;

  const hasInteractiveControls =
    isDietyDropdownVisible ||
    isDTVisible ||
    isTimeVisible ||
    isCustomAmount ||
    showQtyCounter ||
    (isFacilityMode &&
      !isGrey &&
      ((Array.isArray(facilityControl.priceTypes) &&
        facilityControl.priceTypes.length > 0) ||
        showFacilityTimeRange ||
        Boolean(facilityControl.timeError)));

  return (
    <div
      className={`group relative rounded-2xl border transition-shadow duration-200 flex flex-col justify-between ${
        isGrey
          ? "opacity-60 grayscale pointer-events-none select-none border-stone-200 bg-stone-100/80"
          : hasAnyFieldError
            ? "bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFF8F6] border-red-400 ring-2 ring-red-500/20 shadow-[0_8px_22px_-8px_rgba(220,38,38,0.18)]"
            : isCheckedInCart
              ? "bg-gradient-to-b from-[#FFF8EB] via-white to-[#FFF8EB] border-amber-500 ring-2 ring-amber-400/35 shadow-[0_10px_24px_-8px_rgba(144,0,0,0.2)]"
              : "bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] border-amber-900/15 shadow-[0_3px_14px_-5px_rgba(126,0,0,0.09)] hover:border-amber-500/60 hover:shadow-[0_10px_24px_-8px_rgba(126,0,0,0.16)]"
      }`}
    >
      {/* Top Heritage Maroon & Saffron Accent Bar */}
      <span
        aria-hidden="true"
        className={`h-1.5 w-full rounded-t-2xl block transition-colors duration-200 ${
          isGrey
            ? "bg-stone-300"
            : hasAnyFieldError
              ? "bg-gradient-to-r from-red-600 via-amber-500 to-red-600"
              : isCheckedInCart
                ? "bg-gradient-to-r from-[#900000] via-amber-500 to-[#900000]"
                : "bg-gradient-to-r from-[#900000]/80 to-amber-500/70 group-hover:from-[#900000] group-hover:to-amber-500"
        }`}
      />

      {/* Upper Identity & Pricing Header */}
      <div className="p-4 sm:p-5 pb-3.5">
        <div className="flex items-start justify-between gap-2.5">
          {/* Compact Left Thumbnail / Emblem + Maroon Serif Title */}
          <div className="flex items-start gap-3 min-w-0 flex-1">
            {hasValidImage ? (
              <div className="h-12 w-12 shrink-0 rounded-xl bg-amber-50 p-0.5 overflow-hidden border border-amber-400/50 shadow-2xs">
                <img
                  src={resolvedImageSrc}
                  alt={service.title}
                  loading="lazy"
                  onError={() => setFailedImageSrc(resolvedImageSrc)}
                  className="w-full h-full rounded-[10px] object-cover object-center"
                />
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/80 border border-amber-400/50 flex items-center justify-center text-[#900000] font-serif font-bold text-base shadow-2xs"
              >
                ॐ
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3
                  title={service.title}
                  className="font-serif font-bold text-[#900000] text-[15px] sm:text-base leading-snug line-clamp-2"
                >
                  {service.title}
                </h3>

                {isFacilityMode && isGrey && (
                  <span className="bg-stone-800/90 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    Not Available
                  </span>
                )}

                {isFacilityMode &&
                  !isGrey &&
                  Number(facilityControl.isAvailableCode) === 3 && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-xs ${
                        Number(facilityControl.availableCount) > 0
                          ? "bg-emerald-600 text-white"
                          : "bg-red-600 text-white"
                      }`}
                    >
                      Avl. {Number(facilityControl.availableCount) || 0}
                    </span>
                  )}
              </div>

              {service.dayTypes && (
                <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-800">
                  <Sparkles className="w-3 h-3 text-amber-600 shrink-0" />
                  <span>{service.dayTypes}</span>
                </p>
              )}
            </div>
          </div>

          {/* Right Action Cluster: Price Pill + Tactile Maroon Checkbox */}
          <div className="flex items-center gap-2 shrink-0 pt-0.5">
            {isCustomAmount ? (
              <span className="inline-block bg-amber-100/90 text-amber-900 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider whitespace-nowrap">
                Flexible Amount
              </span>
            ) : (
              <span
                className={`inline-flex items-center justify-center min-w-[66px] text-xs font-extrabold px-2.5 py-1 rounded-full shadow-2xs whitespace-nowrap border ${
                  isGrey
                    ? "bg-stone-500 text-white border-stone-500"
                    : isCheckedInCart
                      ? "bg-[#900000] text-amber-200 border-amber-400/60"
                      : "bg-[#FEF3C7] text-[#900000] border-amber-400/70"
                }`}
              >
                {currencySymbol}
                {displayAmount.toFixed(2)}
              </span>
            )}

            {isFacilityMode && isGrey ? (
              <span
                title={facilityControl.availabilityMessage || "Not Available"}
                className="w-6 h-6 rounded-full border-2 border-red-400 text-red-500 flex items-center justify-center text-xs font-extrabold"
                aria-label="Unavailable"
              >
                ✕
              </span>
            ) : (
              <label
                className={`relative inline-flex items-center justify-center ${
                  isGrey ||
                  (isFacilityMode && facilityControl.isCheckboxDisabled)
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isCheckedInCart}
                  disabled={Boolean(
                    isGrey ||
                    (isFacilityMode && facilityControl.isCheckboxDisabled),
                  )}
                  onChange={handleCheckboxChange}
                  aria-label={`Select ${service.title}`}
                  className="peer sr-only"
                />
                <span
                  className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-150 ${
                    isCheckedInCart
                      ? "bg-[#900000] border-[#900000] text-amber-200 shadow-xs scale-105"
                      : "bg-white border-[#900000]/45 peer-hover:border-[#900000] peer-hover:bg-amber-50/70"
                  }`}
                >
                  {isCheckedInCart && (
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  )}
                </span>
              </label>
            )}
          </div>
        </div>

        {/* Concise Description */}
        {service.description && (
          <p
            title={service.description}
            className="mt-2.5 text-xs text-stone-600 leading-relaxed line-clamp-2"
          >
            {service.description}
          </p>
        )}

        {/* Facility Availability Warning */}
        {isFacilityMode && isGrey && facilityControl.availabilityMessage && (
          <p className="mt-2 text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
            {facilityControl.availabilityMessage}
          </p>
        )}
      </div>

      {/* Bottom Functional Controls Zone with Field-Level Inline Validation */}
      {hasInteractiveControls && (
        <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-amber-900/10 space-y-2.5 bg-[#FAF6F0]/40 rounded-b-2xl">
          {/* Facility Tier (`Select Type`) Dropdown */}
          {isFacilityMode &&
            !isGrey &&
            Array.isArray(facilityControl.priceTypes) &&
            facilityControl.priceTypes.length > 0 && (
              <select
                value={facilityControl.selectedTierKey || ""}
                onChange={(e) => facilityControl.onSelectTier?.(e.target.value)}
                aria-label="Select Duration Type"
                className="w-full h-9 bg-white border border-amber-900/15 rounded-xl px-3 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#900000]/20 focus:border-[#900000] cursor-pointer"
              >
                <option value="" disabled>
                  Select Type
                </option>
                {facilityControl.priceTypes.map((tier) => (
                  <option key={tier.key} value={tier.key}>
                    {tier.key} ({currencySymbol}
                    {tier.value})
                  </option>
                ))}
              </select>
            )}

          {/* Facility Shift Time (`From` / `To`) */}
          {showFacilityTimeRange && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                  {facilityControl.isShiftLocked
                    ? `${facilityControl.selectedTierKey} Shift`
                    : facilityControl.minHours > 0 &&
                        facilityControl.maxHours > facilityControl.minHours
                      ? `Min ${facilityControl.minHours}h – Max ${facilityControl.maxHours}h`
                      : facilityControl.minHours > 0
                        ? `Duration: ${facilityControl.minHours} hr${
                            facilityControl.minHours > 1 ? "s" : ""
                          }`
                        : "Rental Timing"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">
                    From Time
                  </label>
                  <input
                    type="time"
                    readOnly
                    disabled
                    aria-readonly="true"
                    title="Change Event Time in Step 1 (Event Details)"
                    value={facilityControl.startTime || ""}
                    className="w-full h-9 border border-gray-200 rounded-xl px-2.5 text-xs font-semibold outline-none bg-stone-100 text-stone-600 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">
                    To Time
                  </label>
                  {!facilityControl.isShiftLocked &&
                  Array.isArray(facilityControl.endTimeSlots) &&
                  facilityControl.endTimeSlots.length > 1 ? (
                    <select
                      value={facilityControl.endTime || ""}
                      onChange={(e) =>
                        facilityControl.onChangeTime?.(
                          "endTime",
                          e.target.value,
                        )
                      }
                      className="w-full h-9 bg-white border border-amber-900/15 rounded-xl px-2.5 text-xs font-semibold text-gray-800 outline-none focus:border-[#900000] cursor-pointer"
                    >
                      {facilityControl.endTimeSlots.map((slot) => (
                        <option key={slot.value24} value={slot.value24}>
                          {slot.label12}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="time"
                      disabled={
                        Boolean(facilityControl.isShiftLocked) ||
                        (facilityControl.minHours > 0 &&
                          facilityControl.minHours === facilityControl.maxHours)
                      }
                      value={facilityControl.endTime || ""}
                      onChange={(e) =>
                        facilityControl.onChangeTime?.(
                          "endTime",
                          e.target.value,
                        )
                      }
                      className={`w-full h-9 border border-gray-200 rounded-xl px-2.5 text-xs font-semibold outline-none ${
                        facilityControl.isShiftLocked ||
                        (facilityControl.minHours > 0 &&
                          facilityControl.minHours === facilityControl.maxHours)
                          ? "bg-stone-100 text-stone-600 cursor-not-allowed"
                          : "bg-white text-gray-800 focus:border-[#900000]"
                      }`}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Facility Shift Overlap / Temple Hours Error */}
          {isFacilityMode && !isGrey && facilityControl.timeError && (
            <InlineFieldError message={facilityControl.timeError} />
          )}

          {/* Diety Dropdown (Single-Select OR Multi-Select with maxDeitySelection) + Inline Error */}
          {isDietyDropdownVisible && (
            <div
              ref={isMultiSelectDeity ? multiDeityDropdownRef : undefined}
              className="relative"
            >
              {!isMultiSelectDeity ? (
                <select
                  value={selectedDietySingle}
                  onChange={handleSingleDietyChange}
                  disabled={isDietiesLoading}
                  aria-label="Select Diety"
                  aria-invalid={Boolean(fieldErrors.diety)}
                  aria-describedby={
                    fieldErrors.diety ? `diety-err-${serviceKey}` : undefined
                  }
                  className={`w-full h-9 rounded-xl border px-3 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 cursor-pointer ${
                    fieldErrors.diety
                      ? "bg-red-50/60 border-red-500 text-red-900 focus:ring-red-500/20 focus:border-red-600"
                      : selectedDietySingle
                        ? "bg-amber-50 border-amber-400/80 text-[#900000] focus:ring-[#900000]/20 focus:border-[#900000]"
                        : "bg-white border-amber-900/15 text-gray-800 hover:border-amber-400 focus:ring-[#900000]/20 focus:border-[#900000]"
                  }`}
                >
                  <option value="">--select diety--</option>
                  {dietyOptions.map((name, i) => (
                    <option key={`${name}-${i}`} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={isDietiesLoading}
                    onClick={() => setIsMultiDeityOpen((prev) => !prev)}
                    title={
                      formattedSelectedDiety ||
                      (maxDeitySelection > 0
                        ? `Select up to ${maxDeitySelection} deities`
                        : "Select deities")
                    }
                    aria-expanded={isMultiDeityOpen}
                    aria-haspopup="listbox"
                    aria-invalid={Boolean(fieldErrors.diety)}
                    aria-describedby={
                      fieldErrors.diety
                        ? `diety-err-${serviceKey}`
                        : undefined
                    }
                    className={`w-full h-9 rounded-xl border px-3 text-xs font-semibold transition-colors inline-flex items-center justify-between gap-2 focus:outline-none focus:ring-2 cursor-pointer disabled:opacity-50 ${
                      fieldErrors.diety
                        ? "bg-red-50/60 border-red-500 text-red-900 focus:ring-red-500/20 focus:border-red-600"
                        : hasSelectedDiety
                          ? "bg-amber-50 border-amber-400/80 text-[#900000] focus:ring-[#900000]/20 focus:border-[#900000]"
                          : "bg-white border-amber-900/15 text-gray-800 hover:border-amber-400 focus:ring-[#900000]/20 focus:border-[#900000]"
                    }`}
                  >
                    <span className="truncate">{multiDeityTriggerLabel}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                        isMultiDeityOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isMultiDeityOpen && (
                    <div
                      role="listbox"
                      aria-multiselectable="true"
                      className="absolute left-0 right-0 top-10 z-50 max-h-60 overflow-y-auto rounded-xl border border-amber-300 bg-white shadow-xl p-1.5 space-y-1"
                    >
                      <div className="px-2.5 py-1 flex items-center justify-between border-b border-amber-100 text-[10px] font-bold uppercase tracking-wider text-amber-900">
                        <span>
                          {maxDeitySelection > 0
                            ? `Select up to ${maxDeitySelection}`
                            : "Select Deities"}
                        </span>
                        <span>
                          {selectedDietiesList.length}
                          {maxDeitySelection > 0
                            ? `/${maxDeitySelection}`
                            : ""}
                        </span>
                      </div>

                      {dietyOptions.length === 0 ? (
                        <p className="px-2.5 py-2 text-xs text-stone-500">
                          No deities available
                        </p>
                      ) : (
                        dietyOptions.map((name, idx) => {
                          const isSelected = selectedDietiesList.includes(name);
                          const isOptionDisabled =
                            !isSelected && isMaxLimitReached;

                          return (
                            <label
                              key={`${name}-${idx}`}
                              className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                                isOptionDisabled
                                  ? "opacity-45 cursor-not-allowed text-stone-400"
                                  : isSelected
                                    ? "bg-amber-50 text-[#900000] font-semibold cursor-pointer"
                                    : "text-gray-800 hover:bg-amber-50/60 cursor-pointer"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                disabled={isOptionDisabled}
                                onChange={() => handleMultiDietyToggle(name)}
                                className="w-3.5 h-3.5 rounded border-amber-400 text-[#900000] focus:ring-[#900000] cursor-pointer disabled:cursor-not-allowed"
                              />
                              <span className="truncate flex-1">{name}</span>
                            </label>
                          );
                        })
                      )}
                    </div>
                  )}
                </>
              )}

              <InlineFieldError
                id={`diety-err-${serviceKey}`}
                message={fieldErrors.diety}
              />
            </div>
          )}

          {/* Date & Time Trigger Buttons + Inline Date/Time Validation Errors */}
          {(isDTVisible || isTimeVisible) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {isDTVisible && (
                <div className={!isTimeVisible ? "sm:col-span-2" : ""}>
                  <button
                    type="button"
                    disabled={isSlotLoading}
                    onClick={handleDateTap}
                    aria-invalid={Boolean(fieldErrors.date)}
                    aria-describedby={
                      fieldErrors.date ? `date-err-${serviceKey}` : undefined
                    }
                    title={
                      selectedDates.length > 0
                        ? "Click to change date"
                        : "Choose Date"
                    }
                    className={`w-full h-9 px-3 rounded-xl border text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                      fieldErrors.date
                        ? "bg-red-50/70 border-red-500 text-red-700 ring-2 ring-red-500/15"
                        : selectedDates.length > 0
                          ? "bg-amber-50 border-amber-400/80 text-[#900000]"
                          : "bg-white border-amber-900/15 text-gray-700 hover:bg-amber-50 hover:border-amber-400"
                    }`}
                  >
                    <svg
                      className={`w-3.5 h-3.5 shrink-0 ${
                        fieldErrors.date ? "text-red-600" : "text-[#900000]"
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <span className="truncate">{dateButtonLabel}</span>
                  </button>
                  <InlineFieldError
                    id={`date-err-${serviceKey}`}
                    message={fieldErrors.date}
                  />
                </div>
              )}

              {isTimeVisible && (
                <div className={!isDTVisible ? "sm:col-span-2" : ""}>
                  <button
                    type="button"
                    onClick={handleTimeTap}
                    aria-invalid={Boolean(fieldErrors.time)}
                    aria-describedby={
                      fieldErrors.time ? `time-err-${serviceKey}` : undefined
                    }
                    title={
                      selectedTime ? "Click to change time" : "Choose Time"
                    }
                    className={`w-full h-9 px-3 rounded-xl border text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      fieldErrors.time
                        ? "bg-red-50/70 border-red-500 text-red-700 ring-2 ring-red-500/15"
                        : selectedTime
                          ? "bg-amber-50 border-amber-400/80 text-[#900000]"
                          : "bg-white border-amber-900/15 text-gray-700 hover:bg-amber-50 hover:border-amber-400"
                    }`}
                  >
                    <svg
                      className={`w-3.5 h-3.5 shrink-0 ${
                        fieldErrors.time ? "text-red-600" : "text-[#900000]"
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span className="truncate">
                      {selectedTime || "Choose Time"}
                    </span>
                  </button>
                  <InlineFieldError
                    id={`time-err-${serviceKey}`}
                    message={fieldErrors.time}
                  />
                </div>
              )}
            </div>
          )}

          {/* Custom Amount Input (+ Inline Amount Error) & Quantity Stepper Row */}
          {(isCustomAmount || showQtyCounter) && (
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2.5">
                {isCustomAmount && (
                  <div className="relative flex-1">
                    <span
                      className={`absolute left-3 top-2.5 text-xs font-bold ${
                        fieldErrors.amount ? "text-red-600" : "text-amber-700"
                      }`}
                    >
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      aria-label={`Offering Amount (${currencySymbol})`}
                      aria-invalid={Boolean(fieldErrors.amount)}
                      aria-describedby={
                        fieldErrors.amount
                          ? `amount-err-${serviceKey}`
                          : undefined
                      }
                      value={
                        customAmountMap[serviceKey] !== undefined
                          ? customAmountMap[serviceKey]
                          : isCheckedInCart && cartItem?.amount > 0
                            ? String(cartItem.amount)
                            : ""
                      }
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        updateCustomAmount(serviceKey, nextVal);
                        const parsedNext = parseFloat(nextVal);
                        if (
                          isCheckedInCart &&
                          Number.isFinite(parsedNext) &&
                          parsedNext > 0 &&
                          typeof insertItem === "function"
                        ) {
                          insertItem({
                            ...cartItem,
                            id: serviceKey,
                            amount: parsedNext,
                          });
                        }
                      }}
                      placeholder="Enter custom amount"
                      className={`w-full h-9 pl-7 pr-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition-all ${
                        fieldErrors.amount
                          ? "bg-red-50/60 border-red-500 text-red-900 placeholder:text-red-400 focus:ring-red-500/20 focus:border-red-600"
                          : "bg-white border-amber-900/15 text-gray-800 focus:ring-[#900000]/25 focus:border-[#900000]"
                      }`}
                    />
                  </div>
                )}

                {showQtyCounter && (
                  <div
                    className={`flex items-center justify-between ${
                      isCustomAmount ? "shrink-0" : "w-full"
                    }`}
                  >
                    {!isCustomAmount && (
                      <span className="text-xs font-semibold text-stone-600">
                        Quantity
                      </span>
                    )}
                    <div className="h-9 inline-flex items-center border border-amber-900/15 rounded-xl bg-white overflow-hidden shadow-2xs">
                      <button
                        type="button"
                        onClick={handleQuantityDecrease}
                        aria-label="Decrease quantity"
                        className="h-full px-3 text-xs font-bold text-[#900000] hover:bg-amber-100/70 transition-colors cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-3.5 h-full flex items-center text-xs font-extrabold text-gray-900 bg-[#FAF6F0]/60 border-x border-amber-900/10">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={handleQuantityIncrease}
                        aria-label="Increase quantity"
                        className="h-full px-3 text-xs font-bold text-[#900000] hover:bg-amber-100/70 transition-colors cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {isCustomAmount && (
                <InlineFieldError
                  id={`amount-err-${serviceKey}`}
                  message={fieldErrors.amount}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* Date Picker Modal */}
      {!isFacilityMode && (
        <ServiceDatePickerModal
          isOpen={isDatePickerOpen}
          onClose={closeModal}
          serviceTitle={service.title}
          availableDates={availableDatesList}
          bookingLimitPerDay={service.bookingLimitPerDay}
          availabilityMap={availabilityMap}
          serviceOccurrencesNo={service.serviceOccurrencesNo}
          onSelectDate={(userSelectedDate) => {
            const finalDates = getSelectedOccurrences(
              userSelectedDate,
              service.serviceOccurrencesNo,
              availableDatesList,
            );
            updateSelectedDates(serviceKey, finalDates);
            closeModal();
          }}
        />
      )}

      {/* Time Picker Modal */}
      {!isFacilityMode && (
        <ServiceTimePickerModal
          isOpen={isTimePickerOpen}
          onClose={closeModal}
          selectedDate={selectedDates[0]}
          onSelectTime={(timeStr) => {
            updateSelectedTime(serviceKey, timeStr);
            closeModal();
          }}
        />
      )}
    </div>
  );
};