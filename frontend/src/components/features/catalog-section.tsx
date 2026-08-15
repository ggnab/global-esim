"use client";

import { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  Clock,
  Globe,
  Minus,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Wifi,
  Zap,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { simPlansApi } from "@/apis/sim-plans.api";
import { useCart } from "@/contexts/cart-context";
import { toVnd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge, Button, Card, Dialog, DialogContent, Eyebrow, FilterChip } from "@/components/ui";
import type { SimPlan, SimPlanRegion } from "@/types/sim-plan";

const REGION_TABS: { id: SimPlanRegion | "ALL"; label: string; icon: string }[] = [
  { id: "ALL", label: "Tất Cả Quốc Gia", icon: "🌐" },
  { id: "ASIA", label: "Châu Á", icon: "🌏" },
  { id: "EUROPE", label: "Châu Âu (EU)", icon: "🇪🇺" },
  { id: "AMERICAS", label: "Bắc Mỹ & Mỹ Latina", icon: "🇺🇸" },
  { id: "GLOBAL", label: "Gói Toàn Cầu", icon: "✈️" },
];

/** Lọc client-side trên dữ liệu đã có — không bịa tham số API mới. */
const DURATION_OPTIONS = [
  { value: "ALL", label: "Tất cả" },
  { value: "7", label: "Đến 7 ngày" },
  { value: "15", label: "Đến 15 ngày" },
  { value: "30", label: "Đến 30 ngày" },
];

const DATA_OPTIONS = [
  { value: "ALL", label: "Tất cả" },
  { value: "5", label: "Đến 5 GB" },
  { value: "10", label: "Đến 10 GB" },
  { value: "20", label: "Đến 20 GB" },
];

const HERO_STATS = [
  { value: "190+", label: "Quốc gia & vùng lãnh thổ" },
  { value: "2.4M", label: "eSIM đã kích hoạt" },
  { value: "4.9★", label: "Đánh giá trung bình" },
  { value: "<60s", label: "Thời gian kích hoạt" },
];

const STEPS = [
  {
    title: "Chọn gói & thanh toán",
    desc: "Chọn điểm đến, dung lượng phù hợp với chuyến đi và thanh toán an toàn chỉ trong vài bước.",
  },
  {
    title: "Quét mã QR",
    desc: "Nhận mã QR eSIM ngay trong email hoặc ứng dụng, quét bằng camera điện thoại để cài đặt.",
  },
  {
    title: "Hạ cánh là online",
    desc: "Kết nối tự động khi máy bay hạ cánh — không cần đổi SIM vật lý hay tìm cửa hàng.",
  },
];

/** Giá quy đổi trên mỗi GB, dùng cho cả thẻ gói lẫn modal chi tiết. */
function pricePerGb(plan: SimPlan): number | null {
  return plan.dataAmountGb > 0 ? Math.round(plan.priceVnd / plan.dataAmountGb) : null;
}

export function CatalogSection({ initialPlans }: { initialPlans: SimPlan[] }) {
  const cart = useCart();
  const [plans, setPlans] = useState(initialPlans);
  const [region, setRegion] = useState<SimPlanRegion | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [durationFilter, setDurationFilter] = useState("ALL");
  const [dataFilter, setDataFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const handle = setTimeout(() => {
      simPlansApi
        .list({ region: region === "ALL" ? undefined : region, search: search || undefined })
        .then(setPlans)
        .catch(() => undefined);
    }, 250);
    return () => clearTimeout(handle);
  }, [region, search]);

  const selected = plans.find((p) => p.id === selectedId) ?? null;

  // Reset số lượng mỗi lần mở một gói khác trong modal
  useEffect(() => {
    setQty(1);
  }, [selectedId]);

  const filteredPlans = plans.filter((p) => {
    if (durationFilter !== "ALL" && p.validityDays > Number(durationFilter)) return false;
    if (dataFilter !== "ALL" && p.dataAmountGb > Number(dataFilter)) return false;
    return true;
  });

  const handleAddToCart = () => {
    if (!selected) return;
    for (let i = 0; i < qty; i += 1) cart.addItem(selected);
    setSelectedId(null);
  };

  const selectedRegionLabel = selected ? REGION_TABS.find((t) => t.id === selected.region)?.label ?? selected.region : "";

  const selectedPerGb = selected ? pricePerGb(selected) : null;

  return (
    <>
      {/* A. Hero tối */}
      <section className="al-mesh relative overflow-hidden rounded-b-[40px] pb-28 pt-[72px] text-white">
        <div aria-hidden="true" className="absolute inset-0 al-grid-overlay opacity-35" />
        <Header onDark />

        <div className="relative mx-auto max-w-[1240px] px-6 pt-16 sm:px-10 sm:pt-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/8 px-3.5 py-1.5">
            <Badge variant="onDark">MỚI</Badge>
            <span className="text-[12.5px] font-medium text-white/80">Nhận mã QR eSIM kích hoạt tức thì</span>
          </div>

          <h1 className="mt-6 max-w-[720px] text-[46px] font-extrabold leading-[1.02] tracking-[-0.042em] sm:text-[60px] lg:text-[66px]">
            Du lịch quốc tế <span className="al-gradient-text">không lo mất kết nối</span>
          </h1>

          <p className="mt-5 max-w-[520px] text-[17.5px] text-white/66">
            Giữ nguyên SIM chính nhận OTP ngân hàng. Quét mã QR là có 5G tốc độ cao tại Nhật Bản, Hàn Quốc, Thái Lan,
            Châu Âu, Mỹ và hơn 190 quốc gia.
          </p>

          {/* Thanh tìm kiếm nổi */}
          <div className="mt-8 max-w-[720px] rounded-[20px] bg-white p-2.5 shadow-[0_24px_60px_rgba(3,7,25,0.45)]">
            <div className="flex flex-col divide-y divide-line sm:flex-row sm:items-stretch sm:divide-x sm:divide-y-0">
              <div className="flex-1 px-4 py-2.5">
                <label htmlFor="hero-search" className="block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-mute">
                  Điểm đến
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <Search className="h-4 w-4 shrink-0 text-slate-mute" aria-hidden="true" />
                  <input
                    id="hero-search"
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Bạn muốn đi đâu?"
                    className="w-full bg-transparent text-[15px] font-semibold text-ink placeholder:font-normal placeholder:text-slate-mute outline-none"
                  />
                </div>
              </div>

              <div className="relative px-4 py-2.5 sm:w-[152px]">
                <label htmlFor="hero-duration" className="block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-mute">
                  Thời gian
                </label>
                <select
                  id="hero-duration"
                  value={durationFilter}
                  onChange={(e) => setDurationFilter(e.target.value)}
                  className="mt-1 w-full appearance-none bg-transparent pr-5 text-[15px] font-semibold text-ink outline-none"
                >
                  {DURATION_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 h-3.5 w-3.5 translate-y-[5px] text-slate-mute"
                />
              </div>

              <div className="relative px-4 py-2.5 sm:w-[152px]">
                <label htmlFor="hero-data" className="block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-mute">
                  Dung lượng
                </label>
                <select
                  id="hero-data"
                  value={dataFilter}
                  onChange={(e) => setDataFilter(e.target.value)}
                  className="mt-1 w-full appearance-none bg-transparent pr-5 text-[15px] font-semibold text-ink outline-none"
                >
                  {DATA_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 h-3.5 w-3.5 translate-y-[5px] text-slate-mute"
                />
              </div>

              <div className="flex items-center p-1 sm:pl-2">
                <Button
                  type="button"
                  variant="brand"
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" })}
                >
                  Tìm gói
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-4 sm:gap-x-10">
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <p className="al-tabular text-[30px] font-bold">{stat.value}</p>
                <p className="mt-1 text-[12.5px] text-white/50">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* B. Section catalog */}
      <section id="catalog" className="bg-canvas pb-[76px] pt-[76px]">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Gói phổ biến</Eyebrow>
              <h2 className="mt-2 text-[34px] font-bold text-ink">Chọn điểm đến của bạn</h2>
            </div>
            <Button type="button" variant="outline">
              {filteredPlans.length} gói eSIM
            </Button>
          </div>

          <div className="al-scroll mt-7 flex gap-2.5 overflow-x-auto pb-1">
            {REGION_TABS.map((tab) => (
              <FilterChip key={tab.id} active={region === tab.id} onClick={() => setRegion(tab.id)}>
                <span aria-hidden="true">{tab.icon}</span>
                {tab.label}
              </FilterChip>
            ))}
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-[12.5px] text-slate-mute">
            <ShieldCheck className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            Cam kết hoàn tiền nếu lỗi kết nối
          </p>

          <div className="mt-6">
            {filteredPlans.length === 0 ? (
              <Card className="space-y-3 p-10 text-center">
                <Globe className="mx-auto h-12 w-12 text-slate-mute" aria-hidden="true" />
                <h3 className="text-base font-bold text-ink">Không tìm thấy gói eSIM phù hợp</h3>
                <p className="text-xs text-slate-mute">Thử tìm kiếm tên quốc gia khác hoặc bỏ bớt bộ lọc.</p>
                <Button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setRegion("ALL");
                    setDurationFilter("ALL");
                    setDataFilter("ALL");
                  }}
                >
                  Xem tất cả gói cước
                </Button>
              </Card>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {filteredPlans.map((item) => (
                  <PlanCard
                    key={item.id}
                    item={item}
                    onSelect={() => setSelectedId(item.id)}
                    onAdd={() => cart.addItem(item)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* C. Section "Đơn giản 3 bước" */}
      <section className="bg-canvas pb-24">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10">
          <div className="text-center">
            <Eyebrow>Cách hoạt động</Eyebrow>
            <h2 className="mt-2 text-[30px] font-bold text-ink">Đơn giản chỉ với 3 bước</h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <Card key={step.title} className="p-6">
                <div className="grid h-[38px] w-[38px] place-items-center rounded-[12px] bg-[linear-gradient(135deg,#eef0fe,#e4f7fb)] font-bold text-brand">
                  {i + 1}
                </div>
                <h3 className="mt-4 text-[18px] font-bold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-ink">{step.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* D. Modal chi tiết gói */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelectedId(null)}>
        {selected && (
          <DialogContent className="max-w-3xl p-0">
            <div className="rounded-t-xl bg-[radial-gradient(600px_300px_at_88%_-20%,rgba(6,182,212,0.55),transparent_60%),linear-gradient(135deg,#1e1b4b,#312e81_55%,#0e7490)] p-7 text-white">
              <div className="flex items-start gap-4">
                <div
                  aria-hidden="true"
                  className="grid h-[58px] w-[58px] shrink-0 place-items-center rounded-[16px] border border-white/15 bg-white/10 text-[28px]"
                >
                  {selected.flag}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="onDark">5G READY</Badge>
                    {selected.isBestSeller && (
                      <Badge variant="onDark">
                        <Star className="h-3 w-3 fill-current" aria-hidden="true" /> Bán chạy #1
                      </Badge>
                    )}
                  </div>
                  <h3 className="mt-2 text-[26px] font-bold leading-tight sm:text-[30px]">{selected.title}</h3>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[13px] text-white/70">
                    {selected.carriers.length > 0 && <span>{selected.carriers.join(", ")}</span>}
                    {selected.reviewsCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" aria-hidden="true" />
                          {selected.rating} ({selected.reviewsCount})
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[14px] bg-white/10 sm:grid-cols-4">
                {[
                  { icon: Zap, label: "Tốc độ", value: selected.networkSpeed || "4G/5G" },
                  { icon: Wifi, label: "Hotspot", value: "Hỗ trợ" },
                  { icon: Clock, label: "Kích hoạt", value: "Tức thì" },
                  { icon: Phone, label: "Số điện thoại", value: "Không cần" },
                ].map((info) => (
                  <div key={info.label} className="bg-white/7 px-3 py-3 text-center">
                    <info.icon className="mx-auto h-4 w-4 text-white/70" aria-hidden="true" />
                    <p className="mt-1.5 text-[10.5px] text-white/55">{info.label}</p>
                    <p className="text-[13px] font-semibold">{info.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-8 p-7 lg:grid-cols-[1fr_300px]">
              <div>
                <h4 className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-slate-mute">Thông số kỹ thuật</h4>
                <div className="mt-3 grid gap-x-6 sm:grid-cols-2">
                  {[
                    { label: "Quốc gia", value: selected.country },
                    { label: "Khu vực", value: selectedRegionLabel },
                    { label: "Dung lượng", value: selected.dataAmount || `${selected.dataAmountGb} GB` },
                    { label: "Thời hạn", value: `${selected.validityDays} ngày` },
                    { label: "Nhà mạng", value: selected.carriers.length > 0 ? selected.carriers.join(", ") : "—" },
                    {
                      label: "Đánh giá",
                      value: selected.reviewsCount > 0 ? `${selected.rating} ★ (${selected.reviewsCount})` : "Chưa có đánh giá",
                    },
                  ].map((row) => (
                    <div key={row.label} className="flex justify-between border-b border-line-2 py-2.5">
                      <span className="text-[13px] text-slate-mute">{row.label}</span>
                      <span className="text-[13px] font-semibold text-ink">{row.value}</span>
                    </div>
                  ))}
                </div>

                {selected.features.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-slate-mute">Đặc quyền gói cước</h4>
                    <ul className="mt-3 space-y-2">
                      {selected.features.map((f) => (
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
                <p className="text-[32px] font-bold tracking-[-0.03em] text-ink">{toVnd(selected.priceVnd)}</p>
                {selected.originalPriceVnd > selected.priceVnd && (
                  <p className="text-[13px] text-slate-mute line-through">{toVnd(selected.originalPriceVnd)}</p>
                )}
                {selectedPerGb != null && <p className="mt-1 text-[11.5px] text-slate-mute">≈ {toVnd(selectedPerGb)} mỗi GB</p>}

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

                <Button type="button" variant="brand" size="lg" className="mt-4 w-full" onClick={handleAddToCart}>
                  Thêm vào giỏ
                </Button>

                <p className="mt-3 text-center text-[11px] text-slate-mute">🔒 Thanh toán mã hoá · ↩︎ Hoàn tiền nếu lỗi</p>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}

function PlanCard({ item, onSelect, onAdd }: { item: SimPlan; onSelect: () => void; onAdd: () => void }) {
  const gbPrice = pricePerGb(item);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border bg-surface p-5 shadow-e1",
        item.isBestSeller ? "border-[#c7cbf8] shadow-[0_14px_40px_rgba(67,56,202,0.16)]" : "border-line",
      )}
    >
      {item.isBestSeller && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,var(--color-brand),var(--color-aqua))]"
        />
      )}

      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div
            aria-hidden="true"
            className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-[15px] border border-line bg-[#f3f5fb] text-[23px]"
          >
            {item.flag}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[18px] font-bold text-ink">{item.country}</p>
            {item.carriers.length > 0 && <p className="truncate text-[12.5px] text-slate-mute">{item.carriers.join(", ")}</p>}
          </div>
        </div>
        {item.isBestSeller && <Badge variant="brand">Bán chạy</Badge>}
      </div>

      <p className="mt-4">
        <b className="text-[27px] font-bold tracking-[-0.035em] text-ink">{item.dataAmount || `${item.dataAmountGb} GB`}</b>
        <span className="text-slate-ink"> / {item.validityDays} ngày</span>
      </p>

      {item.features.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {item.features.slice(0, 3).map((feat) => (
            <li key={feat} className="flex items-center gap-2 text-[12.5px] text-slate-ink">
              <span aria-hidden="true" className="grid h-[15px] w-[15px] shrink-0 place-items-center rounded-full bg-[#e7f8f1]">
                <Check className="h-2.5 w-2.5 text-[#047857]" />
              </span>
              <span className="truncate">{feat}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex items-end justify-between border-t border-line-2 pt-4">
        <div>
          <p className="text-[23px] font-bold text-ink">{toVnd(item.priceVnd)}</p>
          {gbPrice != null && <p className="text-[11.5px] text-slate-mute">≈ {toVnd(gbPrice)}/GB</p>}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Thêm ${item.title} vào giỏ hàng`}
            onClick={onAdd}
            className="grid h-8 w-8 place-items-center rounded-[9px] border border-line text-slate-ink transition-colors hover:bg-line-2 hover:text-ink"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <Button type="button" size="sm" variant={item.isBestSeller ? "default" : "outline"} onClick={onSelect}>
            Chọn gói
          </Button>
        </div>
      </div>
    </div>
  );
}
