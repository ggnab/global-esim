"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, LogIn, LogOut, Menu, ShieldCheck, ShoppingCart, User as UserIcon, Wallet, Wifi, X } from "lucide-react";
import { Logo } from "./logo";
import { useSession } from "@/contexts/session-context";
import { useAvatar } from "@/contexts/avatar-context";
import { useCart } from "@/contexts/cart-context";
import { useWallet } from "@/contexts/wallet-context";
import { useScrolledPast } from "@/hooks/use-scrolled-past";
import { isAdminUser } from "@/services/role.service";
import { toVnd } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Ngưỡng đổi từ trong suốt sang nền đặc — chỉ cần nhích khỏi đỉnh trang là
 *  đủ, không đợi cuộn hết hero. */
const HEADER_SOLID_AFTER_PX = 24;

const NAV_ITEMS = [
  { key: "catalog", label: "Gói eSIM", href: "/" },
  { key: "esims", label: "eSIM của tôi", href: "/account/esims" },
  { key: "device-check", label: "Kiểm tra thiết bị", href: "/device-check" },
  { key: "connection-guide", label: "Hướng dẫn kết nối", href: "/connection-guide" },
];

function NavLinks({
  pathname,
  onDark,
  onNavigate,
}: {
  pathname: string;
  onDark: boolean;
  /** Chỉ truyền ở bảng di động: chọn xong phải đóng bảng, không thì nó che
   *  mất nội dung của chính trang vừa mở. */
  onNavigate?: () => void;
}) {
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
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-1.5 whitespace-nowrap text-[14.5px] transition-colors",
              // Chỉ ở bảng di động: biến mỗi mục thành một hàng cao 44px cho dễ
              // chạm, thay vì dòng chữ trần sát nhau.
              onNavigate && "rounded-[10px] px-3 py-2.5",
              onNavigate && (onDark ? "hover:bg-white/10" : "hover:bg-line-2"),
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
 * `onDark` dùng cho trang chủ — header đè lên hero tối nên trong suốt lúc đầu.
 * Vẫn `sticky` (không phải `absolute`) và tự chuyển sang nền đặc khi cuộn, để
 * theo người dùng xuống trang thay vì biến mất cùng hero. Các trang còn lại
 * luôn dùng nền trắng dính trên cùng.
 */
export function Header({ onDark = false }: { onDark?: boolean }) {
  const session = useSession();
  const cart = useCart();
  const avatar = useAvatar();
  const wallet = useWallet();
  const pathname = usePathname() || "/";
  const scrolled = useScrolledPast(HEADER_SOLID_AFTER_PX);
  const dark = onDark && !scrolled;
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
  const iconBtn = dark
    ? "border-white/16 bg-white/9 text-white hover:bg-white/16"
    : "border-line bg-surface text-ink shadow-e1 hover:bg-canvas";

  return (
    <header
      className={cn(
        "z-40 w-full transition-colors duration-200",
        // fixed (không sticky) khi đè lên hero: sticky bị kẹp bởi
        // overflow-hidden của section hero, ra khỏi section là header biến
        // mất theo — fixed thoát khỏi kẹp đó, luôn bám đỉnh khung nhìn.
        onDark ? "fixed inset-x-0 top-0" : "sticky top-0",
        dark ? "text-white" : "border-b border-line bg-surface/95 backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-6 px-6 sm:px-10">
        <Link href="/" className={dark ? "text-white" : "text-ink"}>
          <Logo />
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-7 md:flex">
          <NavLinks pathname={pathname} onDark={dark} />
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

          <Link
            href="/cart"
            aria-label={cart.count > 0 ? `Xem giỏ hàng, đang có ${cart.count} gói` : "Xem giỏ hàng, đang trống"}
            className={cn("relative grid h-[38px] w-[38px] place-items-center rounded-[10px] border", iconBtn)}
          >
            <ShoppingCart className="h-[18px] w-[18px]" aria-hidden="true" />
            {cart.count > 0 && (
              <span
                aria-hidden="true"
                className="al-tabular absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#f43f5e] px-1 text-[10px] font-bold text-white"
              >
                {cart.count}
              </span>
            )}
          </Link>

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
                <span className="grid h-[26px] w-[26px] shrink-0 place-items-center overflow-hidden rounded-lg bg-[linear-gradient(135deg,var(--color-brand-2),var(--color-aqua))] text-[10.5px] font-bold text-white">
                  {avatar.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatar.avatarUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    initials
                  )}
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
                    <Link
                      href="/account/payment-methods"
                      className="mt-2 flex items-center justify-between border-t border-line-2 pt-2"
                    >
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-mute">
                        <Wallet className="h-3.5 w-3.5" aria-hidden="true" /> Số dư
                      </span>
                      <span className="al-tabular text-[12.5px] font-bold text-brand hover:underline">
                        {toVnd(wallet.balanceVnd)}
                      </span>
                    </Link>
                  </div>
                  <div className="mt-1.5 space-y-0.5 border-t border-line-2 pt-1.5">
                    <Link
                      href={isAdminUser(session.user.role) ? "/admin/overview" : "/account/profile"}
                      className="flex items-center gap-2.5 rounded-[10px] p-2.5 text-[13px] font-semibold text-slate-ink hover:bg-line-2 hover:text-ink"
                    >
                      {isAdminUser(session.user.role) ? (
                        <ShieldCheck className="h-3.5 w-3.5" />
                      ) : (
                        <UserIcon className="h-3.5 w-3.5" />
                      )}
                      {isAdminUser(session.user.role) ? "Trang quản trị" : "Tài khoản của tôi"}
                    </Link>

                    {/* Admin thấy "Hồ sơ", khách thấy "eSIM của tôi".
                        Với khách thì mục đầu đã trỏ sang /account/profile rồi,
                        thêm "Hồ sơ" nữa là hai dòng cùng một đích. */}
                    {isAdminUser(session.user.role) ? (
                      <Link
                        href="/account/profile"
                        className="flex items-center gap-2.5 rounded-[10px] p-2.5 text-[13px] font-semibold text-slate-ink hover:bg-line-2 hover:text-ink"
                      >
                        <UserIcon className="h-3.5 w-3.5" /> Hồ sơ
                      </Link>
                    ) : (
                      <Link
                        href="/account/esims"
                        className="flex items-center gap-2.5 rounded-[10px] p-2.5 text-[13px] font-semibold text-slate-ink hover:bg-line-2 hover:text-ink"
                      >
                        <Wifi className="h-3.5 w-3.5" /> eSIM của tôi
                      </Link>
                    )}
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
          // Header còn trong suốt (đè lên hero) thì bảng này cũng ĐÈ lên hero.
          // Nền phải đục hẳn: bg-black/25 cũ chỉ mờ 25%, tiêu đề hero xuyên
          // thẳng qua và chữ chồng lên nhau không đọc được.
          // Xếp dọc thay vì cuộn ngang — màn hình hẹp không đủ chỗ cho 4 mục
          // nằm hàng, mà cuộn ngang thì không có dấu hiệu nào báo còn mục nữa.
          className={cn(
            "flex flex-col gap-1 px-4 pb-4 pt-2 md:hidden",
            dark
              ? "border-t border-white/10 bg-[#0a0f22]/95 backdrop-blur-md"
              : "border-t border-line bg-surface shadow-e2",
          )}
        >
          <NavLinks pathname={pathname} onDark={dark} onNavigate={() => setMobileNavOpen(false)} />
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
