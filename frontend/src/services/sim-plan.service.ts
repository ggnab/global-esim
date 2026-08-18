import type { SimPlan, SimPlanCatalogFilters, SimPlanRegionFilter, SimPlanSort } from "@/types/sim-plan";

const COMBINING_MARKS = new RegExp("[\\u0300-\\u036f]", "g");

/** Build a URL-safe slug, including basic diacritic stripping. */
export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(COMBINING_MARKS, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** "10 GB high speed data" -> 10, so the admin doesn't retype the number. */
export const parseGb = (dataAmount: string) => {
  const match = dataAmount.match(/(\d+(?:[.,]\d+)?)\s*GB/i);
  return match ? Number(match[1].replace(",", ".")) : 0;
};

export const splitList = (value: string) =>
  value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

/** Region tabs on the public catalog. `icon` is decorative — always aria-hidden. */
export const REGION_TABS: { id: SimPlanRegionFilter; label: string; icon: string }[] = [
  { id: "ALL", label: "Tất Cả Quốc Gia", icon: "🌐" },
  { id: "ASIA", label: "Châu Á", icon: "🌏" },
  { id: "EUROPE", label: "Châu Âu (EU)", icon: "🇪🇺" },
  { id: "AMERICAS", label: "Bắc Mỹ & Mỹ Latina", icon: "🇺🇸" },
  { id: "GLOBAL", label: "Gói Toàn Cầu", icon: "✈️" },
];

export const regionLabel = (region: SimPlanRegionFilter) =>
  REGION_TABS.find((tab) => tab.id === region)?.label ?? region;

/** Upper bounds, not exact matches: "Đến 7 ngày" keeps everything <= 7.
 *  Giá trị rỗng = không giới hạn, khớp quy ước của `SimPlanCatalogFilters`. */
export const DURATION_OPTIONS = [
  { value: "", label: "Tất cả" },
  { value: "7", label: "Đến 7 ngày" },
  { value: "15", label: "Đến 15 ngày" },
  { value: "30", label: "Đến 30 ngày" },
];

/** Ô "Dung lượng" ở hero là lối tắt cho `dataMax` — cùng một state với ô
 *  "đến" trong bộ lọc bên trái, nên hai nơi không bao giờ lệch nhau. */
export const DATA_OPTIONS = [
  { value: "", label: "Tất cả" },
  { value: "5", label: "Đến 5 GB" },
  { value: "10", label: "Đến 10 GB" },
  { value: "20", label: "Đến 20 GB" },
];

export const SORT_OPTIONS: { value: SimPlanSort; label: string }[] = [
  { value: "DEFAULT", label: "Mặc định" },
  { value: "PRICE_ASC", label: "Giá thấp đến cao" },
  { value: "PRICE_DESC", label: "Giá cao đến thấp" },
];

/** Chuỗi từ <input> -> mốc lọc. Rỗng hoặc không phải số đều nghĩa là bỏ qua
 *  mốc này, nên người dùng gõ dở dang không làm lưới trống đột ngột. */
const bound = (value: string) => {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

/**
 * Lọc theo thời hạn, dung lượng và giá trên mảng đã tải — API không có tham số
 * tương ứng, bịa ra ở đây sẽ trả về rỗng mà không báo lỗi.
 */
export const filterPlansByRange = (
  plans: SimPlan[],
  { duration, dataMin, dataMax, priceMin, priceMax }: Omit<SimPlanCatalogFilters, "region" | "search" | "sort">,
) => {
  const maxDays = bound(duration);
  const minGb = bound(dataMin);
  const maxGb = bound(dataMax);
  const minVnd = bound(priceMin);
  const maxVnd = bound(priceMax);

  return plans.filter((plan) => {
    if (maxDays !== null && plan.validityDays > maxDays) return false;
    if (minGb !== null && plan.dataAmountGb < minGb) return false;
    if (maxGb !== null && plan.dataAmountGb > maxGb) return false;
    if (minVnd !== null && plan.priceVnd < minVnd) return false;
    if (maxVnd !== null && plan.priceVnd > maxVnd) return false;
    return true;
  });
};

/** Trả về mảng mới thay vì sort tại chỗ: mảng vào là state của hook, sort tại
 *  chỗ sẽ đổi thứ tự gốc và "Mặc định" không còn khôi phục được. */
export const sortPlans = (plans: SimPlan[], sort: SimPlanSort) => {
  if (sort === "DEFAULT") return plans;
  return [...plans].sort((a, b) => (sort === "PRICE_ASC" ? a.priceVnd - b.priceVnd : b.priceVnd - a.priceVnd));
};
