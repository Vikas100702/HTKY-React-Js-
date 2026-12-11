import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Calendar as CalendarIcon,
  Mail,
  Phone,
  MapPin,
  FileText,
  Home,
  ChevronLeft,
  SquarePen,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Building2,
  Users,
  Check,
  Sparkles,
  Eye,
  X,
} from "lucide-react";
import { useProfile } from "../../hooks/queries/Profile/useProfile";
import { decodeBase64 } from "../../utils/base64";
import { APP_COLORS } from "../../constants/appColors";
import { APP_FONTS } from "../../constants/appTheme";

/**
 * Normalizes any date string (YYYY-MM-DD, MM/DD/YYYY, or MM/DD) into strict MM/DD.
 */
const formatToMonthDay = (rawDob) => {
  if (!rawDob || typeof rawDob !== "string") return "";
  const trimmed = rawDob.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    const [, mm, dd] = trimmed.split("-");
    return `${mm}/${dd.slice(0, 2)}`;
  }
  if (trimmed.includes("/")) {
    const [mm, dd] = trimmed.split("/");
    if (mm && dd) return `${mm.padStart(2, "0")}/${dd.padStart(2, "0")}`;
  }
  return trimmed;
};

/**
 * Normalizes backend devotee profile payload into local form state.
 */
const createFormStateFromProfile = (profileData) => {
  const rawFamilyList = Array.isArray(profileData?.memberDetail)
    ? profileData.memberDetail.map((member, index) => ({
        id: member._id || `member-${index}-${Date.now()}`,
        memberName: member.memberName || "",
        dob: formatToMonthDay(member.dob) || "",
        nakshatra: member.nakshatra || "",
        relationship: member.relationship?.trim() || "",
        member_email: decodeBase64(member.member_email) || "",
        householdInd: member.householdInd === "YES" ? "YES" : "NO",
        isCumulativeInd: member.isCumulativeInd === "YES" ? "YES" : "NO",
      }))
    : [];

  return {
    firstName: profileData?.firstName || "",
    lastName: profileData?.lastName || "",
    dob: formatToMonthDay(profileData?.dob) || "",
    gotraName: profileData?.gotraName || "",
    Nakshtra: profileData?.Nakshtra || "",
    rashi: profileData?.rashi || "",
    email: decodeBase64(profileData?.email),
    phone: decodeBase64(profileData?.phone) || "",
    addressLine1: profileData?.addressLine1 || "",
    addressLine2: profileData?.addressLine2 || "",
    stateTypes: profileData?.stateTypes || "VIRGINIA",
    cityTypes: profileData?.cityTypes || "CHANTILLY",
    zipCode: String(profileData?.zipCode ?? profileData?.zip ?? "").trim(),
    spouseName: profileData?.spouseName || "",
    spouseDob: formatToMonthDay(profileData?.spouseDob) || "",
    spouseNakshtra: profileData?.spouseNakshtra || "",
    spouseRashi: profileData?.spouseRashi || "",
    spouseEmail: decodeBase64(profileData?.spouseEmail) || "",
    spousePhone: decodeBase64(profileData?.spousePhone) || "",
    spouseGotra: profileData?.spouseGotra || "",
    householdInd: profileData?.householdInd === "YES" ? "YES" : "NO",
    isCumulativeInd: profileData?.isCumulativeInd === "YES" ? "YES" : "NO",
    languagePreferenceName: profileData?.languagePreferenceName || "",
    requestForPriestName: profileData?.requestForPriestName || "",
    newsletterEmail: Boolean(
      profileData?.emailPref === "YES" || profileData?.emailPref === "true",
    ),
    companyEmail: decodeBase64(profileData?.companyEmail) || "",
    companyPhone: decodeBase64(profileData?.companyPhone) || "",
    companyName: profileData?.companyName || "",
    website: profileData?.website || "",
    companyStatus: profileData?.companyStatus || "ACTIVE",
    companyCumulativeInd:
      profileData?.companyCumulativeInd === "YES" ? "YES" : "NO",
    memberDetail:
      rawFamilyList.length > 0
        ? rawFamilyList
        : [
            {
              id: "member-default-0",
              memberName: "",
              dob: "",
              nakshatra: "",
              relationship: "",
              householdInd: "NO",
              isCumulativeInd: "NO",
            },
          ],
  };
};

const RELATIONSHIP_OPTIONS = Object.freeze([
  "Spouse",
  "Son",
  "Daughter",
  "Father",
  "Mother",
  "Brother",
  "Sister",
  "Other",
]);

const COMPANY_STATUS_OPTIONS = Object.freeze(["ACTIVE", "INACTIVE"]);

