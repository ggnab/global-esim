"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Compass,
  Globe2,
  HeartHandshake,
  ShieldCheck,
  Signal,
  Sparkles,
  Target,
  Wifi,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { BadgeDot, Button, Card, Eyebrow } from "@/components/ui";
import { cn } from "@/lib/utils";

const STATS = [
  { value: "190+", label: "Quốc gia & vùng lãnh thổ" },
  { value: "2.4M", label: "eSIM đã kích hoạt" },
  { value: "4.9★", label: "Đánh giá trung bình" },
  { value: "<60s", label: "Thời gian kích hoạt" },
];

const VALUES = [
  {
    icon: Wifi,
    title: "Giữ nguyên SIM chính",
    desc: "eSIM chỉ đảm nhận phần dữ liệu — số điện thoại chính vẫn nhận được cuộc gọi, SMS và mã OTP ngân hàng như bình thường.",
  },
  {
    icon: ShieldCheck,
    title: "Kích hoạt tức thì, minh bạch giá",
    desc: "Quét mã QR là có mạng trong chưa đầy một phút. Giá hiển thị đã là giá cuối cùng, không phụ phí ẩn.",
  },
  {
    icon: HeartHandshake,
    title: "Hỗ trợ tiếng Việt",
    desc: "Đội ngũ hỗ trợ nói tiếng Việt, hiểu đúng thắc mắc của khách Việt khi đi công tác hay du lịch nước ngoài.",
  },
];

const FOUNDERS = [
  {
    name: "Đặng Minh Khôi",
    role: "Nhà sáng lập & CEO",
    bio: "Từng làm việc trong ngành viễn thông trước khi bắt tay xây AirLink — muốn người Việt đi nước ngoài không phải loay hoay tìm SIM ngay khi xuống sân bay.",
    initials: "MK",
  },
  {
    name: "Ngô Thảo Vy",
    role: "Nhà sáng lập & CTO",
    bio: "Phụ trách kỹ thuật và vận hành nền tảng — ưu tiên hàng đầu là kích hoạt nhanh, ổn định, và trải nghiệm mua hàng không rối rắm.",
    initials: "TV",
  },
];

const FAQS = [
  {
    q: "eSIM là gì và khác gì SIM vật lý?",
    a: "eSIM là SIM điện tử được cài thẳng vào máy qua mã QR, không cần tháo lắp khay SIM. Máy vẫn giữ được SIM vật lý chính (nhận OTP, cuộc gọi như bình thường) trong khi eSIM đảm nhận phần dữ liệu di động ở nước ngoài.",
  },
  {
    q: "Kích hoạt eSIM AirLink như thế nào?",
    a: "Sau khi thanh toán, bạn nhận mã QR trong mục \"eSIM của tôi\". Vào Cài đặt → Mạng di động → Thêm eSIM, quét mã là xong — nên kích hoạt khi còn Wi-Fi, trước khi lên máy bay.",
  },
  {
    q: "Máy của tôi có dùng được eSIM không?",
    a: "Phần lớn điện thoại đời 2019 trở lên (iPhone XS trở lên, nhiều dòng Samsung/Google Pixel cao cấp) hỗ trợ eSIM và đã mở khoá mạng. Xem danh sách chi tiết ở trang Kiểm tra thiết bị.",
  },
  {
    q: "AirLink phủ sóng những quốc gia nào?",
    a: "190+ quốc gia và vùng lãnh thổ, từ gói riêng từng nước đến gói vùng (Châu Âu, Đông Nam Á...) và gói toàn cầu. Xem đầy đủ ở trang danh mục gói cước.",
  },
];

