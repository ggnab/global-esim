export type UserRole = "customer" | "admin" | "super_admin";
export type UserStatus = "active" | "locked" | "disabled";

export type Address = {
  _id?: string;
  label?: string;
  name: string;
  phone: string;
  address: string;
  detailAddress?: string;
  city: string;
  district: string;
  ward: string;
  isDefault?: boolean;
};

export type PaymentMethod = {
  _id?: string;
  type: string;
  label: string;
  provider?: string;
  last4?: string;
  isDefault?: boolean;
};

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: UserRole;
  status: UserStatus;
  locale?: string;
  timezone?: string;
  addresses: Address[];
  favoriteProductIds: string[];
  paymentMethods: PaymentMethod[];
  createdAt: string;
  updatedAt: string;
};

export type AuthSession = {
  user: User;
  accessToken: string;
  accessTokenExpiresIn: string;
  refreshToken: string;
  refreshTokenExpiresIn: string;
};

export type PaginatedResponse<T> = {
  items: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};
