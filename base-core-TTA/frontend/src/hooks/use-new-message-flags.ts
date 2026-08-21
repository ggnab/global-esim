"use client";

import { useEffect, useRef, useState } from "react";
import type { SupportRequest } from "@/types/support";

/**
 * Backend chưa có bảng "đã đọc" theo từng admin, nên đánh dấu "Mới" theo
 * cách nhẹ nhất: so số tin nhắn hiện tại của mỗi luồng với lần tải trước —
 * tăng lên nghĩa là vừa có tin mới kể từ lần admin xem danh sách gần nhất.
 * Lần tải ĐẦU TIÊN (chưa có gì để so sánh) không đánh dấu gì, tránh cả danh
 * sách sáng đèn "mới" ngay khi mới vào trang. `markSeen(id)` gọi khi admin
 * bấm vào xem một luồng — tắt dấu "mới" của đúng luồng đó.
 */
export function useNewMessageFlags(items: SupportRequest[] | null) {
  const seenCounts = useRef<Map<string, number>>(new Map());
  const [newIds, setNewIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!items) return;
    const grew: string[] = [];
    for (const item of items) {
      const count = item.messages.length;
      const prev = seenCounts.current.get(item.id);
      if (prev !== undefined && count > prev) grew.push(item.id);
      seenCounts.current.set(item.id, count);
    }
    if (grew.length > 0) setNewIds((old) => new Set([...old, ...grew]));
  }, [items]);

  const markSeen = (id: string) => {
    setNewIds((old) => {
      if (!old.has(id)) return old;
      const next = new Set(old);
      next.delete(id);
      return next;
    });
  };

  return { newIds, markSeen };
}
