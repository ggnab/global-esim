"use client";

import { useCallback, useEffect, useState } from "react";
import { supportRequestsApi } from "@/apis/support-requests.api";
import { useAdminSupportListSocket } from "@/hooks/use-admin-support-list-socket";

/**
 * Số "Tin nhắn" (hỏi đáp chung từ khung chat nổi, không gắn đơn) đang ở
 * trạng thái "Đang xử lý" — dùng cho chấm đỏ cạnh mục "Tin nhắn" trong
 * sidebar admin. `limit=1` vì chỉ cần đọc `pagination.total`, không cần dữ
 * liệu từng dòng. Tự cập nhật qua realtime khi có tin mới/đổi trạng thái ở
 * bất kỳ luồng nào (xem useAdminSupportListSocket), không cần tải lại trang.
 */
export function useAdminOpenMessagesCount() {
  const [count, setCount] = useState(0);

  const load = useCallback(() => {
    supportRequestsApi
      .adminList(1, 1, "open", "general")
      .then((res) => setCount(res.pagination.total))
      .catch(() => undefined);
  }, []);

  useEffect(load, [load]);
  useAdminSupportListSocket("general", load);

  return count;
}
