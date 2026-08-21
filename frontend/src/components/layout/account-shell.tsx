"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LifeBuoy, LogOut, Receipt, User as UserIcon, Wallet, Wifi } from "lucide-react";
import { Header } from "./header";
import { Footer } from "./footer";
import { useAvatar } from "@/contexts/avatar-context";
import { useWallet } from "@/contexts/wallet-context";
import { toVnd } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { User } from "@/types/auth";

const NAV_ITEMS = [
  { key: "profile", label: "Hồ sơ", href: "/account/profile", icon: UserIcon },
  { key: "payment-methods", label: "Nạp tiền", href: "/account/payment-methods", icon: Wallet },
  { key: "esims", label: "eSIM của tôi", href: "/account/esims", icon: Wifi },
  { key: "orders", label: "Đơn hàng", href: "/account/orders", icon: Receipt },
  { key: "support", label: "Hỗ trợ", href: "/account/support", icon: LifeBuoy },
];

export function AccountShell({ children, user, onLogout }: { children: ReactNode; user: User; onLogout: () => void }) {
  const pathname = usePathname() || "/account/profile";
  const avatar = useAvatar();
  const wallet = useWallet();
  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("");

  // Chỉ có tác dụng dưới lg — từ lg trở lên menu luôn hiện (lg:block ghi đè).
  const [menuOpen, setMenuOpen] = useState(false);
  const current = NAV_ITEMS.find((item) => item.href === pathname) ?? NAV_ITEMS[0];

  // Chọn xong một mục là đổi trang; không đóng lại thì menu che mất nội dung
  // vừa mở. Theo dõi pathname thay vì gắn onClick vào từng Link để nút quay lại
  // của trình duyệt cũng đóng menu.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header />

      <div className="mx-auto w-full max-w-[1240px] flex-1 px-6 py-7 sm:px-10">
        <div className="grid items-start gap-8 lg:grid-cols-[252px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-[92px]">
            <div className="rounded-lg border border-line bg-surface p-4 shadow-e1">
              <div className="flex items-center gap-3">
                <span className="grid h-[42px] w-[42px] shrink-0 place-items-center overflow-hidden rounded-md bg-[linear-gradient(135deg,var(--color-brand-2),var(--color-aqua))] text-sm font-bold text-white">
                  {avatar.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatar.avatarUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    initials
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                  <p className="truncate text-xs text-slate-mute">{user.email}</p>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-between border-t border-line-2 pt-3">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-mute">
                  <Wallet className="h-3.5 w-3.5" aria-hidden="true" /> Số dư
                </span>
                <Link href="/account/payment-methods" className="al-tabular text-sm font-bold text-brand hover:underline">
                  {toVnd(wallet.balanceVnd)}
                </Link>
              </div>
            </div>

            {/* Điện thoại: một nút thả xuống mang tên trang hiện tại. Trước đây
                là hàng chip cuộn ngang — các mục nằm ngoài mép phải gần như
                không ai thấy, và không có dấu hiệu nào báo là cuộn được. */}
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-expanded={menuOpen}
              aria-controls="account-nav"
              className="mt-3.5 flex w-full items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink shadow-e1 transition-colors hover:border-brand-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <current.icon className="h-[18px] w-[18px] shrink-0 text-brand" aria-hidden="true" />
                <span className="truncate">{current.label}</span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn("h-4 w-4 shrink-0 text-slate-mute transition-transform", menuOpen && "rotate-180")}
              />
            </button>

            <nav
              id="account-nav"
              aria-label="Điều hướng tài khoản"
              className={cn(
                "mt-2 rounded-lg border border-line bg-surface p-2 shadow-e1 lg:mt-3.5 lg:block",
                !menuOpen && "hidden",
              )}
            >
              {NAV_ITEMS.map(({ key, label, href, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={key}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-[42px] items-center gap-2.5 rounded-[11px] px-3 text-sm transition-colors",
                      active
                        ? "bg-[linear-gradient(100deg,#eef0fe,#e8f8fb)] font-semibold text-brand"
                        : "font-medium text-slate-ink hover:bg-line-2 hover:text-ink",
                    )}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    {label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={onLogout}
                className="flex h-[42px] w-full items-center gap-2.5 rounded-[11px] px-3 text-left text-sm font-medium text-[#be123c] transition-colors hover:bg-[#feecef]"
              >
                <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" /> Đăng xuất
              </button>
            </nav>

            <div className="mt-3.5 hidden rounded-lg bg-[linear-gradient(150deg,#0f172a,#1e1b4b)] p-5 text-white lg:block">
              <p className="text-[13.5px] font-semibold">Sắp hết data?</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/60">
                Nạp thêm cho eSIM đang dùng, không cần quét lại mã QR.
              </p>
              <Link
                href="/account/esims"
                className="mt-3 inline-flex h-[34px] w-full items-center justify-center rounded-[9px] bg-white text-[13px] font-semibold text-ink"
              >
                Nạp thêm data
              </Link>
            </div>
          </aside>

          <main className="min-w-0">{children}</main>
        </div>
      </div>

      <Footer />
    </div>
  );
}
