"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Check, Clock, Info, Minus, Phone, Plus, Star, Wifi, Zap } from "lucide-react";
import { Badge, Button, CountryFlag } from "@/components/ui";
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

/**
 * Dữ liệu hiện chỉ phân biệt được "không giới hạn" (qua chữ trong
 * `dataAmount`) — chưa có gói nào mang tính chất "cấp lại mỗi ngày" thật sự,
 * nên mọi gói còn lại đều rơi vào "Data tổng". Tab "Data hàng ngày" vì vậy có
 * thể trống với toàn bộ quốc gia cho tới khi có gói loại đó trong hệ thống.
 */
const classifyPlan = (plan: SimPlan): PlanType => {
  const label = (plan.dataAmount ?? "").toLowerCase();
  if (label.includes("không giới hạn") || label.includes("unlimited")) return "UNLIMITED";
  return "TOTAL";
};

/**
 * Bảng chọn gói của một quốc gia — dùng chung cho modal (`PlanDetailModal`,
 * mở đè lên danh mục) và trang sản phẩm đầy đủ (`/products/[key]`).
 *
 * Ba lớp lọc từ trên xuống: loại data → số ngày (nếu quốc gia có nhiều mốc) →
 * mức data trong đúng số ngày đó. Quốc gia chỉ có một lựa chọn ở lớp nào thì
 * ẩn lớp đó đi, không bắt khách bấm vào một bảng chỉ có một ô.
 */
