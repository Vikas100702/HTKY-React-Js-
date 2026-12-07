import { useState, useRef } from "react";
import {
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  Send,
  RotateCcw,
  Building2,
  Clock,
} from "lucide-react";
import ReCAPTCHA from "react-google-recaptcha";
import { ENV_CONFIG } from "@shared/config/envConfig";
import {
  useGetContactSettings,
  useSubmitContactForm,
  useGetStates,
  useGetCities,
  useGetRegards,
} from "../../../hooks/queries/Footer/useGetContactUs";
import { useGetFooterSettings } from "../../../hooks/queries/Footer/useGetFooterSettings";
import { useToastStore } from "../../../store/useToastStore";
import { APP_COLORS } from "../../../constants/appColors";
import { APP_FONTS } from "../../../constants/appTheme";

const baseFieldClasses =
  "w-full rounded-xl border border-amber-900/15 bg-[#FFFDF9] px-4 py-3 text-sm sm:text-[15px] font-medium text-stone-800 transition-all duration-200 placeholder:text-stone-400 focus:border-[#900000]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#900000]/20 disabled:cursor-not-allowed disabled:bg-stone-100/80 disabled:opacity-60";

const FormInput = ({ id, label, ...props }) => (
  <div className="space-y-1.5">
    {label && (
      <label
        htmlFor={id}
        className="block text-xs font-bold uppercase tracking-wider text-stone-700"
      >
        {label}
      </label>
    )}
    <input id={id} className={baseFieldClasses} {...props} />
  </div>
);

const FormSelect = ({ id, label, children, ...props }) => (
  <div className="space-y-1.5">
    {label && (
      <label
        htmlFor={id}
        className="block text-xs font-bold uppercase tracking-wider text-stone-700"
      >
        {label}
      </label>
    )}
    <select
      id={id}
      className={`${baseFieldClasses} ${
        !props.disabled ? "cursor-pointer text-stone-800" : "text-stone-400"
      }`}
      {...props}
    >
      {children}
    </select>
  </div>
);

const FormTextarea = ({ id, label, ...props }) => (
  <div className="space-y-1.5">
    {label && (
      <label
        htmlFor={id}
        className="block text-xs font-bold uppercase tracking-wider text-stone-700"
      >
        {label}
      </label>
    )}
    <textarea
      id={id}
      className={`${baseFieldClasses} resize-none`}
      {...props}
    />
  </div>
);

