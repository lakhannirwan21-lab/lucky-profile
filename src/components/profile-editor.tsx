"use client";

import { useRef, useState } from "react";
import { Facebook, Globe, Phone, X } from "lucide-react";
import { Avatar } from "@/components/avatar";
import {
  defaultProfileData,
  type SocialLinks,
  type TenantProfileDoc,
} from "@/lib/profile-data";

/**
 * Owner-only profile editor.
 *
 * Edits: photo, name, tags, bio and every social link.
 * Actions: Save, Reset, and Lock (logout) are handed up to the owner console.
 */
export default function ProfileEditor({
  profile,
  onSave,
  onReset,
  onLock,
}: {
  profile: TenantProfileDoc;
  onSave: (next: TenantProfileDoc) => void;
  onReset: () => void;
  onLock: () => void;
}) {
  const [draft, setDraft] = useState<TenantProfileDoc>(profile);
  const [tagText, setTagText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function setLink(key: keyof SocialLinks, value: string) {
    setDraft((d) => ({ ...d, links: { ...d.links, [key]: value } }));
  }

  function addTag() {
    const value = tagText.trim();
    if (!value) return;
    setDraft((d) =>
      d.tags.includes(value) ? d : { ...d, tags: [...d.tags, value] },
    );
    setTagText("");
  }

  function removeTag(tag: string) {
    setDraft((d) => ({ ...d, tags: d.tags.filter((t) => t !== tag) }));
  }

  function handleImage(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((d) => ({ ...d, avatar: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  }

  function save() {
    onSave({ ...draft, tags: draft.tags.filter(Boolean) });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        aria-label="Close editor"
        onClick={onLock}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
      />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-800">Edit Profile</h2>
          <button
            onClick={onLock}
            aria-label="Lock"
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-[4px] border-white bg-slate-100 shadow-md ring-1 ring-slate-100">
              <Avatar src={draft.avatar} alt="Preview" size={80} />
            </div>
            <div className="flex-1">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImage(e.target.files?.[0])}
              />
              <button
                onClick={() => fileRef.current?.click()}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                Change photo
              </button>
              <button
                onClick={() =>
                  setDraft((d) => ({ ...d, avatar: defaultProfileData.avatar }))
                }
                className="ml-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Reset photo
              </button>
              <p className="mt-2 text-[11px] text-slate-400">
                Saved on this device. No server needed.
              </p>
            </div>
          </div>

          <Field label="Name">
            <input
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
            />
          </Field>

          <Field label="Tag pills">
            <div className="mb-2 flex gap-2">
              <input
                value={tagText}
                onChange={(e) => setTagText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Add a tag"
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
              />
              <button
                onClick={addTag}
                className="rounded-xl border border-slate-200 px-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {draft.tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600"
                >
                  {tag}
                  <button
                    onClick={() => removeTag(tag)}
                    aria-label={`Remove ${tag}`}
                    className="text-slate-400 transition hover:text-slate-700"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </Field>

          <Field label="Bio">
            <textarea
              value={draft.bio}
              rows={3}
              onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))}
              className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
            />
          </Field>

          <Field label="WhatsApp number or link" hint="10-digit number or full wa.me URL">
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={draft.links.whatsapp}
                onChange={(e) => setLink("whatsapp", e.target.value)}
                placeholder="8700579873 or https://wa.me/918700579873"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3.5 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
              />
            </div>
          </Field>

          <Field label="Instagram link">
            <input
              value={draft.links.instagram}
              onChange={(e) => setLink("instagram", e.target.value)}
              placeholder="https://instagram.com/username"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
            />
          </Field>

          <Field label="LinkedIn link">
            <input
              value={draft.links.linkedin}
              onChange={(e) => setLink("linkedin", e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
            />
          </Field>

          <Field label="Facebook link" hint="Leave empty to hide the button">
            <div className="relative">
              <Facebook className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={draft.links.facebook}
                onChange={(e) => setLink("facebook", e.target.value)}
                placeholder="https://facebook.com/username"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3.5 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
              />
            </div>
          </Field>

          <Field label="GitHub link" hint="Leave empty to hide the button">
            <input
              value={draft.links.github}
              onChange={(e) => setLink("github", e.target.value)}
              placeholder="https://github.com/username"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
            />
          </Field>

          <Field label="Website link" hint="Leave empty to hide the button">
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={draft.links.website}
                onChange={(e) => setLink("website", e.target.value)}
                placeholder="https://yourwebsite.com"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3.5 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
              />
            </div>
          </Field>
        </div>

        <div className="flex gap-3 border-t border-slate-100 px-5 py-4">
          <button
            onClick={onReset}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Reset
          </button>
          <button
            onClick={onLock}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Close
          </button>
          <button
            onClick={save}
            className="flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold text-slate-500">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-[11px] text-slate-400">{hint}</p>}
    </div>
  );
}
