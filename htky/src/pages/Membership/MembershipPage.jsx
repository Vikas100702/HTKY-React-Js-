// import { useState, useEffect, useMemo } from "react";
// import { useNavigate } from "react-router-dom";
// import { useQueryClient } from "@tanstack/react-query";
// import { Eye, X, AlertCircle, RefreshCw } from "lucide-react";
// import membershipImg from "../../assets/membership.png";
// import { useMembershipSettings } from "../../hooks/queries/Membership/useMembershipSettings";
// import { usePaymentGateway } from "../../hooks/queries/Common/usePaymentGateway";
// import { useGetDevoteeDetails } from "../../hooks/queries/Profile/useDevoteeProfile";
// import { useAuthStore } from "../../store/useAuthStore";
// import { MembershipCheckoutModal } from "../../components/Membership/MembershipCheckoutModal";

// const parseBenefitsJson = (rawBenefits) => {
//   if (!rawBenefits) return [];
//   try {
//     const parsed = Array.isArray(rawBenefits)
//       ? rawBenefits
//       : JSON.parse(String(rawBenefits));
//     if (!Array.isArray(parsed)) return [];
//     return parsed
//       .slice()
//       .sort((a, b) => Number(a?.sequenceId || 0) - Number(b?.sequenceId || 0))
//       .map((item) => String(item?.benefit || "").trim())
//       .filter(Boolean);
//   } catch {
//     return [];
//   }
// };

// export const MembershipPage = () => {
//   const navigate = useNavigate();
//   const queryClient = useQueryClient();
//   const userId = useAuthStore((state) => state.userId);
//   const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

//   // 1. Check Membership Status via existing `useGetDevoteeDetails`
//   const {
//     data: devoteeDetails,
//     isLoading: isDevoteeLoading,
//     isError: isDevoteeError,
//     refetch: refetchDevotee,
//   } = useGetDevoteeDetails(isAuthenticated ? userId : null);

//   // 2. Fetch Membership Plans from Settings API
//   const { plans, isLoading, isError, refetch } = useMembershipSettings();

//   // 3. Consume Global Payment Gateway Settings & Status
//   const { isPaymentEnabled, downReason, isSettingsLoading } =
//     usePaymentGateway();

//   // Modal States
//   const [selectedPlan, setSelectedPlan] = useState(null);
//   const [selectedPlanForBenefits, setSelectedPlanForBenefits] = useState(null);
//   const [pageError, setPageError] = useState("");

//   const activeMembership = useMemo(() => {
//     if (
//       !devoteeDetails ||
//       devoteeDetails.isMember !== true ||
//       (!devoteeDetails.membershipId &&
//         !devoteeDetails.membershipType &&
//         !devoteeDetails.membershipName)
//     ) {
//       return null;
//     }

//     const rawAmount = Number(devoteeDetails.membershipAmount);
//     const formattedAmount = Number.isFinite(rawAmount)
//       ? `$${rawAmount.toLocaleString("en-US")}`
//       : "$0";

//     return {
//       membershipName: String(
//         devoteeDetails.membershipName || "TEMPLE MEMBERSHIP",
//       ).trim(),
//       membershipType: String(devoteeDetails.membershipType || "").trim(),
//       membershipStatus: String(devoteeDetails.membershipStatus || "ACTIVE")
//         .trim()
//         .toUpperCase(),
//       membershipPaymentStatus: String(
//         devoteeDetails.membershipPaymentStatus || "COMPLETED",
//       )
//         .trim()
//         .toUpperCase(),
//       membershipStartDate: String(
//         devoteeDetails.membershipStartDate || "",
//       ).trim(),
//       memberShipExpiryDate: String(
//         devoteeDetails.memberShipExpiryDate || "",
//       ).trim(),
//       formattedAmount,
//       membershipDetail: String(devoteeDetails.membershipDetail || "").trim(),
//       benefits: parseBenefitsJson(devoteeDetails.membershipBenefit),
//     };
//   }, [devoteeDetails]);

//   useEffect(() => {
//     if (!selectedPlanForBenefits) return undefined;

//     const handleKeyDown = (event) => {
//       if (event.key === "Escape") {
//         setSelectedPlanForBenefits(null);
//       }
//     };

//     window.addEventListener("keydown", handleKeyDown);
//     return () => window.removeEventListener("keydown", handleKeyDown);
//   }, [selectedPlanForBenefits]);

