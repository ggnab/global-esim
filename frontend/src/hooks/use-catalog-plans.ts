"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { simPlansApi } from "@/apis/sim-plans.api";
import { filterPlansByRange } from "@/services/sim-plan.service";
import type { SimPlan, SimPlanRegionFilter } from "@/types/sim-plan";

/** Số gói mỗi lượt: 8 = 2 hàng đầy ở lưới 4 cột (xl), 4 hàng ở 2 cột (sm). */
const PAGE_SIZE = 8;
const SEARCH_DEBOUNCE_MS = 250;

/**
 * State cho catalog eSIM công khai: dữ liệu, 4 bộ lọc và phân trang "Xem thêm".
 *
 * Phân trang chạy phía client trên mảng đã tải, nên bộ lọc Thời gian/Dung lượng
 * vẫn soi trên toàn bộ dữ liệu chứ không riêng trang đang xem. Đổi sang phân
 * trang phía server thì phải chuyển luôn 2 bộ lọc đó lên API, nếu không kết quả
 * sẽ sai.
 */
export function useCatalogPlans(initialPlans: SimPlan[]) {
  const [plans, setPlans] = useState(initialPlans);
  const [region, setRegion] = useState<SimPlanRegionFilter>("ALL");
  const [search, setSearch] = useState("");
  const [duration, setDuration] = useState("ALL");
  const [data, setData] = useState("ALL");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const gridRef = useRef<HTMLDivElement>(null);
  // Vị trí thẻ đầu tiên của lượt "Xem thêm" vừa bấm — chỉ khác null trong đúng
  // một lần render, để effect bên dưới biết cần đưa focus tới đâu.
  const focusIndexRef = useRef<number | null>(null);

  useEffect(() => {
    const handle = setTimeout(() => {
      simPlansApi
        .list({ region: region === "ALL" ? undefined : region, search: search || undefined })
        .then(setPlans)
        .catch(() => undefined);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [region, search]);

  // Đổi bất kỳ bộ lọc nào là danh sách khác hẳn — quay lại lượt đầu, nếu không
  // người dùng sẽ thấy thiếu nút "Xem thêm" vì visibleCount còn lớn hơn kết quả mới.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [region, search, duration, data]);

  const filteredPlans = filterPlansByRange(plans, { duration, data });
  const visiblePlans = filteredPlans.slice(0, visibleCount);
  const remainingCount = filteredPlans.length - visiblePlans.length;

  const showMore = useCallback(() => {
    focusIndexRef.current = visibleCount;
    setVisibleCount((count) => count + PAGE_SIZE);
  }, [visibleCount]);

  // Sau khi thêm gói, đưa focus tới thẻ mới đầu tiên. Không làm vậy thì người
  // dùng bàn phím / screen reader mất dấu khi nút "Xem thêm" biến mất ở lượt cuối.
  useEffect(() => {
    const index = focusIndexRef.current;
    if (index === null) return;
    focusIndexRef.current = null;
    gridRef.current?.querySelectorAll<HTMLElement>("[data-plan-card]")[index]?.focus();
  }, [visibleCount]);

  const resetFilters = useCallback(() => {
    setRegion("ALL");
    setSearch("");
    setDuration("ALL");
    setData("ALL");
  }, []);

  return {
    filteredPlans,
    visiblePlans,
    region,
    setRegion,
    search,
    setSearch,
    duration,
    setDuration,
    data,
    setData,
    resetFilters,
    gridRef,
    /** Danh sách đủ dài để cần phân trang — dùng để ẩn/hiện cả khối "Xem thêm". */
    isPaginated: filteredPlans.length > PAGE_SIZE,
    /** Số gói sẽ hiện thêm ở lượt bấm kế tiếp; 0 nghĩa là đã xem hết. */
    nextBatchSize: Math.min(remainingCount, PAGE_SIZE),
    showMore,
  };
}
