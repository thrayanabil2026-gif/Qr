import {
  BusinessCard,
  CardLead,
  CardLink,
  CardReferral,
  CardServiceItem,
  CardTeamMember,
} from '../types/card';

export interface OwnerWorkspaceCache {
  card: BusinessCard | null;
  links: CardLink[];
  catalogOverrides: Record<string, boolean>;
  leads: CardLead[];
  services: CardServiceItem[];
  teamMembers: CardTeamMember[];
  referrals: CardReferral[];
  cachedAt: number;
}

const OWNER_CACHE_PREFIX = 'zadtoo_owner_workspace_v1_';
const MAX_CACHE_BYTES = 450000;

export function readOwnerWorkspaceCache(uid: string): OwnerWorkspaceCache | null {
  if (!uid || typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${OWNER_CACHE_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OwnerWorkspaceCache>;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      card: parsed.card ?? null,
      links: Array.isArray(parsed.links) ? parsed.links : [],
      catalogOverrides:
        parsed.catalogOverrides && typeof parsed.catalogOverrides === 'object'
          ? parsed.catalogOverrides
          : {},
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      services: Array.isArray(parsed.services) ? parsed.services : [],
      teamMembers: Array.isArray(parsed.teamMembers) ? parsed.teamMembers : [],
      referrals: Array.isArray(parsed.referrals) ? parsed.referrals : [],
      cachedAt: typeof parsed.cachedAt === 'number' ? parsed.cachedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function writeOwnerWorkspaceCache(
  uid: string,
  patch: Partial<OwnerWorkspaceCache>
): void {
  if (!uid || typeof window === 'undefined') return;
  try {
    const prev = readOwnerWorkspaceCache(uid);
    const merged: OwnerWorkspaceCache = {
      card: patch.card !== undefined ? patch.card : (prev?.card ?? null),
      links: patch.links !== undefined ? patch.links : (prev?.links ?? []),
      catalogOverrides:
        patch.catalogOverrides !== undefined
          ? patch.catalogOverrides
          : (prev?.catalogOverrides ?? {}),
      leads: patch.leads !== undefined ? patch.leads : (prev?.leads ?? []),
      services: patch.services !== undefined ? patch.services : (prev?.services ?? []),
      teamMembers:
        patch.teamMembers !== undefined ? patch.teamMembers : (prev?.teamMembers ?? []),
      referrals: patch.referrals !== undefined ? patch.referrals : (prev?.referrals ?? []),
      cachedAt: Date.now(),
    };

    const fullSerialized = JSON.stringify(merged);
    if (fullSerialized.length <= MAX_CACHE_BYTES) {
      window.localStorage.setItem(`${OWNER_CACHE_PREFIX}${uid}`, fullSerialized);
      return;
    }

    // Fallback compact payload keeping core card + links if optional lists are large
    const compact: OwnerWorkspaceCache = {
      card: merged.card,
      links: merged.links,
      catalogOverrides: merged.catalogOverrides,
      leads: merged.leads.slice(0, 15),
      services: [],
      teamMembers: [],
      referrals: [],
      cachedAt: Date.now(),
    };
    const compactSerialized = JSON.stringify(compact);
    if (compactSerialized.length <= MAX_CACHE_BYTES) {
      window.localStorage.setItem(`${OWNER_CACHE_PREFIX}${uid}`, compactSerialized);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function clearOwnerWorkspaceCache(uid: string): void {
  if (!uid || typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(`${OWNER_CACHE_PREFIX}${uid}`);
  } catch {
    // ignore
  }
}
