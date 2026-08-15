"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, Heart, LogOut, MapPin, Receipt, User as UserIcon, Wifi } from "lucide-react";
import { Header } from "./header";
import { Footer } from "./footer";
import { cn } from "@/lib/utils";
import type { User } from "@/types/auth";

const NAV_ITEMS = [
  { key: "profile", label: "Hồ sơ", href: "/account/profile", icon: UserIcon },
  { key: "esims", label: "eSIM của tôi", href: "/account/esims", icon: Wifi },
  { key: "orders", label: "Đơn hàng", href: "/account/orders", icon: Receipt },
  { key: "favorites", label: "Yêu thích", href: "/account/favorites", icon: Heart },
  { key: "addresses", label: "Địa chỉ", href: "/account/addresses", icon: MapPin },
  { key: "payment-methods", label: "Phương thức thanh toán", href: "/account/payment-methods", icon: CreditCard },
];

export function AccountShell({ children, user, onLogout }: { children: ReactNode; user: User; onLogout: () => void }) {
  const pathname = usePathname() || "/account/profile";
  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("");

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header />

      <div className="mx-auto w-full max-w-[1240px] flex-1 px-6 py-7 sm:px-10">
        <div className="grid items-start gap-8 lg:grid-cols-[252px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-[92px]">
            <div className="flex items-center gap-3 rounded-lg border border-line bg-surface p-4 shadow-e1">
              <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-md bg-[linear-gradient(135deg,var(--color-brand-2),var(--color-aqua))] text-sm font-bold text-white">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                <p className="truncate text-xs text-slate-mute">{user.email}</p>
              </div>
            </div>

            <nav
              aria-label="Điều hướng tài khoản"
              className="al-scroll mt-3.5 flex gap-1 overflow-x-auto rounded-lg border border-line bg-surface p-2 shadow-e1 lg:block lg:overflow-visible"
            >
              {NAV_ITEMS.map(({ key, label, href, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={key}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-[42px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-[11px] px-3 text-sm transition-colors",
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
                className="flex h-[42px] w-full shrink-0 items-center gap-2.5 whitespace-nowrap rounded-[11px] px-3 text-left text-sm font-medium text-[#be123c] transition-colors hover:bg-[#feecef]"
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