function FaqItem({ q, a, defaultOpen = false }: { q: string; a: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-line bg-surface shadow-e1">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className="text-[14px] font-bold text-ink">{q}</span>
        <ChevronDown
          className={cn("h-4 w-4 shrink-0 text-slate-mute transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      {open && <p className="px-5 pb-4 text-[13px] leading-relaxed text-slate-ink">{a}</p>}
    </div>
  );
}

/** Trang giới thiệu công ty — nội dung tĩnh, không có state phụ thuộc backend
 *  (trừ accordion FAQ). Bố cục theo mô-típ trang "About" phổ biến của các
 *  hãng eSIM quốc tế: hero → số liệu tin cậy → tầm nhìn/sứ mệnh → giá trị →
 *  đội ngũ → phủ sóng → CTA → FAQ. */
export default function AboutPage() {
  return (
    <main className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* ===== Hero ===== */}
      <section className="al-square al-mesh relative overflow-hidden rounded-b-[40px] pb-16 pt-[72px] text-white">
        <div aria-hidden="true" className="absolute inset-0 al-grid-overlay opacity-35" />
        <Header onDark />

        <div className="relative mx-auto w-full max-w-[880px] px-6 pt-14 text-center sm:px-10 sm:pt-20">
          <Eyebrow className="text-aqua-2">Về chúng tôi</Eyebrow>
          <h1 className="al-fade-up mt-3 text-[36px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[48px]">
            Du lịch quốc tế, <span className="al-gradient-text">không lo mất kết nối</span>
          </h1>
          <p className="al-fade-up [animation-delay:90ms] mx-auto mt-4 max-w-xl text-[15.5px] leading-relaxed text-white/68">
            AirLink là nền tảng bán và quản lý eSIM du lịch dành cho người Việt — mua gói dữ liệu quốc tế, quét mã QR
            là có mạng, không cần đổi SIM vật lý hay tìm cửa hàng khi vừa xuống sân bay.
          </p>

          <div className="al-fade-up [animation-delay:180ms] mt-11 grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-4">
            {STATS.map((stat) => {
              const hasStar = stat.value.includes("★");
              return (
                <div key={stat.label}>
                  <p className="al-tabular text-[26px] font-bold sm:text-[30px]">
                    {stat.value.replace("★", "")}
                    {hasStar && (
                      <span aria-hidden="true" className="al-star-glow">
                        ★
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-[12px] text-white/55">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== Tầm nhìn & Sứ mệnh ===== */}
      <section className="mx-auto w-full max-w-[1080px] px-6 py-16 sm:px-10">
        <div className="grid gap-5 sm:grid-cols-2">
          <Card className="p-7">
            <span className="grid h-11 w-11 place-items-center rounded-[13px] bg-[linear-gradient(135deg,#eef0fe,#e4f7fb)] text-brand">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-[18px] font-bold text-ink">Tầm nhìn</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-slate-ink">
              Trở thành lựa chọn kết nối mặc định của người Việt mỗi khi ra nước ngoài — nhanh, minh bạch, không cần
              tính toán phức tạp trước chuyến đi.
            </p>
          </Card>
          <Card className="p-7">
            <span className="grid h-11 w-11 place-items-center rounded-[13px] bg-[linear-gradient(135deg,#eef0fe,#e4f7fb)] text-brand">
              <Target className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-[18px] font-bold text-ink">Sứ mệnh</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-slate-ink">
              Gỡ bỏ rào cản kết nối khi du lịch hoặc công tác quốc tế — giữ nguyên số điện thoại chính, kích hoạt dữ
              liệu ngay tại chỗ, giá rõ ràng ngay từ đầu.
            </p>
          </Card>
        </div>
      </section>

      {/* ===== Vì sao chọn AirLink ===== */}
      <section className="bg-surface py-16">
        <div className="mx-auto w-full max-w-[1080px] px-6 sm:px-10">
          <div className="text-center">
            <Eyebrow>Giá trị cốt lõi</Eyebrow>
            <h2 className="mt-2 text-[26px] font-bold text-ink sm:text-[30px]">Vì sao chọn AirLink</h2>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {VALUES.map((item) => (
              <div key={item.title} className="rounded-xl border border-line bg-canvas p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-[linear-gradient(135deg,#eef0fe,#e4f7fb)] text-brand">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-3.5 text-sm font-bold text-ink">{item.title}</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-mute">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Đội ngũ sáng lập ===== */}
      <section className="mx-auto w-full max-w-[1080px] px-6 py-16 sm:px-10">
        <div className="text-center">
          <Eyebrow>Con người</Eyebrow>
          <h2 className="mt-2 text-[26px] font-bold text-ink sm:text-[30px]">Đội ngũ sáng lập</h2>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {FOUNDERS.map((person) => (
            <Card key={person.name} className="flex items-start gap-4 p-6">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,var(--color-brand-2),var(--color-aqua))] text-[16px] font-bold text-white">
                {person.initials}
              </span>
              <div className="min-w-0">
                <p className="text-[15px] font-bold text-ink">{person.name}</p>
                <p className="text-[12.5px] font-semibold text-brand">{person.role}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-ink">{person.bio}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* ===== Phủ sóng ===== */}
      <section className="mx-auto w-full max-w-[1080px] px-6 py-16 sm:px-10">
        <div className="text-center">
          <Eyebrow>Hạ tầng mạng</Eyebrow>
          <h2 className="mt-2 text-[26px] font-bold text-ink sm:text-[30px]">Phủ sóng 190+ quốc gia & vùng lãnh thổ</h2>
          <p className="mx-auto mt-3 max-w-lg text-[13.5px] leading-relaxed text-slate-ink">
            Kết nối qua mạng lưới nhà mạng viễn thông thật tại từng khu vực — chọn nhà mạng có tốc độ tốt nhất trong
            phạm vi phủ sóng của mỗi gói cước.
          </p>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { region: "Châu Á", icon: Signal },
            { region: "Châu Âu", icon: Globe2 },
            { region: "Châu Mỹ", icon: Signal },
            { region: "Châu Đại Dương", icon: Globe2 },
          ].map(({ region, icon: Icon }) => (
            <div key={region} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4 shadow-e1">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[#eef0fe] text-brand">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-[13.5px] font-semibold text-ink">{region}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link href="/carrier-partners" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand hover:underline">
            Xem chi tiết đối tác nhà mạng theo khu vực <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="mx-auto w-full max-w-[1080px] px-6 pb-16 sm:px-10">
        <div className="al-mesh relative overflow-hidden rounded-[28px] px-8 py-12 text-center text-white sm:px-14">
          <div aria-hidden="true" className="absolute inset-0 al-grid-overlay opacity-25" />
          <Sparkles className="relative mx-auto h-7 w-7 text-aqua-2" aria-hidden="true" />
          <h2 className="relative mt-4 text-[24px] font-bold sm:text-[28px]">Sẵn sàng kết nối mọi hành trình</h2>
          <p className="relative mx-auto mt-2.5 max-w-md text-[13.5px] text-white/68">
            Hơn 2.4 triệu eSIM đã được kích hoạt qua AirLink — chọn điểm đến, quét mã QR, có mạng ngay khi xuống sân
            bay.
          </p>
          <div className="relative mt-7">
            <Button asChild variant="brand" size="lg">
              <Link href="/">
                Xem gói eSIM theo điểm đến <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="mx-auto w-full max-w-[720px] px-6 pb-16 sm:px-10">
        <div className="text-center">
          <Eyebrow>Giải đáp</Eyebrow>
          <h2 className="mt-2 text-[26px] font-bold text-ink sm:text-[30px]">Câu hỏi thường gặp</h2>
        </div>
        <div className="mt-8 space-y-3">
          {FAQS.map((item, i) => (
            <FaqItem key={item.q} q={item.q} a={item.a} defaultOpen={i === 0} />
          ))}
        </div>
      </section>

      {/* ===== Pháp lý ===== */}
      <section className="mx-auto w-full max-w-[720px] px-6 pb-16 sm:px-10">
        <Card className="flex items-start gap-3.5 p-6">
          <BadgeDot className="mt-1.5 bg-brand" />
          <div>
            <p className="text-sm font-bold text-ink">Công ty cổ phần AirLink eSIM JSC</p>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-mute">
              Đăng ký hoạt động tại Việt Nam, cung cấp dịch vụ eSIM du lịch cho khách hàng cá nhân và doanh nghiệp.
              Xem chi tiết điều khoản và chính sách bảo mật ở footer trang.
            </p>
          </div>
        </Card>
      </section>

      <Footer />
    </main>
  );
}
