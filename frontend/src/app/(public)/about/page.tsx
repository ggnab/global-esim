import Link from "next/link";
import { Globe, HeartHandshake, ShieldCheck, Wifi } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button, Eyebrow } from "@/components/ui";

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

const STATS = [
  { value: "190+", label: "Quốc gia & vùng lãnh thổ" },
  { value: "2.4M", label: "eSIM đã kích hoạt" },
  { value: "4.9★", label: "Đánh giá trung bình" },
];

/** Trang giới thiệu công ty — nội dung tĩnh, không có state. */
export default function AboutPage() {
  return (
    <main className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header />

      <section className="mx-auto w-full max-w-3xl flex-1 px-6 py-14 sm:px-10">
        <div className="text-center">
          <Eyebrow>Về chúng tôi</Eyebrow>
          <h1 className="mt-2 text-[32px] font-bold text-ink sm:text-[38px]">AirLink eSIM</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-ink">
            Nền tảng bán và quản lý eSIM du lịch dành cho người Việt — mua gói dữ liệu quốc tế, quét mã QR là có
            mạng, không cần đổi SIM vật lý hay tìm cửa hàng khi vừa xuống sân bay.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-3 gap-4 rounded-xl border border-line bg-surface p-6 shadow-e1 sm:p-8">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="al-tabular text-[24px] font-bold text-ink sm:text-[28px]">{stat.value}</p>
              <p className="mt-1 text-[11.5px] text-slate-mute sm:text-[12.5px]">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.08em] text-slate-mute">Vì sao chọn AirLink</h2>
          <div className="mt-4 space-y-3">
            {VALUES.map((item) => (
              <div key={item.title} className="flex gap-3.5 rounded-xl border border-line bg-surface p-5 shadow-e1">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-[linear-gradient(135deg,#eef0fe,#e4f7fb)] text-brand">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{item.title}</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-slate-mute">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 rounded-xl border border-line bg-surface p-6 shadow-e1">
          <div className="flex items-start gap-3.5">
            <Globe className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-ink">Công ty cổ phần AirLink eSIM JSC</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-mute">
                Đăng ký hoạt động tại Việt Nam, cung cấp dịch vụ eSIM du lịch cho khách hàng cá nhân và doanh nghiệp.
                Xem chi tiết điều khoản và chính sách bảo mật ở footer trang.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center">
          <Button asChild variant="brand" size="lg">
            <Link href="/">Xem gói eSIM</Link>
          </Button>
        </div>
      </section>

      <Footer />
    </main>
  );
}