export function CountryPlanPicker({
  group,
  onAdd,
  onBuyNow,
}: {
  group: SimPlanCountryGroup;
  /** Thêm vào giỏ rồi quay về, KHÔNG mở ngăn kéo — khách xem tiếp. */
  onAdd: (plan: SimPlan, quantity: number) => void;
  /** Thêm vào giỏ rồi mở luôn ngăn kéo thanh toán. */
  onBuyNow: (plan: SimPlan, quantity: number) => void;
}) {
  // Mặc định chọn gói bán chạy nếu có, không thì lấy gói đầu — khách vào là
  // thấy ngay một gợi ý hợp lý thay vì bảng trống chờ tự chọn. Quốc gia chưa
  // có gói nào thì `defaultPlan` là null — các state dưới vẫn cần giá trị
  // khởi tạo hợp lệ, dù rồi sẽ không khớp gói nào và `plan` cuối cùng là null.
  const defaultPlan = group.plans.find((p) => p.isBestSeller) ?? group.plans[0] ?? null;
  const [selectedType, setSelectedType] = useState<PlanType>(defaultPlan ? classifyPlan(defaultPlan) : "TOTAL");
  const [selectedDuration, setSelectedDuration] = useState(defaultPlan?.validityDays ?? 0);
  const [selectedPlanId, setSelectedPlanId] = useState(defaultPlan?.id ?? "");
  const [qty, setQty] = useState(1);

  const plansOfType = useMemo(
    () => group.plans.filter((p) => classifyPlan(p) === selectedType),
    [group.plans, selectedType],
  );
  const durations = useMemo(
    () => Array.from(new Set(plansOfType.map((p) => p.validityDays))).sort((a, b) => a - b),
    [plansOfType],
  );
  const plansForDuration = plansOfType.filter((p) => p.validityDays === selectedDuration);
  const plan = plansForDuration.find((p) => p.id === selectedPlanId) ?? plansForDuration[0] ?? null;

  const selectType = (type: PlanType) => {
    setSelectedType(type);
    const candidates = group.plans.filter((p) => classifyPlan(p) === type);
    const first = candidates.find((p) => p.isBestSeller) ?? candidates[0];
    if (first) {
      setSelectedDuration(first.validityDays);
      setSelectedPlanId(first.id);
    }
  };

  const selectDuration = (days: number) => {
    setSelectedDuration(days);
    const firstMatch = plansOfType.find((p) => p.validityDays === days);
    if (firstMatch) setSelectedPlanId(firstMatch.id);
  };

  return (
    <>
      <div className="rounded-t-xl bg-[radial-gradient(600px_300px_at_88%_-20%,rgba(6,182,212,0.55),transparent_60%),linear-gradient(135deg,#1e1b4b,#312e81_55%,#0e7490)] p-7 text-white">
        <div className="flex items-center gap-4">
          <div
            aria-hidden="true"
            className="grid h-[58px] w-[58px] shrink-0 place-items-center overflow-hidden rounded-full border border-white/20 bg-white/10 text-white/75"
          >
            <CountryFlag code={group.countryCode} />
          </div>
          <div className="min-w-0">
            <Badge variant="onDark">5G READY</Badge>
            <h3 className="mt-2 text-[26px] font-bold leading-tight sm:text-[30px]">{group.country}</h3>
          </div>
        </div>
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
        {durations.length > 1 && (
          <div className="mb-6">
            <h4 className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-slate-mute">Bạn đi bao lâu?</h4>
            <div className="al-scroll mt-3 flex gap-2 overflow-x-auto pb-1">
              {durations.map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => selectDuration(days)}
                  aria-pressed={selectedDuration === days}
                  className={cn(
                    "shrink-0 rounded-[10px] border px-4 py-2 text-[13px] font-semibold transition-colors",
                    selectedDuration === days
                      ? "border-brand bg-brand text-white"
                      : "border-line bg-surface text-slate-ink hover:border-brand-3",
                  )}
                >
                  {days} Ngày
                </button>
              ))}
            </div>
          </div>
        )}

        {plansForDuration.length > 1 && (
          <div className="mb-6">
            <h4 className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-slate-mute">Chọn mức data</h4>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {plansForDuration.map((p) => {
                const active = p.id === plan?.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPlanId(p.id)}
                    aria-pressed={active}
                    className={cn(
                      "relative rounded-[12px] border-[1.5px] p-3.5 text-left transition-colors",
                      active ? "border-brand bg-[#f7f8ff]" : "border-line bg-surface hover:border-brand-3",
                    )}
                  >
                    {p.isBestSeller && (
                      <span className="absolute -top-2.5 left-3 rounded-full bg-[#059669] px-2 py-0.5 text-[10px] font-bold text-white">
                        Đề xuất
                      </span>
                    )}
                    <p className="text-[13.5px] font-bold text-ink">{p.dataAmount || `${p.dataAmountGb} GB`}</p>
                    <p className="mt-1 text-[13px] font-semibold text-brand">{toVnd(p.priceVnd)}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!plan ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line py-12 text-center">
            <Info className="h-6 w-6 text-slate-mute" aria-hidden="true" />
            <p className="text-sm font-semibold text-ink">Chưa có gói loại này cho {group.country}</p>
            <p className="max-w-xs text-[12.5px] text-slate-mute">Thử chọn loại data khác ở tab phía trên.</p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
            <div>
              <h4 className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-slate-mute">Thông tin sản phẩm</h4>
              <div className="mt-3 grid gap-x-6 sm:grid-cols-2">
                {[
                  { label: "Quốc gia", value: plan.country },
                  { label: "Khu vực", value: regionLabel(plan.region) },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between border-b border-line-2 py-2.5">
                    <span className="text-[13px] text-slate-mute">{row.label}</span>
                    <span className="text-[13px] font-semibold text-ink">{row.value}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-line-2 sm:grid-cols-4">
                {[
                  { icon: Zap, label: "Tốc độ", value: plan.networkSpeed || "4G/5G" },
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

              {plan.features.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-slate-mute">Đặc quyền gói cước</h4>
                  <ul className="mt-3 space-y-2">
                    {plan.features.map((f) => (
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

            <div className="h-fit rounded-lg border border-line bg-canvas p-5">
              {plan.isBestSeller && (
                <Badge variant="brand" className="mb-2">
                  <Star className="h-3 w-3 fill-current" aria-hidden="true" /> Bán chạy #1
                </Badge>
              )}
              <p className="text-[32px] font-bold tracking-[-0.03em] text-ink">{toVnd(plan.priceVnd)}</p>
              {plan.originalPriceVnd > plan.priceVnd && (
                <p className="text-[13px] text-slate-mute line-through">{toVnd(plan.originalPriceVnd)}</p>
              )}
              {(() => {
                const perGb = pricePerGb(plan);
                return perGb != null && <p className="mt-1 text-[11.5px] text-slate-mute">≈ {toVnd(perGb)} mỗi GB</p>;
              })()}

              <div className="mt-5 flex items-center justify-between rounded-[11px] border border-line bg-surface p-1.5">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  disabled={qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="grid h-8 w-8 place-items-center rounded-[8px] text-ink transition-colors hover:bg-line-2 disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="al-tabular text-[15px] font-bold text-ink">{qty}</span>
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  disabled={qty >= 10}
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  className="grid h-8 w-8 place-items-center rounded-[8px] text-ink transition-colors hover:bg-line-2 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <Button type="button" variant="brand" size="lg" className="mt-4 w-full" onClick={() => onBuyNow(plan, qty)}>
                Mua ngay <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button type="button" variant="outline" size="lg" className="mt-2 w-full" onClick={() => onAdd(plan, qty)}>
                <Plus className="h-4 w-4" aria-hidden="true" /> Thêm vào giỏ
              </Button>

              <p className="mt-3 text-center text-[11px] text-slate-mute">🔒 Thanh toán mã hoá · ↩︎ Hoàn tiền nếu lỗi</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
