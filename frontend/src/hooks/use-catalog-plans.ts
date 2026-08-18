"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { simPlansApi } from "@/apis/sim-plans.api";
import { filterPlansByRange, sortPlans } from "@/services/sim-plan.service";
import type { SimPlan, SimPlanRegionFilter, SimPlanSort } from "@/types/sim-plan";

/** Số gói mỗi lượt: 8 = 2 hàng đầy ở lưới 4 cột (xl), 4 hàng ở 2 cột (sm). */
const PAGE_SIZE = 8;
const SEARCH_DEBOUNCE_MS = 250;

/**
 * State cho catalog eSIM công khai: dữ liệu, bộ lọc, sắp xếp và phân trang
 * "Xem thêm".
 *
 * Lọc và sắp xếp chạy phía client trên mảng đã tải, nên mọi mốc (thời hạn,
 * dung lượng, giá) soi trên toàn bộ dữ liệu chứ không riêng trang đang xem.
 * Đổi sang phân trang phía server thì phải chuyển luôn các mốc đó lên API,
 * nếu không kết quả sẽ sai.
 */
export function useCatalogPlans(initialPlans: SimPlan[]) {
  const [plans, setPlans] = useState(initialPlans);
  const [region, setRegion] = useState<SimPlanRegionFilter>("ALL");
  const [search, setSearch] = useState("");
  const [duration, setDuration] = useState("");
  const [dataMin, setDataMin] = useState("");
  const [dataMax, setDataMax] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [sort, setSort] = useState<SimPlanSort>("DEFAULT");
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
  // Sắp xếp KHÔNG nằm ở đây: nó chỉ đổi thứ tự, số lượng giữ nguyên, nên thu
  // gọn lại về 8 gói sẽ giống như mất dữ liệu ngay sau khi đổi thứ tự.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [region, search, duration, dataMin, dataMax, priceMin, priceMax]);

  const filteredPlans = useMemo(
    () => sortPlans(filterPlansByRange(plans, { duration, dataMin, dataMax, priceMin, priceMax }), sort),
    [plans, duration, dataMin, dataMax, priceMin, priceMax, sort],
  );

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

  const activeFilterCount = [
    region !== "ALL",
    search !== "",
    duration !== "",
    dataMin !== "",
    dataMax !== "",
    priceMin !== "",
    priceMax !== "",
    sort !== "DEFAULT",
  ].filter(Boolean).length;

  const resetFilters = useCallback(() => {
    setRegion("ALL");
    setSearch("");
    setDuration("");
    setDataMin("");
    setDataMax("");
    setPriceMin("");
    setPriceMax("");
    setSort("DEFAULT");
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
    dataMin,
    setDataMin,
    dataMax,
    setDataMax,
    priceMin,
    setPriceMin,
    priceMax,
    setPriceMax,
    sort,
    setSort,
    resetFilters,
    /** Số bộ lọc đang bật — hiện thành huy hiệu trên nút "Bộ lọc" ở điện thoại,
     *  nơi bảng lọc bị thu gọn nên người dùng không nhìn thấy mình đã chọn gì. */
    activeFilterCount,
    /** Có gì để xoá hay không — dùng để bật/tắt nút "Xoá bộ lọc". */
    hasActiveFilters: activeFilterCount > 0,
    gridRef,
    /** Danh sách đủ dài để cần phân trang — dùng để ẩn/hiện cả khối "Xem thêm". */
    isPaginated: filteredPlans.length > PAGE_SIZE,
    /** Số gói sẽ hiện thêm ở lượt bấm kế tiếp; 0 nghĩa là đã xem hết. */
    nextBatchSize: Math.min(remainingCount, PAGE_SIZE),
    showMore,
  };
}
