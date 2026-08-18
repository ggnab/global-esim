export type SimPlanRegion = "ASIA" | "EUROPE" | "AMERICAS" | "GLOBAL";

/** Region kèm lựa chọn "tất cả" — chỉ dùng cho bộ lọc trên UI, không có trong DB. */
export type SimPlanRegionFilter = SimPlanRegion | "ALL";

/** Thứ tự sắp xếp lưới gói cước. "DEFAULT" giữ nguyên thứ tự API trả về. */
export type SimPlanSort = "DEFAULT" | "PRICE_ASC" | "PRICE_DESC";

/**
 * Bộ lọc catalog công khai. `region` và `search` gửi lên API; các mốc còn lại
 * lọc phía client trên mảng đã tải — xem `useCatalogPlans`.
 *
 * Mọi mốc đầu/cuối là chuỗi vì chúng gắn thẳng vào <input>: chuỗi rỗng nghĩa
 * là "không giới hạn". Dùng number thì ô trống buộc phải mang giá trị 0, và 0
 * là một mốc lọc hợp lệ — không phân biệt được "chưa nhập" với "nhập số 0".
 */
export type SimPlanCatalogFilters = {
  region: SimPlanRegionFilter;
  search: string;
  duration: string;
  dataMin: string;
  dataMax: string;
  priceMin: string;
  priceMax: string;
  sort: SimPlanSort;
};

export type SimPlan = {
  id: string;
  country: string;
  countryCode?: string;
  flag: string;
  region: SimPlanRegion;
  title: string;
  dataAmount?: string;
  dataAmountGb: number;
  validityDays: number;
  networkSpeed?: string;
  carriers: string[];
  priceVnd: number;
  originalPriceVnd: number;
  features: string[];
  coverageDetails?: string;
  isBestSeller: boolean;
  rating: number;
  reviewsCount: number;
  createdById: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
};

export type SimPlanDraft = Omit<SimPlan, "createdById" | "createdByName" | "createdAt" | "updatedAt">;