export const UserProfile = () => {
  const navigate = useNavigate();

  // Mode controller: false = View Overview, true = Edit Form
  const [isEditMode, setIsEditMode] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState({ type: "", text: "" });
  const [showCompanyNotFoundModal, setShowCompanyNotFoundModal] =
    useState(false);
  const [isCompanyLocked, setIsCompanyLocked] = useState(false);
  const [formState, setFormState] = useState(() =>
    createFormStateFromProfile(null),
  );

  // Inline Email & Mobile Number Edit States
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [emailDraft, setEmailDraft] = useState("");
  const [emailInlineError, setEmailInlineError] = useState("");

  const [isEditingMobile, setIsEditingMobile] = useState(false);
  const [mobileDraft, setMobileDraft] = useState("");
  const [mobileInlineError, setMobileInlineError] = useState("");

  // Duplicate Email / Mobile Conflict Modal State
  const [contactConflictModal, setContactConflictModal] = useState(null);

  const {
    profileData,
    gotras,
    nakshatras,
    rashis,
    states,
    cities,
    zipError,
    handleZipInput,
    clearZipError,
    isCitiesLoading,
    isCheckingCompany,
    checkCompanyDetails,
    isLoading,
    isSaving,
    isUpdatingEmail,
    isUpdatingMobile,
    isError,
    errorMessage,
    saveProfile,
    changeEmail,
    changeMobileNumber,
  } = useProfile(formState.stateTypes);

  const [syncedProfileData, setSyncedProfileData] = useState(null);

  useEffect(() => {
    if (feedbackMsg.text) {
      const dismissTimer = setTimeout(() => {
        setFeedbackMsg({ type: "", text: "" });
      }, 4000);

      return () => clearTimeout(dismissTimer);
    }
  }, [feedbackMsg.text]);

  // Sync state if new backend profile data arrives
  if (profileData && profileData !== syncedProfileData) {
    setSyncedProfileData(profileData);
    setFormState(createFormStateFromProfile(profileData));
  }

  const handleInputChange = (field, value) => {
    if (field === "zipCode") {
      const cleanZip = handleZipInput(value);
      setFormState((prev) => ({
        ...prev,
        zipCode: cleanZip,
      }));
      return;
    }

    setFormState((prev) => {
      const next = {
        ...prev,
        [field]: value,
      };
      if (field === "stateTypes") {
        next.cityTypes = "";
      }
      if (field === "spouseEmail" && !String(value || "").trim()) {
        next.isCumulativeInd = "NO";
      }
      if (field === "companyEmail" && !String(value || "").trim()) {
        next.companyCumulativeInd = "NO";
      }
      return next;
    });
  };

  // ================= INLINE EMAIL EDIT HANDLERS =================
  const handleStartEditEmail = () => {
    setEmailInlineError("");
    setEmailDraft(formState.email || "");
    setIsEditingEmail(true);
  };

  const handleCancelEditEmail = () => {
    setIsEditingEmail(false);
    setEmailDraft("");
    setEmailInlineError("");
  };

  const handleSaveEmail = async () => {
    setEmailInlineError("");
    const trimmedEmail = String(emailDraft || "").trim();

    if (!trimmedEmail) {
      setEmailInlineError("Please enter an email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailInlineError("Please enter a valid email address.");
      return;
    }

    try {
      const res = await changeEmail(trimmedEmail);
      setFormState((prev) => ({ ...prev, email: trimmedEmail }));
      setIsEditingEmail(false);
      setEmailDraft("");
      setFeedbackMsg({
        type: "success",
        text: res?.message || "Email Id updated successfully.",
      });
    } catch (err) {
      const msg =
        err?.message || "Unable to update email address. Please try again.";
      setEmailInlineError(msg);
      if (err?.statusCode === -1 || err?.conflictData) {
        setContactConflictModal({
          type: "EMAIL",
          message: msg,
          name: err?.conflictData?.resolvedName || "",
          phone: err?.conflictData?.resolvedPhone || "",
          email: err?.conflictData?.resolvedEmail || "",
        });
      }
    }
  };

  // ================= INLINE MOBILE NUMBER EDIT HANDLERS =================
  const handleStartEditMobile = () => {
    setMobileInlineError("");
    setMobileDraft(formState.phone || "");
    setIsEditingMobile(true);
  };

  const handleCancelEditMobile = () => {
    setIsEditingMobile(false);
    setMobileDraft("");
    setMobileInlineError("");
  };

  const handleSaveMobile = async () => {
    setMobileInlineError("");
    const cleanDigits = String(mobileDraft || "")
      .replace(/\D/g, "")
      .trim();

    if (!cleanDigits || cleanDigits.length < 7) {
      setMobileInlineError(
        "Please enter a valid mobile number (at least 7 digits).",
      );
      return;
    }

    try {
      const res = await changeMobileNumber(cleanDigits);
      setFormState((prev) => ({ ...prev, phone: cleanDigits }));
      setIsEditingMobile(false);
      setMobileDraft("");
      setFeedbackMsg({
        type: "success",
        text: res?.message || "Mobile number updated successfully.",
      });
    } catch (err) {
      const msg =
        err?.message || "Unable to update mobile number. Please try again.";
      setMobileInlineError(msg);
      if (err?.statusCode === -1 || err?.conflictData) {
        setContactConflictModal({
          type: "MOBILE",
          message: msg,
          name: err?.conflictData?.resolvedName || "",
          phone: err?.conflictData?.resolvedPhone || "",
          email: err?.conflictData?.resolvedEmail || "",
        });
      }
    }
  };

  const handleCompanyEmailBlur = async () => {
    const email = formState.companyEmail?.trim();
    if (!email) {
      setIsCompanyLocked(false);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return;
    }

    try {
      const response = await checkCompanyDetails(email);
      const records = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.data?.data)
          ? response.data.data
          : [];

      if (records.length > 0) {
        const matched = records[0];
        const nestedComp = Array.isArray(matched?.companyDetail)
          ? matched.companyDetail[0]
          : null;

        const resolvedName =
          matched?.refDataName ||
          nestedComp?.companyFirstName ||
          matched?.firstName ||
          "";
        const resolvedPhone = matched?.phone || nestedComp?.companyPhone || "";
        const resolvedWebsite =
          matched?.website || nestedComp?.companyWebsite || "";
        const resolvedStatus =
          matched?.status || nestedComp?.status || "ACTIVE";

        setFormState((prev) => ({
          ...prev,
          companyName: resolvedName || prev.companyName,
          companyPhone: resolvedPhone || prev.companyPhone,
          website: resolvedWebsite || prev.website,
          companyStatus: resolvedStatus || prev.companyStatus,
        }));
        setIsCompanyLocked(true);
      } else {
        setIsCompanyLocked(false);
        setShowCompanyNotFoundModal(true);
      }
    } catch {
      setIsCompanyLocked(false);
      setShowCompanyNotFoundModal(true);
    }
  };

  const handleConfirmCompanyNotFound = () => {
    setShowCompanyNotFoundModal(false);
    setIsCompanyLocked(false);
    setFormState((prev) => ({
      ...prev,
      companyEmail: "",
      companyName: "",
      companyPhone: "",
      website: "",
      companyCumulativeInd: "NO",
    }));
  };

  const handleAddFamilyMember = () => {
    setFormState((prev) => ({
      ...prev,
      memberDetail: [
        ...prev.memberDetail,
        {
          id: `member-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          memberName: "",
          dob: "",
          nakshatra: "",
          relationship: "",
          householdInd: "NO",
          isCumulativeInd: "NO",
        },
      ],
    }));
  };

  const handleFamilyMemberChange = (id, field, value) => {
    setFormState((prev) => ({
      ...prev,
      memberDetail: prev.memberDetail.map((member) => {
        if (member.id !== id) return member;
        const nextMember = { ...member, [field]: value };
        if (field === "member_email" && !String(value || "").trim()) {
          nextMember.isCumulativeInd = "NO";
        }
        return nextMember;
      }),
    }));
  };

  const handleRemoveFamilyMember = (id) => {
    setFormState((prev) => ({
      ...prev,
      memberDetail: prev.memberDetail.filter((member) => member.id !== id),
    }));
  };

  const handleSubmitSave = async (e) => {
    if (e) e.preventDefault();
    setFeedbackMsg({ type: "", text: "" });

    try {
      const sanitizedMembers = formState.memberDetail
        .filter((m) => m.memberName && m.memberName.trim().length > 0)
        .map((m) => ({
          memberName: m.memberName.trim(),
          dob: m.dob || "",
          nakshatra: m.nakshatra || "",
          relationship: m.relationship || "",
          member_email: m.member_email?.trim() || "",
          householdInd: m.householdInd || "NO",
          isCumulativeInd: m.member_email?.trim()
            ? m.isCumulativeInd || "NO"
            : "NO",
        }));

      const payload = {
        ...formState,
        emailPref: formState.newsletterEmail ? "YES" : "NO",
        memberDetail: sanitizedMembers,
      };

      await saveProfile(payload, { isEditingEmail, isEditingMobile });
      setFeedbackMsg({
        type: "success",
        text: "Devotee profile updated successfully!",
      });
      setIsEditMode(false);
      setIsEditingEmail(false);
      setIsEditingMobile(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setFeedbackMsg({
        type: "error",
        text: err?.message || "Unable to update profile. Please try again.",
      });
    }
  };

  const handleConfirmCancel = () => {
    setShowCancelModal(false);
    setIsEditMode(false);
    setIsEditingEmail(false);
    setIsEditingMobile(false);
    setEmailInlineError("");
    setMobileInlineError("");
    clearZipError();
    setContactConflictModal(null);
    setFormState(createFormStateFromProfile(profileData));
    setFeedbackMsg({ type: "", text: "" });
    setIsCompanyLocked(false);
  };

  if (isLoading) {
    return (
      <div
        className="w-full min-h-[60vh] flex flex-col items-center justify-center p-8 rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-sm"
        aria-busy="true"
      >
        <div className="w-14 h-14 rounded-full bg-amber-50 border border-amber-300/70 flex items-center justify-center mb-3 shadow-2xs">
          <Loader2
            className="w-7 h-7 animate-spin"
            style={{ color: APP_COLORS.primary }}
          />
        </div>
        <p
          className="text-base font-bold"
          style={{
            color: APP_COLORS.primary,
            fontFamily: APP_FONTS.heading,
          }}
        >
          Loading Devotee Profile...
        </p>
        <span className="text-xs text-stone-500 mt-1">
          Please wait a moment
        </span>
      </div>
    );
  }

  const volunteerInputClass =
    "w-full px-3.5 py-2.5 text-sm bg-[#FFFDF9] border border-amber-900/20 rounded-xl text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[#900000] focus:ring-2 focus:ring-[#900000]/15 outline-none transition-all shadow-2xs";

  const volunteerSelectClass =
    "w-full px-3.5 py-2.5 text-sm bg-[#FFFDF9] border border-amber-900/20 rounded-xl text-stone-900 focus:bg-white focus:border-[#900000] focus:ring-2 focus:ring-[#900000]/15 outline-none transition-all cursor-pointer shadow-2xs";

  const volunteerLabelClass =
    "block text-xs font-bold text-stone-700 tracking-wide mb-1.5";

  const fullName =
    `${formState.firstName || ""} ${formState.lastName || ""}`.trim() ||
    "Devotee";

  return (
    <div
      className="w-full pb-20 antialiased"
      style={{ fontFamily: APP_FONTS.body }}
    >
      <div className="w-full space-y-5">
        {/* Global Feedback Banner */}
        {feedbackMsg.text && (
          <div
            role="status"
            className={`p-4 rounded-xl border flex items-center gap-3 text-sm font-semibold shadow-sm animate-in fade-in duration-200 ${
              feedbackMsg.type === "success"
                ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                : "bg-red-50 text-red-900 border-red-200"
            }`}
          >
            {feedbackMsg.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        {isError && (
          <div
            role="alert"
            className="p-4 rounded-xl border bg-amber-50 text-amber-900 border-amber-300/80 flex items-center gap-3 text-sm font-semibold shadow-sm"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-700" />
            <span>{errorMessage || "Unable to fetch profile details."}</span>
          </div>
        )}

        {/* ================= MAIN HERITAGE PROFILE CARD CONTAINER ================= */}
        <div className="relative overflow-hidden rounded-2xl border border-amber-900/15 bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFFBF2] shadow-[0_8px_28px_-10px_rgba(126,0,0,0.12)]">
          {/* Top Maroon-to-Saffron Accent Spine */}
          <span
            aria-hidden="true"
            className="block h-1.5 w-full"
            style={{
              background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 100%)`,
            }}
          />

          <div className="p-5 sm:p-7 lg:p-9">
            {/* Top Utility Navigation + Centered Page Header */}
            <div className="flex items-center justify-between gap-2 pb-5 mb-6 border-b border-amber-900/10">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-900/15 bg-white text-xs sm:text-sm font-bold text-stone-700 hover:text-[#900000] hover:bg-amber-50 hover:border-amber-400/70 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <div className="text-center flex-1 min-w-0 px-2">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-amber-800 block">
                  Devotee Account
                </span>
                <h1
                  className="text-xl sm:text-2xl md:text-3xl font-bold tracking-wide truncate"
                  style={{
                    color: APP_COLORS.primary,
                    fontFamily: APP_FONTS.heading,
                  }}
                >
                  {isEditMode
                    ? "Update Devotee Profile"
                    : "Devotee Profile Details"}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => navigate("/")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-900/15 bg-white text-xs sm:text-sm font-bold text-stone-700 hover:text-[#900000] hover:bg-amber-50 hover:border-amber-400/70 transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Home</span>
              </button>
            </div>

            {/* VIEW MODE */}
            {!isEditMode && (
              <div className="space-y-8 animate-in fade-in duration-300">
                {/* Sacred Identity Banner */}
                <div className="rounded-2xl border border-amber-400/50 bg-gradient-to-r from-[#FFF8EB] via-[#FCF4E4] to-[#F7EDE0] p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
                  <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl shrink-0 shadow-sm ring-2 ring-amber-400/70"
                      style={{
                        background: `linear-gradient(135deg, ${APP_COLORS.primary} 0%, #5c0000 100%)`,
                        color: "#FDE68A",
                        fontFamily: APP_FONTS.heading,
                      }}
                    >
                      {fullName[0]?.toUpperCase() || "D"}
                    </div>

                    <div>
                      <h2
                        className="text-xl sm:text-2xl font-bold"
                        style={{
                          color: APP_COLORS.primary,
                          fontFamily: APP_FONTS.heading,
                        }}
                      >
                        {fullName}
                      </h2>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-1 text-xs font-semibold text-stone-600">
                        <MapPin className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span>
                          {formState.cityTypes}, {formState.stateTypes}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsEditMode(true)}
                    className="text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-sm flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
                    style={{
                      backgroundColor: APP_COLORS.primary,
                      color: "#FDE68A",
                      border: `1px solid ${APP_COLORS.secondary}`,
                    }}
                  >
                    <SquarePen className="w-4 h-4" />
                    <span>Edit Details</span>
                  </button>
                </div>

                {/* 1.1 Personal & Vedic Info Tiles */}
                <div>
                  <SectionHeading icon={Sparkles} title="Personal Details" />
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                    <InfoTile
                      label="First Name"
                      value={formState.firstName}
                      icon={User}
                    />
                    <InfoTile
                      label="Last Name"
                      value={formState.lastName}
                      icon={User}
                    />
                    <InfoTile
                      label="Date of Birth"
                      value={formState.dob || "—"}
                      icon={CalendarIcon}
                    />
                    <InfoTile
                      label="Gothram"
                      value={formState.gotraName || "Not Specified"}
                      highlight
                    />
                    <InfoTile
                      label="Nakshatra"
                      value={formState.Nakshtra || "Not Specified"}
                      highlight
                    />
                    <InfoTile
                      label="Rashi"
                      value={formState.rashi || "Not Specified"}
                      highlight
                    />
                    <div className="p-3.5 bg-[#FCF8F0]/80 rounded-xl border border-amber-900/15 flex flex-col justify-between">
                      <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-2">
                        Household Indicator
                      </span>
                      <div className="flex items-center justify-between">
                        <Eye className="w-3.5 h-3.5 text-amber-700" />
                        <ToggleSwitch
                          checked={formState.householdInd === "YES"}
                          disabled
                          label="Household Indicator"
                        />
                      </div>
                    </div>

                    <div className="p-3.5 bg-[#FCF8F0]/80 rounded-xl border border-amber-900/15 flex flex-col justify-between">
                      <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-2">
                        Cumulative Indicator
                      </span>
                      <div className="flex items-center justify-end">
                        <ToggleSwitch
                          checked={formState.isCumulativeInd === "YES"}
                          disabled
                          label="Cumulative Indicator"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 1.2 Contact & Address Info Tiles */}
                <div>
                  <SectionHeading icon={MapPin} title="Contact & Residence" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                    <InfoTile
                      label="Verified Email"
                      value={formState.email}
                      icon={Mail}
                    />
                    <InfoTile
                      label="Contact Phone"
                      value={formState.phone}
                      icon={Phone}
                    />
                    <div className="hidden md:block" />
                    <div className="sm:col-span-2">
                      <InfoTile
                        label="Address Line 1"
                        value={formState.addressLine1}
                        icon={MapPin}
                      />
                    </div>
                    <div>
                      <InfoTile
                        label="Address Line 2"
                        value={formState.addressLine2}
                        icon={MapPin}
                      />
                    </div>
                    <div>
                      <InfoTile label="State" value={formState.stateTypes} />
                    </div>
                    <div>
                      <InfoTile label="City" value={formState.cityTypes} />
                    </div>
                    <div>
                      <InfoTile
                        label="Zip Code"
                        value={formState.zipCode}
                        icon={FileText}
                      />
                    </div>
                  </div>
                </div>

                {/* 1.3 Spouse Details */}
                <div>
                  <SectionHeading icon={Users} title="Spouse Details" />
                  {formState.spouseName ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                      <InfoTile
                        label="Spouse Name"
                        value={formState.spouseName}
                      />
                      <InfoTile
                        label="Date of Birth"
                        value={formState.spouseDob || "—"}
                      />
                      <InfoTile
                        label="Spouse Nakshatra"
                        value={formState.spouseNakshtra || "Not Specified"}
                      />
                      <InfoTile
                        label="Spouse Rashi"
                        value={formState.spouseRashi || "Not Specified"}
                      />
                      {formState.spouseEmail && (
                        <InfoTile label="Email" value={formState.spouseEmail} />
                      )}
                      {formState.spousePhone && (
                        <InfoTile label="Phone" value={formState.spousePhone} />
                      )}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-[#FCF8F0]/80 border border-amber-900/15 text-xs text-stone-500 italic">
                      No spouse details are available.
                    </div>
                  )}
                </div>

                {/* 1.4 Company Details */}
                <div>
                  <SectionHeading icon={Building2} title="Company Details" />
                  {formState.companyName ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                      <InfoTile
                        label="Company Name"
                        value={formState.companyName}
                      />
                      <InfoTile
                        label="Company Email"
                        value={formState.companyEmail || "—"}
                      />
                      <InfoTile
                        label="Company Phone"
                        value={formState.companyPhone || "—"}
                      />
                      <InfoTile
                        label="Website"
                        value={formState.website || "—"}
                      />
                      <InfoTile
                        label="Status"
                        value={formState.companyStatus || "ACTIVE"}
                      />
                      <div className="p-3.5 bg-[#FCF8F0]/80 rounded-xl border border-amber-900/15 flex flex-col justify-between">
                        <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-2">
                          Cumulative Indicator
                        </span>
                        <div className="flex items-center justify-between">
                          <Eye className="w-3.5 h-3.5 text-amber-700" />
                          <ToggleSwitch
                            checked={formState.companyCumulativeInd === "YES"}
                            disabled
                            label="Company Cumulative Indicator"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-[#FCF8F0]/80 border border-amber-900/15 text-xs text-stone-500 italic">
                      No corporate or business affiliation is on record.
                    </div>
                  )}
                </div>

                {/* 1.5 Family Members */}
                <div>
                  <SectionHeading icon={Users} title="Family Members" />
                  {formState.memberDetail.filter((m) => m.memberName.trim())
                    .length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      {formState.memberDetail
                        .filter((m) => m.memberName.trim())
                        .map((member, i) => (
                          <div
                            key={member.id || i}
                            className="p-4 rounded-xl bg-gradient-to-b from-white to-[#FCF7EE] border border-amber-900/15 shadow-2xs flex items-start gap-3"
                          >
                            <div
                              className="w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5 border border-amber-400/60"
                              style={{
                                backgroundColor: APP_COLORS.surfaceLight,
                                color: APP_COLORS.primary,
                              }}
                            >
                              {i + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <h4 className="text-sm font-bold text-stone-900 truncate">
                                  {member.memberName}
                                </h4>
                                {member.relationship && (
                                  <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100/90 border border-amber-300/70 text-amber-950 px-2.5 py-0.5 rounded-full">
                                    {member.relationship}
                                  </span>
                                )}
                              </div>
                              <div className="grid grid-cols-2 gap-2 mt-2.5 text-xs text-stone-600">
                                <div>
                                  <span className="text-[10px] text-stone-400 block uppercase font-bold">
                                    Nakshatra
                                  </span>
                                  <span className="font-semibold text-stone-800">
                                    {member.nakshatra || "Not Specified"}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-[10px] text-stone-400 block uppercase font-bold">
                                    DOB
                                  </span>
                                  <span className="font-semibold text-stone-800">
                                    {member.dob || "—"}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-amber-900/10">
                                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                                  Cumulative Ind.
                                </span>
                                <ToggleSwitch
                                  checked={member.isCumulativeInd === "YES"}
                                  disabled
                                  label={`${member.memberName} Cumulative Indicator`}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-[#FCF8F0]/80 border border-amber-900/15 text-xs text-stone-500 italic">
                      No family members have been added.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. EDIT MODE */}
            {isEditMode && (
              <form
                onSubmit={handleSubmitSave}
                className="space-y-8 animate-in fade-in duration-300"
                noValidate
              >
                {/* SECTION: PERSONAL DETAILS */}
                <div className="space-y-4">
                  <div className="border-b border-amber-900/15 pb-2 flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: APP_COLORS.secondary }}
                    />
                    <h2
                      className="text-base font-bold tracking-wide"
                      style={{
                        color: APP_COLORS.primary,
                        fontFamily: APP_FONTS.heading,
                      }}
                    >
                      Personal Details
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className={volunteerLabelClass}>
                        First Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formState.firstName}
                        onChange={(e) =>
                          handleInputChange("firstName", e.target.value)
                        }
                        placeholder="First Name"
                        className={volunteerInputClass}
                      />
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>
                        Last Name (Head of Household) *
                      </label>
                      <input
                        type="text"
                        required
                        value={formState.lastName}
                        onChange={(e) =>
                          handleInputChange("lastName", e.target.value)
                        }
                        placeholder="Last Name"
                        className={volunteerInputClass}
                      />
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>
                        Date Of Birth (MM/DD)
                      </label>
                      <MonthDayPicker
                        value={formState.dob}
                        onChange={(val) => handleInputChange("dob", val)}
                        className={volunteerInputClass}
                      />
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>Gothram</label>
                      <select
                        value={formState.gotraName}
                        onChange={(e) =>
                          handleInputChange("gotraName", e.target.value)
                        }
                        className={volunteerSelectClass}
                      >
                        <option value="">Select Gothram</option>
                        {gotras.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>Nakshatra</label>
                      <select
                        value={formState.Nakshtra}
                        onChange={(e) =>
                          handleInputChange("Nakshtra", e.target.value)
                        }
                        className={volunteerSelectClass}
                      >
                        <option value="">Select Nakshatra</option>
                        {nakshatras.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>Rashi</label>
                      <select
                        value={formState.rashi}
                        onChange={(e) =>
                          handleInputChange("rashi", e.target.value)
                        }
                        className={volunteerSelectClass}
                      >
                        <option value="">Select Rashi</option>
                        {rashis.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* EDITABLE EMAIL ADDRESS WITH DEDICATED API */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-stone-700 tracking-wide">
                          Email Address
                        </label>
                        {!isEditingEmail && (
                          <button
                            type="button"
                            onClick={handleStartEditEmail}
                            disabled={isSaving || isUpdatingEmail}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#900000] hover:underline disabled:opacity-50 cursor-pointer"
                          >
                            <SquarePen className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        )}
                      </div>

                      {!isEditingEmail ? (
                        <input
                          type="email"
                          readOnly
                          value={formState.email}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#F7F2E8] border border-amber-900/15 rounded-xl text-stone-600"
                        />
                      ) : (
                        <div className="space-y-2">
                          <input
                            type="email"
                            value={emailDraft}
                            disabled={isUpdatingEmail}
                            onChange={(e) => {
                              setEmailDraft(e.target.value);
                              if (emailInlineError) setEmailInlineError("");
                            }}
                            placeholder="Enter new email address"
                            className={volunteerInputClass}
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={handleSaveEmail}
                              disabled={isUpdatingEmail}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#900000] hover:bg-[#7a0000] text-white text-xs font-bold shadow-2xs disabled:opacity-60 cursor-pointer"
                            >
                              {isUpdatingEmail ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              )}
                              <span>Update Email</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelEditEmail}
                              disabled={isUpdatingEmail}
                              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Cancel</span>
                            </button>
                          </div>
                          {emailInlineError && (
                            <p
                              role="alert"
                              className="text-xs font-semibold text-red-600 leading-snug"
                            >
                              {emailInlineError}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* EDITABLE PHONE NUMBER WITH DEDICATED API */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-stone-700 tracking-wide">
                          Phone Number
                        </label>
                        {!isEditingMobile && (
                          <button
                            type="button"
                            onClick={handleStartEditMobile}
                            disabled={isSaving || isUpdatingMobile}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#900000] hover:underline disabled:opacity-50 cursor-pointer"
                          >
                            <SquarePen className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        )}
                      </div>

                      {!isEditingMobile ? (
                        <input
                          type="tel"
                          readOnly
                          value={formState.phone}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#F7F2E8] border border-amber-900/15 rounded-xl text-stone-600"
                        />
                      ) : (
                        <div className="space-y-2">
                          <input
                            type="tel"
                            inputMode="numeric"
                            value={mobileDraft}
                            disabled={isUpdatingMobile}
                            onChange={(e) => {
                              setMobileDraft(e.target.value.replace(/\D/g, ""));
                              if (mobileInlineError) setMobileInlineError("");
                            }}
                            placeholder="Enter new mobile number"
                            className={volunteerInputClass}
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={handleSaveMobile}
                              disabled={isUpdatingMobile}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#900000] hover:bg-[#7a0000] text-white text-xs font-bold shadow-2xs disabled:opacity-60 cursor-pointer"
                            >
                              {isUpdatingMobile ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              )}
                              <span>Update Phone</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelEditMobile}
                              disabled={isUpdatingMobile}
                              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Cancel</span>
                            </button>
                          </div>
                          {mobileInlineError && (
                            <p
                              role="alert"
                              className="text-xs font-semibold text-red-600 leading-snug"
                            >
                              {mobileInlineError}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* ZIP CODE (5 DIGITS ONLY) */}
                    <div>
                      <label
                        htmlFor="profile-zip-code"
                        className={volunteerLabelClass}
                      >
                        Zip Code *
                      </label>
                      <input
                        id="profile-zip-code"
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        value={formState.zipCode}
                        onChange={(e) =>
                          handleInputChange("zipCode", e.target.value)
                        }
                        placeholder="Zip Code"
                        aria-invalid={Boolean(zipError)}
                        aria-describedby={
                          zipError ? "profile-zip-error" : undefined
                        }
                        className={`${volunteerInputClass} ${
                          zipError
                            ? "border-red-500 focus:border-red-600 focus:ring-red-500/15"
                            : ""
                        }`}
                      />
                      {zipError && (
                        <p
                          id="profile-zip-error"
                          role="alert"
                          className="mt-1 text-xs font-semibold text-red-600"
                        >
                          {zipError}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label className={volunteerLabelClass}>
                        Address Line 1
                      </label>
                      <input
                        type="text"
                        value={formState.addressLine1}
                        onChange={(e) =>
                          handleInputChange("addressLine1", e.target.value)
                        }
                        placeholder="Address Line 1"
                        className={volunteerInputClass}
                      />
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>
                        Address Line 2
                      </label>
                      <input
                        type="text"
                        value={formState.addressLine2}
                        onChange={(e) =>
                          handleInputChange("addressLine2", e.target.value)
                        }
                        placeholder="Apt, Suite, Unit"
                        className={volunteerInputClass}
                      />
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>State *</label>
                      <select
                        value={formState.stateTypes}
                        onChange={(e) =>
                          handleInputChange("stateTypes", e.target.value)
                        }
                        className={volunteerSelectClass}
                      >
                        <option value="">Select State</option>
                        {states.map((st) => (
                          <option key={st.value} value={st.value}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>City</label>
                      <select
                        value={formState.cityTypes}
                        disabled={!formState.stateTypes || isCitiesLoading}
                        onChange={(e) =>
                          handleInputChange("cityTypes", e.target.value)
                        }
                        className={`${volunteerSelectClass} disabled:bg-[#F7F2E8] disabled:text-stone-400 disabled:cursor-not-allowed`}
                      >
                        <option value="">
                          {!formState.stateTypes
                            ? "Select State First"
                            : isCitiesLoading
                              ? "Loading Cities..."
                              : "Select City"}
                        </option>
                        {cities.map((ct) => (
                          <option key={ct.value} value={ct.value}>
                            {ct.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* SECTION: SPOUSE DETAILS */}
                <div className="space-y-4 pt-2">
                  <div className="border-b border-amber-900/15 pb-2 flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: APP_COLORS.secondary }}
                    />
                    <h2
                      className="text-base font-bold tracking-wide"
                      style={{
                        color: APP_COLORS.primary,
                        fontFamily: APP_FONTS.heading,
                      }}
                    >
                      Spouse Details
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className={volunteerLabelClass}>Spouse Name</label>
                      <input
                        type="text"
                        value={formState.spouseName}
                        onChange={(e) =>
                          handleInputChange("spouseName", e.target.value)
                        }
                        placeholder="Spouse Name"
                        className={volunteerInputClass}
                      />
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>
                        Spouse Date Of Birth (MM/DD)
                      </label>
                      <MonthDayPicker
                        value={formState.spouseDob}
                        onChange={(val) => handleInputChange("spouseDob", val)}
                        className={volunteerInputClass}
                      />
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>
                        Spouse Nakshatra
                      </label>
                      <select
                        value={formState.spouseNakshtra}
                        onChange={(e) =>
                          handleInputChange("spouseNakshtra", e.target.value)
                        }
                        className={volunteerSelectClass}
                      >
                        <option value="">Select Nakshatra</option>
                        {nakshatras.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>
                        Spouse Rashi
                      </label>
                      <select
                        value={formState.spouseRashi}
                        onChange={(e) =>
                          handleInputChange("spouseRashi", e.target.value)
                        }
                        className={volunteerSelectClass}
                      >
                        <option value="">Select Rashi</option>
                        {rashis.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>
                        Spouse Email
                      </label>
                      <input
                        type="email"
                        value={formState.spouseEmail}
                        onChange={(e) =>
                          handleInputChange("spouseEmail", e.target.value)
                        }
                        placeholder="Spouse Email"
                        className={volunteerInputClass}
                      />
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>
                        Spouse Phone
                      </label>
                      <input
                        type="tel"
                        value={formState.spousePhone}
                        onChange={(e) =>
                          handleInputChange("spousePhone", e.target.value)
                        }
                        placeholder="Spouse Phone"
                        className={volunteerInputClass}
                      />
                    </div>
                  </div>

                  {/* Toggles & Checkbox */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                    <div className="flex items-center justify-between p-3.5 bg-[#FCF8F0] rounded-xl border border-amber-900/15">
                      <span className="text-xs font-bold text-stone-700">
                        Household Indicator
                      </span>
                      <ToggleSwitch
                        checked={formState.householdInd === "YES"}
                        onChange={(nextVal) =>
                          handleInputChange(
                            "householdInd",
                            nextVal ? "YES" : "NO",
                          )
                        }
                        label="Household Indicator"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3.5 bg-[#FCF8F0] rounded-xl border border-amber-900/15">
                      <span className="text-xs font-bold text-stone-700">
                        Cumulative Indicator
                      </span>
                      <ToggleSwitch
                        checked={formState.isCumulativeInd === "YES"}
                        disabled={!formState.spouseEmail?.trim()}
                        disabledHint={
                          !formState.spouseEmail?.trim()
                            ? "Enter Spouse Email to enable"
                            : ""
                        }
                        onChange={(nextVal) =>
                          handleInputChange(
                            "isCumulativeInd",
                            nextVal ? "YES" : "NO",
                          )
                        }
                        label="Spouse Cumulative Indicator"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-stone-700 select-none">
                      <input
                        type="checkbox"
                        checked={formState.newsletterEmail}
                        onChange={(e) =>
                          handleInputChange("newsletterEmail", e.target.checked)
                        }
                        className="rounded border-amber-900/30 text-[#900000] focus:ring-[#900000] w-4 h-4 cursor-pointer"
                      />
                      <span>
                        Do you want to receive temple newsletter and
                        communications on Email?
                      </span>
                    </label>
                  </div>
                </div>

                {/* SECTION: COMPANY DETAILS */}
                <div className="space-y-4 pt-2">
                  <div className="border-b border-amber-900/15 pb-2 flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: APP_COLORS.secondary }}
                    />
                    <h2
                      className="text-base font-bold tracking-wide"
                      style={{
                        color: APP_COLORS.primary,
                        fontFamily: APP_FONTS.heading,
                      }}
                    >
                      Company Details
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 items-start">
                    <div>
                      <label className={volunteerLabelClass}>
                        Company Email
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          value={formState.companyEmail}
                          onChange={(e) => {
                            if (isCompanyLocked) setIsCompanyLocked(false);
                            handleInputChange("companyEmail", e.target.value);
                          }}
                          onBlur={handleCompanyEmailBlur}
                          placeholder="Company Email"
                          className={`${volunteerInputClass} ${isCheckingCompany ? "pr-9" : ""}`}
                        />
                        {isCheckingCompany && (
                          <Loader2 className="w-4 h-4 animate-spin text-[#900000] absolute right-3 top-1/2 -translate-y-1/2" />
                        )}
                      </div>
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>
                        Company Phone
                      </label>
                      <input
                        type="tel"
                        disabled={isCompanyLocked}
                        value={formState.companyPhone}
                        onChange={(e) =>
                          handleInputChange("companyPhone", e.target.value)
                        }
                        placeholder="Company Phone"
                        className={
                          isCompanyLocked
                            ? "w-full px-3.5 py-2.5 text-sm bg-[#F7F2E8] border border-amber-900/15 rounded-xl text-stone-500 cursor-not-allowed"
                            : volunteerInputClass
                        }
                      />
                    </div>

                    <div>
                      <label className={volunteerLabelClass}>
                        Company Name
                      </label>
                      <input
                        type="text"
                        disabled={isCompanyLocked}
                        value={formState.companyName}
                        onChange={(e) =>
                          handleInputChange("companyName", e.target.value)
                        }
                        placeholder="Company Name"
                        className={
                          isCompanyLocked
                            ? "w-full px-3.5 py-2.5 text-sm bg-[#F7F2E8] border border-amber-900/15 rounded-xl text-stone-500 cursor-not-allowed"
                            : volunteerInputClass
                        }
                      />
                    </div>
                    <div>
                      <label className={volunteerLabelClass}>
                        Company Website
                      </label>
                      <input
                        type="text"
                        value={formState.website}
                        onChange={(e) =>
                          handleInputChange("website", e.target.value)
                        }
                        placeholder="https://..."
                        className={volunteerInputClass}
                      />
                    </div>
                    <div>
                      <label className={volunteerLabelClass}>
                        Company Status
                      </label>
                      <select
                        value={formState.companyStatus}
                        onChange={(e) =>
                          handleInputChange("companyStatus", e.target.value)
                        }
                        className={volunteerSelectClass}
                      >
                        {COMPANY_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <span
                        aria-hidden="true"
                        className={`${volunteerLabelClass} invisible hidden md:block`}
                      >
                        Indicator
                      </span>
                      <div className="flex items-center justify-between gap-2 px-4 h-[42px] bg-[#FCF8F0] rounded-xl border border-amber-900/15">
                        <span className="text-xs font-bold text-stone-700 whitespace-nowrap">
                          Cumulative Indicator
                        </span>
                        <ToggleSwitch
                          checked={formState.companyCumulativeInd === "YES"}
                          disabled={!formState.companyEmail?.trim()}
                          onChange={(nextVal) =>
                            handleInputChange(
                              "companyCumulativeInd",
                              nextVal ? "YES" : "NO",
                            )
                          }
                          label="Company Cumulative Indicator"
                        />
                      </div>
                      {!formState.companyEmail?.trim() && (
                        <p className="text-[11px] font-medium text-amber-800 mt-1">
                          Enter Company Email to enable
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* SECTION: FAMILY MEMBERS */}
                <div className="space-y-4 pt-2">
                  <div className="border-b border-amber-900/15 pb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: APP_COLORS.secondary }}
                      />
                      <h2
                        className="text-base font-bold tracking-wide"
                        style={{
                          color: APP_COLORS.primary,
                          fontFamily: APP_FONTS.heading,
                        }}
                      >
                        Family Members Details
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddFamilyMember}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-100/80 border border-amber-300/70 text-[#900000] hover:bg-amber-200/70 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Member</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {formState.memberDetail.map((member, idx) => (
                      <div
                        key={member.id}
                        className="p-4 sm:p-5 rounded-xl border border-amber-900/15 bg-[#FCF8F0]/70 relative"
                      >
                        <div className="flex items-center justify-between mb-3 pb-2 border-b border-amber-900/10">
                          <span className="text-xs font-extrabold uppercase tracking-wider text-[#900000]">
                            Family Member #{idx + 1}
                          </span>
                          {formState.memberDetail.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveFamilyMember(member.id)
                              }
                              className="text-red-600 hover:text-red-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                          <div>
                            <label className={volunteerLabelClass}>Name</label>
                            <input
                              type="text"
                              value={member.memberName}
                              onChange={(e) =>
                                handleFamilyMemberChange(
                                  member.id,
                                  "memberName",
                                  e.target.value,
                                )
                              }
                              placeholder="Name"
                              className={volunteerInputClass}
                            />
                          </div>

                          <div>
                            <label className={volunteerLabelClass}>
                              Date of Birth (MM/DD)
                            </label>
                            <MonthDayPicker
                              value={member.dob}
                              onChange={(val) =>
                                handleFamilyMemberChange(member.id, "dob", val)
                              }
                              className={volunteerInputClass}
                            />
                          </div>

                          <div>
                            <label className={volunteerLabelClass}>
                              Nakshatra
                            </label>
                            <select
                              value={member.nakshatra}
                              onChange={(e) =>
                                handleFamilyMemberChange(
                                  member.id,
                                  "nakshatra",
                                  e.target.value,
                                )
                              }
                              className={volunteerSelectClass}
                            >
                              <option value="">Select Nakshatra</option>
                              {nakshatras.map((n) => (
                                <option key={n} value={n}>
                                  {n}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className={volunteerLabelClass}>
                              Relationship
                            </label>
                            <select
                              value={member.relationship}
                              onChange={(e) =>
                                handleFamilyMemberChange(
                                  member.id,
                                  "relationship",
                                  e.target.value,
                                )
                              }
                              className={volunteerSelectClass}
                            >
                              <option value="">Select</option>
                              {RELATIONSHIP_OPTIONS.map((rel) => (
                                <option key={rel} value={rel}>
                                  {rel}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Second Row inside Family Member Card: Email + Cumulative Indicator */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-amber-900/10 items-start">
                          <div>
                            <label className={volunteerLabelClass}>
                              Member Email
                            </label>
                            <input
                              type="email"
                              value={member.member_email || ""}
                              onChange={(e) =>
                                handleFamilyMemberChange(
                                  member.id,
                                  "member_email",
                                  e.target.value,
                                )
                              }
                              placeholder="Member Email"
                              className={volunteerInputClass}
                            />
                          </div>
                          <div>
                            <span
                              aria-hidden="true"
                              className={`${volunteerLabelClass} invisible hidden sm:block`}
                            >
                              Indicator
                            </span>
                            <div className="flex items-center justify-between gap-2 px-4 h-[42px] bg-[#FFFDF9] rounded-xl border border-amber-900/15">
                              <span className="text-xs font-bold text-stone-700">
                                Cumulative Indicator
                              </span>
                              <ToggleSwitch
                                checked={member.isCumulativeInd === "YES"}
                                disabled={!member.member_email?.trim()}
                                onChange={(nextVal) =>
                                  handleFamilyMemberChange(
                                    member.id,
                                    "isCumulativeInd",
                                    nextVal ? "YES" : "NO",
                                  )
                                }
                                label={`Family Member ${idx + 1} Cumulative Indicator`}
                              />
                            </div>
                            {!member.member_email?.trim() && (
                              <p className="text-[11px] font-medium text-amber-800 mt-1">
                                Enter Member Email to enable
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ACTION FOOTER BUTTONS */}
                <div className="pt-6 border-t border-amber-900/15 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full sm:w-auto min-w-[170px] font-bold text-sm px-8 py-3 rounded-xl shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    style={{
                      backgroundColor: APP_COLORS.primary,
                      color: "#FDE68A",
                      border: `1px solid ${APP_COLORS.secondary}`,
                      fontFamily: APP_FONTS.heading,
                    }}
                  >
                    {isSaving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Save Profile</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCancelModal(true)}
                    disabled={isSaving}
                    className="w-full sm:w-auto min-w-[125px] bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 font-bold text-sm px-6 py-3 rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* ================= FLOATING BOTTOM-RIGHT ACTION PILL ================= */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 bg-[#FFFDF9]/95 backdrop-blur-md p-2 rounded-full shadow-2xl shadow-stone-900/20 border border-amber-400/50">
        {!isEditMode ? (
          <button
            type="button"
            onClick={() => setIsEditMode(true)}
            className="text-xs sm:text-sm font-bold px-5 py-2.5 rounded-full shadow-md flex items-center gap-2 transition-all transform active:scale-95 cursor-pointer"
            style={{
              backgroundColor: APP_COLORS.primary,
              color: "#FDE68A",
              border: `1px solid ${APP_COLORS.secondary}`,
            }}
          >
            <SquarePen className="w-4 h-4" />
            <span>Edit Details</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setShowCancelModal(true)}
              disabled={isSaving}
              className="bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-full transition-colors cursor-pointer disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmitSave}
              disabled={isSaving}
              className="text-xs sm:text-sm font-bold px-5 py-2.5 rounded-full shadow-md flex items-center gap-2 transition-all transform active:scale-95 cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: APP_COLORS.primary,
                color: "#FDE68A",
                border: `1px solid ${APP_COLORS.secondary}`,
              }}
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Save Profile</span>
                </>
              )}
            </button>
          </>
        )}
      </div>

      {/* ================= DUPLICATE EMAIL / MOBILE ALERT MODAL ================= */}
      {contactConflictModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setContactConflictModal(null)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF9] rounded-2xl shadow-2xl border border-amber-400/60 max-w-md w-full p-6 space-y-4"
            style={{
              borderTopWidth: "4px",
              borderTopColor: APP_COLORS.primary,
            }}
          >
            <h3
              className="text-lg font-bold leading-snug"
              style={{ color: APP_COLORS.primary }}
            >
              {contactConflictModal.message}
            </h3>

            {(contactConflictModal.name ||
              contactConflictModal.phone ||
              contactConflictModal.email) && (
              <div className="space-y-1.5 text-sm text-stone-800 bg-[#FCF8F0] p-3.5 rounded-xl border border-amber-900/15">
                {contactConflictModal.name && (
                  <p>
                    <span className="font-bold">Name:</span>{" "}
                    {contactConflictModal.name}
                  </p>
                )}
                {contactConflictModal.type === "EMAIL" &&
                  contactConflictModal.phone && (
                    <p>
                      <span className="font-bold">Phone:</span>{" "}
                      {contactConflictModal.phone}
                    </p>
                  )}
                {contactConflictModal.type === "MOBILE" &&
                  contactConflictModal.email && (
                    <p>
                      <span className="font-bold">Email:</span>{" "}
                      {contactConflictModal.email}
                    </p>
                  )}
              </div>
            )}

            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => setContactConflictModal(null)}
                className="px-6 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
                style={{
                  backgroundColor: APP_COLORS.primary,
                  color: "#FDE68A",
                  border: `1px solid ${APP_COLORS.secondary}`,
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CANCEL CONFIRMATION MODAL ================= */}
      {showCancelModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            className="bg-[#FFFDF9] rounded-2xl shadow-2xl border border-amber-400/60 max-w-sm w-full p-6 text-center"
            style={{
              borderTopWidth: "4px",
              borderTopColor: APP_COLORS.primary,
            }}
          >
            <div className="w-12 h-12 rounded-full bg-amber-100/80 border border-amber-300 text-amber-800 flex items-center justify-center mx-auto mb-3">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3
              className="text-base font-bold mb-1"
              style={{
                color: APP_COLORS.primary,
                fontFamily: APP_FONTS.heading,
              }}
            >
              Do you want to cancel the changes?
            </h3>
            <p className="text-xs text-stone-600 mb-6">
              Any unsaved edits will be discarded and your previous profile
              details will remain intact.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="flex-1 text-xs font-bold py-2.5 px-4 rounded-xl shadow-sm transition-colors cursor-pointer"
                style={{
                  backgroundColor: APP_COLORS.primary,
                  color: "#FDE68A",
                  border: `1px solid ${APP_COLORS.secondary}`,
                }}
              >
                Yes, Cancel
              </button>
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
              >
                Continue Editing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= COMPANY NOT REGISTERED MODAL ================= */}
      {showCompanyNotFoundModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            className="bg-[#FFFDF9] rounded-2xl shadow-2xl border border-amber-400/60 max-w-sm w-full p-6 text-center"
            style={{
              borderTopWidth: "4px",
              borderTopColor: APP_COLORS.primary,
            }}
          >
            <div className="w-12 h-12 rounded-full bg-amber-100/80 border border-amber-300 text-amber-800 flex items-center justify-center mx-auto mb-3">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3
              className="text-lg font-bold mb-5 leading-snug"
              style={{
                color: APP_COLORS.primary,
                fontFamily: APP_FONTS.heading,
              }}
            >
              This company domain is not registered with HTKY.
            </h3>
            <button
              type="button"
              onClick={handleConfirmCompanyNotFound}
              className="min-w-[110px] text-xs sm:text-sm font-bold py-2.5 px-6 rounded-xl shadow-sm transition-colors cursor-pointer"
              style={{
                backgroundColor: APP_COLORS.primary,
                color: "#FDE68A",
                border: `1px solid ${APP_COLORS.secondary}`,
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Heritage Section Subheading with Gold Accent Dot & Bottom Divider.
 */
const SectionHeading = ({ icon: Icon, title }) => (
  <div className="border-b border-amber-900/15 pb-2 mb-3.5 flex items-center gap-2">
    <span
      className="h-6 w-6 rounded-lg flex items-center justify-center border border-amber-300/70"
      style={{
        backgroundColor: APP_COLORS.surfaceLight,
        color: APP_COLORS.primary,
      }}
    >
      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
    </span>
    <h3
      className="text-xs sm:text-sm font-bold uppercase tracking-wider"
      style={{
        color: APP_COLORS.primary,
        fontFamily: APP_FONTS.heading,
      }}
    >
      {title}
    </h3>
  </div>
);

/**
 * Reusable Heritage Info Tile for View Mode.
 */
const InfoTile = ({ label, value, icon: Icon, highlight = false }) => {
  return (
    <div className="p-3.5 bg-[#FCF8F0]/80 rounded-xl border border-amber-900/15 transition-all hover:bg-white hover:border-amber-400/60 hover:shadow-2xs">
      <div className="flex items-center justify-between text-stone-400 mb-1">
        <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
          {label}
        </span>
        {Icon && <Icon className="w-3.5 h-3.5 text-amber-700/80" />}
      </div>
      <p
        className={`text-xs sm:text-sm font-bold truncate ${
          highlight ? "text-[#900000]" : "text-stone-900"
        }`}
        title={typeof value === "string" ? value : ""}
      >
        {value || "—"}
      </p>
    </div>
  );
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/**
 * Lightweight MM/DD Calendar Picker (No Year, zero external dependencies).
 */
const MonthDayPicker = ({
  value,
  onChange,
  placeholder = "MM/DD",
  className,
}) => {
  const [open, setOpen] = useState(false);

  const initialMonth = (() => {
    if (value && value.includes("/")) {
      const m = parseInt(value.split("/")[0], 10);
      if (!Number.isNaN(m) && m >= 1 && m <= 12) return m - 1;
    }
    return 0;
  })();

  const [selectedMonth, setSelectedMonth] = useState(initialMonth);
  const selectedDay =
    value && value.includes("/") ? parseInt(value.split("/")[1], 10) : null;
  const selectedMonthNum =
    value && value.includes("/") ? parseInt(value.split("/")[0], 10) - 1 : null;

  const handleSelectDay = (day) => {
    const mm = String(selectedMonth + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    onChange(`${mm}/${dd}`);
    setOpen(false);
  };

  const handleToday = () => {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    setSelectedMonth(now.getMonth());
    onChange(`${mm}/${dd}`);
    setOpen(false);
  };

  return (
    <div className="relative">
      <div
        onClick={() => {
          if (!open) setSelectedMonth(initialMonth);
          setOpen((prev) => !prev);
        }}
        className="relative cursor-pointer"
      >
        <input
          type="text"
          readOnly
          placeholder={placeholder}
          value={value || ""}
          className={`${className} cursor-pointer pr-10`}
        />
        <CalendarIcon className="w-4 h-4 text-[#900000]/75 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />

          <div className="absolute left-0 top-full mt-1.5 z-50 w-64 bg-[#FFFDF9] border border-amber-400/70 rounded-xl shadow-2xl p-2.5 text-xs">
            <div
              className="text-white px-2 py-1.5 rounded-lg flex items-center justify-between mb-2 border-b"
              style={{
                backgroundColor: APP_COLORS.primary,
                borderColor: APP_COLORS.secondary,
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedMonth((m) => (m + 11) % 12)}
                className="w-6 h-6 rounded bg-white/15 hover:bg-white/25 flex items-center justify-center font-bold cursor-pointer"
                aria-label="Previous Month"
              >
                ◀
              </button>

              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="bg-white text-stone-900 font-bold text-xs px-2.5 py-1 rounded outline-none cursor-pointer"
              >
                {MONTHS.map((m, idx) => (
                  <option key={m} value={idx}>
                    {m}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setSelectedMonth((m) => (m + 1) % 12)}
                className="w-6 h-6 rounded bg-white/15 hover:bg-white/25 flex items-center justify-center font-bold cursor-pointer"
                aria-label="Next Month"
              >
                ▶
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {Array.from(
                { length: DAYS_IN_MONTH[selectedMonth] },
                (_, i) => i + 1,
              ).map((day) => {
                const isSelected =
                  selectedMonthNum === selectedMonth && selectedDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleSelectDay(day)}
                    className={`py-1.5 rounded text-xs font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-amber-400 text-stone-950 ring-1 ring-[#900000]"
                        : "bg-[#900000] text-white hover:bg-[#700000]"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-amber-900/15">
              <button
                type="button"
                onClick={handleToday}
                className="bg-stone-600 hover:bg-stone-700 text-white text-[11px] font-bold px-3 py-1 rounded cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[11px] font-bold px-3 py-1 rounded cursor-pointer"
                style={{
                  backgroundColor: APP_COLORS.primary,
                  color: "#FDE68A",
                }}
              >
                Done
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

/**
 * Accessible sliding track-and-thumb Toggle Switch (YES / NO).
 */
const ToggleSwitch = ({
  checked = false,
  onChange,
  disabled = false,
  label,
  disabledHint = "",
}) => {
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        <span
          className={`text-[11px] font-bold tracking-wide ${
            checked ? "text-[#900000]" : "text-stone-500"
          }`}
        >
          {checked ? "YES" : "NO"}
        </span>

        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={label}
          disabled={disabled}
          onClick={() => {
            if (!disabled && typeof onChange === "function") {
              onChange(!checked);
            }
          }}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#900000]/20 ${
            disabled
              ? "cursor-not-allowed opacity-50 bg-stone-300"
              : "cursor-pointer"
          } ${
            !disabled && checked
              ? "bg-[#900000]"
              : !disabled
                ? "bg-stone-300"
                : ""
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
              checked ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {disabledHint && (
        <span className="text-[10px] font-medium text-amber-800">
          {disabledHint}
        </span>
      )}
    </div>
  );
};

export default UserProfile;
