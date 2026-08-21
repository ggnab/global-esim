export type SimPlanRegion = "ASIA" | "EUROPE" | "AMERICAS" | "GLOBAL";

/** Region kèm lựa chọn "tất cả" — chỉ dùng cho bộ lọc trên UI, không có trong DB. */
export type SimPlanRegionFilter = SimPlanRegion | "ALL";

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

/**
 * Các gói của cùng một quốc gia gom lại — danh mục hiện một ô/quốc gia, bấm
 * vào mới thấy hết lựa chọn ngày/dung lượng của nước đó. `key` dùng làm định
 * danh trên URL (`/products/[key]`) — xem `groupPlansByCountry`.
 *
 * `plans` rỗng nghĩa là quốc gia chưa có gói cước nào — vẫn hiện ô trên danh
 * mục, bấm vào chỉ báo "chưa có gói" thay vì bảng chọn (xem
 * `buildFullCountryCatalog`). `region` khi đó không có ý nghĩa gì để gán nên
 * để trống, chỉ đọc `region` sau khi biết `plans.length > 0`.
 */
export type SimPlanCountryGroup = {
  key: string;
  country: string;
  countryCode?: string;
  flag: string;
  region?: SimPlanRegion;
  plans: SimPlan[];
  /** "Bán chạy" giờ gắn theo cả quốc gia — bật cho một quốc gia là mọi gói
   *  của nước đó cùng lên `true` (xem `groupPlansByCountry`), không còn bật
   *  lẻ từng gói như trước. */
  isBestSeller: boolean;
};
