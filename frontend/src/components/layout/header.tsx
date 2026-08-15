"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, LogIn, LogOut, Menu, ShieldCheck, ShoppingBag, User as UserIcon, Wifi, X } from "lucide-react";
import { Logo } from "./logo";
import { useCart } from "@/contexts/cart-context";
import { useSession } from "@/contexts/session-context";
import { isAdminUser } from "@/services/role.service";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { key: "catalog", label: "Gói eSIM", href: "/" },
  { key: "esims", label: "eSIM của tôi", href: "/account/esims" },
  { key: "orders", label: "Đơn hàng", href: "/account/orders" },
];

function NavLinks({ pathname, onDark }: { pathname: string; onDark: boolean }) {
  const session = useSession();
  const items = [
    ...NAV_ITEMS,
    ...(session.user && isAdminUser(session.user.role)
      ? [{ key: "admin", label: "Quản trị", href: "/admin/overview", accent: true }]
      : []),
  ];

  return (
    <>
      {items.map((item) => {
        const active = pathname === item.href;
        const accent = "accent" in item && item.accent;
        return (
          <Link
            key={item.key}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-1.5 whitespace-nowrap text-[14.5px] transition-colors",
              onDark
                ? active
                  ? "font-semibold text-white"
                  : "font-medium text-white/62 hover:text-white"
                : active
                  ? "font-semibold text-ink"
                  : "font-medium text-slate-ink hover:text-ink",
              accent && (onDark ? "text-aqua-2" : "text-brand"),
            )}
          >
            {accent && <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

/**
 * Header công khai.
 * `onDark` dùng cho trang chủ — header nằm đè lên hero tối nên phải trong suốt;
 * các trang còn lại dùng nền trắng dính trên cùng.
 */
export function Header({ onDark = false }: { onDark?: boolean }) {
  const cart = useCart();
  const session = useSession();
  const pathname = usePathname() || "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

  const initials = session.user?.name.split(" ").map((p) => p[0]).slice(0, 2).join("") ?? "";
  const iconBtn = onDark
    ? "border-white/16 bg-white/9 text-white hover:bg-white/16"
    : "border-line bg-surface text-ink shadow-e1 hover:bg-canvas";

  return (
    <header
      className={cn(
        "z-40 w-full",
        onDark ? "absolute inset-x-0 top-0 text-white" : "sticky top-0 border-b border-line bg-surface/95 backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-6 px-6 sm:px-10">
        <Link href="/" className={onDark ? "text-white" : "text-ink"}>
          <Logo />
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-7 md:flex">
          <NavLinks pathname={pathname} onDark={onDark} />
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            aria-label={mobileNavOpen ? "Đóng điều hướng" : "Mở điều hướng"}
            onClick={() => setMobileNavOpen((o) => !o)}
            className={cn("grid h-[38px] w-[38px] place-items-center rounded-[10px] border md:hidden", iconBtn)}
          >
            {mobileNavOpen ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}
          </button>

          <button
            type="button"
            onClick={cart.open}
            aria-label="Giỏ hàng eSIM"
            className={cn("relative grid h-[38px] w-[38px] place-items-center rounded-[10px] border", iconBtn)}
          >
            <ShoppingBag className="h-[18px] w-[18px]" />
            {cart.count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-2 px-1 text-[10px] font-bold text-white">
                {cart.count}
              </span>
            )}
          </button>

          {session.ready && session.user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                className={cn(
                  "flex h-[38px] items-center gap-2.5 rounded-[10px] border px-1.5 pr-2.5 transition-all",
                  iconBtn,
                )}
              >
                <span className="grid h-[26px] w-[26px] place-items-center rounded-lg bg-[linear-gradient(135deg,var(--color-brand-2),var(--color-aqua))] text-[10.5px] font-bold text-white">
                  {initials}
                </span>
                <span className="hidden max-w-[110px] truncate text-[13.5px] font-semibold sm:block">
                  {session.user.name}
                </span>
                <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", menuOpen && "rotate-180")} />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 z-50 mt-2 w-64 rounded-lg border border-line bg-surface p-2 text-ink shadow-e3"
                >
                  <div className="rounded-[11px] bg-canvas p-3">
                    <p className="text-[13px] font-semibold">{session.user.name}</p>
                    <p className="truncate text-[11.5px] text-slate-mute">{session.user.email}</p>
                  </div>
                  <div className="mt-1.5 space-y-0.5 border-t border-line-2 pt-1.5">
                    <Link
                      href={isAdminUser(session.user.role) ? "/admin/overview" : "/account/profile"}
                      className="flex items-center gap-2.5 rounded-[10px] p-2.5 text-[13px] font-semibold text-slate-ink hover:bg-line-2 hover:text-ink"
                    >
                      <UserIcon className="h-3.5 w-3.5" />
                      {isAdminUser(session.user.role) ? "Trang quản trị" : "Tài khoản của tôi"}
                    </Link>
                    <Link
                      href="/account/esims"
                      className="flex items-center gap-2.5 rounded-[10px] p-2.5 text-[13px] font-semibold text-slate-ink hover:bg-line-2 hover:text-ink"
                    >
                      <Wifi className="h-3.5 w-3.5" /> eSIM của tôi
                    </Link>
                    <button
                      type="button"
                      onClick={() => session.logout()}
                      className="flex w-full items-center gap-2.5 rounded-[10px] p-2.5 text-left text-[13px] font-semibold text-[#be123c] hover:bg-[#feecef]"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Đăng xuất
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-[38px] items-center gap-2 rounded-[10px] bg-[linear-gradient(120deg,var(--color-brand),var(--color-brand-2)_60%,var(--color-aqua))] px-4 text-[13.5px] font-semibold text-white shadow-brand"
            >
              <LogIn className="h-4 w-4" /> Đăng nhập
            </Link>
          )}
        </div>
      </div>

      {mobileNavOpen && (
        <nav
          aria-label="Điều hướng di động"
          className={cn(
            "al-scroll flex gap-5 overflow-x-auto px-6 py-3 md:hidden",
            onDark ? "border-t border-white/10 bg-black/25" : "border-t border-line bg-surface",
          )}
        >
          <NavLinks pathname={pathname} onDark={onDark} />
        </nav>
      )}
    </header>
  );
}

/** Chuông thông báo dùng chung header khách + admin. */
export function NotificationBell({ count = 0, onDark = false }: { count?: number; onDark?: boolean }) {
  return (
    <button
      type="button"
      aria-label={`Thông báo${count ? `, ${count} mục chưa đọc` : ""}`}
      className={cn(
        "relative grid h-[38px] w-[38px] place-items-center rounded-[10px] border",
        onDark ? "border-white/16 bg-white/9 text-white" : "border-line bg-surface text-ink shadow-e1",
      )}
    >
      <Bell className="h-[18px] w-[18px]" />
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#f43f5e] px-1 text-[10px] font-bold text-white">
          {count}
        </span>
      )}
    </button>
  );
}
