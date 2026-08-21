"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Gauge,
  Home,
  LifeBuoy,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Smartphone,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { Logo } from "./logo";
import { AdminOrderPopover } from "./admin-order-popover";
import { roleLabel } from "@/services/role.service";
import { cn } from "@/lib/utils";
import type { User } from "@/types/auth";

const NAV_GROUPS = [
  {
    title: "Tổng quan",
    items: [{ key: "overview", label: "Dashboard", href: "/admin/overview", icon: Gauge }],
  },
  {
    title: "Vận hành",
    items: [
      { key: "orders", label: "Đơn hàng", href: "/admin/orders", icon: Package },
      { key: "sim-plans", label: "Gói & giá", href: "/admin/sim-plans", icon: Smartphone },
      { key: "support-requests", label: "Yêu cầu hỗ trợ", href: "/admin/support-requests", icon: LifeBuoy },
      { key: "messages", label: "Tin nhắn", href: "/admin/messages", icon: MessageCircle },
    ],
  },
  {
    title: "Hệ thống",
    items: [{ key: "users", label: "Người dùng", href: "/admin/users", icon: Users }],
  },
];

function SidebarNav({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <>
      {NAV_GROUPS.map((group) => (
        <div key={group.title}>
          <p className="px-2.5 pb-2 pt-4 text-[10.5px] font-semibold uppercase tracking-[0.13em] text-white/30">
            {group.title}
          </p>
          {group.items.map(({ key, label, href, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={key}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-2.5 rounded-[11px] px-3 text-[13.5px] transition-colors",
                  active
                    ? "bg-[linear-gradient(100deg,rgba(99,102,241,0.28),rgba(6,182,212,0.16))] font-semibold text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09)]"
                    : "font-medium text-white/60 hover:bg-white/6 hover:text-white",
                )}
              >
                <Icon className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );
}

export function AdminShell({ children, user, onLogout }: { children: ReactNode; user: User; onLogout: () => void }) {
  const pathname = usePathname() || "/admin/overview";
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("");

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
    setMobileNavOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-ink lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <a className="sr-only fixed left-4 top-4 z-[100] rounded-md bg-white px-3 py-2 focus:not-sr-only" href="#main-content">
        Bỏ qua đến nội dung
      </a>

      {/* Sidebar cố định trên desktop, thu thành drawer ở mobile */}
      <aside
        className={cn(
          "relative z-40 flex flex-col bg-[#0a0f22] px-3.5 py-5 text-white/60 lg:sticky lg:top-0 lg:h-screen",
          !mobileNavOpen && "hidden lg:flex",
        )}
      >
        <Link href="/admin/overview" className="px-2 pb-5 text-white">
          <Logo size="sm" suffix="ADMIN" />
        </Link>

        <nav aria-label="Điều hướng quản trị" className="flex-1 overflow-y-auto">
          <SidebarNav pathname={pathname} onNavigate={() => setMobileNavOpen(false)} />
        </nav>

        <div className="mt-4 flex items-center gap-2.5 rounded-md border border-white/9 bg-white/5 p-3">
          <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[11px] bg-[linear-gradient(135deg,#f59e0b,#f43f5e)] text-[12.5px] font-bold text-white">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-semibold text-white">{user.name}</p>
            <p className="truncate text-[11px]">{roleLabel(user.role)}</p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between gap-4 border-b border-line bg-[#f4f6fb]/92 px-5 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label={mobileNavOpen ? "Đóng điều hướng" : "Mở điều hướng"}
              onClick={() => setMobileNavOpen((o) => !o)}
              className="grid h-[38px] w-[38px] place-items-center rounded-[10px] border border-line bg-surface shadow-e1 lg:hidden"
            >
              {mobileNavOpen ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}
            </button>
            <span className="truncate text-[25px] font-extrabold tracking-[-0.035em]">Bảng điều khiển</span>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <AdminOrderPopover />
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                className="flex h-[38px] items-center gap-2.5 rounded-[10px] border border-line bg-surface px-1.5 pr-2.5 shadow-e1"
              >
                <span className="grid h-[26px] w-[26px] place-items-center rounded-lg bg-[linear-gradient(135deg,#f59e0b,#f43f5e)] text-[10.5px] font-bold text-white">
                  {initials}
                </span>
                <span className="hidden max-w-[120px] truncate text-[13.5px] font-semibold sm:block">{user.name}</span>
                <ChevronDown className={cn("h-3.5 w-3.5 text-slate-mute transition-transform", menuOpen && "rotate-180")} />
              </button>

              {menuOpen && (
                <div role="menu" className="absolute right-0 z-50 mt-2 w-64 rounded-lg border border-line bg-surface p-2 shadow-e3">
                  <div className="rounded-[11px] bg-canvas p-3">
                    <p className="text-[13px] font-semibold">{user.name}</p>
                    <p className="truncate text-[11.5px] text-slate-mute">{user.email}</p>
                  </div>
                  <div className="mt-1.5 space-y-0.5 border-t border-line-2 pt-1.5">
                    <Link
                      href="/"
                      className="flex items-center gap-2.5 rounded-[10px] p-2.5 text-[13px] font-semibold text-slate-ink hover:bg-line-2 hover:text-ink"
                    >
                      <Home className="h-3.5 w-3.5" /> Về trang chủ
                    </Link>
                    <Link
                      href="/account/profile"
                      className="flex items-center gap-2.5 rounded-[10px] p-2.5 text-[13px] font-semibold text-slate-ink hover:bg-line-2 hover:text-ink"
                    >
                      <UserIcon className="h-3.5 w-3.5" /> Hồ sơ
                    </Link>
                    <button
                      type="button"
                      onClick={onLogout}
                      className="flex w-full items-center gap-2.5 rounded-[10px] p-2.5 text-left text-[13px] font-semibold text-[#be123c] hover:bg-[#feecef]"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Đăng xuất
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main id="main-content" className="min-w-0 flex-1 px-5 pb-11 pt-6 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
