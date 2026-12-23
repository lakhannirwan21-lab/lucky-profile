"use client";

import { useCallback, useEffect, useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import ProfileCard from "@/components/profile-card";
import ProfileEditor from "@/components/profile-editor";
import { useProfileStore } from "@/lib/profile-store";

type SessionState = {
  unlocked: boolean;
  configured: boolean;
};

/**
 * Owner console at /lucky.
 *
 * 1. Checks the server session — if the owner cookie is still valid the
 *    editor opens directly.
 * 2. Otherwise shows a minimal PIN gate. The PIN is verified server-side by
 *    `POST /api/owner/session`; the browser never needs to know it.
 */
export default function OwnerConsole({
  initialUnlocked = false,
  configured = true,
}: {
  initialUnlocked?: boolean;
  configured?: boolean;
}) {
  const { profile, save, reset } = useProfileStore();
  const [session, setSession] = useState<SessionState>({
    unlocked: initialUnlocked,
    configured,
  });
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const res = await fetch("/api/owner/session", { cache: "no-store" });
        const data = (await res.json()) as Partial<SessionState>;
        if (!cancelled) {
          setSession({
            unlocked: Boolean(data.unlocked),
            configured: data.configured !== false,
          });
        }
      } catch {
        // keep the server-rendered state
      }
    }

    check();
    return () => {
      cancelled = true;
    };
  }, []);

  const unlock = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/owner/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json()) as { unlocked?: boolean; error?: string };
      if (!res.ok || !data.unlocked) {
        setError(data.error || "Incorrect PIN.");
        return;
      }
      setSession({ unlocked: true, configured: true });
      setPin("");
    } catch {
      setError("Could not verify the PIN. Try again.");
    } finally {
      setBusy(false);
    }
  }, [pin]);

  const lock = useCallback(async () => {
    try {
      await fetch("/api/owner/session", { method: "DELETE" });
    } catch {
      // ignore — the local state is reset regardless
    }
    setSession({ unlocked: false, configured: session.configured });
    setEditing(false);
    setSaved(false);
  }, [session.configured]);

  if (!session.unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void unlock();
          }}
          className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-7 shadow-[0_20px_60px_-20px_rgba(15,23,42,0.3)]"
        >
          <div className="flex items-center gap-2 text-slate-900">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white">
              <Lock className="h-4 w-4" />
            </span>
            <h1 className="text-base font-bold">Owner access</h1>
          </div>

          <p className="text-xs leading-relaxed text-slate-500">
            Enter the owner PIN to edit your visiting card.
          </p>

          {!session.configured && (
            <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-700">
              The owner PIN is not configured. Set VITE_OWNER_PIN in .env and
              restart the server.
            </p>
          )}

          <input
            type="password"
            inputMode="numeric"
            autoComplete="off"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="PIN"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-center text-lg tracking-[0.4em] text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
          />

          {error && (
            <p className="text-center text-xs font-semibold text-red-500">{error}</p>
          )}

          <button
            type="submit"
            disabled={busy || pin.length === 0 || !session.configured}
            className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {busy ? "Verifying…" : "Unlock"}
          </button>

          <a
            href="/"
            className="block text-center text-xs font-semibold text-slate-400 transition hover:text-slate-600"
          >
            Back to public card
          </a>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto w-full max-w-[430px] px-4 py-6">
        <div className="mb-4 flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Owner mode
          </span>
          <button
            onClick={() => void lock()}
            className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <Lock className="h-3.5 w-3.5" />
            Lock
          </button>
        </div>

        <div className="overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_60px_-20px_rgba(15,23,42,0.25)]">
          <ProfileCard profile={profile} />
        </div>

        <div className="mt-4 flex gap-3">
          <button
            onClick={() => setEditing(true)}
            className="flex-1 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            Edit Profile
          </button>
          <a
            href="/"
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Public view
          </a>
        </div>

        {saved && (
          <p className="mt-3 text-center text-xs font-semibold text-emerald-600">
            Profile saved on this device.
          </p>
        )}
      </div>

      {editing && (
        <ProfileEditor
          key={JSON.stringify(profile)}
          profile={profile}
          onSave={(next) => {
            save(next);
            setSaved(true);
            setEditing(false);
          }}
          onReset={() => {
            reset();
            setSaved(false);
            setEditing(false);
          }}
          onLock={() => setEditing(false)}
        />
      )}
    </div>
  );
}
