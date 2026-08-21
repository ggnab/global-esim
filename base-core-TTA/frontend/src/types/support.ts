export type SupportMessageSenderRole = "customer" | "admin";

export type SupportMessage = {
  senderId: string;
  senderRole: SupportMessageSenderRole;
  senderName: string;
  body: string;
  createdAt: string;
};

export type SupportRequestStatus = "open" | "resolved";

export type SupportRequest = {
  id: string;
  userId: string;
  /** Trống nghĩa là hỏi đáp chung mở từ khung chat nổi, không gắn đơn hàng. */
  orderId?: string;
  status: SupportRequestStatus;
  messages: SupportMessage[];
  createdAt: string;
  updatedAt: string;
};
