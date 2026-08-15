"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/apis/auth.api";
import { tokenStore } from "@/apis/index";
import { isAuthorizationError } from "@/lib/api-errors";
import type { PaginatedResponse, User, UserStatus } from "@/types/auth";

export function useAdminUsers() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<UserStatus | "">("");
  const [result, setResult] = useState<PaginatedResponse<User> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingStatusId, setPendingStatusId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setResult(await authApi.adminListUsers(page, 50, search, status || undefined));
    } catch (reason) {
      if (isAuthorizationError(reason)) {
        tokenStore.clear();
        router.replace("/login?next=%2Fadmin%2Fusers");
        return;
      }
      setError(reason instanceof Error ? reason.message : "Không thể tải danh sách người dùng.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status, router]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateStatus = useCallback(
    async (userId: string, nextStatus: UserStatus) => {
      setPendingStatusId(userId);
      try {
        await authApi.adminUpdateStatus(userId, nextStatus);
        await load();
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Không thể cập nhật trạng thái tài khoản.");
      } finally {
        setPendingStatusId(null);
      }
    },
    [load],
  );

  const search_ = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return {
    result,
    loading,
    error,
    page,
    setPage,
    search,
    setSearch: search_,
    status,
    setStatus,
    pendingStatusId,
    updateStatus,
    reload: load,
  };
}