//   const handleOpenEnrollModal = (plan) => {
//     if (!isPaymentEnabled) {
//       setPageError(
//         downReason || "Payment service is currently down for maintenance.",
//       );
//       return;
//     }
//     setPageError("");
//     setSelectedPlan(plan);
//   };

//   const handlePaymentSuccess = (paymentResult) => {
//     setSelectedPlan(null);

//     if (userId) {
//       queryClient.invalidateQueries({
//         queryKey: ["devoteeDetails", userId],
//       });
//     }

//     const reconciledInvoice =
//       paymentResult?.invoiceNo ||
//       paymentResult?.referenceNumber ||
//       String(Date.now());

//     navigate("/checkout/success", {
//       state: {
//         invoiceNo: reconciledInvoice,
//         transactionId:
//           paymentResult?.transactionId || `MEM-TRX-${reconciledInvoice}`,
//         paymentSource: "MPI_CARD_NOT_PRESENT",
//         totalAmount: paymentResult?.membershipPlan?.price || 0,
//         items: [
//           {
//             id: paymentResult?.membershipPlan?.id,
//             name:
//               paymentResult?.membershipPlan?.rawName ||
//               paymentResult?.membershipPlan?.displayName,
//             amount: paymentResult?.membershipPlan?.price || 0,
//             quantity: 1,
//           },
//         ],
//         devoteeName: paymentResult?.name,
//         devoteeEmail: paymentResult?.email,
//       },
//       replace: true,
//     });
//   };

//   if ((isAuthenticated && isDevoteeLoading) || isLoading || isSettingsLoading) {
//     return (
//       <main
//         className="max-w-4xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse"
//         role="main"
//         aria-label="Loading Membership Plans"
//       >
//         {[1, 2].map((skeleton) => (
//           <div
//             key={skeleton}
//             className="h-[460px] bg-stone-200/80 rounded-xl shadow-sm"
//           />
//         ))}
//       </main>
//     );
//   }

//   if (isError || (isAuthenticated && isDevoteeError)) {
//     return (
//       <main
//         className="max-w-xl mx-auto my-12 p-6 bg-white rounded-2xl border border-red-200 text-center space-y-4 shadow-sm"
//         role="main"
//       >
//         <AlertCircle className="w-10 h-10 text-[#900000] mx-auto" />
//         <h1 className="text-lg font-serif font-bold text-[#900000]">
//           Unable to Load Membership Plans
//         </h1>
//         <p className="text-xs sm:text-sm text-stone-600">
//           We encountered a temporary issue retrieving temple membership options.
//         </p>
//         <button
//           type="button"
//           onClick={() => {
//             if (isAuthenticated) refetchDevotee();
//             refetch();
//           }}
//           className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#900000] text-white text-xs font-bold uppercase tracking-wider hover:opacity-90 cursor-pointer"
//         >
//           <RefreshCw className="w-3.5 h-3.5" />
//           Retry
//         </button>
//       </main>
//     );
//   }

//   const isActiveMemberLifetime =
//     String(activeMembership?.membershipType || "").toUpperCase() === "LIFETIME";

//   return (
//     <main
//       className="w-full min-h-[75vh] bg-[#faf8f5] py-10 px-4 sm:px-6 lg:px-8"
//       role="main"
//     >
//       <div className="max-w-4xl mx-auto space-y-6">
//         {!isPaymentEnabled && (
//           <div
//             className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-center gap-2.5 shadow-xs"
//             role="alert"
//           >
//             <AlertCircle className="w-5 h-5 text-amber-700 shrink-0" />
//             <span>
//               {downReason ||
//                 "Online membership payment services are temporarily offline."}
//             </span>
//           </div>
//         )}

//         {pageError && (
//           <div
//             className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-start gap-2"
//             role="alert"
//           >
//             <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
//             <span>{pageError}</span>
//           </div>
//         )}

//         {activeMembership ? (
//           <div className="max-w-md mx-auto">
//             {(() => {
//               const accentBgClass = isActiveMemberLifetime
//                 ? "bg-[#900000]"
//                 : "bg-[#eab308]";
//               const priceTextClass = isActiveMemberLifetime
//                 ? "text-[#900000]"
//                 : "text-[#0284c7]";

