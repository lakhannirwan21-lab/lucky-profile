"use client";

import { useMemo, useState } from "react";
import {
  Briefcase,
  FolderKanban,
  Mail,
  MessageSquare,
  Phone,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/social-grid";
import { normalizePhoneDigits, type TenantProfileDoc } from "@/lib/profile-data";

/**
 * Bottom tab bar for the public card.
 *
 * Nothing is selected by default: only the bar renders below the bio. Tapping
 * a tab shows that tab's content exclusively. The view stays strictly
 * read-only — there is no edit affordance here.
 */
export type ProfileTabKey = "experience" | "projects" | "contact";

const TABS = [
  { key: "experience", label: "Work Experience", icon: Briefcase },
  { key: "projects", label: "Projects", icon: FolderKanban },
  { key: "contact", label: "Contact", icon: Mail },
] as const;

export default function ProfileTabs({ profile }: { profile: TenantProfileDoc }) {
  const [active, setActive] = useState<ProfileTabKey | null>(null);

  const phoneDigits = useMemo(
    () =>
      normalizePhoneDigits(profile.links.whatsapp, profile.contact.phoneDigits),
    [profile.links.whatsapp, profile.contact.phoneDigits],
  );

  return (
    <div className="flex flex-1 flex-col">
      {/* Tab content — only the selected tab is rendered */}
      <div className="px-6 pb-6">
        {active === "experience" && (
          <section className="space-y-3">
            {profile.experience.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">{item.title}</h3>
                    <p className="text-xs font-medium text-slate-500">
                      {item.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-400 ring-1 ring-slate-100">
                    {item.period}
                  </span>
                </div>
                <ul className="mt-2.5 space-y-1.5">
                  {item.highlights.map((point) => (
                    <li
                      key={point}
                      className="flex gap-2 text-xs leading-relaxed text-slate-500"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {active === "projects" && (
          <section className="space-y-3">
            {profile.projects.map((project) => (
              <div
                key={project.id}
                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_2px_10px_-6px_rgba(15,23,42,0.2)]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                    <FolderKanban className="h-4 w-4" />
                  </span>
                  <h3 className="flex-1 text-sm font-bold text-slate-800">
                    {project.title}
                  </h3>
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-semibold text-slate-400 transition hover:text-slate-700"
                    >
                      View
                    </a>
                  )}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  {project.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {active === "contact" && (
          <section className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <a
                href={`https://wa.me/${phoneDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-[0_8px_18px_-8px_rgba(15,23,42,0.45)] transition hover:opacity-90 active:scale-[0.98]"
                style={{ background: "#25D366" }}
              >
                <WhatsAppIcon className="h-4.5 w-4.5" />
                WhatsApp
              </a>
              <a
                href={`tel:+${phoneDigits}`}
                className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-[0_8px_18px_-8px_rgba(15,23,42,0.45)] transition hover:bg-slate-800 active:scale-[0.98]"
              >
                <Phone className="h-4.5 w-4.5" />
                Call
              </a>
            </div>
            <p className="text-center text-xs font-semibold text-slate-400">
              {profile.contact.phoneDisplay}
            </p>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <MessageSquare className="h-4 w-4 text-slate-400" />
                Send an inquiry
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                Message {profile.contact.phoneDisplay} on WhatsApp about your
                project.
              </p>
            </div>
          </section>
        )}
      </div>

      {/* Bottom tab bar */}
      <nav className="sticky bottom-0 border-t border-slate-100 bg-white/95 backdrop-blur">
        <div className="grid grid-cols-3">
          {TABS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActive(isActive ? null : item.key)}
                aria-pressed={isActive}
                className={`flex flex-col items-center gap-1 py-3 text-[10px] font-semibold transition ${
                  isActive ? "text-slate-900" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition ${
                    isActive ? "bg-slate-100" : "bg-transparent"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
