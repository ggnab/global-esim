"use client";

import { useMemo, useState } from "react";
import { Check, Clock, Info, Minus, Phone, Plus, Star, Wifi, Zap } from "lucide-react";
import { Badge, CountryFlag } from "@/components/ui";
import { pricePerGb, regionLabel } from "@/services/sim-plan.service";
import { toVnd } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SimPlan, SimPlanCountryGroup } from "@/types/sim-plan";

type PlanType = "TOTAL" | "DAILY" | "UNLIMITED";

const PLAN_TYPE_TABS: { id: PlanType; label: string }[] = [
  { id: "TOTAL", label: "Data tổng" },
  { id: "DAILY", label: "Data hàng ngày" },
  { id: "UNLIMITED", label: "Data không giới hạn" },
];

/** Nhãn trục dung lượng theo từng loại — "Data tổng" mua theo một mức data cố
 *  định dùng dần, "Data hàng ngày" cấp lại theo từng ngày nên nhãn nói rõ là
 *  mức/ngày. "Data không giới hạn" không có trục này (xem `AMOUNT_AXIS`). */
const AMOUNT_LABEL: Partial<Record<PlanType, string>> = {
  TOTAL: "Chọn dung lượng",
  DAILY: "Chọn dung lượng mỗi ngày",
};

/**
 * Backend chưa có trường riêng cho loại gói nên suy ra từ chữ trong
 * `dataAmount`: "không giới hạn"/"unlimited" → Data không giới hạn,
 * "/ngày"/"mỗi ngày" (vd "2 GB/ngày") → Data hàng ngày, còn lại → Data tổng.
 */
const classifyPlan = (plan: SimPlan): PlanType => {
  const label = (plan.dataAmount ?? "").toLowerCase();
  if (label.includes("không giới hạn") || label.includes("unlimited")) return "UNLIMITED";
  if (label.includes("/ngày") || label.includes("mỗi ngày") || label.includes("/day")) return "DAILY";
  return "TOTAL";
};

/**
 * Bảng chọn gói của một quốc gia — dùng chung cho modal (`PlanDetailModal`,
 * mở đè lên danh mục) và trang sản phẩm đầy đủ (`/products/[key]`).
 *
 * Hai trục lọc độc lập theo loại data: "Data tổng"/"Data hàng ngày" chọn cả
 * dung lượng lẫn số ngày, "Data không giới hạn" chỉ chọn số ngày (không có
 * mức data để chọn). Đổi trục này mà mất tổ hợp ở trục kia thì tự nhảy sang
 * lựa chọn hợp lệ gần nhất, giống bộ chọn màu/size thường thấy.
 *
 * Thông tin sản phẩm và đặc quyền gói cước lấy từ `defaultPlan` (gói gợi ý
 * ban đầu) chứ không phải gói đang chọn — cố định, không đổi khi khách bấm
 * qua lại giữa các tab/lựa chọn, vì các trường đó (quốc gia, khu vực, tốc độ…)
 * vốn không phụ thuộc vào đang chọn tổ hợp nào.
 */
