import {
  defaultProfileData,
  type TenantProfileDoc,
} from "@/lib/profile-data";

export const PROFILE_STORAGE_KEY = "lakhan-profile-v1";
export const DEFAULT_TENANT_ID = "default";

/** localStorage key for a tenant. The default tenant uses the plain key. */
export function storageKeyFor(tenantId: string): string {
  return tenantId === DEFAULT_TENANT_ID
    ? PROFILE_STORAGE_KEY
    : `${PROFILE_STORAGE_KEY}:${tenantId}`;
}

/**
 * Persistence abstraction.
 *
 * The app currently persists to localStorage so it works with no backend at
 * all. The interface is deliberately the same shape a Firestore backend
 * would implement, so swapping to Firestore only touches this file:
 *
 *   tenants/{tenantId}            → TenantProfileDoc
 *   public reads allowed          → allow read: if true
 *   owner-only writes             → request.auth.uid == resource.data.ownerUid
 *
 * See `firestore.rules` in the repo root for the matching security rules and
 * `src/lib/profile-repository-firestore.ts` for the drop-in adapter.
 */
export interface ProfileRepository {
  read(tenantId: string): Promise<TenantProfileDoc | null>;
  write(tenantId: string, doc: TenantProfileDoc): Promise<void>;
  clear(tenantId: string): Promise<void>;
}

export function mergeProfile(raw: unknown): TenantProfileDoc {
  const data = (raw ?? {}) as Partial<TenantProfileDoc>;
  return {
    ...defaultProfileData,
    ...data,
    links: { ...defaultProfileData.links, ...(data.links ?? {}) },
    contact: { ...defaultProfileData.contact, ...(data.contact ?? {}) },
    tags:
      Array.isArray(data.tags) && data.tags.length
        ? data.tags
        : defaultProfileData.tags,
    experience: Array.isArray(data.experience)
      ? data.experience
      : defaultProfileData.experience,
    projects: Array.isArray(data.projects)
      ? data.projects
      : defaultProfileData.projects,
  };
}

/** localStorage-backed repository — the default until Firestore is wired up. */
export const localStorageProfileRepository: ProfileRepository = {
  async read(tenantId) {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(storageKeyFor(tenantId));
      if (!raw) return null;
      return mergeProfile(JSON.parse(raw));
    } catch {
      return null;
    }
  },
  async write(tenantId, doc) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(storageKeyFor(tenantId), JSON.stringify(doc));
    } catch {
      // storage full or unavailable — keep in-memory state
    }
  },
  async clear(tenantId) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(storageKeyFor(tenantId));
    } catch {
      // ignore
    }
  },
};
