"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useSession } from "./session-context";

export type WalletValue = {
  balanceVnd: number;
  topUp: (amountVnd: number) => void;
  canAfford: (amountVnd: number) => boolean;
  spend: (amountVnd: number) => boolean;
};

const STORAGE_PREFIX = "airlink:wallet:";
const WalletContext = createContext<WalletValue | null>(null);

const readBalance = (userId: string | null): number => {
  if (!userId || typeof window === "undefined") return 0;
  const raw = Number(window.localStorage.getItem(STORAGE_PREFIX + userId));
  return Number.isFinite(raw) && raw > 0 ? raw : 0;
};

/**
 * Ví điểm — chưa có cổng thanh toán/ví thật ở backend nên nạp tiền và trừ
 * điểm chỉ lưu ở trình duyệt, giống cách ảnh đại diện lưu ở avatar-context.
 * Khoá theo `userId` (không phải 1 khoá chung cho cả trình duyệt) — mỗi tài
 * khoản mặc định 0đ, đổi tài khoản trên cùng máy không bị lẫn số dư của
 * người dùng trước đó. 1 điểm = 1 VND nên hiển thị thẳng bằng toVnd(), không
 * có tỉ giá quy đổi riêng.
 */
export function WalletProvider({ children }: { children: ReactNode }) {
  const session = useSession();
  const userId = session.user?.id ?? null;
  const [balanceVnd, setBalanceVnd] = useState(0);

  useEffect(() => {
    setBalanceVnd(readBalance(userId));
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    window.localStorage.setItem(STORAGE_PREFIX + userId, String(balanceVnd));
  }, [userId, balanceVnd]);

  const value = useMemo<WalletValue>(
    () => ({
      balanceVnd,
      topUp: (amountVnd: number) => {
        if (amountVnd <= 0 || !userId) return;
        setBalanceVnd((prev) => prev + amountVnd);
      },
      canAfford: (amountVnd: number) => balanceVnd >= amountVnd,
      spend: (amountVnd: number) => {
        if (!userId || balanceVnd < amountVnd) return false;
        setBalanceVnd((prev) => prev - amountVnd);
        return true;
      },
    }),
    [balanceVnd, userId],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const value = useContext(WalletContext);
  if (!value) throw new Error("useWallet must be used inside WalletProvider");
  return value;
}