export const ContactUs = () => {
  // 1. Server State & Mutations
  const {
    data: contactInfo,
    isLoading: isInfoLoading,
    isError: isInfoError,
    refetch: refetchContactInfo,
  } = useGetContactSettings();
  const { data: footerData } = useGetFooterSettings();
  const { mutateAsync: submitForm, isPending: isSubmitting } =
    useSubmitContactForm();

  // 2. Global UI Toast Controller
  const addToast = useToastStore((state) => state.addToast);

  const primaryColor = APP_COLORS?.primary || "#900000";
  const secondaryColor = APP_COLORS?.secondary || "#F59E0B";

  // 3. Controlled Form & Security State
  const recaptchaRef = useRef(null);
  const [captchaToken, setCaptchaToken] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    state: "",
    city: "",
    zipcode: "",
    regardingTypes: "",
    message: "",
  });

  const { data: states } = useGetStates();
  const { data: cities, isLoading: isCitiesLoading } = useGetCities(
    formData.state,
  );
  const { data: regards } = useGetRegards();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updatedData = { ...prev, [name]: value };
      if (name === "state") {
        updatedData.city = "";
      }
      return updatedData;
    });
  };

  const handleClear = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      address: "",
      state: "",
      city: "",
      zipcode: "",
      regardingTypes: "",
      message: "",
    });

    if (recaptchaRef.current) {
      recaptchaRef.current.reset();
    }
    setCaptchaToken(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!captchaToken) {
      addToast?.({
        type: "warning",
        title: "Verification Required",
        message:
          "Please complete the reCAPTCHA verification before submitting.",
      });
      return;
    }

    try {
      await submitForm(formData);
      addToast?.({
        type: "success",
        title: "Message Sent",
        message:
          "Thank you! Your inquiry has been received by the temple office.",
      });
      handleClear();
    } catch {
      addToast?.({
        type: "error",
        title: "Submission Failed",
        message: "We could not send your message right now. Please try again.",
      });
    }
  };

  const cleanTempleAddress = String(footerData?.address || "")
    .replace(/<br\s*\/?>/gi, ", ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (isInfoLoading) {
    return (
      <section
        aria-busy="true"
        aria-label="Loading Contact Us Page"
        className="w-full min-h-[70vh] bg-gradient-to-b from-[#F6EFE6]/55 via-[#FFFDF9] to-[#FAF5ED] py-10 sm:py-14 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto space-y-8 animate-pulse">
          <div className="max-w-2xl mx-auto text-center space-y-3">
            <div className="h-6 w-40 bg-amber-100/80 rounded-full mx-auto" />
            <div className="h-9 w-72 bg-stone-200/80 rounded-xl mx-auto" />
            <div className="h-4 w-96 max-w-full bg-stone-200/70 rounded mx-auto" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 h-[560px] rounded-2xl border border-amber-200/70 bg-white p-8" />
            <div className="lg:col-span-7 h-[560px] rounded-2xl border border-amber-200/70 bg-white p-8" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="contact-us-hero-heading"
      className="w-full min-h-[70vh] bg-gradient-to-b from-[#F6EFE6]/60 via-[#FFFDF9] to-[#FAF5ED] py-10 px-4"
      style={{ fontFamily: APP_FONTS.body }}
    >
      <div className="max-w-7xl mx-auto space-y-10 lg:space-y-12">
        {/* TOP EDITORIAL SECTION HEADER */}
        <header className="max-w-2xl mx-auto text-center">
          <h1
            id="contact-us-hero-heading"
            className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-tight"
            style={{ color: primaryColor, fontFamily: APP_FONTS.heading }}
          >
            Connect With Our Temple
          </h1>

          <p className="mt-2.5 text-sm sm:text-base text-stone-600 leading-relaxed">
            Reach out for puja scheduling, priest consultations, facility
            rentals, community events, or general assistance.
          </p>
        </header>

        {/* MAIN 2-COLUMN HERITAGE GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* LEFT COLUMN (5 Cols): Temple Directory, Location & Socials */}
          <aside className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-[0_10px_30px_-12px_rgba(126,0,0,0.08)] flex flex-col justify-between">
              {/* Top Maroon-to-Saffron Accent Spine */}
              <div
                className="h-1.5 w-full"
                style={{
                  background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
                }}
              />

              <div className="p-6 sm:p-8 lg:p-9 space-y-7 flex-1">
                <div>
                  <h2
                    className="text-2xl sm:text-[26px] font-extrabold tracking-tight"
                    style={{
                      color: primaryColor,
                      fontFamily: APP_FONTS.heading,
                    }}
                  >
                    For More Information
                  </h2>
                  <div
                    className="mt-2 h-1 w-16 rounded-full"
                    style={{ backgroundColor: secondaryColor }}
                  />
                </div>

                {/* Error recovery banner if directory API fails */}
                {isInfoError && (
                  <div className="rounded-xl border border-red-200 bg-red-50/70 p-4 text-sm text-stone-700 flex items-center justify-between gap-3">
                    <span>Unable to load department contacts.</span>
                    <button
                      type="button"
                      onClick={() => refetchContactInfo()}
                      className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold text-white"
                      style={{ backgroundColor: primaryColor }}
                    >
                      Retry
                    </button>
                  </div>
                )}

                {/* Department Contact Sections from API */}
                <div className="space-y-6">
                  {contactInfo?.map((section) => (
                    <div
                      key={section.id}
                      className="rounded-xl border border-amber-900/10 bg-[#FFFDF9] p-4 sm:p-5 space-y-3.5"
                    >
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-stone-800 border-b border-amber-200/60 pb-2">
                        {section.title}
                      </h3>

                      <div className="space-y-3.5">
                        {section.contacts.map((contact, idx) => (
                          <div
                            key={`${section.id}-${idx}`}
                            className="flex items-start gap-3.5 group"
                          >
                            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7]/80 border border-amber-300/60 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                              <Phone
                                className="w-4 h-4"
                                style={{ color: primaryColor }}
                              />
                            </div>

                            <div className="min-w-0 flex-1 space-y-1">
                              {contact.email && (
                                <a
                                  href={`mailto:${contact.email}`}
                                  className="flex items-center gap-1.5 text-sm sm:text-[15px] font-bold text-stone-900 hover:text-[#900000] transition-colors break-all"
                                >
                                  <Mail
                                    className="w-3.5 h-3.5 shrink-0 text-amber-600"
                                    aria-hidden="true"
                                  />
                                  <span>{contact.email}</span>
                                </a>
                              )}

                              {contact.phone && (
                                <a
                                  href={`tel:${contact.phone.replace(/[^0-9+]/g, "")}`}
                                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-stone-600 hover:text-[#900000] transition-colors"
                                >
                                  <span>{contact.phone}</span>
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Temple Address & Quick Timings Card */}
                {(cleanTempleAddress ||
                  footerData?.weekdayMorningTime ||
                  footerData?.weekEndMorningTime) && (
                  <div className="rounded-xl border border-amber-200/80 bg-gradient-to-br from-[#FEF3C7]/45 via-[#FFFDF9] to-white p-4 sm:p-5 space-y-3">
                    {cleanTempleAddress && (
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-white border border-amber-300/70 flex items-center justify-center shrink-0 shadow-2xs">
                          <Building2
                            className="w-4 h-4"
                            style={{ color: primaryColor }}
                            aria-hidden="true"
                          />
                        </div>
                        <div className="min-w-0">
                          <p
                            className="text-[11px] font-extrabold uppercase tracking-wider"
                            style={{ color: primaryColor }}
                          >
                            Temple Location
                          </p>
                          <p className="mt-0.5 text-xs sm:text-sm font-medium text-stone-700 leading-snug">
                            {cleanTempleAddress}
                          </p>
                        </div>
                      </div>
                    )}

                    {(footerData?.weekdayMorningTime ||
                      footerData?.weekEndMorningTime) && (
                      <div className="flex items-start gap-3 pt-2 border-t border-amber-200/60">
                        <div className="w-9 h-9 rounded-lg bg-white border border-amber-300/70 flex items-center justify-center shrink-0 shadow-2xs">
                          <Clock
                            className="w-4 h-4"
                            style={{ color: primaryColor }}
                            aria-hidden="true"
                          />
                        </div>
                        <div className="min-w-0 text-xs text-stone-700 space-y-0.5">
                          <p
                            className="text-[11px] font-extrabold uppercase tracking-wider"
                            style={{ color: primaryColor }}
                          >
                            Darshan Hours
                          </p>
                          {(footerData?.weekdayMorningTime ||
                            footerData?.weekDayEveningTime) && (
                            <p>
                              <span className="font-semibold text-stone-900">
                                Mon–Fri:
                              </span>{" "}
                              {[
                                footerData.weekdayMorningTime,
                                footerData.weekDayEveningTime,
                              ]
                                .filter(Boolean)
                                .join(" • ")}
                            </p>
                          )}
                          {(footerData?.weekEndMorningTime ||
                            footerData?.weekEndEveningTime) && (
                            <p>
                              <span className="font-semibold text-stone-900">
                                Sat–Sun:
                              </span>{" "}
                              {[
                                footerData.weekEndMorningTime,
                                footerData.weekEndEveningTime,
                              ]
                                .filter(Boolean)
                                .join(" • ")}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Maroon Social Strip */}
              <div
                className="px-6 sm:px-8 lg:px-9 py-4 flex items-center justify-between gap-4"
                style={{
                  background:
                    "linear-gradient(135deg, #4A0404 0%, #3B0000 100%)",
                }}
              >
                <span
                  className="text-xs font-extrabold uppercase tracking-[0.16em]"
                  style={{ color: secondaryColor }}
                >
                  Follow Us
                </span>

                <div className="flex items-center gap-2.5">
                  <a
                    href={
                      footerData?.facebookLink ||
                      "https://www.facebook.com/hindutempleofkentucky/"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full border border-amber-400/40 bg-white/10 flex items-center justify-center text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-400 hover:text-[#3B0000]"
                    aria-label="Visit Hindu Temple of Kentucky on Facebook"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M22.675 0h-21.35C.597 0 0 .597 0 1.325v21.351C0 23.403.597 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.597 1.323-1.325V1.325C24 .597 23.403 0 22.675 0z" />
                    </svg>
                  </a>

                  {footerData?.instagramLink && (
                    <a
                      href={footerData.instagramLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-9 h-9 rounded-full border border-amber-400/40 bg-white/10 flex items-center justify-center text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-400 hover:text-[#3B0000]"
                      aria-label="Visit Hindu Temple of Kentucky on Instagram"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                      </svg>
                    </a>
                  )}

                  {footerData?.youtubeLink && (
                    <a
                      href={footerData.youtubeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-9 h-9 rounded-full border border-amber-400/40 bg-white/10 flex items-center justify-center text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-400 hover:text-[#3B0000]"
                      aria-label="Visit Hindu Temple of Kentucky on YouTube"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </aside>

          {/* RIGHT COLUMN (7 Cols): Structured Inquiry Form Card */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="relative flex-1 overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-[0_10px_30px_-12px_rgba(126,0,0,0.08)] flex flex-col">
              {/* Top Maroon-to-Saffron Accent Spine */}
              <div
                className="h-1.5 w-full"
                style={{
                  background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
                }}
              />

              <div className="p-6 sm:p-8 lg:p-10 flex-1 flex flex-col">
                <div className="mb-6">
                  <h2
                    className="text-2xl sm:text-[26px] font-extrabold tracking-tight"
                    style={{
                      color: primaryColor,
                      fontFamily: APP_FONTS.heading,
                    }}
                  >
                    Send Us a Message
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-stone-500">
                    Fields marked with <span className="text-red-600">*</span>{" "}
                    are required.
                  </p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="space-y-5 flex-1 flex flex-col justify-between"
                >
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                      <FormInput
                        id="contact-first-name"
                        label="First Name *"
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        placeholder="Enter first name"
                        required
                      />
                      <FormInput
                        id="contact-last-name"
                        label="Last Name *"
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        placeholder="Enter last name"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                      <FormInput
                        id="contact-email"
                        label="Email Address *"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="devotee@example.com"
                        required
                      />
                      <FormInput
                        id="contact-phone"
                        label="Phone Number *"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="(502) 000-0000"
                        required
                      />
                    </div>

                    <FormInput
                      id="contact-address"
                      label="Street Address"
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Enter street address (optional)"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                      <FormSelect
                        id="contact-state"
                        label="State"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                      >
                        <option value="" disabled>
                          Select State
                        </option>
                        {states?.map((state) => (
                          <option key={state.code} value={state.code}>
                            {state.name}
                          </option>
                        ))}
                      </FormSelect>

                      <FormSelect
                        id="contact-city"
                        label="City"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        disabled={!formData.state || isCitiesLoading}
                      >
                        <option value="" disabled>
                          {isCitiesLoading
                            ? "Loading cities..."
                            : "Select City"}
                        </option>
                        {cities?.map((city) => (
                          <option key={city.name} value={city.name}>
                            {city.name}
                          </option>
                        ))}
                      </FormSelect>

                      <FormInput
                        id="contact-zipcode"
                        label="Zipcode"
                        type="text"
                        name="zipcode"
                        value={formData.zipcode}
                        onChange={handleInputChange}
                        placeholder="40241"
                      />
                    </div>

                    <FormSelect
                      id="contact-regarding"
                      label="Regarding Inquiry"
                      name="regardingTypes"
                      value={formData.regardingTypes}
                      onChange={handleInputChange}
                    >
                      <option value="" disabled>
                        Select inquiry topic...
                      </option>
                      {regards?.map((regard, idx) => (
                        <option key={regard.name || idx} value={regard.name}>
                          {regard.name}
                        </option>
                      ))}
                    </FormSelect>

                    <FormTextarea
                      id="contact-message"
                      label="Comments / Message *"
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      placeholder="Write your comments or questions here..."
                      required
                      rows={4}
                    />

                    <div className="pt-1 overflow-x-auto">
                      <ReCAPTCHA
                        ref={recaptchaRef}
                        sitekey={
                          ENV_CONFIG.VITE_RECAPTCHA_SITE_KEY ||
                          "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"
                        }
                        onChange={(token) => setCaptchaToken(token)}
                        onExpired={() => setCaptchaToken(null)}
                      />
                    </div>
                  </div>

                  {/* Form Action Bar */}
                  <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-5 border-t border-amber-200/70">
                    <button
                      type="button"
                      onClick={handleClear}
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-[#FFFDF9] px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-stone-700 transition-colors hover:bg-stone-100 active:scale-[0.99] disabled:opacity-50 w-full sm:w-auto cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>Clear</span>
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 rounded-xl px-8 py-3 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.99] disabled:opacity-50 w-full sm:w-auto cursor-pointer"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>{isSubmitting ? "Submitting..." : "Submit"}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION: Framed Temple Location Map */}
        <div className="overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-[0_10px_30px_-12px_rgba(126,0,0,0.08)]">
          <div className="px-5 sm:px-7 py-4 border-b border-amber-200/70 bg-gradient-to-r from-[#FFFDF9] via-[#FEF3C7]/40 to-[#FFFDF9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: primaryColor,
                  color: APP_COLORS.textInverse,
                }}
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <h2
                  className="text-base sm:text-lg font-extrabold"
                  style={{ color: primaryColor, fontFamily: APP_FONTS.heading }}
                >
                  Visit Hindu Temple of Kentucky
                </h2>
                <p className="text-xs text-stone-600">
                  {cleanTempleAddress ||
                    "4213 Accomack Drive, Louisville, KY 40241"}
                </p>
              </div>
            </div>

            <a
              href="https://maps.app.goo.gl/TAWaRqBV4wNYU8gu7"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-white px-4 py-2 text-xs sm:text-sm font-bold transition-all hover:bg-[#FEF3C7]/60 active:scale-[0.98]"
              style={{ color: primaryColor }}
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="relative w-full h-[340px] sm:h-[420px] lg:h-[460px]">
            <iframe
              title="Hindu Temple of Kentucky Location Map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3130.8052932947794!2d-85.5444539!3d38.3071787!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88699f8be7e57c6b%3A0xb36bfa6b6f790c37!2sHindu%20Temple%20of%20Kentucky!5e0!3m2!1sen!2sus!4v1710000000000!5m2!1sen!2sus"
              className="w-full h-full border-0"
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
