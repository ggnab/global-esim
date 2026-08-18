export type UserRole = "customer" | "admin" | "super_admin";
export type UserStatus = "active" | "locked" | "disabled";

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
