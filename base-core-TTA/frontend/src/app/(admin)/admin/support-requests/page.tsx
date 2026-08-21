"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LifeBuoy, MessageCircle } from "lucide-react";
import { supportRequestsApi } from "@/apis/support-requests.api";
import { useAdminSupportListSocket } from "@/hooks/use-admin-support-list-socket";
import { useNewMessageFlags } from "@/hooks/use-new-message-flags";
import { Badge, BadgeDot, Eyebrow, SearchInput, Spinner } from "@/components/ui";
import { getPageNumbers } from "@/lib/pagination";
import { cn } from "@/lib/utils";
import type { PaginatedResponse } from "@/types/auth";
import type { SupportRequest, SupportRequestStatus } from "@/types/support";

const STATUS_LABEL: Record<SupportRequestStatus, string> = { open: "Đang xử lý", resolved: "Đã giải quyết" };
const STATUS_VARIANT: Record<SupportRequestStatus, "warning" | "success"> = { open: "warning", resolved: "success" };

type StatusFilter = "" | SupportRequestStatus;

const PAGE_SIZE = 20;

const fmtDate = (iso: string) => new Date(iso).toLocaleString("vi-VN");

export default function AdminSupportRequestsPage() {
  const [result, setResult] = useState<PaginatedResponse<SupportRequest> | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<StatusFilter>("");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    supportRequestsApi
      .adminList(page, PAGE_SIZE, status || undefined, "order")
      .then(setResult)
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Không thể tải danh sách yêu cầu hỗ trợ."));
  }, [status, page, refreshTick]);

  // Có yêu cầu mới hoặc khách/admin nhắn thêm ở bất kỳ đơn nào thì tải lại
  // ngay trang đang xem — khỏi phải tự bấm vào từng dòng mới biết có gì mới.
  useAdminSupportListSocket("order", () => setRefreshTick((t) => t + 1));

  const pagination = result?.pagination;
  const { newIds, markSeen } = useNewMessageFlags(result?.items ?? null);

  // Tìm theo mã đơn, mã khách hoặc nội dung tin nhắn — chỉ lọc trong trang
  // đang xem (API chưa hỗ trợ tìm kiếm), cùng cách trang Đơn hàng đang làm.
  const items = useMemo(() => {
    const all = result?.items ?? null;
    if (!all) return null;
    const q = search.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (r) =>
        (r.orderId ?? "").toLowerCase().includes(q) ||
        r.userId.toLowerCase().includes(q) ||
        r.messages.some((m) => m.body.toLowerCase().includes(q)),
    );
  }, [result, search]);

  // Trang này giờ chỉ nhận yêu cầu gắn đơn hàng (scope=order) nên orderId
  // luôn có — nhưng vẫn để `??` phòng dữ liệu cũ trước khi tách trang.

  const segments: { id: StatusFilter; label: string }[] = [
    { id: "", label: "Tất cả" },
    { id: "open", label: "Đang xử lý" },
    { id: "resolved", label: "Đã giải quyết" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <Eyebrow>Hỗ trợ khách hàng</Eyebrow>
        <h1 className="mt-1 text-2xl font-bold text-ink">Đơn yêu cầu hỗ trợ</h1>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-[12px] border border-line bg-surface p-1 shadow-e1">
          {segments.map((seg) => {
            const active = status === seg.id;
            return (
              <button
                key={seg.id || "all"}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStatus(seg.id);
                  setPage(1);
                }}
                className={cn(
                  "flex h-8 items-center gap-1.5 rounded-[9px] px-3 text-[13px] font-semibold transition-colors",
                  active ? "bg-ink text-white" : "text-slate-ink hover:bg-line-2",
                )}
              >
                {seg.label}
              </button>
            );
          })}
        </div>
        <div className="w-full sm:w-[280px]">
          <SearchInput
            placeholder="Tìm theo mã đơn, mã khách hoặc nội dung…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Tìm yêu cầu hỗ trợ"
          />
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-[#fbd5dc] bg-[#feecef] p-3 text-xs text-[#9f1239]">
          {error}
        </div>
      )}

      {items === null && !error && (
        <div className="flex justify-center py-16">
          <Spinner size={28} />
        </div>
      )}

      {items && items.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-line bg-surface py-14 text-center shadow-e1">
          <LifeBuoy className="h-6 w-6 text-slate-mute" aria-hidden="true" />
          <p className="text-[13px] text-slate-mute">Chưa có yêu cầu hỗ trợ nào phù hợp.</p>
        </div>
      )}

      {items && items.length > 0 && (
        <div className="space-y-3">
          {items.map((r) => {
            const last = r.messages[r.messages.length - 1];
            const isNew = newIds.has(r.id);
            return (
              <Link
                key={r.id}
                href={`/admin/support-requests/${r.id}`}
                onClick={() => markSeen(r.id)}
                className={cn(
                  "block rounded-lg border bg-surface p-4 shadow-e1 transition-colors hover:border-brand-3",
                  isNew ? "border-[#f43f5e]/40 bg-[#fff5f6]" : "border-line",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#6366f1,#22d3ee)] text-[10px] font-bold text-white">
                      {r.userId.slice(0, 2).toUpperCase()}
                      {isNew && (
                        <span
                          aria-hidden="true"
                          className="al-fab-pulse absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#f43f5e]"
                        />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-semibold text-ink">
                        {r.orderId ? <span className="font-mono">Đơn #{r.orderId.slice(-8)}</span> : "Trò chuyện chung"}
                      </p>
                      <p className="truncate font-mono text-[11px] text-slate-mute">Khách {r.userId.slice(-8)}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    {isNew && <Badge variant="danger">Mới</Badge>}
                    <span className="al-tabular flex items-center gap-1 text-[11.5px] text-slate-mute">
                      <MessageCircle className="h-3 w-3" aria-hidden="true" /> {r.messages.length}
                    </span>
                    <Badge variant={STATUS_VARIANT[r.status]}>
                      <BadgeDot /> {STATUS_LABEL[r.status]}
                    </Badge>
                    <span className="text-[11.5px] text-slate-mute">{fmtDate(r.updatedAt)}</span>
                  </div>
                </div>
                {last && (
                  <p className="mt-2.5 truncate text-[13px] text-ink">
                    <span className="font-semibold">{last.senderName}:</span> {last.body}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3.5 text-[13px] shadow-e1">
          <p className="al-tabular text-slate-mute">
            Trang {pagination.page} / {pagination.totalPages} ({pagination.total} yêu cầu)
          </p>
          <div className="flex items-center gap-1.5">
            {getPageNumbers(pagination.page, pagination.totalPages).map((p, i) =>
              p === "…" ? (
                <span key={`ellipsis-${i}`} className="px-1 text-slate-mute">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  aria-current={p === pagination.page ? "page" : undefined}
                  onClick={() => setPage(p)}
                  className={cn(
                    "al-tabular h-[30px] w-[30px] rounded-[9px] border border-line text-[12.5px] font-semibold transition-colors",
                    p === pagination.page ? "border-ink bg-ink text-white" : "bg-surface text-slate-ink hover:bg-line-2",
                  )}
                >
                  {p}
                </button>
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}
