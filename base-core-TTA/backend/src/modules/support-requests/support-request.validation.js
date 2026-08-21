const { z } = require("zod");

const createSupportRequestSchema = z.object({
  orderId: z.string().trim().min(1),
  message: z.string().trim().min(1).max(2000),
});

const addMessageSchema = z.object({
  message: z.string().trim().min(1).max(2000),
});

const setStatusSchema = z.object({
  status: z.enum(["open", "resolved"]),
});

const requestIdParamsSchema = z.object({ requestId: z.string().trim().min(1) });

const adminListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  status: z.enum(["open", "resolved"]).optional(),
  // "order" = yêu cầu hỗ trợ gắn đơn hàng (trang tài khoản), "general" = tin
  // nhắn hỏi đáp chung từ khung chat nổi — hai mục tách riêng bên admin.
  scope: z.enum(["order", "general"]).optional(),
});

module.exports = {
  createSupportRequestSchema,
  addMessageSchema,
  setStatusSchema,
  requestIdParamsSchema,
  adminListQuerySchema,
};
