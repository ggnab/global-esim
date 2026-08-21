import Link from "next/link";
import { ArrowRight, Globe2, Signal } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Badge, Card, Eyebrow } from "@/components/ui";

/** Nhà mạng thật sự đang phục vụ các gói cước hiện có trên AirLink — lấy từ
 *  field `carriers` của dữ liệu gói, không liệt kê nhà mạng chưa có gói nào. */
const CARRIER_GROUPS = [
  { region: "Châu Á", carriers: ["SK Telecom (Hàn Quốc)", "NTT Docomo, SoftBank (Nhật Bản)", "Chunghwa Telecom (Đài Loan)", "Singtel (Singapore)", "AIS (Thái Lan)", "China Unicom, HK3 (Trung Quốc & Hồng Kông)"] },
  { region: "Châu Âu", carriers: ["Vodafone, Orange, Deutsche Telekom (đa quốc gia)", "Orange France (Pháp)"] },
  { region: "Châu Mỹ", carriers: ["Rogers, Bell (Canada)", "T-Mobile (Hoa Kỳ)"] },
  { region: "Châu Đại Dương", carriers: ["Telstra, Optus (Úc)"] },
];

const TOTAL_CARRIERS = CARRIER_GROUPS.reduce((sum, g) => sum + g.carriers.length, 0);

/**
 * Minh hoạ cột phát sóng dựng tay bằng SVG (không có ảnh chụp/ảnh AI thật —
 * dự án không có công cụ sinh ảnh) — sóng lan toả từ cột trung tâm, các nút
 * mạng đối tác trôi nổi xung quanh, cùng bố cục với trang Điều khoản/Chính
 * sách bảo mật để nhất quán hình ảnh toàn site.
 */
function CarrierIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 320" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="carrier-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="60%" stopColor="#4338ca" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <radialGradient id="carrier-glow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="160" cy="150" r="150" fill="url(#carrier-glow)" />

      {/* Cột phát sóng + sóng lan toả */}
      <g transform="translate(160 190)">
        <path d="M-7 46 L0 -56 L7 46 Z" fill="url(#carrier-grad)" />
        <circle cx="0" cy="-58" r="7" fill="url(#carrier-grad)" />
        <rect x="-16" y="44" width="32" height="8" rx="4" fill="url(#carrier-grad)" />
        <path d="M-28 -22 a38 38 0 0 1 56 0" fill="none" stroke="white" strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round" />
        <path d="M-42 -36 a58 58 0 0 1 84 0" fill="none" stroke="white" strokeOpacity="0.32" strokeWidth="4" strokeLinecap="round" />
        <path d="M-56 -50 a78 78 0 0 1 112 0" fill="none" stroke="white" strokeOpacity="0.16" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* Nút mạng đối tác trôi nổi, nối về cột trung tâm bằng đường mảnh */}
      <g stroke="white" strokeOpacity="0.18" strokeWidth="1.5">
        <line x1="160" y1="150" x2="66" y2="88" />
        <line x1="160" y1="150" x2="256" y2="100" />
        <line x1="160" y1="150" x2="246" y2="236" />
      </g>
      <g>
        <circle cx="66" cy="88" r="20" fill="white" fillOpacity="0.1" stroke="white" strokeOpacity="0.25" />
        <circle cx="66" cy="88" r="5" fill="white" />
      </g>
      <g>
        <circle cx="256" cy="100" r="20" fill="white" fillOpacity="0.1" stroke="white" strokeOpacity="0.25" />
        <circle cx="256" cy="100" r="5" fill="white" />
      </g>
      <g>
        <circle cx="246" cy="236" r="20" fill="white" fillOpacity="0.1" stroke="white" strokeOpacity="0.25" />
        <circle cx="246" cy="236" r="5" fill="white" />
      </g>
    </svg>
  );
}

