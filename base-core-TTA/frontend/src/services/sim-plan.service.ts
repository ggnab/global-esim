import { WORLD_COUNTRIES } from "@/data/world-countries";
import { buildEuVirtualPlans } from "@/services/eu-virtual-plans";
import type { SimPlan, SimPlanCountryGroup, SimPlanRegionFilter } from "@/types/sim-plan";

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

/** Giá quy đổi trên mỗi GB — dùng chung cho thẻ gói và modal chi tiết.
 *  null khi gói không tính theo GB, để nơi gọi tự quyết hiển thị gì. */
export const pricePerGb = (plan: SimPlan): number | null =>
  plan.dataAmountGb > 0 ? Math.round(plan.priceVnd / plan.dataAmountGb) : null;

/**
 * Gom các gói theo quốc gia — danh mục hiện một ô/quốc gia, mở ra mới thấy
 * hết lựa chọn ngày/dung lượng.
 *
 * Khớp theo `countryCode` trước vì đó là định danh ổn định (2 gói "Toàn cầu"
 * khác tên nhau nhưng cùng mã "GL" vẫn phải gộp làm một); thiếu mã (vài dòng
 * demo cũ) mới rơi về tên quốc gia đã chuẩn hoá. Bỏ gói dữ liệu/thời hạn bằng
 * 0 — dòng hỏng, không phải một lựa chọn thật để hiện cho khách.
 *
 * `isBestSeller` của group = có ít nhất một gói trong đó đang bật — admin bật
 * "bán chạy" theo cả quốc gia (đồng loạt mọi gói) nên trong thực tế cả nhóm
 * cùng `true` hoặc cùng `false`, nhưng `.some()` vẫn đúng nếu dữ liệu cũ còn
 * lệch.
 */
export const groupPlansByCountry = (plans: SimPlan[]): SimPlanCountryGroup[] => {
  const groups = new Map<string, SimPlanCountryGroup>();
  plans
    .filter((plan) => plan.dataAmountGb > 0 && plan.validityDays > 0)
    .forEach((plan) => {
      const key = plan.countryCode?.toUpperCase() || slugify(plan.country);
      const existing = groups.get(key);
      if (existing) {
        existing.plans.push(plan);
        existing.isBestSeller = existing.isBestSeller || plan.isBestSeller;
        return;
      }
      groups.set(key, {
        key,
        country: plan.country,
        countryCode: plan.countryCode,
        flag: plan.flag,
        region: plan.region,
        plans: [plan],
        isBestSeller: plan.isBestSeller,
      });
    });
  return Array.from(groups.values());
};

/**
 * Danh mục quốc gia đầy đủ — mọi nước trong `WORLD_COUNTRIES` đều có một ô
 * trên danh mục, kể cả chưa có gói cước nào (`plans: []`, xem `CountryPlanPicker`
 * cho phần hiện "chưa có gói"). Các gói vùng/toàn cầu không khớp mã ISO quốc
 * gia nào (VD "EU", "GL") vẫn là sản phẩm thật, xếp lên đầu danh sách.
 *
 * Quốc gia đang "bán chạy" luôn nổi lên đầu toàn bộ danh sách (kể cả trước
 * nhóm đặc biệt) — `sort` trên JS hiện đại ổn định nên thứ tự còn lại giữ
 * nguyên như cũ.
 */
export const buildFullCountryCatalog = (plans: SimPlan[]): SimPlanCountryGroup[] => {
  // Data hàng ngày/không giới hạn của Châu Âu không seed sẵn trong DB — ghép
  // thêm gói ảo trước khi gom theo quốc gia (xem eu-virtual-plans.ts).
  const real = groupPlansByCountry([...plans, ...buildEuVirtualPlans()]);
  const byCode = new Map(real.map((group) => [group.key, group]));
  const worldCodes = new Set(WORLD_COUNTRIES.map((c) => c.code));

  const specialGroups = real.filter((group) => !worldCodes.has(group.key));
  const countryTiles = WORLD_COUNTRIES.map(
    (c) =>
      byCode.get(c.code) ?? {
        key: c.code,
        country: c.name,
        countryCode: c.code,
        flag: "",
        plans: [],
        isBestSeller: false,
      },
  );

  return [...specialGroups, ...countryTiles].sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
};