//               return (
//                 <article className="bg-white rounded-lg shadow-md border border-stone-200/80 overflow-hidden flex flex-col justify-between">
//                   <div>
//                     <div className="relative h-36 w-full overflow-hidden">
//                       <div
//                         className={`absolute inset-x-0 top-0 h-28 ${accentBgClass}`}
//                       />
//                       <div className="absolute inset-x-[-15%] top-16 h-28 bg-white rounded-t-[100%]" />
//                       <div className="relative z-10 flex justify-center pt-7">
//                         <img
//                           src={membershipImg}
//                           alt={activeMembership.membershipName}
//                           className="w-24 h-24 object-contain drop-shadow-sm"
//                         />
//                       </div>
//                     </div>

//                     <div className="px-6 pt-2 pb-6 text-center space-y-3">
//                       <h2 className="text-xl sm:text-2xl font-bold text-[#900000] tracking-tight">
//                         {activeMembership.membershipName}
//                       </h2>

//                       <p
//                         className={`text-2xl sm:text-3xl font-extrabold ${priceTextClass}`}
//                       >
//                         {activeMembership.formattedAmount}
//                       </p>

//                       <div className="pt-1 space-y-1.5 text-xs sm:text-sm text-stone-700">
//                         <p>
//                           <span className="font-semibold">
//                             Membership Type:
//                           </span>{" "}
//                           {activeMembership.membershipType || "N/A"}
//                         </p>
//                         <p>
//                           <span className="font-semibold">Status:</span>{" "}
//                           {activeMembership.membershipStatus || "ACTIVE"}
//                         </p>
//                         <p>
//                           <span className="font-semibold">Start Date:</span>{" "}
//                           {activeMembership.membershipStartDate || "N/A"}
//                         </p>
//                         <p>
//                           <span className="font-semibold">Expiry Date:</span>{" "}
//                           {isActiveMemberLifetime
//                             ? "Lifetime"
//                             : activeMembership.memberShipExpiryDate || "N/A"}
//                         </p>
//                         <p>
//                           <span className="font-semibold">Payment Status:</span>{" "}
//                           {activeMembership.membershipPaymentStatus ||
//                             "COMPLETED"}
//                         </p>

//                         {activeMembership.benefits.length > 0 && (
//                           <div className="pt-2">
//                             <button
//                               type="button"
//                               onClick={() =>
//                                 setSelectedPlanForBenefits({
//                                   description:
//                                     activeMembership.membershipDetail ||
//                                     activeMembership.membershipName,
//                                   benefits: activeMembership.benefits,
//                                 })
//                               }
//                               className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium text-[#900000] underline underline-offset-4 hover:opacity-80 cursor-pointer"
//                             >
//                               <span>View Membership Benefits</span>
//                               <Eye className="w-4 h-4" aria-hidden="true" />
//                             </button>
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>

//                   <div className={`h-3 w-full ${accentBgClass}`} />
//                 </article>
//               );
//             })()}
//           </div>
//         ) : plans.length === 0 ? (
//           <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-600 shadow-xs">
//             No active membership plans are configured at this time.
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
//             {plans.map((plan) => {
//               const isLifetime = plan.isLifetime;
//               const accentBgClass = isLifetime
//                 ? "bg-[#900000]"
//                 : "bg-[#eab308]";
//               const priceTextClass = isLifetime
//                 ? "text-[#900000]"
//                 : "text-[#0284c7]";
//               const buttonClass = isLifetime
//                 ? "bg-[#900000] hover:bg-[#780000] text-white"
//                 : "bg-[#eab308] hover:bg-[#ca8a04] text-stone-950";

//               return (
//                 <article
//                   key={plan.id}
//                   className="bg-white rounded-lg shadow-md border border-stone-200/80 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
//                 >
//                   <div>
//                     <div className="relative h-36 w-full overflow-hidden">
//                       <div
//                         className={`absolute inset-x-0 top-0 h-28 ${accentBgClass}`}
//                       />
//                       <div className="absolute inset-x-[-15%] top-16 h-28 bg-white rounded-t-[100%]" />
//                       <div className="relative z-10 flex justify-center pt-7">
//                         <img
//                           src={membershipImg}
//                           alt={plan.displayName}
//                           className="w-24 h-24 object-contain drop-shadow-sm"
//                         />
//                       </div>
//                     </div>

