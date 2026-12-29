import {
  Award,
  BookOpen,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileText,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  ScrollText,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { useGetParentGuidelines } from "@/hooks/queries/About/useGetParentGuidelines";
import { APP_COLORS } from "@/constants/appColors";
import { APP_ELEVATION, APP_FONTS, APP_LAYOUT } from "@/constants/appTheme";
import patternBg from "@/assets/pattern-bg.jpg";

const PAGE_BACKDROP_STYLE = Object.freeze({
  backgroundImage: `url(${patternBg})`,
  fontFamily: APP_FONTS.body,
});

const ICON_MAP = Object.freeze({
  "clipboard-check": ClipboardCheck,
  "book-open": BookOpen,
  users: Users,
  clock: Clock,
  "heart-handshake": HeartHandshake,
  "graduation-cap": GraduationCap,
  "message-square": MessageSquare,
  wallet: Wallet,
  "scroll-text": ScrollText,
  sparkles: Sparkles,
  award: Award,
  "help-circle": HelpCircle,
  phone: Phone,
  "file-text": FileText,
});

const GuidelinesSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Loading parent guidelines"
    className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 animate-pulse"
  >
    <div className="hidden lg:block rounded-2xl border border-amber-900/15 bg-[#FFFDF9] p-5 h-80 space-y-3">
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div key={item} className="h-4 w-4/5 rounded bg-stone-200/80" />
      ))}
    </div>
    <div className="space-y-5">
      {[1, 2, 3].map((card) => (
        <div
          key={card}
          className="rounded-2xl border border-amber-900/15 bg-[#FFFDF9] p-6 space-y-3"
        >
          <div className="h-6 w-1/3 rounded bg-stone-200/90" />
          <div className="h-4 w-full rounded bg-stone-200/75" />
          <div className="h-4 w-5/6 rounded bg-stone-200/70" />
        </div>
      ))}
    </div>
  </div>
);

