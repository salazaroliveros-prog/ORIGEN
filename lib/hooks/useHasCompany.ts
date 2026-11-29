'use client';

import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { collectionGroup, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebaseService';

/**
 * Determina si el usuario ya tiene acceso a una empresa, **sin** crear nada.
 *
 * Se considera que tiene empresa si:
 *  - ya existe `companySettings/{uid}` (onboarding propio completado), o
 *  - tiene al menos una membresía en `companies/{id}/members` (usuario invitado).
 *
 * A diferencia de `ensureCompanyWorkspace`, este hook es de solo lectura: no
 * auto-provisiona `companies/{uid}` para usuarios nuevos, por lo que el gate de
 * `/` puede seguir enviando a `/onboarding/empresa` a quien aún no tiene empresa.
 */
export function useHasCompany(user: User | null): { hasCompany: boolean; loading: boolean } {
  const [hasCompany, setHasCompany] = useState(false);
  const [loading, setLoading] = useState(Boolean(user));

  useEffect(() => {
    if (!user || !db) {
      setHasCompany(false);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const resolve = async () => {
      try {
        const settingsSnap = await getDoc(doc(db, 'companySettings', user.uid));
        if (!cancelled && settingsSnap.exists()) {
          setHasCompany(true);
          return;
        }
        const memberships = await getDocs(
          query(collectionGroup(db, 'members'), where('uid', '==', user.uid))
        );
        if (!cancelled) setHasCompany(!memberships.empty);
      } catch {
        if (!cancelled) setHasCompany(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void resolve();
    return () => {
      cancelled = true;
    };
  }, [user]);

  return { hasCompany, loading };
}