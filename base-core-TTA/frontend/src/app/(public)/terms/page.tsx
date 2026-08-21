"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CreditCard,
  MessageCircle,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  User as UserIcon,
  Wifi,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, Eyebrow } from "@/components/ui";
import { scrollToId } from "@/lib/scroll";
import { cn } from "@/lib/utils";

const SECTIONS = [
  {
    id: "pham-vi",
    icon: Wifi,
    title: "1. Phạm vi dịch vụ",
    body: "AirLink eSIM cung cấp gói dữ liệu di động quốc tế dưới dạng eSIM, giao qua mã QR sau khi đơn hàng được xác nhận thanh toán. Chúng tôi không bán SIM vật lý và không cung cấp số điện thoại đi kèm gói, trừ khi mô tả gói ghi rõ khác.",
  },
  {
    id: "tai-khoan",
    icon: UserIcon,
    title: "2. Tài khoản người dùng",
    body: "Bạn cần tạo tài khoản với thông tin chính xác để đặt mua và quản lý eSIM. Bạn chịu trách nhiệm bảo mật thông tin đăng nhập và mọi hoạt động phát sinh từ tài khoản của mình.",
  },
  {
    id: "thanh-toan",
    icon: CreditCard,
    title: "3. Đặt hàng và thanh toán",
    body: "Đơn hàng được xử lý sau khi xác nhận đã nhận thanh toán qua chuyển khoản ngân hàng. Giá hiển thị tại thời điểm đặt hàng là giá cuối cùng, đã bao gồm các loại phí áp dụng (nếu có).",
  },
  {
    id: "kich-hoat",
    icon: QrCode,
    title: "4. Kích hoạt eSIM",
    body: "Mã QR được cấp ngay sau khi xác nhận thanh toán, hiển thị trong mục eSIM của tôi và gửi kèm qua email. Mỗi mã QR chỉ cài đặt được trên một thiết bị; thời hạn gói tính từ lúc eSIM kết nối mạng lần đầu tại điểm đến, không phải từ lúc mua.",
  },
  {
    id: "hoan-tien",
    icon: RotateCcw,
    title: "5. Hoàn tiền và huỷ đơn",
    body: "Đơn hàng được hoàn tiền nếu eSIM không kết nối được do lỗi kỹ thuật từ phía AirLink, có xác nhận qua ảnh chụp màn hình tình trạng mạng gửi tới bộ phận hỗ trợ. Gói đã kích hoạt và sử dụng bình thường không thuộc diện hoàn tiền.",
  },
  {
    id: "trach-nhiem",
    icon: ShieldCheck,
    title: "6. Trách nhiệm người dùng",
    body: "Bạn cam kết sử dụng dịch vụ đúng mục đích, không vi phạm pháp luật Việt Nam và pháp luật tại điểm đến. Máy phải hỗ trợ eSIM và đã mở khoá nhà mạng — AirLink không chịu trách nhiệm nếu thiết bị không tương thích.",
  },
  {
    id: "gioi-han",
    icon: AlertTriangle,
    title: "7. Giới hạn trách nhiệm",
    body: "AirLink không chịu trách nhiệm với gián đoạn dịch vụ nằm ngoài kiểm soát hợp lý (sự cố hạ tầng nhà mạng đối tác, thiên tai, chính sách viễn thông tại điểm đến...). Trách nhiệm bồi thường tối đa không vượt quá giá trị đơn hàng liên quan.",
  },
  {
    id: "thay-doi",
    icon: RefreshCw,
    title: "8. Thay đổi điều khoản",
    body: "Điều khoản này có thể được cập nhật theo thời gian. Phiên bản mới có hiệu lực ngay khi đăng tải trên trang này; việc tiếp tục sử dụng dịch vụ sau khi cập nhật đồng nghĩa bạn chấp nhận điều khoản mới.",
  },
];

/**
 * Minh hoạ khiên + tài liệu dựng tay bằng SVG (không có ảnh chụp/ảnh AI thật
 * — dự án này không có công cụ sinh ảnh) — cùng tông gradient thương hiệu với
 * HeroGlobe ở trang chủ, để trang pháp lý đỡ khô khan mà vẫn nhất quán hình
 * ảnh toàn site.
 */
function TermsIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 320" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="terms-shield-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="60%" stopColor="#4338ca" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <radialGradient id="terms-glow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="160" cy="150" r="150" fill="url(#terms-glow)" />

      {/* Tài liệu nằm nghiêng phía sau khiên */}
      <g transform="rotate(-9 160 165)" opacity="0.9">
        <rect x="95" y="70" width="130" height="170" rx="14" fill="white" fillOpacity="0.1" />
        <rect x="95" y="70" width="130" height="170" rx="14" stroke="white" strokeOpacity="0.22" />
        {[96, 116, 136, 156, 176].map((y, i) => (
          <rect key={y} x="115" y={y} width={i === 4 ? 48 : 90} height="7" rx="3.5" fill="white" fillOpacity="0.28" />
        ))}
      </g>

      {/* Khiên chính */}
      <g transform="translate(160 168)">
        <path
          d="M0 -78 L62 -52 V6 C62 54 32 84 0 96 C-32 84 -62 54 -62 6 V-52 Z"
          fill="url(#terms-shield-grad)"
          stroke="white"
          strokeOpacity="0.35"
          strokeWidth="2"
        />
        <path
          d="M-24 2 L-6 20 L28 -22"
          fill="none"
          stroke="white"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Huy hiệu nhỏ mô tả kích hoạt/bảo mật, trôi quanh khiên */}
      <g>
        <circle cx="60" cy="86" r="24" fill="white" fillOpacity="0.1" stroke="white" strokeOpacity="0.25" />
        <rect x="49" y="79" width="22" height="16" rx="3" fill="none" stroke="white" strokeWidth="2.5" />
        <path d="M52 79 v-5 a8 8 0 0 1 16 0 v5" fill="none" stroke="white" strokeWidth="2.5" />
      </g>
      <g>
        <circle cx="256" cy="104" r="24" fill="white" fillOpacity="0.1" stroke="white" strokeOpacity="0.25" />
        <rect x="245" y="93" width="22" height="22" rx="3" fill="none" stroke="white" strokeWidth="2.2" />
        <rect x="249" y="97" width="4" height="4" fill="white" />
        <rect x="259" y="97" width="4" height="4" fill="white" />
        <rect x="249" y="107" width="4" height="4" fill="white" />
      </g>
      <g>
        <circle cx="248" cy="234" r="22" fill="white" fillOpacity="0.1" stroke="white" strokeOpacity="0.25" />
        <path
          d="M238 240 a14 14 0 0 1 20 0 M241.5 236.5 a9 9 0 0 1 13 0 M245 233 a4 4 0 0 1 6 0"
          fill="none"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="248" cy="243" r="1.8" fill="white" />
      </g>
    </svg>
  );
}

/** Điều khoản sử dụng — nội dung mẫu, cần luật sư rà soát trước khi vận hành
 *  thật. Mục lục dính bên trái (desktop) tự cuộn mượt tới từng phần, mỗi
 *  phần có icon riêng để dễ quét mắt hơn khối chữ thuần trước đây. */
export default function TermsPage() {
  return (
    <main className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* ===== Hero ===== */}
      <section className="al-square al-mesh relative overflow-hidden rounded-b-[40px] pb-14 pt-[72px] text-white">
        <div aria-hidden="true" className="absolute inset-0 al-grid-overlay opacity-35" />
        <Header onDark />

        <div className="relative mx-auto flex w-full max-w-[1080px] flex-col items-center gap-8 px-6 pt-10 text-center sm:px-10 sm:pt-14 lg:flex-row lg:items-center lg:gap-10 lg:text-left">
          <div className="lg:flex-1">
            <Eyebrow className="text-aqua-2">Pháp lý</Eyebrow>
            <h1 className="al-fade-up mt-3 text-[34px] font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-[44px]">
              Điều khoản <span className="al-gradient-text">rõ ràng, không mập mờ</span>
            </h1>
            <p className="al-fade-up [animation-delay:90ms] mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-white/68 lg:mx-0">
              Áp dụng cho mọi giao dịch mua gói eSIM trên AirLink. Đọc hết một lượt chỉ mất khoảng 3 phút — hoặc bấm
              thẳng vào mục bạn cần ở danh mục bên cạnh.
            </p>
            <p className="al-fade-up [animation-delay:150ms] mt-4 text-[12.5px] text-white/45">
              Cập nhật lần gần nhất: 2026
            </p>
          </div>

          <TermsIllustration className="al-fade-up [animation-delay:180ms] h-[220px] w-[220px] shrink-0 sm:h-[260px] sm:w-[260px]" />
        </div>
      </section>

      {/* ===== Nội dung + mục lục ===== */}
      <section className="mx-auto w-full max-w-[1080px] flex-1 px-6 py-14 sm:px-10">
        <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
          {/* Mục lục — dính khi cuộn, chỉ hiện ở desktop */}
          <nav aria-label="Mục lục điều khoản" className="hidden lg:block">
            <div className="sticky top-24 space-y-0.5">
              <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-mute">Mục lục</p>
              {SECTIONS.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => scrollToId(section.id)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-[12.5px] font-medium text-slate-ink transition-colors hover:bg-line-2 hover:text-ink",
                  )}
                >
                  <section.icon className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                  <span className="truncate">{section.title.replace(/^\d+\.\s*/, "")}</span>
                </button>
              ))}
            </div>
          </nav>

          <div className="space-y-4">
            {SECTIONS.map((section) => (
              <Card key={section.id} id={section.id} className="scroll-mt-24 p-6">
                <div className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[13px] bg-[linear-gradient(135deg,#eef0fe,#e4f7fb)] text-brand">
                    <section.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-[15px] font-bold text-ink">{section.title}</h2>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-slate-ink">{section.body}</p>
                  </div>
                </div>
              </Card>
            ))}

            {/* CTA cuối trang — còn thắc mắc thì nhắn hỗ trợ thay vì tự đoán */}
            <Card className="flex flex-col items-center gap-3 p-8 text-center sm:flex-row sm:justify-between sm:text-left">
              <div className="flex items-center gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#eef0fe,#e4f7fb)] text-brand">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[14.5px] font-bold text-ink">Còn thắc mắc về điều khoản?</p>
                  <p className="text-[12.5px] text-slate-mute">Đội ngũ hỗ trợ AirLink phản hồi trong ít phút.</p>
                </div>
              </div>
              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-[10px] bg-brand px-4 py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
              >
                Liên hệ hỗ trợ <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