//                     <div className="px-6 pt-2 pb-6 text-center space-y-3">
//                       <h2 className="text-xl sm:text-2xl font-bold text-[#900000] tracking-tight">
//                         {plan.displayName}
//                       </h2>

//                       <p
//                         className={`text-2xl sm:text-3xl font-extrabold ${priceTextClass}`}
//                       >
//                         {plan.formattedPrice}
//                       </p>

//                       <div className="pt-1 space-y-1">
//                         <p className="text-xs sm:text-sm text-stone-700">
//                           {plan.description}
//                         </p>
//                         {plan.benefits.length > 0 && (
//                           <button
//                             type="button"
//                             onClick={() => setSelectedPlanForBenefits(plan)}
//                             className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium text-[#900000] underline underline-offset-4 hover:opacity-80 cursor-pointer"
//                           >
//                             <span>View Membership Benefits</span>
//                             <Eye className="w-4 h-4" aria-hidden="true" />
//                           </button>
//                         )}
//                       </div>

//                       {plan.isCumulativeApplied && plan.cumulativeNote && (
//                         <div className="pt-2 space-y-1">
//                           <p className="text-xs sm:text-sm text-stone-700 max-w-[240px] mx-auto leading-snug">
//                             {plan.cumulativeNote}
//                           </p>
//                           <p className="text-sm font-bold text-[#900000] uppercase">
//                             OR
//                           </p>
//                         </div>
//                       )}
//                     </div>
//                   </div>

//                   <div>
//                     <div className="px-6 pb-7 flex justify-center">
//                       <button
//                         type="button"
//                         onClick={() => handleOpenEnrollModal(plan)}
//                         disabled={!isPaymentEnabled}
//                         className={`px-8 py-2.5 rounded-md text-xs sm:text-sm font-bold tracking-wide shadow-xs transition-colors cursor-pointer disabled:opacity-50 ${buttonClass}`}
//                       >
//                         Enroll Now
//                       </button>
//                     </div>
//                     <div className={`h-3 w-full ${accentBgClass}`} />
//                   </div>
//                 </article>
//               );
//             })}
//           </div>
//         )}
//       </div>

//       <MembershipCheckoutModal
//         isOpen={Boolean(selectedPlan)}
//         onClose={() => setSelectedPlan(null)}
//         membershipPlan={selectedPlan}
//         onSuccess={handlePaymentSuccess}
//       />

//       {selectedPlanForBenefits && (
//         <div
//           role="dialog"
//           aria-modal="true"
//           aria-labelledby="membership-benefits-modal-title"
//           onClick={() => setSelectedPlanForBenefits(null)}
//           className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4 animate-in fade-in duration-150"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-stone-200 overflow-hidden"
//           >
//             <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
//               <h3
//                 id="membership-benefits-modal-title"
//                 className="text-base sm:text-lg font-medium text-stone-900"
//               >
//                 {selectedPlanForBenefits.description}
//               </h3>
//               <button
//                 type="button"
//                 onClick={() => setSelectedPlanForBenefits(null)}
//                 aria-label="Close Membership Benefits"
//                 className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
//               >
//                 <X className="w-5 h-5" />
//               </button>
//             </div>

//             <div className="px-6 py-5 max-h-[65vh] overflow-y-auto">
//               <ul className="list-disc pl-5 space-y-2.5 text-xs sm:text-sm text-stone-800 leading-relaxed">
//                 {selectedPlanForBenefits.benefits.map((benefit, idx) => (
//                   <li key={idx}>{benefit}</li>
//                 ))}
//               </ul>
//             </div>
//           </div>
//         </div>
//       )}
//     </main>
//   );
// };

// export default MembershipPage;

import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, X, AlertCircle, RefreshCw } from "lucide-react";
import membershipImg from "../../assets/membership.png";
import { useMembershipSettings } from "../../hooks/queries/Membership/useMembershipSettings";
import { usePaymentGateway } from "../../hooks/queries/Common/usePaymentGateway";
import { useGetDevoteeDetails } from "../../hooks/queries/Profile/useDevoteeProfile";
import { useAuthStore } from "../../store/useAuthStore";
import { decodeBase64 } from "../../utils/base64";
import { MembershipCheckoutModal } from "../../components/Membership/MembershipCheckoutModal";

