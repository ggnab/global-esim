"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildFullCountryCatalog } from "@/services/sim-plan.service";
import type { SimPlan } from "@/types/sim-plan";

/** Số ô hiện ngay lúc đầu — 24 = 8 hàng đầy ở lưới 3 cột (lg). */
const INITIAL_PAGE_SIZE = 24;
/** Số ô thêm vào mỗi lần bấm "Xem thêm" — 18 = 6 hàng đầy ở lưới 3 cột (lg). */
const NEXT_PAGE_SIZE = 18;

/**
 * State cho catalog eSIM công khai: toàn bộ quốc gia (kể cả chưa có gói cước
 * thật), tìm kiếm theo tên quốc gia và phân trang "Xem thêm".
 *
 * `initialPlans` đã là toàn bộ gói tải sẵn từ server (không lọc), nên không
 * cần gọi lại API ở đây — mọi gom nhóm/tìm kiếm chạy phía client trên mảng
 * này. Đơn vị hiển thị/phân trang là QUỐC GIA (`SimPlanCountryGroup`), không
 * phải gói — một quốc gia dù có bao nhiêu gói vẫn chỉ chiếm một ô.
 */
export function useCatalogPlans(initialPlans: SimPlan[]) {
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(INITIAL_PAGE_SIZE);
  // Vị trí ô đầu tiên của lượt "Xem thêm" gần nhất; null nghĩa là chưa bấm
  // lượt nào. Dùng để chỉ chạy hiệu ứng cho ô MỚI, không phải cả lưới.
  const [revealedFrom, setRevealedFrom] = useState<number | null>(null);

  const gridRef = useRef<HTMLDivElement>(null);
  // Vị trí ô đầu tiên của lượt "Xem thêm" vừa bấm — chỉ khác null trong đúng
  // một lần render, để effect bên dưới biết cần đưa focus tới đâu.
  const focusIndexRef = useRef<number | null>(null);

  const allGroups = useMemo(() => buildFullCountryCatalog(initialPlans), [initialPlans]);

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allGroups;
    return allGroups.filter((group) => group.country.toLowerCase().includes(q));
  }, [allGroups, search]);

  // Đổi tìm kiếm là danh sách khác hẳn — quay lại lượt đầu, nếu không người
  // dùng sẽ thấy thiếu nút "Xem thêm" vì visibleCount còn lớn hơn kết quả mới.
  useEffect(() => {
    setVisibleCount(INITIAL_PAGE_SIZE);
    setRevealedFrom(null);
  }, [search]);

  const visibleGroups = filteredGroups.slice(0, visibleCount);
  const remainingCount = filteredGroups.length - visibleGroups.length;

  const showMore = useCallback(() => {
    focusIndexRef.current = visibleCount;
    setRevealedFrom(visibleCount);
    setVisibleCount((count) => count + NEXT_PAGE_SIZE);
  }, [visibleCount]);

  // Sau khi thêm ô, đưa focus tới ô mới đầu tiên. Không làm vậy thì người
  // dùng bàn phím / screen reader mất dấu khi nút "Xem thêm" biến mất ở lượt cuối.
  useEffect(() => {
    const index = focusIndexRef.current;
    if (index === null) return;
    focusIndexRef.current = null;
    gridRef.current?.querySelectorAll<HTMLElement>("[data-plan-card]")[index]?.focus();
  }, [visibleCount]);

  return {
    filteredGroups,
    visibleGroups,
    search,
    setSearch,
    /** Chỉ số ô đầu tiên của lượt "Xem thêm" gần nhất, null nếu chưa bấm. */
    revealedFrom,
    gridRef,
    /** Danh sách đủ dài để cần phân trang — dùng để ẩn/hiện cả khối "Xem thêm". */
    isPaginated: filteredGroups.length > INITIAL_PAGE_SIZE,
    /** Số ô sẽ hiện thêm ở lượt bấm kế tiếp; 0 nghĩa là đã xem hết. */
    nextBatchSize: Math.min(remainingCount, NEXT_PAGE_SIZE),
    showMore,
  };
}
