export type SimPlanRegion = "ASIA" | "EUROPE" | "AMERICAS" | "GLOBAL";

/** Region kèm lựa chọn "tất cả" — chỉ dùng cho bộ lọc trên UI, không có trong DB. */
export type SimPlanRegionFilter = SimPlanRegion | "ALL";

/**
 * Bộ lọc catalog công khai. `region` và `search` gửi lên API; `duration` và
 * `data` lọc phía client trên mảng đã tải — xem `useCatalogPlans`.
 */
export type SimPlanCatalogFilters = {
  region: SimPlanRegionFilter;
  search: string;
  duration: string;
  data: string;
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
