/**
 * @file hsky/src/pages/About/HskyTeamPage.jsx
 * @description Elevated, responsive HSKY Team page matching the Heritage Maroon
 * & Warm Saffron Gold editorial design system (`pattern-bg.jpg` + ivory veil,
 * framed table & tactile support role cards) with zero API logic in JSX.
 */

import {
  GraduationCap,
  HeartHandshake,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import {
  useGetSupportTeam,
  useGetTeachingTeam,
} from "@/hooks/queries/About/useGetSchoolTeam";
import { APP_COLORS } from "@/constants/appColors";
import { APP_ELEVATION, APP_FONTS, APP_LAYOUT } from "@/constants/appTheme";
import patternBg from "@/assets/pattern-bg.jpg";

const PAGE_BACKDROP_STYLE = Object.freeze({
  backgroundImage: `url(${patternBg})`,
  fontFamily: APP_FONTS.body,
});

const TeachingTeamSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Loading teaching team"
    className="rounded-3xl border border-amber-900/15 bg-[#FFFDF9] p-5 sm:p-6 animate-pulse space-y-4 shadow-sm"
  >
    {[1, 2, 3, 4, 5].map((row) => (
      <div
        key={row}
        className="grid grid-cols-1 md:grid-cols-12 gap-3 border-b border-amber-100/80 pb-3.5 last:border-b-0 last:pb-0"
      >
        <div className="md:col-span-3 h-5 w-3/4 rounded bg-stone-200/85" />
        <div className="md:col-span-2 h-5 w-20 rounded-full bg-amber-100/90" />
        <div className="md:col-span-2 h-5 w-24 rounded-full bg-stone-200/75" />
        <div className="md:col-span-2 h-5 w-28 rounded bg-stone-200/80" />
        <div className="md:col-span-3 h-5 w-full rounded bg-stone-200/70" />
      </div>
    ))}
  </div>
);

const SupportTeamSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Loading support team"
    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 animate-pulse"
  >
    {[1, 2, 3, 4, 5, 6, 7, 8].map((card) => (
      <div
        key={card}
        className="rounded-2xl border border-amber-900/15 bg-[#FFFDF9] p-5 space-y-3"
      >
        <div className="h-9 w-9 rounded-xl bg-amber-100/80" />
        <div className="h-4 w-2/3 rounded bg-stone-200/90" />
        <div className="h-4 w-4/5 rounded bg-stone-200/75" />
      </div>
    ))}
  </div>
);

