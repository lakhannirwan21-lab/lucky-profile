import {
  mergeProfile,
  type ProfileRepository,
} from "@/lib/profile-repository";
import type { TenantProfileDoc } from "@/lib/profile-data";

/**
 * Firestore adapter — drop-in replacement for the localStorage repository.
 *
 * Path: `tenants/{tenantId}` storing exactly `TenantProfileDoc`.
 * Security rules (see `firestore.rules` in the repo root):
 *   - reads are public (the visiting card is public)
 *   - writes require an authenticated owner whose Auth UID matches
 *     `resource.data.ownerUid`
 *
 * The Firebase SDK is intentionally not imported here: the modular API is
 * injected so this file stays dependency-free and type-safe. Usage:
 *
 *   import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
 *   import { getAuth } from "firebase/auth";
 *
 *   const repository = createFirestoreRepository({
 *     db: getFirestore(app),
 *     uid: getAuth(app).currentUser?.uid ?? null,
 *     doc,
 *     getDoc,
 *     setDoc,
 *   });
 *
 *   const { profile, save } = useProfileStore("default", repository);
 */

export type FirestorePrimitives = {
  db: unknown;
  /** UID of the authenticated owner — written into the doc for rule matching. */
  uid: string | null;
  doc: (db: unknown, path: string) => unknown;
  getDoc: (ref: unknown) => Promise<{
    exists: () => boolean;
    data: () => unknown;
  }>;
  setDoc: (ref: unknown, data: TenantProfileDoc) => Promise<void>;
};

export function tenantDocPath(tenantId: string): string {
  return `tenants/${tenantId}`;
}

export function createFirestoreRepository(
  primitives: FirestorePrimitives,
): ProfileRepository {
  const { db, uid, doc, getDoc, setDoc } = primitives;

  return {
    async read(tenantId) {
      const snapshot = await getDoc(doc(db, tenantDocPath(tenantId)));
      if (!snapshot.exists()) return null;
      return mergeProfile(snapshot.data());
    },
    async write(tenantId, profile) {
      const next: TenantProfileDoc = {
        ...profile,
        ownerUid: uid ?? profile.ownerUid,
      };
      await setDoc(doc(db, tenantDocPath(tenantId)), next);
    },
    async clear(tenantId) {
      // Deleting would break the public card; reset to defaults instead.
      await setDoc(doc(db, tenantDocPath(tenantId)), {
        ...(mergeProfile(null) as TenantProfileDoc),
        ownerUid: uid ?? undefined,
      });
    },
  };
}
