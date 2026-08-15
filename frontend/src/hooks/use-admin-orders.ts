"use client";

import { useCallback, useEffect, useState } from "react";
import { ordersApi } from "@/apis/orders.api";
import type { Order, OrderStatus } from "@/types/order";
import type { PaginatedResponse } from "@/types/auth";

export function useAdminOrders() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [result, setResult] = useState<PaginatedResponse<Order> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setResult(await ordersApi.adminList(page, 20, status || undefined));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể tải danh sách đơn hàng.");
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const confirmPayment = useCallback(
    async (orderId: string) => {
      setPendingId(orderId);
      try {
        await ordersApi.adminConfirmPayment(orderId);
        await load();
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Không thể xác nhận thanh toán.");
      } finally {
        setPendingId(null);
      }
    },
    [load],
  );

  const cancelOrder = useCallback(
    async (orderId: string) => {
      setPendingId(orderId);
      try {
        await ordersApi.adminCancel(orderId);
        await load();
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Không thể huỷ đơn hàng.");
      } finally {
        setPendingId(null);
      }
    },
    [load],
  );

  return { result, loading, error, page, setPage, status, setStatus, pendingId, confirmPayment, cancelOrder, reload: load };
}
