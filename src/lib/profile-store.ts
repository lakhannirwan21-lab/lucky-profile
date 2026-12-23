"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  defaultProfileData,
  type TenantProfileDoc,
} from "@/lib/profile-data";
import {
  DEFAULT_TENANT_ID,
  localStorageProfileRepository,
  type ProfileRepository,
} from "@/lib/profile-repository";

/**
 * Profile state hook.
 *
 * Reads and writes the `TenantProfileDoc` shape through a `ProfileRepository`.
 * Today that repository is localStorage (see profile-repository.ts); pass a
 * Firestore-backed repository to move to `tenants/{tenantId}` without touching
 * any component.
 */
export function useProfileStore(
  tenantId: string = DEFAULT_TENANT_ID,
  repository: ProfileRepository = localStorageProfileRepository,
) {
  const [profile, setProfile] = useState<TenantProfileDoc>(defaultProfileData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const stored = await repository.read(tenantId);
      if (!cancelled) {
        setProfile(stored ?? defaultProfileData);
        setReady(true);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [tenantId, repository]);

  const save = useCallback(
    (next: TenantProfileDoc) => {
      setProfile(next);
      void repository.write(tenantId, next);
    },
    [tenantId, repository],
  );

  const reset = useCallback(() => {
    void repository.clear(tenantId);
    setProfile(defaultProfileData);
  }, [tenantId, repository]);

  return useMemo(
    () => ({ profile, save, reset, ready }),
    [profile, save, reset, ready],
  );
}
