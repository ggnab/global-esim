export type OrderStatus = "pending_payment" | "paid" | "cancelled";
export type PaymentMethod = "bank_transfer" | "cod";

export type OrderItem = {
  simPlanId: string;
  planTitle: string;
  country?: string;
  flag?: string;
  priceVnd: number;
  quantity: number;
  validityDays?: number;
  dataTotalGb?: number;
  carriers?: string[];
};

export type Order = {
  id: string;
  userId: string;
  items: OrderItem[];
  totalVnd: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  paidAt?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type PurchasedEsim = {
  id: string;
  userId: string;
  orderId: string;
  simPlanId: string;
  planTitle: string;
  country?: string;
  flag?: string;
  iccid: string;
  smdpAddress: string;
  activationCode: string;
  qrCodeData: string;
  status: "pending" | "active" | "expired";
  purchaseDate: string;
  activationDate?: string;
  expiryDate: string;
  dataTotalGb: number;
  dataUsedGb: number;
  totalDays: number;
  carrier?: string;
};
