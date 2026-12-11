"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/** Hard cap: only this many owner accounts may ever be created. */
export const MAX_OWNERS = 2;

export interface OwnerAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

const LS_OWNERS = "afp_owners_v1";
const LS_SESSION = "afp_owner_session_v1";

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

async function hashPassword(password: string): Promise<string> {
  try {
    const data = new TextEncoder().encode(password);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    let h = 0;
    for (let i = 0; i < password.length; i++) {
      h = (h << 5) - h + password.charCodeAt(i);
      h |= 0;
    }
    return `fb_${Math.abs(h).toString(36)}`;
  }
}

export interface AuthResult {
  ok: boolean;
  error?: string;
}

export interface AuthContextValue {
  hydrated: boolean;
  owners: OwnerAccount[];
  currentOwner: OwnerAccount | null;
  ownerCount: number;
  canSignUp: boolean;
  signUp: (name: string, email: string, password: string) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [owners, setOwners] = useState<OwnerAccount[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    setOwners(readLS<OwnerAccount[]>(LS_OWNERS, []));
    setSessionId(readLS<string | null>(LS_SESSION, null));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeLS(LS_OWNERS, owners);
  }, [owners, hydrated]);

  useEffect(() => {
    if (hydrated) writeLS(LS_SESSION, sessionId);
  }, [sessionId, hydrated]);

  const currentOwner = useMemo(
    () => owners.find((o) => o.id === sessionId) ?? null,
    [owners, sessionId]
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string): Promise<AuthResult> => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanName) return { ok: false, error: "Please enter your name." };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail))
        return { ok: false, error: "Please enter a valid email address." };
      if (password.length < 6)
        return { ok: false, error: "Password must be at least 6 characters." };
      if (owners.length >= MAX_OWNERS)
        return {
          ok: false,
          error: `Owner access is limited to ${MAX_OWNERS} accounts. Both slots are already taken.`,
        };
      if (owners.some((o) => o.email === cleanEmail))
        return {
          ok: false,
          error: "An owner account with this email already exists. Please sign in instead.",
        };

      const passwordHash = await hashPassword(password);
      const account: OwnerAccount = {
        id: `owner_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        createdAt: new Date().toISOString(),
      };
      setOwners((prev) => [...prev, account]);
      setSessionId(account.id);
      return { ok: true };
    },
    [owners]
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const cleanEmail = email.trim().toLowerCase();
      const account = owners.find((o) => o.email === cleanEmail);
      if (!account)
        return { ok: false, error: "No owner account found with this email." };
      const passwordHash = await hashPassword(password);
      if (passwordHash !== account.passwordHash)
        return { ok: false, error: "Incorrect password. Please try again." };
      setSessionId(account.id);
      return { ok: true };
    },
    [owners]
  );

  const signOut = useCallback(() => setSessionId(null), []);

  const value: AuthContextValue = {
    hydrated,
    owners,
    currentOwner,
    ownerCount: owners.length,
    canSignUp: owners.length < MAX_OWNERS,
    signUp,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
