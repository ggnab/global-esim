import type { SimPlan, SimPlanCatalogFilters, SimPlanRegionFilter } from "@/types/sim-plan";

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

/** Upper bounds, not exact matches: "Đến 7 ngày" keeps everything <= 7. */
export const DURATION_OPTIONS = [
  { value: "ALL", label: "Tất cả" },
  { value: "7", label: "Đến 7 ngày" },
  { value: "15", label: "Đến 15 ngày" },
  { value: "30", label: "Đến 30 ngày" },
];

export const DATA_OPTIONS = [
  { value: "ALL", label: "Tất cả" },
  { value: "5", label: "Đến 5 GB" },
  { value: "10", label: "Đến 10 GB" },
  { value: "20", label: "Đến 20 GB" },
];

/**
 * Duration/data filtering on an already-loaded array — the API exposes no
 * matching query params, so inventing them here would silently return nothing.
 */
export const filterPlansByRange = (
  plans: SimPlan[],
  { duration, data }: Pick<SimPlanCatalogFilters, "duration" | "data">,
) =>
  plans.filter((plan) => {
    if (duration !== "ALL" && plan.validityDays > Number(duration)) return false;
    if (data !== "ALL" && plan.dataAmountGb > Number(data)) return false;
    return true;
  });
