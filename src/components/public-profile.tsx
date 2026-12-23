"use client";

import { useProfileStore } from "@/lib/profile-store";
import ProfileCard from "@/components/profile-card";
import ProfileTabs from "@/components/profile-tabs";

/**
 * Public route content — strictly read-only.
 *
 * The card (name, tags, avatar, social grid, bio) sits above a bottom tab
 * bar. Nothing is selected by default, so no tab content renders until a tab
 * is tapped. The stored profile (localStorage) replaces the defaults right
 * after mount, so the server-rendered HTML already contains the full card.
 */
export default function PublicProfile() {
  const { profile } = useProfileStore();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <ProfileCard profile={profile} />
      <ProfileTabs profile={profile} />
    </div>
  );
}
