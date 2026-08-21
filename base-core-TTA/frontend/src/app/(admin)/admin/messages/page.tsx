"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, MessageCircle, RotateCcw } from "lucide-react";
import { supportRequestsApi } from "@/apis/support-requests.api";
import { useAdminSupportListSocket } from "@/hooks/use-admin-support-list-socket";
import { useNewMessageFlags } from "@/hooks/use-new-message-flags";
import { useSupportThreadSocket } from "@/hooks/use-support-thread-socket";
import { SupportChat } from "@/components/features/support-chat";
import { Button, Eyebrow, SearchInput, Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { PaginatedResponse } from "@/types/auth";
import type { SupportRequest, SupportRequestStatus } from "@/types/support";

const STATUS_LABEL: Record<SupportRequestStatus, string> = { open: "Đang xử lý", resolved: "Đã giải quyết" };
const STATUS_DOT: Record<SupportRequestStatus, string> = { open: "bg-[#f59e0b]", resolved: "bg-[#10b981]" };

const PAGE_SIZE = 50;

const fmtRowTime = (iso: string) => {
  const date = new Date(iso);
  const today = new Date();
  const sameDay = date.toDateString() === today.toDateString();
  return sameDay
    ? date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
};

/**
 * Hỏi đáp chung mở từ khung chat nổi ở mọi trang — không gắn đơn hàng nào,
 * tách riêng khỏi "Yêu cầu hỗ trợ" (luôn gắn một đơn cụ thể).
 *
 * Bố cục 2 cột kiểu Zalo PC: danh sách hội thoại luôn hiện bên trái, bấm vào
 * một dòng chỉ đổi state chọn — không điều hướng sang trang khác — nên
 * khung chat bên phải cập nhật ngay, danh sách vẫn nguyên vị trí cuộn.
 */
export default function AdminMessagesPage() {
  const [result, setResult] = useState<PaginatedResponse<SupportRequest> | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedThread, setSelectedThread] = useState<SupportRequest | null>(null);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);

  useEffect(() => {
    supportRequestsApi
      .adminList(1, PAGE_SIZE, undefined, "general")
      .then(setResult)
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Không thể tải danh sách tin nhắn."));
  }, [refreshTick]);

  // Có tin nhắn mới ở bất kỳ luồng nào thì tải lại ngay danh sách đang xem —
  // khỏi phải tự bấm vào từng dòng mới biết có gì mới.
  useAdminSupportListSocket("general", () => setRefreshTick((t) => t + 1));

  const { newIds, markSeen } = useNewMessageFlags(result?.items ?? null);

  const items = useMemo(() => {
    const all = result?.items ?? null;
    if (!all) return null;
    const q = search.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (r) => r.userId.toLowerCase().includes(q) || r.messages.some((m) => m.body.toLowerCase().includes(q)),
    );
  }, [result, search]);

  useEffect(() => {
    if (!selectedId) {
      setSelectedThread(null);
      return;
    }
    setLoadingThread(true);
    supportRequestsApi
      .adminGet(selectedId)
      .then(setSelectedThread)
      .catch(() => setSelectedThread(null))
      .finally(() => setLoadingThread(false));
  }, [selectedId]);

  // Khách nhắn thêm trong lúc đang mở đúng hội thoại đó thì thấy ngay,
  // khỏi cần bấm ra rồi bấm lại.
  useSupportThreadSocket(selectedId, setSelectedThread);

  const selectRow = (id: string) => {
    setSelectedId(id);
    markSeen(id);
  };

  const send = async (body: string) => {
    if (!selectedId) return;
    setSending(true);
    try {
      setSelectedThread(await supportRequestsApi.adminAddMessage(selectedId, body));
    } finally {
      setSending(false);
    }
  };

  const toggleStatus = async () => {
    if (!selectedId || !selectedThread) return;
    setTogglingStatus(true);
    try {
      setSelectedThread(await supportRequestsApi.adminSetStatus(selectedId, selectedThread.status === "open" ? "resolved" : "open"));
    } finally {
      setTogglingStatus(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-140px)] flex-col">
      <div className="mb-4 shrink-0">
        <Eyebrow>Hỗ trợ khách hàng</Eyebrow>
        <h1 className="mt-1 text-2xl font-bold text-ink">Tin nhắn</h1>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden rounded-xl border border-line bg-surface shadow-e1">
        {/* ===== Cột trái: danh sách hội thoại ===== */}
        <div className="flex w-[320px] shrink-0 flex-col border-r border-line-2">
          <div className="shrink-0 border-b border-line-2 p-3">
            <SearchInput
              placeholder="Tìm theo mã khách hoặc nội dung…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Tìm tin nhắn"
            />
          </div>

          <div className="al-scroll min-h-0 flex-1 overflow-y-auto">
            {error && (
              <div role="alert" className="m-3 rounded-xl border border-[#fbd5dc] bg-[#feecef] p-3 text-xs text-[#9f1239]">
                {error}
              </div>
            )}

            {items === null && !error && (
              <div className="flex justify-center py-16">
                <Spinner size={24} />
              </div>
            )}

            {items && items.length === 0 && (
              <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
                <MessageCircle className="h-6 w-6 text-slate-mute" aria-hidden="true" />
                <p className="text-[12.5px] text-slate-mute">Chưa có tin nhắn nào phù hợp.</p>
              </div>
            )}

            {items?.map((r) => {
              const last = r.messages[r.messages.length - 1];
              const isNew = newIds.has(r.id);
              const active = selectedId === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectRow(r.id)}
                  className={cn(
                    "flex w-full items-start gap-2.5 border-b border-line-2/60 px-3 py-2.5 text-left transition-colors",
                    active ? "bg-[#eef0fe]" : isNew ? "bg-[#fff5f6] hover:bg-[#ffeaec]" : "hover:bg-line-2",
                  )}
                >
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#6366f1,#22d3ee)] text-[11px] font-bold text-white">
                    {r.userId.slice(0, 2).toUpperCase()}
                    {isNew && (
                      <span
                        aria-hidden="true"
                        className="al-fab-pulse absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#f43f5e]"
                      />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className={cn("truncate font-mono text-[13px]", isNew ? "font-bold text-ink" : "font-semibold text-ink")}>
                        Khách {r.userId.slice(-8)}
                      </p>
                      <span className="al-tabular shrink-0 text-[11px] text-slate-mute">{fmtRowTime(r.updatedAt)}</span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className={cn("truncate text-[12px]", isNew ? "font-semibold text-ink" : "text-slate-mute")}>
                        {last ? (
                          <>
                            <span className="font-medium">{last.senderName}:</span> {last.body}
                          </>
                        ) : (
                          "Chưa có tin nhắn"
                        )}
                      </p>
                      <span
                        aria-hidden="true"
                        className={cn("h-1.5 w-1.5 shrink-0 rounded-full", STATUS_DOT[r.status])}
                        title={STATUS_LABEL[r.status]}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ===== Cột phải: khung chat của hội thoại đang chọn ===== */}
        <div className="flex min-w-0 flex-1 flex-col bg-canvas">
          {!selectedId ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-[#eef0fe] text-brand">
                <MessageCircle className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[14px] font-bold text-ink">Chọn một hội thoại</p>
                <p className="mt-1 text-[12.5px] text-slate-mute">Chọn một khách ở danh sách bên trái để xem tin nhắn.</p>
              </div>
            </div>
          ) : loadingThread && !selectedThread ? (
            <div className="flex flex-1 items-center justify-center">
              <Spinner size={28} />
            </div>
          ) : selectedThread ? (
            <>
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line-2 bg-surface p-4">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#6366f1,#22d3ee)] text-[10.5px] font-bold text-white">
                    {selectedThread.userId.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[13px] font-bold text-ink">Khách {selectedThread.userId.slice(-8)}</p>
                    <p className="flex items-center gap-1.5 text-[11.5px] text-slate-mute">
                      <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", STATUS_DOT[selectedThread.status])} />
                      {STATUS_LABEL[selectedThread.status]}
                    </p>
                  </div>
                </div>
                <Button type="button" variant="outline" size="sm" disabled={togglingStatus} onClick={toggleStatus}>
                  {togglingStatus ? (
                    <Spinner size={14} />
                  ) : selectedThread.status === "open" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {selectedThread.status === "open" ? "Đã giải quyết" : "Mở lại"}
                </Button>
              </div>
              <SupportChat messages={selectedThread.messages} viewerRole="admin" onSend={send} sending={sending} />
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center px-6 text-center text-[13px] text-slate-mute">
              Không tải được hội thoại này.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
