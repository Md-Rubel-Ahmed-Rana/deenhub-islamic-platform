import { useSyncExternalStore } from "react";
import { IMasjid, PrayerWaqth } from "../rijalulFajr.types";

const emptySubscribe = () => () => {};

export function useMasjidAuth(masjidId?: string): {
  isHydrated: boolean;
  session: StoredMasjidSession | null;
  authorized: boolean;
} {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const session = isHydrated ? getMasjidSession() : null;
  const authorized = Boolean(
    isHydrated && session && (!masjidId || session.masjid_id === masjidId)
  );
  return { isHydrated, session, authorized };
}

const STORAGE_KEY = "deenhub_rijalul_fajr_masjid";
const COOKIE_KEY = "deenhub_rijalul_fajr_masjid";
const CREDENTIALS_NOTICE_KEY = "deenhub_rijalul_fajr_new_creds";

export type StoredMasjidSession = {
  masjid_id: string;
  login_id: string;
  name: string;
  prayer_waqths: PrayerWaqth[];
  starting_date?: string;
  ending_date?: string;
};

export type NewCredentialsNotice = {
  masjid_id: string;
  name: string;
  login_id: string;
  login_password: string;
};

export function saveMasjidSession(masjid: IMasjid): StoredMasjidSession {
  const session: StoredMasjidSession = {
    masjid_id: String(masjid._id),
    login_id: String(masjid.login_id),
    name: masjid.name,
    prayer_waqths: masjid.prayer_waqths || [PrayerWaqth.FAJR, PrayerWaqth.ISHA],
    starting_date: masjid.starting_date,
    ending_date: masjid.ending_date,
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // ignore storage quota errors
    }

    try {
      const encoded = encodeURIComponent(JSON.stringify(session));
      document.cookie = `${COOKIE_KEY}=${encoded}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
    } catch {
      // ignore cookie errors
    }
  }

  return session;
}

export function getMasjidSession(): StoredMasjidSession | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredMasjidSession;
      if (parsed && parsed.masjid_id) {
        return parsed;
      }
    }
  } catch {
    // fallback to cookie
  }

  try {
    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${COOKIE_KEY}=`));
    if (match) {
      const value = decodeURIComponent(match.split("=").slice(1).join("="));
      const parsed = JSON.parse(value) as StoredMasjidSession;
      if (parsed && parsed.masjid_id) {
        return parsed;
      }
    }
  } catch {
    // ignore parse error
  }

  return null;
}

export function clearMasjidSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.sessionStorage.removeItem(CREDENTIALS_NOTICE_KEY);
  } catch {
    // ignore
  }
  try {
    document.cookie = `${COOKIE_KEY}=; path=/; max-age=0; SameSite=Lax`;
  } catch {
    // ignore
  }
}

export function saveNewCredentialsNotice(notice: NewCredentialsNotice): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      CREDENTIALS_NOTICE_KEY,
      JSON.stringify(notice)
    );
  } catch {
    // ignore
  }
}

export function getNewCredentialsNotice(): NewCredentialsNotice | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CREDENTIALS_NOTICE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as NewCredentialsNotice;
  } catch {
    return null;
  }
}

export function clearNewCredentialsNotice(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(CREDENTIALS_NOTICE_KEY);
  } catch {
    // ignore
  }
}
