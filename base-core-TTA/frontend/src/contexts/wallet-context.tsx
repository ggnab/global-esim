"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type WalletValue = {
  balanceVnd: number;
  topUp: (amountVnd: number) => void;
  canAfford: (amountVnd: number) => boolean;
  spend: (amountVnd: number) => boolean;
};

const STORAGE_KEY = "airlink:wallet";
const WalletContext = createContext<WalletValue | null>(null);

const readBalance = (): number => {
  if (typeof window === "undefined") return 0;
  const raw = Number(window.localStorage.getItem(STORAGE_KEY));
  return Number.isFinite(raw) && raw > 0 ? raw : 0;
};

/**
 * Ví điểm — chưa có cổng thanh toán/ví thật ở backend nên nạp tiền và trừ
 * điểm chỉ lưu ở trình duyệt, giống cách giỏ hàng lưu ở cart-context. 1 điểm
 * = 1 VND nên hiển thị thẳng bằng toVnd(), không có tỉ giá quy đổi riêng.
 */
export function WalletProvider({ children }: { children: ReactNode }) {
  const [balanceVnd, setBalanceVnd] = useState(0);

  useEffect(() => {
    setBalanceVnd(readBalance());
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, String(balanceVnd));
  }, [balanceVnd]);

  const value = useMemo<WalletValue>(
    () => ({
      balanceVnd,
      topUp: (amountVnd: number) => {
        if (amountVnd <= 0) return;
        setBalanceVnd((prev) => prev + amountVnd);
      },
      canAfford: (amountVnd: number) => balanceVnd >= amountVnd,
      spend: (amountVnd: number) => {
        if (balanceVnd < amountVnd) return false;
        setBalanceVnd((prev) => prev - amountVnd);
        return true;
      },
    }),
    [balanceVnd],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const value = useContext(WalletContext);
  if (!value) throw new Error("useWallet must be used inside WalletProvider");
  return value;
}
