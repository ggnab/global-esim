"use client";

import { useEffect, useState } from "react";

/**
 * true khi trang đã cuộn quá `offset` pixel.
 *
 * Dùng để ẩn/hiện các nút nổi: bày sẵn từ lúc trang vừa mở thì chúng che nội
 * dung trong khi chưa có tác dụng gì — chưa cuộn thì không có gì để cuộn về.
 */
export function useScrolledPast(offset: number) {
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    const update = () => setPassed(window.scrollY > offset);

    // Gọi ngay một lần: người dùng có thể tải lại trang khi đang ở giữa chừng,
    // trình duyệt khôi phục vị trí cuộn mà không phát sinh sự kiện scroll nào.
    update();

    // passive: handler không gọi preventDefault, báo trước để trình duyệt cuộn
    // ngay thay vì chờ xem có bị chặn hay không.
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [offset]);

  return passed;
}
