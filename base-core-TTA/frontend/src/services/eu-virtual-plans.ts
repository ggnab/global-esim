import type { SimPlan } from "@/types/sim-plan";

/**
 * Gói Data hàng ngày / Data không giới hạn cho Châu Âu — hệ thống lấy API
 * trực tiếp từ nhà mạng để bán nên KHÔNG seed sẵn từng gói trong DB như Data
 * tổng: mọi tổ hợp GB/ngày dưới đây đều "có hàng", hiện ra ngay trên danh mục
 * dưới dạng gói ảo (không có `id` thật trong DB). Khi khách đặt hàng, backend
 * dựng đơn thẳng từ `simPlanId` này — coi như gọi API nhà mạng đã thành công
 * (xem `backend/src/lib/eu-virtual-plans.js`, PHẢI đổi đồng bộ cả hai bên).
 */
export const EU_DAILY_GB_TIERS = [1, 2, 3, 4, 5, 6];
export const EU_DAILY_DAY_TIERS = Array.from({ length: 15 }, (_, i) => i * 2 + 1); // 1,3,5,...,29
export const EU_UNLIMITED_DAY_TIERS = Array.from({ length: 30 }, (_, i) => i + 1); // 1..30

type EuVirtualTile = { tileCode: "EU" | "FR"; country: string; countryCode: string; flag: string; carriers: string[] };

const EU_VIRTUAL_TILES: EuVirtualTile[] = [
  {
    tileCode: "EU",
    country: "Châu Âu (39 nước)",
    countryCode: "EU",
    flag: "🇪🇺",
    carriers: ["Vodafone", "Orange", "Deutsche Telekom"],
  },
  { tileCode: "FR", country: "Pháp", countryCode: "FR", flag: "🇫🇷", carriers: ["Orange France"] },
];

const dailyPriceVnd = (gb: number, days: number) => Math.round(days * (15000 + gb * 10000));
const unlimitedPriceVnd = (days: number) => Math.round(days * 42000);

const basePlan = (tile: EuVirtualTile): Omit<SimPlan, "id" | "title" | "dataAmount" | "dataAmountGb" | "validityDays" | "priceVnd"> => ({
  country: tile.country,
  countryCode: tile.countryCode,
  flag: tile.flag,
  region: "EUROPE",
  networkSpeed: "4G/5G",
  carriers: tile.carriers,
  originalPriceVnd: 0,
  features: [],
  coverageDetails: "",
  isBestSeller: false,
  rating: 0,
  reviewsCount: 0,
  createdById: "system",
  createdByName: "Hệ thống",
  createdAt: "",
  updatedAt: "",
});

const buildDailyPlans = (tile: EuVirtualTile): SimPlan[] =>
  EU_DAILY_GB_TIERS.flatMap((gb) =>
    EU_DAILY_DAY_TIERS.map((days) => ({
      ...basePlan(tile),
      id: `eu-virtual-daily-${tile.tileCode}-${gb}gb-${days}d`,
      title: `${tile.country} ${gb} GB/ngày · ${days} ngày`,
      dataAmount: `${gb} GB/ngày`,
      dataAmountGb: gb,
      validityDays: days,
      priceVnd: dailyPriceVnd(gb, days),
    })),
  );

const buildUnlimitedPlans = (tile: EuVirtualTile): SimPlan[] =>
  EU_UNLIMITED_DAY_TIERS.map((days) => ({
    ...basePlan(tile),
    id: `eu-virtual-unlimited-${tile.tileCode}-${days}d`,
    title: `${tile.country} Không giới hạn · ${days} ngày`,
    dataAmount: "Không giới hạn",
    dataAmountGb: 50, // Số hiển thị chỉ để không bị lọc bỏ (gói không tính theo GB)
    validityDays: days,
    priceVnd: unlimitedPriceVnd(days),
  }));

/** Toàn bộ gói ảo Data hàng ngày + Data không giới hạn của Châu Âu, ghép thêm
 *  vào danh sách gói thật trước khi gom theo quốc gia (xem
 *  `buildFullCountryCatalog`). Data tổng của EU vẫn lấy từ DB như cũ. */
export const buildEuVirtualPlans = (): SimPlan[] =>
  EU_VIRTUAL_TILES.flatMap((tile) => [...buildDailyPlans(tile), ...buildUnlimitedPlans(tile)]);
