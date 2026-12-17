import { User } from 'firebase/auth';

export interface SavedGoogleLogin {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  lastSignedInAt: number;
}

const SAVED_LOGINS_KEY = 'zadtoo_saved_google_logins_v1';
const MAX_SAVED_LOGINS = 5;

function sanitizePhotoUrl(url: string | null | undefined): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return undefined;
}

export function readSavedGoogleLogins(): SavedGoogleLogin[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_LOGINS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedGoogleLogin =>
          Boolean(item) &&
          typeof item.uid === 'string' &&
          typeof item.email === 'string' &&
          item.email.trim().length > 0
      )
      .map((item) => ({
        uid: item.uid,
        email: item.email.trim(),
        displayName:
          typeof item.displayName === 'string' && item.displayName.trim()
            ? item.displayName.trim()
            : item.email.split('@')[0],
        photoURL: sanitizePhotoUrl(item.photoURL),
        lastSignedInAt:
          typeof item.lastSignedInAt === 'number' ? item.lastSignedInAt : Date.now(),
      }))
      .sort((a, b) => b.lastSignedInAt - a.lastSignedInAt)
      .slice(0, MAX_SAVED_LOGINS);
  } catch {
    return [];
  }
}

function writeSavedGoogleLogins(list: SavedGoogleLogin[]): void {
  if (typeof window === 'undefined') return;
  try {
    if (list.length === 0) {
      window.localStorage.removeItem(SAVED_LOGINS_KEY);
    } else {
      window.localStorage.setItem(SAVED_LOGINS_KEY, JSON.stringify(list));
    }
  } catch {
    // ignore storage quota or private-mode errors
  }
}

/**
 * Pins a Google login only after a valid, email-verified sign-in.
 * Stores strictly non-sensitive display metadata (never tokens or secrets).
 */
export function saveGoogleLogin(user: User | null | undefined): SavedGoogleLogin[] {
  const current = readSavedGoogleLogins();
  if (!user || !user.emailVerified || !user.email) {
    return current;
  }

  const isGoogleProvider =
    Array.isArray(user.providerData) &&
    user.providerData.some((p) => p?.providerId === 'google.com');
  if (user.providerData?.length && !isGoogleProvider) {
    return current;
  }

  const normalizedEmail = user.email.trim().toLowerCase();
  const entry: SavedGoogleLogin = {
    uid: user.uid,
    email: user.email.trim(),
    displayName:
      user.displayName?.trim() || user.email.split('@')[0] || 'Google Account',
    photoURL: sanitizePhotoUrl(user.photoURL),
    lastSignedInAt: Date.now(),
  };

  const filtered = current.filter(
    (item) => item.uid !== user.uid && item.email.trim().toLowerCase() !== normalizedEmail
  );
  const next = [entry, ...filtered].slice(0, MAX_SAVED_LOGINS);
  writeSavedGoogleLogins(next);
  return next;
}

export function removeSavedGoogleLogin(uidOrEmail: string): SavedGoogleLogin[] {
  const target = uidOrEmail.trim().toLowerCase();
  const next = readSavedGoogleLogins().filter(
    (item) =>
      item.uid.toLowerCase() !== target && item.email.trim().toLowerCase() !== target
  );
  writeSavedGoogleLogins(next);
  return next;
}
