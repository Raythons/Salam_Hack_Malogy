// ─── Auth helpers — persists logged-in user in localStorage ──────────────────

const KEY = "wai_user";

export interface StoredUser {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  preferredCurrency: string;
  timezone: string | null;
  createdAt: string;
}

export function saveUser(user: StoredUser): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(user));
}

export function getUser(): StoredUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as StoredUser) : null;
  } catch {
    return null;
  }
}

export function clearUser(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
}

export function getUserId(): string | null {
  return getUser()?.userId ?? null;
}

export function getFullName(user: StoredUser): string {
  return `${user.firstName} ${user.lastName}`.trim();
}
