"use client";

import { useMemo } from "react";
import { Avatar } from "@/components/avatar";
import { buildSocialItems } from "@/components/social-grid";
import type { TenantProfileDoc } from "@/lib/profile-data";

/**
 * Public, strictly read-only identity block.
 *
 * Renders only: name, tag pills, avatar, social grid and bio.
 * No edit button, no PIN prompt, no tab content.
 */
export default function ProfileCard({
  profile,
}: {
  profile: TenantProfileDoc;
}) {
  const socials = useMemo(
    () => buildSocialItems(profile.links),
    [profile.links],
  );

  return (
    <div className="flex flex-col bg-white">
      {/* Name */}
      <header className="px-6 pt-10 text-center sm:pt-12">
        <h1 className="text-2xl font-extrabold tracking-[0.12em] text-slate-900">
          {profile.name.toUpperCase()}
        </h1>

        {profile.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {profile.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-600"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* Avatar */}
      <div className="flex justify-center px-6 pt-7">
        <div className="h-28 w-28 overflow-hidden rounded-full border-[5px] border-white bg-slate-100 shadow-[0_10px_30px_-8px_rgba(15,23,42,0.35)] ring-1 ring-slate-100 sm:h-32 sm:w-32">
          <Avatar src={profile.avatar} alt={profile.name} size={128} />
        </div>
      </div>

      {/* Social grid */}
      {socials.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5 px-6">
          {socials.map((social) => {
            const Icon = social.icon;
            return (
              <a
                key={social.key}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                title={social.label}
                aria-label={social.label}
                className="flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-[0_8px_18px_-8px_rgba(15,23,42,0.55)] transition hover:opacity-90 active:scale-95"
                style={{ background: social.bg }}
              >
                <Icon className="h-6 w-6" />
              </a>
            );
          })}
        </div>
      )}

      {/* Bio */}
      <div className="px-6 pb-6 pt-8">
        <p className="mx-auto max-w-[22rem] text-center text-[13px] leading-relaxed text-slate-500">
          {profile.bio}
        </p>
      </div>
    </div>
  );
}
