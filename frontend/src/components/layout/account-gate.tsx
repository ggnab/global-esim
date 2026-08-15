"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "@/contexts/session-context";
import { FullPageLoading } from "@/components/ui/loading";
import { AccountShell } from "./account-shell";

export function AccountGate({ children }: { children: ReactNode }) {
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname() || "/account/profile";

  useEffect(() => {
    if (!session.ready) return;
    if (!session.user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [session.ready, session.user, router, pathname]);

  if (!session.ready || !session.user) {
    return <FullPageLoading label="Đang tải tài khoản…" />;
  }

  return (
    <AccountShell user={session.user} onLogout={session.logout}>
      {children}
    </AccountShell>
  );
}