const parseBenefitsJson = (rawBenefits) => {
  if (!rawBenefits) return [];
  try {
    const parsed = Array.isArray(rawBenefits)
      ? rawBenefits
      : JSON.parse(String(rawBenefits));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .slice()
      .sort((a, b) => Number(a?.sequenceId || 0) - Number(b?.sequenceId || 0))
      .map((item) => String(item?.benefit || "").trim())
      .filter(Boolean);
  } catch {
    return [];
  }
};

export const MembershipPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.userId);
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // 1. Check Membership Status via existing `useGetDevoteeDetails`
  const {
    data: devoteeDetails,
    isLoading: isDevoteeLoading,
    isError: isDevoteeError,
    refetch: refetchDevotee,
  } = useGetDevoteeDetails(isAuthenticated ? userId : null);

  // 2. Fetch Membership Plans from Settings API
  const { plans, isLoading, isError, refetch } = useMembershipSettings();

  // 3. Consume Global Payment Gateway Settings & Status
  const { isPaymentEnabled, downReason, isSettingsLoading } =
    usePaymentGateway();

  // Modal States
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [selectedPlanForBenefits, setSelectedPlanForBenefits] = useState(null);
  const [pageError, setPageError] = useState("");

  const activeMembership = useMemo(() => {
    if (
      !devoteeDetails ||
      devoteeDetails.isMember !== true ||
      (!devoteeDetails.membershipId &&
        !devoteeDetails.membershipType &&
        !devoteeDetails.membershipName)
    ) {
      return null;
    }

    const rawAmount = Number(devoteeDetails.membershipAmount);
    const formattedAmount = Number.isFinite(rawAmount)
      ? `$${rawAmount.toLocaleString("en-US")}`
      : "$0";

    return {
      membershipName: String(
        devoteeDetails.membershipName || "TEMPLE MEMBERSHIP",
      ).trim(),
      membershipType: String(devoteeDetails.membershipType || "").trim(),
      membershipStatus: String(devoteeDetails.membershipStatus || "ACTIVE")
        .trim()
        .toUpperCase(),
      membershipPaymentStatus: String(
        devoteeDetails.membershipPaymentStatus || "COMPLETED",
      )
        .trim()
        .toUpperCase(),
      membershipStartDate: String(
        devoteeDetails.membershipStartDate || "",
      ).trim(),
      memberShipExpiryDate: String(
        devoteeDetails.memberShipExpiryDate || "",
      ).trim(),
      formattedAmount,
      membershipDetail: String(devoteeDetails.membershipDetail || "").trim(),
      benefits: parseBenefitsJson(devoteeDetails.membershipBenefit),
    };
  }, [devoteeDetails]);

  useEffect(() => {
    if (!selectedPlanForBenefits) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedPlanForBenefits(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPlanForBenefits]);

  const handleOpenEnrollModal = (plan) => {
    if (!isPaymentEnabled) {
      setPageError(
        downReason || "Payment service is currently down for maintenance.",
      );
      return;
    }
    setPageError("");
    setSelectedPlan(plan);
  };

  const handlePaymentSuccess = (paymentResult) => {
    setSelectedPlan(null);

    if (userId) {
      queryClient.invalidateQueries({
        queryKey: ["devoteeDetails", userId],
      });
    }

    const reconciledInvoice =
      paymentResult?.invoiceNo ||
      paymentResult?.referenceNumber ||
      String(Date.now());

    const planTitle =
      paymentResult?.membershipPlan?.rawName ||
      paymentResult?.membershipPlan?.displayName ||
      "Temple Membership";
    const planPrice = Number(paymentResult?.membershipPlan?.price || 0);

    const rawEmail =
      paymentResult?.email || devoteeDetails?.email || user?.email || "";
    const rawPhone =
      paymentResult?.phone || devoteeDetails?.phone || user?.phone || "";

    navigate("/checkout/success", {
      state: {
        invoiceNo: reconciledInvoice,
        transactionId:
          paymentResult?.transactionId || `MEM-TRX-${reconciledInvoice}`,
        paymentSource: "MPI_CARD_NOT_PRESENT",
        totalAmount: planPrice,
        items: [
          {
            id: paymentResult?.membershipPlan?.id || "membership-plan",
            name: planTitle,
            serviceName: planTitle,
            amount: planPrice,
            quantity: 1,
          },
        ],
        devoteeName:
          paymentResult?.name ||
          devoteeDetails?.refDataName ||
          user?.refDataName ||
          "Devotee",
        devoteeEmail: rawEmail ? decodeBase64(rawEmail) : "",
        devoteePhone: rawPhone ? decodeBase64(rawPhone) : "",
      },
      replace: true,
    });
  };

  if ((isAuthenticated && isDevoteeLoading) || isLoading || isSettingsLoading) {
    return (
      <main
        className="max-w-4xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse"
        role="main"
        aria-label="Loading Membership Plans"
      >
        {[1, 2].map((skeleton) => (
          <div
            key={skeleton}
            className="h-[460px] bg-stone-200/80 rounded-xl shadow-sm"
          />
        ))}
      </main>
    );
  }

  if (isError || (isAuthenticated && isDevoteeError)) {
    return (
      <main
        className="max-w-xl mx-auto my-12 p-6 bg-white rounded-2xl border border-red-200 text-center space-y-4 shadow-sm"
        role="main"
      >
        <AlertCircle className="w-10 h-10 text-[#900000] mx-auto" />
        <h1 className="text-lg font-serif font-bold text-[#900000]">
          Unable to Load Membership Plans
        </h1>
        <p className="text-xs sm:text-sm text-stone-600">
          We encountered a temporary issue retrieving temple membership options.
        </p>
        <button
          type="button"
          onClick={() => {
            if (isAuthenticated) refetchDevotee();
            refetch();
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#900000] text-white text-xs font-bold uppercase tracking-wider hover:opacity-90 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      </main>
    );
  }

  const isActiveMemberLifetime =
    String(activeMembership?.membershipType || "").toUpperCase() === "LIFETIME";

  return (
    <main
      className="w-full min-h-[75vh] bg-[#faf8f5] py-10 px-4 sm:px-6 lg:px-8"
      role="main"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {!isPaymentEnabled && (
          <div
            className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-center gap-2.5 shadow-xs"
            role="alert"
          >
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0" />
            <span>
              {downReason ||
                "Online membership payment services are temporarily offline."}
            </span>
          </div>
        )}

        {pageError && (
          <div
            className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-start gap-2"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{pageError}</span>
          </div>
        )}

        {activeMembership ? (
          <div className="max-w-md mx-auto">
            {(() => {
              const accentBgClass = isActiveMemberLifetime
                ? "bg-[#900000]"
                : "bg-[#eab308]";
              const priceTextClass = isActiveMemberLifetime
                ? "text-[#900000]"
                : "text-[#0284c7]";

              return (
                <article className="bg-white rounded-lg shadow-md border border-stone-200/80 overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="relative h-36 w-full overflow-hidden">
                      <div
                        className={`absolute inset-x-0 top-0 h-28 ${accentBgClass}`}
                      />
                      <div className="absolute inset-x-[-15%] top-16 h-28 bg-white rounded-t-[100%]" />
                      <div className="relative z-10 flex justify-center pt-7">
                        <img
                          src={membershipImg}
                          alt={activeMembership.membershipName}
                          className="w-24 h-24 object-contain drop-shadow-sm"
                        />
                      </div>
                    </div>

                    <div className="px-6 pt-2 pb-6 text-center space-y-3">
                      <h2 className="text-xl sm:text-2xl font-bold text-[#900000] tracking-tight">
                        {activeMembership.membershipName}
                      </h2>

                      <p
                        className={`text-2xl sm:text-3xl font-extrabold ${priceTextClass}`}
                      >
                        {activeMembership.formattedAmount}
                      </p>

                      <div className="pt-1 space-y-1.5 text-xs sm:text-sm text-stone-700">
                        <p>
                          <span className="font-semibold">
                            Membership Type:
                          </span>{" "}
                          {activeMembership.membershipType || "N/A"}
                        </p>
                        <p>
                          <span className="font-semibold">Status:</span>{" "}
                          {activeMembership.membershipStatus || "ACTIVE"}
                        </p>
                        <p>
                          <span className="font-semibold">Start Date:</span>{" "}
                          {activeMembership.membershipStartDate || "N/A"}
                        </p>
                        <p>
                          <span className="font-semibold">Expiry Date:</span>{" "}
                          {isActiveMemberLifetime
                            ? "Lifetime"
                            : activeMembership.memberShipExpiryDate || "N/A"}
                        </p>
                        <p>
                          <span className="font-semibold">Payment Status:</span>{" "}
                          {activeMembership.membershipPaymentStatus ||
                            "COMPLETED"}
                        </p>

                        {activeMembership.benefits.length > 0 && (
                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedPlanForBenefits({
                                  description:
                                    activeMembership.membershipDetail ||
                                    activeMembership.membershipName,
                                  benefits: activeMembership.benefits,
                                })
                              }
                              className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium text-[#900000] underline underline-offset-4 hover:opacity-80 cursor-pointer"
                            >
                              <span>View Membership Benefits</span>
                              <Eye className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className={`h-3 w-full ${accentBgClass}`} />
                </article>
              );
            })()}
          </div>
        ) : plans.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-600 shadow-xs">
            No active membership plans are configured at this time.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            {plans.map((plan) => {
              const isLifetime = plan.isLifetime;
              const accentBgClass = isLifetime
                ? "bg-[#900000]"
                : "bg-[#eab308]";
              const priceTextClass = isLifetime
                ? "text-[#900000]"
                : "text-[#0284c7]";
              const buttonClass = isLifetime
                ? "bg-[#900000] hover:bg-[#780000] text-white"
                : "bg-[#eab308] hover:bg-[#ca8a04] text-stone-950";

              return (
                <article
                  key={plan.id}
                  className="bg-white rounded-lg shadow-md border border-stone-200/80 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
                >
                  <div>
                    <div className="relative h-36 w-full overflow-hidden">
                      <div
                        className={`absolute inset-x-0 top-0 h-28 ${accentBgClass}`}
                      />
                      <div className="absolute inset-x-[-15%] top-16 h-28 bg-white rounded-t-[100%]" />
                      <div className="relative z-10 flex justify-center pt-7">
                        <img
                          src={membershipImg}
                          alt={plan.displayName}
                          className="w-24 h-24 object-contain drop-shadow-sm"
                        />
                      </div>
                    </div>

                    <div className="px-6 pt-2 pb-6 text-center space-y-3">
                      <h2 className="text-xl sm:text-2xl font-bold text-[#900000] tracking-tight">
                        {plan.displayName}
                      </h2>

                      <p
                        className={`text-2xl sm:text-3xl font-extrabold ${priceTextClass}`}
                      >
                        {plan.formattedPrice}
                      </p>

                      <div className="pt-1 space-y-1">
                        <p className="text-xs sm:text-sm text-stone-700">
                          {plan.description}
                        </p>
                        {plan.benefits.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedPlanForBenefits(plan)}
                            className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium text-[#900000] underline underline-offset-4 hover:opacity-80 cursor-pointer"
                          >
                            <span>View Membership Benefits</span>
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      {plan.isCumulativeApplied && plan.cumulativeNote && (
                        <div className="pt-2 space-y-1">
                          <p className="text-xs sm:text-sm text-stone-700 max-w-[240px] mx-auto leading-snug">
                            {plan.cumulativeNote}
                          </p>
                          <p className="text-sm font-bold text-[#900000] uppercase">
                            OR
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="px-6 pb-7 flex justify-center">
                      <button
                        type="button"
                        onClick={() => handleOpenEnrollModal(plan)}
                        disabled={!isPaymentEnabled}
                        className={`px-8 py-2.5 rounded-md text-xs sm:text-sm font-bold tracking-wide shadow-xs transition-colors cursor-pointer disabled:opacity-50 ${buttonClass}`}
                      >
                        Enroll Now
                      </button>
                    </div>
                    <div className={`h-3 w-full ${accentBgClass}`} />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <MembershipCheckoutModal
        isOpen={Boolean(selectedPlan)}
        onClose={() => setSelectedPlan(null)}
        membershipPlan={selectedPlan}
        onSuccess={handlePaymentSuccess}
      />

      {selectedPlanForBenefits && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="membership-benefits-modal-title"
          onClick={() => setSelectedPlanForBenefits(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-stone-200 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
              <h3
                id="membership-benefits-modal-title"
                className="text-base sm:text-lg font-medium text-stone-900"
              >
                {selectedPlanForBenefits.description}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedPlanForBenefits(null)}
                aria-label="Close Membership Benefits"
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-5 max-h-[65vh] overflow-y-auto">
              <ul className="list-disc pl-5 space-y-2.5 text-xs sm:text-sm text-stone-800 leading-relaxed">
                {selectedPlanForBenefits.benefits.map((benefit, idx) => (
                  <li key={idx}>{benefit}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default MembershipPage;