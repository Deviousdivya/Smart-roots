import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";

interface AuthValue {
  user: User | null;
  /** True once Firebase has reported the sign-in state (or failed to load). */
  ready: boolean;
  login: () => Promise<string | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

/**
 * Firebase is optional here: the assessment works without it. It is loaded
 * lazily, after the page is interactive, so it never delays first paint.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const load = useCallback(async () => {
    const [{ auth }, fb] = await Promise.all([import("../lib/firebase"), import("firebase/auth")]);
    return { auth, fb };
  }, []);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    const start = () => {
      load()
        .then(({ auth, fb }) => {
          if (cancelled) return;
          unsubscribe = fb.onAuthStateChanged(
            auth,
            (u) => {
              setUser(u);
              setReady(true);
            },
            () => setReady(true),
          );
        })
        .catch(() => setReady(true));
    };

    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const handle = idle ? idle(start) : window.setTimeout(start, 1200);

    return () => {
      cancelled = true;
      unsubscribe?.();
      if (!idle) window.clearTimeout(handle);
    };
  }, [load]);

  const login = useCallback(async () => {
    try {
      const { auth, fb } = await load();
      await fb.signInWithPopup(auth, new fb.GoogleAuthProvider());
      return null;
    } catch (error: unknown) {
      const code = (error as { code?: string }).code;
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return null;
      if (code === "auth/popup-blocked") return "Your browser blocked the sign-in pop-up. Please allow pop-ups and try again.";
      if (code === "auth/unauthorized-domain") return "This site is not yet authorised for Google sign-in. Your results are unaffected.";
      return "Sign-in did not work this time. Your results are unaffected.";
    }
  }, [load]);

  const logout = useCallback(async () => {
    const { auth, fb } = await load();
    await fb.signOut(auth);
  }, [load]);

  const value = useMemo(() => ({ user, ready, login, logout }), [user, ready, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
