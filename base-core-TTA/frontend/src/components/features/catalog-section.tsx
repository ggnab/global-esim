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
  QrCode,
  RadioTower,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Star,
  Wifi,
  Zap,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { HeroGlobe } from "@/components/features/hero-globe";
import { CatalogFilters } from "@/components/features/catalog-filters";
import { CatalogCart } from "@/components/features/catalog-cart";
import { BackToTop } from "@/components/features/back-to-top";
import { scrollToId } from "@/lib/scroll";
import { useCart } from "@/contexts/cart-context";
import { useCatalogPlans } from "@/hooks/use-catalog-plans";
import { DATA_OPTIONS, DURATION_OPTIONS, REGION_TABS, regionLabel } from "@/services/sim-plan.service";
import { toVnd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge, Button, Card, Dialog, DialogContent, Eyebrow, FilterChip } from "@/components/ui";
import type { SimPlan } from "@/types/sim-plan";

const BENEFITS = [
  { icon: Smartphone, title: "Giữ SIM chính", desc: "Nhận OTP ngân hàng" },
  { icon: RadioTower, title: "Tốc độ 5G", desc: "Kết nối ngay" },
  { icon: QrCode, title: "Kích hoạt tức thì", desc: "Quét mã QR" },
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
  const catalog = useCatalogPlans(initialPlans);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);

  const selected = catalog.filteredPlans.find((p) => p.id === selectedId) ?? null;

  // Reset số lượng mỗi lần mở một gói khác trong modal
  useEffect(() => {
    setQty(1);
  }, [selectedId]);

  const handleAddToCart = () => {
    if (!selected) return;
    for (let i = 0; i < qty; i += 1) cart.addItem(selected);
    setSelectedId(null);
  };

  const selectedRegionLabel = selected ? regionLabel(selected.region) : "";

  const selectedPerGb = selected ? pricePerGb(selected) : null;

  return (
    <>
      {/* A. Hero tối */}
      <section className="al-mesh relative flex min-h-dvh flex-col overflow-hidden rounded-b-[40px] pb-7 pt-[72px] text-white">
        <div aria-hidden="true" className="absolute inset-0 al-grid-overlay opacity-35" />
        <Header onDark />

        <div className="relative mx-auto flex w-full max-w-[1240px] flex-1 flex-col justify-center px-6 pb-16 pt-0 sm:px-10">
          {/* Trang trí: ẩn hẳn dưới lg vì ở mobile nó chỉ chen chỗ của phần chữ. */}
          <HeroGlobe className="pointer-events-none absolute bottom-28 top-0 -right-6 my-auto hidden w-[380px] lg:block xl:-right-2 xl:w-[420px]" />

          <h1 className="al-fade-up max-w-[720px] text-[46px] font-extrabold leading-[1.02] tracking-[-0.042em] sm:text-[60px] lg:text-[66px]">
            Du lịch quốc tế <span className="al-gradient-text">không lo mất kết nối</span>
          </h1>

          <p className="al-fade-up [animation-delay:90ms] mt-5 max-w-[520px] text-[17.5px] text-white/66">
            Giữ nguyên SIM chính nhận OTP ngân hàng. Quét mã QR là có 5G tốc độ cao tại Nhật Bản, Hàn Quốc, Thái Lan,
            Châu Âu, Mỹ và hơn 190 quốc gia.
          </p>

          {/* Thanh tìm kiếm nổi */}
          <div className="al-fade-up [animation-delay:180ms] mt-8 max-w-[720px] rounded-[20px] bg-white p-2.5 shadow-[0_24px_60px_rgba(3,7,25,0.45)]">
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
                    value={catalog.search}
                    onChange={(e) => catalog.setSearch(e.target.value)}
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
                  value={catalog.duration}
                  onChange={(e) => catalog.setDuration(e.target.value)}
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
                  value={catalog.dataMax}
                  onChange={(e) => catalog.setDataMax(e.target.value)}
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
                  onClick={() => scrollToId("catalog")}
                >
                  Tìm gói
                </Button>
              </div>
            </div>
          </div>

          <div className="al-fade-up [animation-delay:270ms] mt-10 lg:max-w-[720px]">
            <h2 className="text-[19px] font-bold text-white">Lợi ích khi dùng eSIM AirLink</h2>

            <ul className="mt-4 grid gap-3.5 sm:grid-cols-3">
              {BENEFITS.map(({ icon: Icon, title, desc }, index) => (
                <li
                  key={title}
                  className="flex items-center gap-3 rounded-[16px] border border-aqua/25 bg-white/6 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_10px_28px_rgba(3,7,25,0.38)]"
                >
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-[13px] border border-white/12 bg-white/8 text-aqua-2">
                    {/* Lệch pha từng thẻ, nếu cùng nhịp thì ba icon nháy đồng loạt
                        trông như đèn báo lỗi chứ không phải ánh sáng nền. */}
                    <span aria-hidden="true" className="al-icon-aura" style={{ animationDelay: `${index * 0.9}s` }} />
                    <Icon className="al-icon-lit h-[21px] w-[21px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-bold leading-tight text-white">{title}</p>
                    <p className="mt-0.5 text-[12px] text-white/55">{desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="al-fade-up [animation-delay:360ms] mt-14 grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-4 sm:gap-x-10 lg:max-w-[720px]">
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <p className="al-tabular text-[30px] font-bold">{stat.value}</p>
                <p className="mt-1 text-[12.5px] text-white/50">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Hero chiếm trọn màn hình nên phải có dấu hiệu còn nội dung bên dưới.
            Là <button> chứ không phải hình trang trí, để bàn phím dùng được. */}
        <button
          type="button"
          onClick={() => scrollToId("catalog")}
          className="relative z-10 mx-auto flex flex-col items-center gap-1.5 rounded-[10px] px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/40 transition-colors hover:text-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        >
          Xem gói cước
          <ChevronDown className="al-nudge h-4 w-4" aria-hidden="true" />
        </button>
      </section>

      {/* B. Section catalog */}
      <section id="catalog" className="bg-canvas pb-[76px] pt-[76px]">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Gói phổ biến</Eyebrow>
              <h2 className="mt-2 text-[34px] font-bold text-ink">Chọn điểm đến của bạn</h2>
            </div>
          </div>

          <div className="al-scroll mt-7 flex gap-2.5 overflow-x-auto pb-1">
            {REGION_TABS.map((tab) => (
              <FilterChip key={tab.id} active={catalog.region === tab.id} onClick={() => catalog.setRegion(tab.id)}>
                <span aria-hidden="true">{tab.icon}</span>
                {tab.label}
              </FilterChip>
            ))}
          </div>

          <div className="mt-4">
            <CatalogFilters catalog={catalog} />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
            <p className="al-tabular font-semibold text-slate-mute">
              Hiển thị {catalog.filteredPlans.length} gói cước eSIM quốc tế
            </p>
            <p className="flex items-center gap-1.5 font-semibold text-brand">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Cam kết hoàn tiền nếu lỗi kết nối
            </p>
          </div>

          <div className="mt-6">
            {catalog.filteredPlans.length === 0 ? (
              <Card className="space-y-3 p-10 text-center">
                <Globe className="mx-auto h-12 w-12 text-slate-mute" aria-hidden="true" />
                <h3 className="text-base font-bold text-ink">Không tìm thấy gói eSIM phù hợp</h3>
                <p className="text-xs text-slate-mute">Thử tìm kiếm tên quốc gia khác hoặc bỏ bớt bộ lọc.</p>
                <Button type="button" onClick={catalog.resetFilters}>
                  Xem tất cả gói cước
                </Button>
              </Card>
            ) : (
              <>
                <div ref={catalog.gridRef} className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {catalog.visiblePlans.map((item) => (
                    <PlanCard
                      key={item.id}
                      item={item}
                      onSelect={() => setSelectedId(item.id)}
                      onBuyNow={() => cart.addItem(item)}
                      onAddToCart={() => cart.addItem(item, { openDrawer: false })}
                    />
                  ))}
                </div>

                {catalog.isPaginated && (
                  <div className="mt-9 flex flex-col items-center gap-3">
                    {/* Cố ý KHÔNG dùng aria-live: con số này đổi theo từng ký tự gõ
                        vào ô tìm kiếm, để live region sẽ đọc liên tục rất phiền.
                        Phản hồi cho "Xem thêm" đã do việc chuyển focus đảm nhiệm. */}
                    <p className="al-tabular text-[12.5px] text-slate-mute">
                      Đang xem {catalog.visiblePlans.length} trong {catalog.filteredPlans.length} gói eSIM
                    </p>
                    {catalog.nextBatchSize > 0 && (
                      <Button type="button" variant="outline" size="lg" onClick={catalog.showMore}>
                        Xem thêm {catalog.nextBatchSize} gói
                      </Button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <CatalogCart />
        <BackToTop />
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
                        <span>{selected.reviewsCount} đã mua</span>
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
                      label: "Đã mua",
                      value: selected.reviewsCount > 0 ? `${selected.reviewsCount} lượt` : "Mới lên kệ",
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

function PlanCard({
  item,
  onSelect,
  onBuyNow,
  onAddToCart,
}: {
  item: SimPlan;
  onSelect: () => void;
  onBuyNow: () => void;
  onAddToCart: () => void;
}) {
  return (
    <div
      // tabIndex -1: không nằm trong luồng Tab bình thường, chỉ để nhận focus
      // bằng code sau khi bấm "Xem thêm".
      data-plan-card
      tabIndex={-1}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-e1",
        "transition-[border-color,box-shadow] hover:border-brand-3 hover:shadow-e2",
        "outline-none focus-visible:ring-4 focus-visible:ring-brand-2/25",
      )}
    >
      <div className="flex-1 space-y-4 p-5">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-[15px] border border-line bg-canvas text-[17px] font-extrabold tracking-tight text-slate-ink"
          >
            {item.countryCode || item.flag}
          </span>

          <div className="min-w-0">
            <span className="inline-block rounded-md bg-[#eef0fe] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-brand">
              {item.country}
            </span>
            {/* Stretched link: ::after phủ kín thẻ nên bấm bất kỳ đâu cũng mở
                chi tiết. Nút "Mua ngay" bên dưới phải có z-10 để nổi lên trên. */}
            <h3 className="mt-1 text-[15.5px] font-bold leading-snug text-ink transition-colors group-hover:text-brand">
              <button
                type="button"
                onClick={onSelect}
                className="rounded-sm text-left outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:underline"
              >
                {item.title}
              </button>
            </h3>
          </div>
        </div>

        <dl className="space-y-1.5 rounded-md border border-line-2 bg-canvas p-3">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-[12px] font-semibold text-slate-mute">Dung lượng Data:</dt>
            <dd className="rounded-md bg-[#e7f8f1] px-2 py-0.5 text-right text-[12px] font-bold text-[#047857]">
              {item.dataAmount || `${item.dataAmountGb} GB`}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-[12px] font-semibold text-slate-mute">Thời hạn sử dụng:</dt>
            <dd className="al-tabular text-[12px] font-bold text-ink">{item.validityDays} ngày</dd>
          </div>
        </dl>
      </div>

      <div className="space-y-2 border-t border-line-2 bg-canvas/70 px-5 pb-4 pt-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="flex flex-wrap items-baseline gap-1.5">
              <span className="al-tabular text-[19px] font-extrabold text-ink">{toVnd(item.priceVnd)}</span>
              {item.originalPriceVnd > item.priceVnd && (
                <span className="al-tabular text-[12px] text-slate-mute line-through">
                  {toVnd(item.originalPriceVnd)}
                </span>
              )}
            </p>
            {item.reviewsCount > 0 && (
              <p className="mt-0.5 text-[11px] text-slate-mute">{item.reviewsCount} đã mua</p>
            )}
          </div>

          {/* z-10 để nổi trên lớp phủ stretched link của tiêu đề */}
          <Button type="button" size="sm" className="relative z-10 shrink-0" onClick={onBuyNow}>
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" /> Mua ngay
          </Button>
        </div>

        {/* Nhẹ và hẹp có chủ đích: nút này là hành động phụ, để nguyên một
            thanh đặc chiếm hết bề ngang sẽ tranh mất sự chú ý của "Mua ngay"
            và làm thẻ cao thêm vô ích. aria-label ghi đủ tên gói vì nhãn
            "Thêm vào giỏ" lặp lại y hệt trên cả 8 thẻ. */}
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Thêm ${item.title} vào giỏ hàng`}
            className="relative z-10 h-[30px] gap-1.5 px-2.5 text-[12px] hover:bg-transparent hover:text-brand"
            onClick={onAddToCart}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Thêm vào giỏ
          </Button>
        </div>
      </div>
    </div>
  );
}
