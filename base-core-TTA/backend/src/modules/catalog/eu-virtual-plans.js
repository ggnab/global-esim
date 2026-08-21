// Gói Data hàng ngày / Data không giới hạn cho khu vực Châu Âu: hệ thống lấy
// API trực tiếp từ nhà mạng để bán nên KHÔNG có sẵn từng gói trong DB như các
// gói Data tổng — mọi tổ hợp GB/ngày hợp lệ đều "có hàng", đơn được tạo thẳng
// từ tổ hợp khách chọn (giả lập gọi API nhà mạng thành công, xem
// `lib/esim-fulfillment.js`). Mirror của tier/giá này ở
// `frontend/src/services/eu-virtual-plans.ts` — đổi ở đây nhớ đổi cả bên đó.
const EU_DAILY_GB_TIERS = [1, 2, 3, 4, 5, 6];
const EU_DAILY_DAY_TIERS = Array.from({ length: 15 }, (_, i) => i * 2 + 1); // 1,3,5,...,29
const EU_UNLIMITED_DAY_TIERS = Array.from({ length: 30 }, (_, i) => i + 1); // 1..30

const EU_VIRTUAL_TILES = {
  EU: { country: "Châu Âu (39 nước)", countryCode: "EU", flag: "🇪🇺", carriers: ["Vodafone", "Orange", "Deutsche Telekom"] },
  FR: { country: "Pháp", countryCode: "FR", flag: "🇫🇷", carriers: ["Orange France"] },
};

const dailyPriceVnd = (gb, days) => Math.round(days * (15000 + gb * 10000));
const unlimitedPriceVnd = (days) => Math.round(days * 42000);

const DAILY_ID_RE = /^eu-virtual-daily-(EU|FR)-(\d+)gb-(\d+)d$/;
const UNLIMITED_ID_RE = /^eu-virtual-unlimited-(EU|FR)-(\d+)d$/;

/**
 * Dựng lại gói "ảo" (không nằm trong DB) từ chính simPlanId khách gửi lên khi
 * đặt hàng — giá tính lại ở đây, không tin giá phía client gửi. Trả về null
 * nếu id không khớp định dạng hoặc tổ hợp GB/ngày không nằm trong tier hợp lệ.
 */
function resolveVirtualPlan(simPlanId) {
  const dailyMatch = simPlanId.match(DAILY_ID_RE);
  if (dailyMatch) {
    const [, tileCode, gbStr, daysStr] = dailyMatch;
    const gb = Number(gbStr);
    const days = Number(daysStr);
    if (!EU_DAILY_GB_TIERS.includes(gb) || !EU_DAILY_DAY_TIERS.includes(days)) return null;
    const tile = EU_VIRTUAL_TILES[tileCode];
    return {
      id: simPlanId,
      country: tile.country,
      countryCode: tile.countryCode,
      flag: tile.flag,
      region: "EUROPE",
      title: `${tile.country} ${gb} GB/ngày · ${days} ngày`,
      dataAmount: `${gb} GB/ngày`,
      dataAmountGb: gb,
      validityDays: days,
      carriers: tile.carriers,
      priceVnd: dailyPriceVnd(gb, days),
    };
  }

  const unlimitedMatch = simPlanId.match(UNLIMITED_ID_RE);
  if (unlimitedMatch) {
    const [, tileCode, daysStr] = unlimitedMatch;
    const days = Number(daysStr);
    if (!EU_UNLIMITED_DAY_TIERS.includes(days)) return null;
    const tile = EU_VIRTUAL_TILES[tileCode];
    return {
      id: simPlanId,
      country: tile.country,
      countryCode: tile.countryCode,
      flag: tile.flag,
      region: "EUROPE",
      title: `${tile.country} Không giới hạn · ${days} ngày`,
      dataAmount: "Không giới hạn",
      dataAmountGb: 50,
      validityDays: days,
      carriers: tile.carriers,
      priceVnd: unlimitedPriceVnd(days),
    };
  }

  return null;
}

module.exports = {
  EU_DAILY_GB_TIERS,
  EU_DAILY_DAY_TIERS,
  EU_UNLIMITED_DAY_TIERS,
  resolveVirtualPlan,
};
