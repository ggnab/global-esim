"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authApi } from "@/apis/auth.api";
import { tokenStore } from "@/apis/index";
import { isAuthorizationError } from "@/lib/api-errors";
import type { User } from "@/types/auth";

type SessionState = { user: User | null; ready: boolean; error: string | null };
type SessionValue = SessionState & { logout: () => Promise<void>; reload: () => void; setUser: (user: User) => void };

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ user: null, ready: false, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      // Nothing stored yet — skip the request entirely instead of surfacing
      // a spurious 401 on every anonymous page load.
      if (!tokenStore.getAccessToken()) {
        if (active) setState({ user: null, ready: true, error: null });
        return;
      }
      try {
        const user = await authApi.me();
        if (active) setState({ user, ready: true, error: null });
      } catch (reason) {
        if (isAuthorizationError(reason)) {
          tokenStore.clear();
          if (active) setState({ user: null, ready: true, error: null });
          return;
        }
        if (active) {
          setState({
            user: null,
            ready: true,
            error: reason instanceof Error ? reason.message : "Không thể xác thực phiên đăng nhập.",
          });
        }
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const value = useMemo<SessionValue>(
    () => ({
      ...state,
      reload: () => setReloadKey((key) => key + 1),
      // Called right after a successful login/register so gates (AdminGate,
      // AccountGate) see the new user on the very next render — the
      // client-side router.push() that follows does NOT remount this
      // provider (it lives in the root layout now), so without this the
      // provider would keep showing the old "no user" state it fetched
      // before login, and the gate would bounce straight back to /login.
      setUser: (user: User) => setState({ user, ready: true, error: null }),
      logout: async () => {
        try {
          await authApi.logout();
        } finally {
          tokenStore.clear();
          setState({ user: null, ready: true, error: null });
        }
      },
    }),
    [state],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}
