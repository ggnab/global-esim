"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "@/contexts/session-context";
import { isAdminUser } from "@/services/role.service";
import { FullPageLoading } from "@/components/ui/loading";
import { Logo } from "./logo";
import { AdminShell } from "./admin-shell";

export function AdminGate({ children }: { children: ReactNode }) {
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname() || "/admin/overview";

  useEffect(() => {
    if (!session.ready) return;
    if (!session.user || !isAdminUser(session.user.role)) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [session.ready, session.user, router, pathname]);

  if (session.error) {
    return (
      <div className="grid min-h-screen place-content-center justify-items-center gap-4 bg-canvas px-6 text-center text-slate-ink">
        <Logo size="sm" />
        <div>
          <p className="text-sm font-semibold text-ink">Không thể xác thực phiên đăng nhập.</p>
          <p className="mt-1 max-w-xs text-[12.5px] text-slate-mute">{session.error}</p>
        </div>
        <button
          type="button"
          onClick={session.reload}
          className="rounded-[11px] border border-line bg-surface px-4 py-2 text-[13px] font-semibold text-ink shadow-e1 hover:bg-line-2"
        >
          Thử lại
        </button>
      </div>
    );
  }

  if (!session.ready || !session.user || !isAdminUser(session.user.role)) {
    return <FullPageLoading label="Đang chuẩn bị bảng điều khiển quản trị…" />;
  }

  return (
    <AdminShell user={session.user} onLogout={session.logout}>
      {children}
    </AdminShell>
  );
}
