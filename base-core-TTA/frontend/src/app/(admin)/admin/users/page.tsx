"use client";

import { useState } from "react";
import { ShieldPlus } from "lucide-react";
import { useAdminUsers } from "@/hooks/use-admin-users";
import { useSession } from "@/contexts/session-context";
import { roleLabel, statusActionLabel, statusLabel } from "@/services/role.service";
import { cn } from "@/lib/utils";
import {
  Badge,
  BadgeDot,
  Button,
  Card,
  CardContent,
  CardTitle,
  Input,
  Select,
  Spinner,
  Table,
  TableEmpty,
  TableWrap,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "@/components/ui";
import { CreateAdminModal } from "@/components/features/create-admin-modal";
import type { User, UserStatus } from "@/types/auth";

const STATUS_OPTIONS: UserStatus[] = ["active", "locked", "disabled"];
const ADMIN_ROLES = ["admin", "super_admin"];

const STATUS_VARIANT: Record<UserStatus, "success" | "warning" | "danger"> = {
  active: "success",
  locked: "warning",
  disabled: "danger",
};

/** Sinh danh sách nút trang, rút gọn bằng "…" khi có nhiều trang. */
function getPageNumbers(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const keep = new Set([1, 2, total - 1, total, current - 1, current, current + 1]);
  const sorted = [...keep].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev && p - prev > 1) out.push("…");
    out.push(p);
    prev = p;
  }
  return out;
}

function AccountTable({
  title,
  accounts,
  currentUserId,
  pendingStatusId,
  onUpdateStatus,
  emptyLabel,
}: {
  title: string;
  accounts: User[];
  currentUserId?: string;
  pendingStatusId: string | null;
  onUpdateStatus: (userId: string, status: UserStatus) => void;
  emptyLabel: string;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line-2 p-5">
        <CardTitle>
          {title} ({accounts.length})
        </CardTitle>
      </div>
      <TableWrap>
        <Table>
          <caption className="sr-only">{title}: tên, email, vai trò, trạng thái và hành động đổi trạng thái</caption>
          <THead>
            <TR>
              <TH>Người dùng</TH>
              <TH>Vai trò</TH>
              <TH>Trạng thái</TH>
              <TH>Hành động</TH>
            </TR>
          </THead>
          <TBody>
            {accounts.length === 0 && <TableEmpty colSpan={4}>{emptyLabel}</TableEmpty>}
            {accounts.map((user) => {
              const isSelf = user.id === currentUserId;
              return (
                <TR key={user.id}>
                  <TD>
                    <p className="truncate text-[13px] font-semibold text-ink">
                      {user.name} {isSelf && <span className="font-normal text-slate-mute">(bạn)</span>}
                    </p>
                    <p className="truncate font-mono text-[11.5px] text-slate-mute">{user.email}</p>
                  </TD>
                  <TD>
                    <Badge variant={ADMIN_ROLES.includes(user.role) ? "brand" : "default"}>{roleLabel(user.role)}</Badge>
                  </TD>
                  <TD>
                    <Badge variant={STATUS_VARIANT[user.status]}>
                      <BadgeDot /> {statusLabel(user.status)}
                    </Badge>
                  </TD>
                  <TD>
                    {!isSelf && (
                      <div className="flex flex-wrap gap-1.5">
                        {STATUS_OPTIONS.filter((option) => option !== user.status).map((option) => (
                          <button
                            key={option}
                            type="button"
                            disabled={pendingStatusId === user.id}
                            onClick={() => onUpdateStatus(user.id, option)}
                            className="rounded-[9px] border border-line px-2.5 py-1 text-[11.5px] font-semibold text-slate-ink transition-colors hover:bg-line-2 hover:text-ink disabled:opacity-50"
                          >
                            {statusActionLabel(option)}
                          </button>
                        ))}
                      </div>
                    )}
                  </TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
      </TableWrap>
    </Card>
  );
}

export default function AdminUsersPage() {
  const { result, loading, error, page, setPage, setSearch, status, setStatus, pendingStatusId, updateStatus, reload } = useAdminUsers();
  const session = useSession();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const admins = result?.items.filter((u) => ADMIN_ROLES.includes(u.role)) ?? [];
  const customers = result?.items.filter((u) => !ADMIN_ROLES.includes(u.role)) ?? [];
  const pagination = result?.pagination;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[25px] font-extrabold text-ink">Người dùng</h1>
          <p className="mt-1.5 text-sm text-slate-ink">Quản lý trạng thái tài khoản, tách riêng người dùng và quản trị viên.</p>
        </div>
        <Button variant="brand" onClick={() => setShowCreateModal(true)}>
          <ShieldPlus className="h-4 w-4" aria-hidden="true" /> Tạo admin
        </Button>
      </div>

      <Card>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              void reload();
            }}
            className="flex flex-wrap gap-2.5"
          >
            <div className="min-w-[220px] flex-1">
              <label htmlFor="user-search" className="sr-only">
                Tìm theo tên hoặc email
              </label>
              <Input id="user-search" type="search" placeholder="Tìm theo tên hoặc email" onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="w-auto">
              <label htmlFor="user-status" className="sr-only">
                Lọc theo trạng thái
              </label>
              <Select
                id="user-status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as UserStatus | "");
                  setPage(1);
                }}
                className="w-auto"
              >
                <option value="">Tất cả trạng thái</option>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {statusLabel(option)}
                  </option>
                ))}
              </Select>
            </div>
            <Button type="submit" variant="outline">
              Tìm kiếm
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <div role="alert" className="rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
          {error}
        </div>
      )}
      {loading && !result && (
        <div className="flex justify-center py-8">
          <Spinner size={22} />
        </div>
      )}

      {result && (
        <>
          <AccountTable
            title="Quản trị viên"
            accounts={admins}
            currentUserId={session.user?.id}
            pendingStatusId={pendingStatusId}
            onUpdateStatus={updateStatus}
            emptyLabel="Không có quản trị viên nào khớp với tìm kiếm này."
          />
          <AccountTable
            title="Người dùng"
            accounts={customers}
            currentUserId={session.user?.id}
            pendingStatusId={pendingStatusId}
            onUpdateStatus={updateStatus}
            emptyLabel="Không có người dùng nào khớp với tìm kiếm này."
          />

          {pagination && pagination.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3.5 text-[13px] shadow-e1">
              <p className="al-tabular text-slate-mute">
                Trang {pagination.page} / {pagination.totalPages} ({pagination.total} tài khoản)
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
        </>
      )}

      <CreateAdminModal open={showCreateModal} onOpenChange={setShowCreateModal} onCreated={reload} />
    </div>
  );
}