export function CountryPlanPicker({
  group,
  onAdd,
}: {
  group: SimPlanCountryGroup;
  /** Thêm vào giỏ — không thanh toán thẳng từ đây, khách qua giỏ hàng mới
   *  thanh toán. */
  onAdd: (plan: SimPlan, quantity: number) => void;
}) {
  // Mặc định chọn gói bán chạy nếu có, không thì lấy gói đầu — khách vào là
  // thấy ngay một gợi ý hợp lý thay vì bảng trống chờ tự chọn. Quốc gia chưa
  // có gói nào thì `defaultPlan` là null — các state dưới vẫn cần giá trị
  // khởi tạo hợp lệ, dù rồi sẽ không khớp gói nào và `plan` cuối cùng là null.
  const defaultPlan = group.plans.find((p) => p.isBestSeller) ?? group.plans[0] ?? null;
  const [selectedType, setSelectedType] = useState<PlanType>(defaultPlan ? classifyPlan(defaultPlan) : "TOTAL");
  const [selectedAmountGb, setSelectedAmountGb] = useState(defaultPlan?.dataAmountGb ?? 0);
  const [selectedDuration, setSelectedDuration] = useState(defaultPlan?.validityDays ?? 0);
  const [qty, setQty] = useState(1);

  const hasAmountAxis = selectedType !== "UNLIMITED";

  const plansOfType = useMemo(
    () => group.plans.filter((p) => classifyPlan(p) === selectedType),
    [group.plans, selectedType],
  );
  const amounts = useMemo(
    () => Array.from(new Set(plansOfType.map((p) => p.dataAmountGb))).sort((a, b) => a - b),
    [plansOfType],
  );
  // "Không giới hạn" không có trục dung lượng — mọi gói của loại này đều vào
  // chung một nhóm, chỉ lọc tiếp theo số ngày.
  const poolForAmount = useMemo(
    () => (hasAmountAxis ? plansOfType.filter((p) => p.dataAmountGb === selectedAmountGb) : plansOfType),
    [plansOfType, hasAmountAxis, selectedAmountGb],
  );
  const durations = useMemo(
    () => Array.from(new Set(poolForAmount.map((p) => p.validityDays))).sort((a, b) => a - b),
    [poolForAmount],
  );
  const plan = poolForAmount.find((p) => p.validityDays === selectedDuration) ?? poolForAmount[0] ?? null;

  const selectType = (type: PlanType) => {
    setSelectedType(type);
    const candidates = group.plans.filter((p) => classifyPlan(p) === type);
    const first = candidates.find((p) => p.isBestSeller) ?? candidates[0];
    if (first) {
      setSelectedAmountGb(first.dataAmountGb);
      setSelectedDuration(first.validityDays);
    }
  };

  const selectAmount = (amountGb: number) => {
    setSelectedAmountGb(amountGb);
    // Số ngày đang chọn không còn ở mức data mới thì lấy mốc đầu tiên có sẵn,
    // còn vẫn hợp lệ thì giữ nguyên — đổi dung lượng không nên làm mất luôn
    // lựa chọn số ngày khách vừa chọn nếu không cần thiết.
    const candidates = plansOfType.filter((p) => p.dataAmountGb === amountGb);
    if (!candidates.some((p) => p.validityDays === selectedDuration)) {
      const first = candidates[0];
      if (first) setSelectedDuration(first.validityDays);
    }
  };

  const selectDuration = (days: number) => {
    setSelectedDuration(days);
    if (!hasAmountAxis) return;
    const candidates = plansOfType.filter((p) => p.validityDays === days);
    if (!candidates.some((p) => p.dataAmountGb === selectedAmountGb)) {
      const first = candidates[0];
      if (first) setSelectedAmountGb(first.dataAmountGb);
    }
  };

  return (
    <>
      {/* Banner cờ gọn lại — chỉ còn dải mỏng, để bảng chọn gói bên dưới mới
          là trọng tâm thị giác của trang thay vì mảng gradient lớn này. */}
      <div className="flex items-center gap-3 rounded-t-xl bg-[linear-gradient(135deg,#1e1b4b,#312e81_55%,#0e7490)] px-6 py-3.5 text-white sm:px-7">
        <div
          aria-hidden="true"
          className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-white/20 bg-white/10 text-white/75"
        >
          <CountryFlag code={group.countryCode} />
        </div>
        <h3 className="min-w-0 truncate text-[16px] font-bold leading-tight">{group.country}</h3>
        {group.isBestSeller && (
          <Badge variant="onDark" className="shrink-0 bg-[#facc15]/15 text-[#facc15]">
            {/* al-star-glow: cùng hiệu ứng phát sáng với ★ đánh giá ở hero */}
            <Star className="al-star-glow h-3 w-3 fill-current" aria-hidden="true" /> Bán chạy
          </Badge>
        )}
        <Badge variant="onDark" className="ml-auto shrink-0">
          5G READY
        </Badge>
      </div>

      {/* Loại data — luôn hiện đủ 3 tab để nhất quán giữa các quốc gia, kể cả
          khi tab đó chưa có gói nào (xem ghi chú ở classifyPlan). */}
      <div className="al-scroll flex gap-1 overflow-x-auto border-b border-line-2 px-7 pt-5">
        {PLAN_TYPE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => selectType(tab.id)}
            aria-pressed={selectedType === tab.id}
            className={cn(
              "shrink-0 rounded-t-[10px] border-b-2 px-4 py-2.5 text-[13px] font-semibold transition-colors",
              selectedType === tab.id
                ? "border-brand text-brand"
                : "border-transparent text-slate-mute hover:text-ink",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-7">
        {/* Không còn chia 2 cột với khối thanh toán bên cạnh — để trọn chiều
            rộng cho khu vực chọn gói, lưới ô vì vậy chia được nhiều cột hơn
            ở màn hình rộng. */}
        {hasAmountAxis && amounts.length > 1 && (
          <div className="mb-7">
            <h4 className="text-[13px] font-bold uppercase tracking-[0.08em] text-slate-mute">
              {AMOUNT_LABEL[selectedType]}
            </h4>
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {amounts.map((amountGb) => {
                const active = selectedAmountGb === amountGb;
                return (
                  <button
                    key={amountGb}
                    type="button"
                    onClick={() => selectAmount(amountGb)}
                    aria-pressed={active}
                    className={cn(
                      "flex min-h-[64px] items-center justify-center rounded-[14px] border-2 px-3 py-4 text-center text-[16px] font-extrabold transition-all",
                      active
                        ? "border-brand bg-[#f7f8ff] text-brand shadow-[0_4px_14px_rgba(37,99,235,0.16)]"
                        : "border-line bg-surface text-ink hover:border-brand-3",
                    )}
                  >
                    {/* Luôn hiện đúng dạng "X GB" — không lấy nguyên chuỗi
                        `dataAmount` lưu trong DB vì vài gói có hậu tố khác
                        nhau (vd "4G/5G"), làm ô dài ngắn lệch nhau. */}
                    {amountGb} GB
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {durations.length > 1 && (
          <div className="mb-7">
            <h4 className="text-[13px] font-bold uppercase tracking-[0.08em] text-slate-mute">Bạn đi bao lâu?</h4>
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {durations.map((days) => {
                const active = selectedDuration === days;
                return (
                  <button
                    key={days}
                    type="button"
                    onClick={() => selectDuration(days)}
                    aria-pressed={active}
                    className={cn(
                      "flex min-h-[64px] items-center justify-center gap-1 rounded-[14px] border-2 px-3 py-4 text-center text-[16px] font-extrabold transition-all",
                      active
                        ? "border-brand bg-[#f7f8ff] text-brand shadow-[0_4px_14px_rgba(37,99,235,0.16)]"
                        : "border-line bg-surface text-ink hover:border-brand-3",
                    )}
                  >
                    {days} <span className="text-[12px] font-semibold text-slate-mute">Ngày</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!plan && (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line py-12 text-center">
            <Info className="h-6 w-6 text-slate-mute" aria-hidden="true" />
            <p className="text-sm font-semibold text-ink">Chưa có gói loại này cho {group.country}</p>
            <p className="max-w-xs text-[12.5px] text-slate-mute">Thử chọn loại data khác ở tab phía trên.</p>
          </div>
        )}

        {/* Thanh toán dạng thẻ tối — hàng trên "Tổng cộng" + giá (nhân theo số
            lượng), hàng dưới bộ đếm số lượng và nút "Thêm vào giỏ hàng" viên
            thuốc trắng. Không có lối mua thẳng ở đây nữa — khách thêm vào giỏ
            rồi thanh toán từ trang giỏ hàng. */}
        {plan && (
          <div className="mt-8 rounded-[20px] bg-[linear-gradient(135deg,#1e1b4b,#312e81_55%,#0e7490)] p-5 text-white">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[15px] font-bold">Tổng cộng</span>
              </div>
              <div className="flex items-baseline gap-2">
                {(() => {
                  const perGb = pricePerGb(plan);
                  return perGb != null && <span className="text-[12.5px] text-white/55">≈ {toVnd(perGb)}/GB</span>;
                })()}
                {plan.originalPriceVnd > plan.priceVnd && (
                  <span className="text-[12.5px] text-white/45 line-through">{toVnd(plan.originalPriceVnd * qty)}</span>
                )}
                <span className="al-tabular text-[22px] font-extrabold">{toVnd(plan.priceVnd * qty)}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <div className="flex shrink-0 items-center justify-between rounded-[12px] border border-white/15 bg-white/8 p-1.5">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  disabled={qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="grid h-9 w-9 place-items-center rounded-[8px] text-white transition-colors hover:bg-white/10 disabled:opacity-30"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="al-tabular w-8 text-center text-[15px] font-bold">{qty}</span>
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  disabled={qty >= 10}
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  className="grid h-9 w-9 place-items-center rounded-[8px] text-white transition-colors hover:bg-white/10 disabled:opacity-30"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onAdd(plan, qty)}
                className="flex h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-white text-[15px] font-bold text-ink transition-opacity hover:opacity-90"
              >
                <Plus className="h-4 w-4" aria-hidden="true" /> Thêm vào giỏ hàng
              </button>
            </div>
          </div>
        )}

        {/* Thông tin + đặc quyền lấy từ defaultPlan (cố định) — nằm dưới toàn
            bộ khu vực chọn sản phẩm, không đổi khi khách bấm qua lại giữa các
            tab/lựa chọn ở trên. */}
        {defaultPlan && (
          <div className="mt-10 border-t border-line-2 pt-8">
            <h4 className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-slate-mute">Thông tin sản phẩm</h4>
            <div className="mt-3 grid gap-x-6 sm:grid-cols-2">
              {[
                { label: "Quốc gia", value: defaultPlan.country },
                { label: "Khu vực", value: regionLabel(defaultPlan.region) },
              ].map((row) => (
                <div key={row.label} className="flex justify-between border-b border-line-2 py-2.5">
                  <span className="text-[13px] text-slate-mute">{row.label}</span>
                  <span className="text-[13px] font-semibold text-ink">{row.value}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-line-2 sm:grid-cols-4">
              {[
                { icon: Zap, label: "Tốc độ", value: defaultPlan.networkSpeed || "4G/5G" },
                { icon: Wifi, label: "Hotspot", value: "Hỗ trợ" },
                { icon: Clock, label: "Kích hoạt", value: "Tức thì" },
                { icon: Phone, label: "Số điện thoại", value: "Không cần" },
              ].map((info) => (
                <div key={info.label} className="bg-canvas px-3 py-3 text-center">
                  <info.icon className="mx-auto h-4 w-4 text-slate-mute" aria-hidden="true" />
                  <p className="mt-1.5 text-[10.5px] text-slate-mute">{info.label}</p>
                  <p className="text-[13px] font-semibold text-ink">{info.value}</p>
                </div>
              ))}
            </div>

            {defaultPlan.features.length > 0 && (
              <div className="mt-6">
                <h4 className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-slate-mute">Đặc quyền gói cước</h4>
                <ul className="mt-3 space-y-2">
                  {defaultPlan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-[13.5px] text-ink">
                      <span aria-hidden="true" className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-[#e7f8f1]">
                        <Check className="h-3 w-3 text-[#047857]" />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