const SectionErrorCard = ({ onRetry }) => (
  <div
    role="alert"
    className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-red-200 bg-white/95 px-5 py-4 text-center sm:text-left shadow-sm"
  >
    <div>
      <p
        className="text-sm font-bold"
        style={{ color: APP_COLORS.primaryDark }}
      >
        Parent Guidelines are temporarily unavailable.
      </p>
      <p className="text-xs text-stone-600 mt-0.5">
        Please check your connection and try again.
      </p>
    </div>
    <button
      type="button"
      onClick={onRetry}
      className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer ${APP_ELEVATION.focusRingClass}`}
      style={{
        backgroundColor: APP_COLORS.primary,
        borderColor: APP_COLORS.secondary,
        color: APP_COLORS.textInverse,
      }}
    >
      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Retry</span>
    </button>
  </div>
);

export const ParentGuidelinesPage = () => {
  const { data, isLoading, isError, refetch } = useGetParentGuidelines();

  const sections = data?.sections || [];

  return (
    <div
      className="relative w-full py-10 sm:py-12 lg:py-14 bg-repeat bg-top"
      style={PAGE_BACKDROP_STYLE}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/90 via-[#FAF4E8]/88 to-[#F5EBDC]/92"
      />

      <div
        className={`${APP_LAYOUT.containerClass} relative z-10 space-y-6 sm:space-y-8`}
      >
        {/* Page Header */}
        <header className="space-y-2 max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center justify-center gap-2">
            <span
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border shadow-sm"
              style={{
                background: "linear-gradient(135deg, #FEF3C7 0%, #FFFBEB 100%)",
                borderColor: "rgba(245, 158, 11, 0.45)",
                color: APP_COLORS.primary,
              }}
            >
              <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span
              className="text-[11px] font-extrabold uppercase tracking-[0.18em]"
              style={{ color: "#855300" }}
            >
              {data?.subtitle || "Policies & Procedures"}
            </span>
          </div>

          <h1
            className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-wide"
            style={{ color: APP_COLORS.primary, fontFamily: APP_FONTS.heading }}
          >
            {data?.title || "Parent Guidelines"}
          </h1>

          <div
            className="flex items-center justify-center gap-2 pt-0.5"
            aria-hidden="true"
          >
            <span
              className="h-[2px] w-12 rounded-full"
              style={{ backgroundColor: APP_COLORS.secondary }}
            />
            <span
              className="h-1.5 w-1.5 rotate-45"
              style={{ backgroundColor: APP_COLORS.primary }}
            />
            <span
              className="h-[1px] w-6 rounded-full"
              style={{ backgroundColor: APP_COLORS.secondary }}
            />
          </div>

          {/* {data?.intro && (
            <p className="pt-2 text-sm sm:text-[15px] leading-relaxed text-stone-700">
              {data.intro}
            </p>
          )} */}
        </header>

        {isLoading ? (
          <GuidelinesSkeleton />
        ) : isError ? (
          <SectionErrorCard onRetry={() => refetch()} />
        ) : sections.length === 0 ? (
          <div className="rounded-3xl border border-amber-900/15 bg-[#FFFDF9] p-10 text-center shadow-sm">
            <p className="text-sm font-medium text-stone-600">
              Parent guidelines will be updated soon.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 lg:gap-8 items-start">
            {/* Desktop Table of Contents */}
            <aside
              aria-label="Guidelines quick navigation"
              className="hidden lg:block sticky top-24 rounded-2xl border border-amber-900/15 bg-[#FFFDF9]/95 p-4 shadow-[0_8px_24px_-12px_rgba(126,0,0,0.12)]"
            >
              <p
                className="px-2 pb-2.5 mb-2 border-b border-amber-200/70 text-[11px] font-extrabold uppercase tracking-[0.16em]"
                style={{ color: "#855300" }}
              >
                Quick Jump
              </p>
              <nav className="space-y-1 max-h-[65vh] overflow-y-auto pr-1">
                {sections.map((section) => (
                  <a
                    key={`toc-${section.id}`}
                    href={`#${section.id}`}
                    className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-stone-700 transition-colors hover:bg-[#FEF3C7]/60 hover:text-[#900000] ${APP_ELEVATION.focusRingClass}`}
                  >
                    <span
                      className="text-[10px] font-extrabold tabular-nums"
                      style={{ color: "#855300" }}
                    >
                      {section.orderNumber}
                    </span>
                    <span className="truncate">{section.title}</span>
                  </a>
                ))}
              </nav>
            </aside>

            {/* Mobile / Tablet Chips */}
            <nav
              aria-label="Guidelines sections"
              className="flex lg:hidden gap-2 overflow-x-auto pb-1 -mx-1 px-1"
            >
              {sections.map((section) => (
                <a
                  key={`chip-${section.id}`}
                  href={`#${section.id}`}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-2xs hover:bg-[#FEF3C7]/60"
                >
                  <span
                    className="text-[10px] font-extrabold tabular-nums"
                    style={{ color: APP_COLORS.primary }}
                  >
                    {section.orderNumber}
                  </span>
                  <span>{section.title}</span>
                </a>
              ))}
            </nav>

            {/* Main Guideline Cards */}
            <div className="space-y-5">
              {sections.map((section) => {
                const IconComponent = ICON_MAP[section.iconKey] || FileText;

                return (
                  <article
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-24 overflow-hidden rounded-2xl border border-amber-900/15 bg-[#FFFDF9] shadow-[0_6px_22px_-10px_rgba(126,0,0,0.12)]"
                  >
                    <span
                      aria-hidden="true"
                      className="block h-1 w-full"
                      style={{
                        background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 100%)`,
                      }}
                    />

                    <div className="p-5 sm:p-6 space-y-3.5">
                      {/* Card Header */}
                      <div className="flex items-start gap-3">
                        <span
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border shadow-2xs"
                          style={{
                            background:
                              "linear-gradient(135deg, #FEF3C7 0%, #FFFBEB 100%)",
                            borderColor: "rgba(245, 158, 11, 0.45)",
                            color: APP_COLORS.primary,
                          }}
                        >
                          <IconComponent
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        </span>

                        <div className="min-w-0 flex-1">
                          <span
                            className="text-[10px] font-extrabold uppercase tracking-[0.16em]"
                            style={{ color: "#855300" }}
                          >
                            Section {section.orderNumber}
                          </span>
                          <h2
                            className="text-lg sm:text-xl font-bold leading-snug"
                            style={{
                              color: APP_COLORS.primary,
                              fontFamily: APP_FONTS.heading,
                            }}
                          >
                            {section.title}
                          </h2>
                        </div>
                      </div>

                      {/* Key Highlight Callout */}
                      {section.highlight && (
                        <div
                          className="rounded-xl border-l-4 px-3.5 py-2 text-xs sm:text-[13px] font-semibold leading-snug"
                          style={{
                            backgroundColor: "rgba(245, 158, 11, 0.12)",
                            borderColor: APP_COLORS.secondary,
                            color: "#7C4A00",
                          }}
                        >
                          {section.highlight}
                        </div>
                      )}

                      {/* Body Paragraphs */}
                      {section.paragraphs.map((paragraph, pIdx) => (
                        <p
                          key={`${section.id}-p-${pIdx}`}
                          className="text-sm sm:text-[15px] leading-relaxed text-stone-700"
                        >
                          {paragraph}
                        </p>
                      ))}

                      {/* Nested Bullet Sub-Groups (e.g., Parent Involvement) */}
                      {section.subGroups.length > 0 && (
                        <div className="pt-2 space-y-4">
                          {section.subGroups.map((group) => (
                            <div
                              key={group.id}
                              className="rounded-xl border border-amber-200/70 bg-[#FAF6EE]/70 p-4 space-y-2"
                            >
                              <h3
                                className="text-sm font-bold tracking-wide"
                                style={{ color: APP_COLORS.primaryDark }}
                              >
                                {group.heading}
                              </h3>
                              <ul className="space-y-1.5 pl-4 list-disc marker:text-[#D97706]">
                                {group.bullets.map((bullet, bIdx) => (
                                  <li
                                    key={`${group.id}-b-${bIdx}`}
                                    className="text-sm leading-relaxed text-stone-700"
                                  >
                                    {bullet}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Contact Pills */}
                      {section.contact && (
                        <div className="pt-2 flex flex-wrap gap-2.5">
                          {section.contact.phoneHref && (
                            <a
                              href={section.contact.phoneHref}
                              className={`inline-flex items-center gap-2 rounded-xl border border-amber-900/15 bg-white px-3.5 py-2 text-xs font-bold text-stone-800 shadow-2xs transition-colors hover:bg-[#FEF3C7]/50 ${APP_ELEVATION.focusRingClass}`}
                            >
                              <Phone
                                className="h-3.5 w-3.5"
                                style={{ color: APP_COLORS.primary }}
                                aria-hidden="true"
                              />
                              <span>
                                {section.contact.phoneDisplay}
                                {section.contact.phoneNote
                                  ? ` (${section.contact.phoneNote})`
                                  : ""}
                              </span>
                            </a>
                          )}

                          {section.contact.emails.map((emailObj) => (
                            <a
                              key={emailObj.email}
                              href={emailObj.href}
                              className={`inline-flex items-center gap-2 rounded-xl border border-amber-900/15 bg-white px-3.5 py-2 text-xs font-bold text-stone-800 shadow-2xs transition-colors hover:bg-[#FEF3C7]/50 ${APP_ELEVATION.focusRingClass}`}
                            >
                              <Mail
                                className="h-3.5 w-3.5"
                                style={{ color: APP_COLORS.primary }}
                                aria-hidden="true"
                              />
                              <span>{emailObj.email}</span>
                            </a>
                          ))}

                          {section.contact.website && (
                            <a
                              href={section.contact.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold shadow-2xs transition-colors hover:opacity-90 ${APP_ELEVATION.focusRingClass}`}
                              style={{
                                backgroundColor: APP_COLORS.primary,
                                borderColor: APP_COLORS.secondary,
                                color: APP_COLORS.textInverse,
                              }}
                            >
                              <span>Visit hskylou.org</span>
                              <ExternalLink
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParentGuidelinesPage;
