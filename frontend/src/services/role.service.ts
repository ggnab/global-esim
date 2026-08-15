import type { UserRole, UserStatus } from "@/types/auth";

export const isAdminUser = (role: UserRole | undefined) => role === "admin" || role === "super_admin";

const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Khách hàng",
  admin: "Quản trị viên",
  super_admin: "Super Admin",
};

export const roleLabel = (role: UserRole) => ROLE_LABELS[role] ?? role;

const STATUS_LABELS: Record<UserStatus, string> = {
  active: "Đang hoạt động",
  locked: "Đã khóa",
  disabled: "Đã vô hiệu hoá",
};

export const statusLabel = (status: UserStatus) => STATUS_LABELS[status] ?? status;

const STATUS_ACTION_LABELS: Record<UserStatus, string> = {
  active: "Kích hoạt",
  locked: "Khóa",
  disabled: "Vô hiệu hoá",
};

export const statusActionLabel = (status: UserStatus) => STATUS_ACTION_LABELS[status] ?? status;
