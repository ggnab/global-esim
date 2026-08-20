"use client";

import { useEffect, useState } from "react";
import { ChevronDown, QrCode, RadioTower, Search, Smartphone } from "lucide-react";
import { Header } from "@/components/layout/header";
import { HeroGlobe } from "@/components/features/hero-globe";
import { scrollToId } from "@/lib/scroll";
import { Button } from "@/components/ui";
import type { useCatalogPlans } from "@/hooks/use-catalog-plans";

const BENEFITS = [
  { icon: Smartphone, title: "Giữ SIM chính", desc: "Nhận OTP ngân hàng" },
  { icon: RadioTower, title: "Tốc độ 5G", desc: "Kết nối ngay" },
  { icon: QrCode, title: "Kích hoạt tức thì", desc: "Quét mã QR" },
];

/** `format` chạy trên giá trị đang đếm dở, không phải trên `target` — mỗi khung
 *  hình gọi lại nên phải là hàm thuần, không đọc state gì khác. */
const HERO_STATS: { value: string; label: string; countTo?: number; format?: (value: number) => string }[] = [
  { value: "190+", label: "Quốc gia & vùng lãnh thổ" },
  {
    value: "2.4M",
    label: "eSIM đã kích hoạt",
    countTo: 2_400_000,
    format: (v) => (v / 1_000_000).toFixed(1) + "M",
  },
  {
    value: "4.9★",
    label: "Đánh giá trung bình",
    countTo: 4.9,
    format: (v) => v.toFixed(1),
  },
  { value: "<60s", label: "Thời gian kích hoạt" },
];

/**
 * Đếm từ 0 lên `target` mỗi lần component gắn vào trang (tức mỗi lần tải
 * trang chủ), qua `format` để ra đúng dạng hiển thị (vd 2_400_000 -> "2.4M",
 * 4.9 -> "4.9") — dừng đúng bằng `format(target)` nên luôn khớp `value` gốc.
 */
function CountUpStat({ target, format }: { target: number; format: (value: number) => string }) {
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(format(target));
      return;
    }

    const durationMs = 1400;
    const start = performance.now();
    let frame: number;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      // ease-out cubic — chạy nhanh lúc đầu, chậm dần khi tới gần đích.
      const eased = 1 - (1 - progress) ** 3;
      if (progress >= 1) {
        setDisplay(format(target));
        return;
      }
      setDisplay(format(target * eased));
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, format]);

  return <>{display}</>;
}


/**
 * Hero chiếm trọn màn hình của trang chủ: tiêu đề, thanh tìm nhanh, khối lợi
 * ích, số liệu và quả địa cầu.
 *
 * Nhận nguyên `catalog` vì thanh tìm nhanh ghi thẳng vào state của lưới bên
 * dưới — hai nơi dùng chung một nguồn, không đồng bộ qua lại.
 */
export function HeroSection({ catalog }: { catalog: ReturnType<typeof useCatalogPlans> }) {
  return (
    <section className="al-square al-mesh relative flex min-h-dvh flex-col overflow-hidden rounded-b-[40px] pb-7 pt-[72px] text-white">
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

        {/* Thanh tìm kiếm nổi — chỉ còn ô điểm đến, chiều dài (max-w-[720px])
            giữ nguyên như khi còn 3 ô: ô điểm đến flex-1 giãn ra lấp chỗ trống. */}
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
          {HERO_STATS.map((stat) => {
            // Ngôi sao tách khỏi chuỗi để tô vàng + phát sáng riêng — phần số
            // (kể cả khi đang đếm chạy) vẫn trắng đồng bộ với số liệu còn lại.
            const hasStar = stat.value.includes("★");
            return (
              <div key={stat.label}>
                <p className="al-tabular text-[30px] font-bold">
                  {stat.countTo && stat.format ? (
                    <CountUpStat target={stat.countTo} format={stat.format} />
                  ) : (
                    stat.value.replace("★", "")
                  )}
                  {hasStar && (
                    <span aria-hidden="true" className="al-star-glow">
                      ★
                    </span>
                  )}
                </p>
                <p className="mt-1 text-[12.5px] text-white/50">{stat.label}</p>
              </div>
            );
          })}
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
  );
}