const REGION_ICONS: Record<string, typeof Signal> = {
  "Châu Á": Signal,
  "Châu Âu": Globe2,
  "Châu Mỹ": Signal,
  "Châu Đại Dương": Globe2,
};

/** Trang đối tác nhà mạng — nội dung tĩnh, dữ liệu lấy từ carriers thật của
 *  các gói đang bán (xem ghi chú ở CARRIER_GROUPS). */
export default function CarrierPartnersPage() {
  return (
    <main className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* ===== Hero ===== */}
      <section className="al-square al-mesh relative overflow-hidden rounded-b-[40px] pb-14 pt-[72px] text-white">
        <div aria-hidden="true" className="absolute inset-0 al-grid-overlay opacity-35" />
        <Header onDark />

        <div className="relative mx-auto flex w-full max-w-[1080px] flex-col items-center gap-8 px-6 pt-10 text-center sm:px-10 sm:pt-14 lg:flex-row lg:items-center lg:gap-10 lg:text-left">
          <div className="lg:flex-1">
            <Eyebrow className="text-aqua-2">Hạ tầng mạng</Eyebrow>
            <h1 className="al-fade-up mt-3 text-[34px] font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-[44px]">
              Sóng khoẻ khắp nơi, <span className="al-gradient-text">nhờ đối tác thật</span>
            </h1>
            <p className="al-fade-up [animation-delay:90ms] mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-white/68 lg:mx-0">
              AirLink kết nối qua mạng lưới nhà mạng viễn thông tại từng quốc gia, tự động chọn nhà mạng có tốc độ
              tốt nhất trong khu vực phủ sóng của mỗi gói cước.
            </p>

            <div className="al-fade-up [animation-delay:150ms] mt-8 flex justify-center gap-8 sm:gap-10 lg:justify-start">
              <div>
                <p className="al-tabular text-[26px] font-bold sm:text-[30px]">{CARRIER_GROUPS.length}</p>
                <p className="mt-1 text-[12px] text-white/55">Khu vực phủ sóng</p>
              </div>
              <div>
                <p className="al-tabular text-[26px] font-bold sm:text-[30px]">{TOTAL_CARRIERS}+</p>
                <p className="mt-1 text-[12px] text-white/55">Nhà mạng đối tác</p>
              </div>
              <div>
                <p className="al-tabular text-[26px] font-bold sm:text-[30px]">190+</p>
                <p className="mt-1 text-[12px] text-white/55">Quốc gia & vùng lãnh thổ</p>
              </div>
            </div>
          </div>

          <CarrierIllustration className="al-fade-up [animation-delay:180ms] h-[220px] w-[220px] shrink-0 sm:h-[260px] sm:w-[260px]" />
        </div>
      </section>

      {/* ===== Danh sách đối tác theo khu vực ===== */}
      <section className="mx-auto w-full max-w-[880px] flex-1 px-6 py-14 sm:px-10">
        <div className="grid gap-4 sm:grid-cols-2">
          {CARRIER_GROUPS.map((group) => {
            const Icon = REGION_ICONS[group.region] ?? Signal;
            return (
              <Card key={group.region} className="p-6">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-[linear-gradient(135deg,#eef0fe,#e4f7fb)] text-brand">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="text-[15px] font-bold text-ink">{group.region}</h2>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {group.carriers.map((carrier) => (
                    <Badge key={carrier} variant="default" className="h-auto whitespace-normal px-2.5 py-1.5 text-left leading-snug">
                      {carrier}
                    </Badge>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>

        <p className="mt-8 text-center text-[12px] text-slate-mute">
          Nhà mạng cụ thể của từng gói được ghi rõ trong trang chi tiết sản phẩm — có thể thay đổi theo thời gian tuỳ
          tình hình phủ sóng.
        </p>

        <div className="mt-10 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-[10px] bg-brand px-5 py-3 text-[14px] font-semibold text-white shadow-brand transition-opacity hover:opacity-90"
          >
            Xem gói eSIM theo quốc gia <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