const SectionErrorCard = ({ title, onRetry }) => (
  <div
    role="alert"
    className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-red-200 bg-white/95 px-5 py-4 text-center sm:text-left shadow-sm"
  >
    <div>
      <p
        className="text-sm font-bold"
        style={{ color: APP_COLORS.primaryDark }}
      >
        {title}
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

const TeamSectionHeader = ({ id, eyebrow, title, countLabel, icon: Icon }) => (
  <div className="mb-6 sm:mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
    <div className="space-y-1.5">
      <div className="inline-flex items-center gap-2">
        {Icon && (
          <span
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border shadow-sm"
            style={{
              background: "linear-gradient(135deg, #FEF3C7 0%, #FFFBEB 100%)",
              borderColor: "rgba(245, 158, 11, 0.45)",
              color: APP_COLORS.primary,
            }}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        )}
        <span
          className="text-[11px] font-extrabold uppercase tracking-[0.18em]"
          style={{ color: "#855300" }}
        >
          {eyebrow}
        </span>
      </div>

      <h2
        id={id}
        className="text-2xl sm:text-3xl font-bold tracking-wide"
        style={{ color: APP_COLORS.primary, fontFamily: APP_FONTS.heading }}
      >
        {title}
      </h2>

      <div className="flex items-center gap-2 pt-0.5" aria-hidden="true">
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
    </div>

    {countLabel && (
      <span
        className="self-start sm:self-end inline-flex items-center rounded-full border px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm"
        style={{
          backgroundColor: "#FFFDF9",
          borderColor: "rgba(245, 158, 11, 0.4)",
          color: APP_COLORS.primaryDark,
        }}
      >
        {countLabel}
      </span>
    )}
  </div>
);

export const HskyTeamPage = () => {
  const {
    data: teachingTeam = [],
    isLoading: isTeachingLoading,
    isError: isTeachingError,
    refetch: refetchTeaching,
  } = useGetTeachingTeam();

  const {
    data: supportTeam = [],
    isLoading: isSupportLoading,
    isError: isSupportError,
    refetch: refetchSupport,
  } = useGetSupportTeam();

  return (
    <div
      className="relative w-full py-10 sm:py-12 lg:py-14 bg-repeat bg-top"
      style={PAGE_BACKDROP_STYLE}
    >
      {/* Warm Sandalwood-Ivory Veil preserving the subtle temple pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FBF7F0]/90 via-[#FAF4E8]/88 to-[#F5EBDC]/92"
      />

      <div
        className={`${APP_LAYOUT.containerClass} relative z-10 space-y-12 sm:space-y-14`}
      >
        {/* Section 1: Teaching Team */}
        <section aria-labelledby="teaching-team-heading">
          <TeamSectionHeader
            id="teaching-team-heading"
            eyebrow="Faculty & Mentors"
            title="Teaching Team"
            countLabel={
              teachingTeam.length > 0 ? `${teachingTeam.length} Classes` : ""
            }
            icon={GraduationCap}
          />

          {isTeachingLoading ? (
            <TeachingTeamSkeleton />
          ) : isTeachingError ? (
            <SectionErrorCard
              title="Teaching Team details are temporarily unavailable."
              onRetry={() => refetchTeaching()}
            />
          ) : teachingTeam.length === 0 ? (
            <div className="rounded-3xl border border-amber-900/15 bg-[#FFFDF9] p-8 text-center shadow-sm">
              <p className="text-sm font-medium text-stone-600">
                Teaching team details will be updated soon.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop & Tablet Framed Heritage Table */}
              <div className="hidden md:block overflow-hidden rounded-3xl border border-amber-900/15 bg-[#FFFDF9] shadow-[0_12px_36px_-14px_rgba(126,0,0,0.16)]">
                {/* Top Saffron Accent Spine */}
                <span
                  aria-hidden="true"
                  className="block h-1 w-full"
                  style={{
                    background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 50%, ${APP_COLORS.primary} 100%)`,
                  }}
                />

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr
                        className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-amber-50"
                        style={{
                          background: `linear-gradient(90deg, #5C0000 0%, ${APP_COLORS.primary} 55%, #7E0000 100%)`,
                        }}
                      >
                        <th scope="col" className="px-6 py-4">
                          Class
                        </th>
                        <th scope="col" className="px-5 py-4">
                          Symbolism
                        </th>
                        <th scope="col" className="px-5 py-4">
                          Grades
                        </th>
                        <th scope="col" className="px-5 py-4">
                          Lead Teacher
                        </th>
                        <th scope="col" className="px-6 py-4">
                          Teaching Assistants
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-amber-200/50 text-sm">
                      {teachingTeam.map((member, idx) => {
                        const initial = (member.className || "C")
                          .trim()
                          .charAt(0)
                          .toUpperCase();

                        return (
                          <tr
                            key={member.id}
                            className={`group transition-colors duration-200 hover:bg-[#FEF3C7]/28 ${
                              idx % 2 === 1 ? "bg-[#FAF6EE]/65" : "bg-[#FFFDF9]"
                            }`}
                          >
                            <td className="px-6 py-4 align-middle">
                              <div className="flex items-center gap-3">
                                <span
                                  aria-hidden="true"
                                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold shadow-sm transition-transform duration-200 group-hover:scale-105"
                                  style={{
                                    background:
                                      "linear-gradient(135deg, #FEF3C7 0%, #FDE68A/60 100%)",
                                    borderColor: "rgba(245, 158, 11, 0.45)",
                                    color: APP_COLORS.primary,
                                    fontFamily: APP_FONTS.heading,
                                  }}
                                >
                                  {initial}
                                </span>
                                <span
                                  className="font-bold text-[15px]"
                                  style={{
                                    color: APP_COLORS.primary,
                                    fontFamily: APP_FONTS.heading,
                                  }}
                                >
                                  {member.className || "—"}
                                </span>
                              </div>
                            </td>

                            <td className="px-5 py-4 align-middle">
                              {member.symbolism ? (
                                <span
                                  className="inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                                  style={{
                                    backgroundColor: "#FEF3C7",
                                    borderColor: "rgba(245, 158, 11, 0.45)",
                                    color: "#7C4A00",
                                  }}
                                >
                                  {member.symbolism}
                                </span>
                              ) : (
                                <span className="text-stone-400">—</span>
                              )}
                            </td>

                            <td className="px-5 py-4 align-middle">
                              {member.grades.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5">
                                  {member.grades.map((grade) => (
                                    <span
                                      key={`${member.id}-${grade}`}
                                      className="inline-flex items-center rounded-md border border-amber-900/15 bg-white px-2.5 py-0.5 text-xs font-semibold text-stone-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                                    >
                                      {grade}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-stone-400">—</span>
                              )}
                            </td>

                            <td className="px-5 py-4 align-middle font-semibold text-stone-900">
                              {member.leadTeacher || "—"}
                            </td>

                            <td className="px-6 py-4 align-middle text-stone-600 leading-relaxed">
                              {member.teachingAssistants || "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Stacked Editorial Cards */}
              <div className="grid grid-cols-1 gap-4 md:hidden">
                {teachingTeam.map((member) => {
                  const initial = (member.className || "C")
                    .trim()
                    .charAt(0)
                    .toUpperCase();

                  return (
                    <article
                      key={member.id}
                      className="overflow-hidden rounded-2xl border border-amber-900/15 bg-[#FFFDF9] shadow-[0_6px_20px_-8px_rgba(126,0,0,0.12)]"
                    >
                      <span
                        aria-hidden="true"
                        className="block h-1 w-full"
                        style={{
                          background: `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 100%)`,
                        }}
                      />
                      <div className="p-5 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold"
                              style={{
                                backgroundColor: "#FEF3C7",
                                borderColor: "rgba(245, 158, 11, 0.45)",
                                color: APP_COLORS.primary,
                                fontFamily: APP_FONTS.heading,
                              }}
                            >
                              {initial}
                            </span>
                            <h3
                              className="text-lg font-bold leading-snug"
                              style={{
                                color: APP_COLORS.primary,
                                fontFamily: APP_FONTS.heading,
                              }}
                            >
                              {member.className || "—"}
                            </h3>
                          </div>
                          {member.symbolism && (
                            <span
                              className="shrink-0 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold"
                              style={{
                                backgroundColor: "#FEF3C7",
                                borderColor: "rgba(245, 158, 11, 0.45)",
                                color: "#7C4A00",
                              }}
                            >
                              {member.symbolism}
                            </span>
                          )}
                        </div>

                        {member.grades.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {member.grades.map((grade) => (
                              <span
                                key={`${member.id}-mob-${grade}`}
                                className="inline-flex items-center rounded-md border border-amber-900/15 bg-white px-2.5 py-0.5 text-xs font-semibold text-stone-700"
                              >
                                {grade}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="space-y-2 pt-2.5 border-t border-amber-100 text-sm">
                          <div className="flex items-start gap-2">
                            <UserCheck
                              className="mt-0.5 h-4 w-4 shrink-0"
                              style={{ color: APP_COLORS.primary }}
                              aria-hidden="true"
                            />
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                                Lead Teacher
                              </p>
                              <p className="font-semibold text-stone-800">
                                {member.leadTeacher || "—"}
                              </p>
                            </div>
                          </div>

                          {member.teachingAssistants && (
                            <div className="flex items-start gap-2">
                              <Users
                                className="mt-0.5 h-4 w-4 shrink-0"
                                style={{ color: "#855300" }}
                                aria-hidden="true"
                              />
                              <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                                  Teaching Assistants
                                </p>
                                <p className="text-stone-600 leading-relaxed">
                                  {member.teachingAssistants}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>

        {/* Section 2: HSKY Support Team */}
        <section aria-labelledby="support-team-heading">
          <TeamSectionHeader
            id="support-team-heading"
            eyebrow="Leadership & Operations"
            title="HSKY Support Team"
            countLabel={
              supportTeam.length > 0 ? `${supportTeam.length} Roles` : ""
            }
            icon={ShieldCheck}
          />

          {isSupportLoading ? (
            <SupportTeamSkeleton />
          ) : isSupportError ? (
            <SectionErrorCard
              title="Support Team details are temporarily unavailable."
              onRetry={() => refetchSupport()}
            />
          ) : supportTeam.length === 0 ? (
            <div className="rounded-3xl border border-amber-900/15 bg-[#FFFDF9] p-8 text-center shadow-sm">
              <p className="text-sm font-medium text-stone-600">
                Support team details will be updated soon.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
              {supportTeam.map((member) => (
                <article
                  key={member.id}
                  className={`group overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_28px_-10px_rgba(126,0,0,0.18)] ${
                    member.needsVolunteer
                      ? "border-amber-400/80 bg-gradient-to-br from-[#FFFBEB] via-[#FFFDF5] to-[#FEF3C7]/45 shadow-[0_6px_20px_-8px_rgba(245,158,11,0.22)]"
                      : "border-amber-900/15 bg-gradient-to-br from-[#FFFDF9] via-white to-[#FAF6EE]/80 shadow-[0_6px_20px_-10px_rgba(126,0,0,0.12)]"
                  }`}
                >
                  {/* Top Accent Spine */}
                  <span
                    aria-hidden="true"
                    className="block h-1 w-full"
                    style={{
                      background: member.needsVolunteer
                        ? `linear-gradient(90deg, ${APP_COLORS.secondary} 0%, #D97706 100%)`
                        : `linear-gradient(90deg, ${APP_COLORS.primary} 0%, ${APP_COLORS.secondary} 100%)`,
                    }}
                  />

                  <div className="p-5 flex flex-col justify-between min-h-[138px]">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border shadow-sm transition-transform duration-200 group-hover:scale-105"
                          style={{
                            backgroundColor: member.needsVolunteer
                              ? "rgba(245, 158, 11, 0.22)"
                              : "rgba(144, 0, 0, 0.08)",
                            borderColor: member.needsVolunteer
                              ? "rgba(245, 158, 11, 0.5)"
                              : "rgba(144, 0, 0, 0.2)",
                            color: member.needsVolunteer
                              ? "#855300"
                              : APP_COLORS.primary,
                          }}
                        >
                          {member.needsVolunteer ? (
                            <HeartHandshake
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          ) : (
                            <ShieldCheck
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          )}
                        </span>

                        {member.needsVolunteer && (
                          <span
                            className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider shadow-sm"
                            style={{
                              backgroundColor: APP_COLORS.secondary,
                              borderColor: "#FEF3C7",
                              color: "#2A1700",
                            }}
                          >
                            Open Role
                          </span>
                        )}
                      </div>

                      <div>
                        <h3
                          className="text-base font-bold leading-snug"
                          style={{
                            color: APP_COLORS.primary,
                            fontFamily: APP_FONTS.heading,
                          }}
                        >
                          {member.role || "Team Member"}
                        </h3>
                        <div
                          aria-hidden="true"
                          className="mt-1.5 h-[2px] w-10 rounded-full"
                          style={{ backgroundColor: APP_COLORS.secondary }}
                        />
                      </div>
                    </div>

                    <p
                      className={`mt-3 text-sm leading-relaxed ${
                        member.needsVolunteer
                          ? "font-bold text-[#855300]"
                          : "font-medium text-stone-700"
                      }`}
                    >
                      {member.names || "—"}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default HskyTeamPage;
