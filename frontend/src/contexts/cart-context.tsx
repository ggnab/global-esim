"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { SimPlan } from "@/types/sim-plan";

export type CartItem = {
  simPlanId: string;
  title: string;
  country: string;
  flag: string;
  priceVnd: number;
  dataAmount?: string;
  validityDays: number;
  quantity: number;
};

export type CartValue = {
  items: CartItem[];
  count: number;
  totalVnd: number;
  addItem: (plan: SimPlan, options?: { openDrawer?: boolean }) => void;
  updateQuantity: (simPlanId: string, quantity: number) => void;
  removeItem: (simPlanId: string) => void;
  clear: () => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

const STORAGE_KEY = "airlink:cart";
const CartContext = createContext<CartValue | null>(null);

const readCart = (): CartItem[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setItems(readCart());
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartValue>(() => {
    // openDrawer: "Mua ngay" bật ngăn kéo để đi thẳng tới thanh toán; "Thêm vào
    // giỏ hàng" thì không, khách còn đang chọn tiếp. Mặc định true để mọi nơi
    // gọi cũ giữ nguyên hành vi.
    const addItem = (plan: SimPlan, { openDrawer = true }: { openDrawer?: boolean } = {}) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.simPlanId === plan.id);
        if (existing) {
          return prev.map((i) => (i.simPlanId === plan.id ? { ...i, quantity: i.quantity + 1 } : i));
        }
        return [
          ...prev,
          {
            simPlanId: plan.id,
            title: plan.title,
            country: plan.country,
            flag: plan.flag,
            priceVnd: plan.priceVnd,
            dataAmount: plan.dataAmount,
            validityDays: plan.validityDays,
            quantity: 1,
          },
        ];
      });
      if (openDrawer) setIsOpen(true);
    };

    const updateQuantity = (simPlanId: string, quantity: number) => {
      if (quantity <= 0) {
        setItems((prev) => prev.filter((i) => i.simPlanId !== simPlanId));
        return;
      }
      setItems((prev) => prev.map((i) => (i.simPlanId === simPlanId ? { ...i, quantity } : i)));
    };

    const removeItem = (simPlanId: string) => setItems((prev) => prev.filter((i) => i.simPlanId !== simPlanId));
    const clear = () => setItems([]);

    return {
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      totalVnd: items.reduce((sum, i) => sum + i.priceVnd * i.quantity, 0),
      addItem,
      updateQuantity,
      removeItem,
      clear,
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
    };
  }, [items, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}

/** addItem cộng +1 mỗi lần gọi (xem trên) — thêm nhiều đơn vị một lúc thì gọi
 *  lặp lại. Dùng chung cho modal chi tiết gói và trang sản phẩm đầy đủ. */
export const addManyToCart = (cart: CartValue, plan: SimPlan, quantity: number, openDrawer: boolean) => {
  for (let i = 0; i < quantity; i += 1) cart.addItem(plan, { openDrawer });
};
