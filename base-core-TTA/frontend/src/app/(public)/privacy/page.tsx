"use client";

import Link from "next/link";
import { ArrowRight, Cookie, Database, Lock, MessageCircle, Share2, Target, UserCheck } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, Eyebrow } from "@/components/ui";
import { scrollToId } from "@/lib/scroll";
import { cn } from "@/lib/utils";

const SECTIONS = [
  {
    id: "thu-thap",
    icon: Database,
    title: "1. Thông tin thu thập",
    body: "Chúng tôi thu thập họ tên, email, số điện thoại khi bạn tạo tài khoản; thông tin đơn hàng và lịch sử mua khi bạn đặt gói eSIM. Chúng tôi không lưu thông tin thẻ ngân hàng — thanh toán qua chuyển khoản được xử lý ngoài hệ thống của AirLink.",
  },
  {
    id: "muc-dich",
    icon: Target,
    title: "2. Mục đích sử dụng",
    body: "Thông tin được dùng để xử lý đơn hàng, cấp và gửi mã QR eSIM, hỗ trợ khách hàng, và thông báo về đơn hàng/tài khoản của bạn. Chúng tôi không dùng dữ liệu cho quảng cáo bên thứ ba.",
  },
  {
    id: "chia-se",
    icon: Share2,
    title: "3. Chia sẻ dữ liệu",
    body: "Thông tin chỉ được chia sẻ với nhà cung cấp hạ tầng eSIM/nhà mạng đối tác ở mức cần thiết để cấp gói dữ liệu cho bạn, hoặc khi pháp luật yêu cầu. Chúng tôi không bán dữ liệu cá nhân cho bên thứ ba.",
  },
  {
    id: "bao-mat",
    icon: Lock,
    title: "4. Bảo mật và lưu trữ",
    body: "Dữ liệu được lưu trữ có mã hoá và giới hạn quyền truy cập nội bộ. Chúng tôi giữ dữ liệu tài khoản trong thời gian bạn còn sử dụng dịch vụ, và dữ liệu đơn hàng theo thời hạn lưu trữ chứng từ kế toán bắt buộc.",
  },
  {
    id: "quyen",
    icon: UserCheck,
    title: "5. Quyền của bạn",
    body: "Bạn có quyền xem, sửa thông tin cá nhân trong mục Hồ sơ, và yêu cầu xoá tài khoản bằng cách liên hệ bộ phận hỗ trợ. Một số dữ liệu đơn hàng có thể được giữ lại theo nghĩa vụ pháp lý dù đã xoá tài khoản.",
  },
  {
    id: "cookie",
    icon: Cookie,
    title: "6. Cookie",
    body: "AirLink dùng cookie kỹ thuật cần thiết để duy trì phiên đăng nhập và giỏ hàng. Chúng tôi không dùng cookie theo dõi quảng cáo xuyên trang.",
  },
];

/**
 * Minh hoạ ổ khoá dựng tay bằng SVG (không có ảnh chụp/ảnh AI thật — dự án
 * không có công cụ sinh ảnh) — cùng bố cục khiên + huy hiệu trôi nổi như
 * trang Điều khoản, đổi sang tông "bảo mật dữ liệu": ổ khoá, con mắt (minh
 * bạch), ngăn lưu trữ.
 */
function PrivacyIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 320" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="privacy-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="60%" stopColor="#4338ca" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <radialGradient id="privacy-glow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="160" cy="150" r="150" fill="url(#privacy-glow)" />

      {/* Ổ khoá chính */}
      <g transform="translate(160 168)">
        <path
          d="M-32 -18 a32 32 0 0 1 64 0 v26"
          fill="none"
          stroke="url(#privacy-grad)"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <rect x="-52" y="6" width="104" height="86" rx="18" fill="url(#privacy-grad)" stroke="white" strokeOpacity="0.35" strokeWidth="2" />
        <circle cx="0" cy="42" r="10" fill="white" />
        <rect x="-4.5" y="46" width="9" height="20" rx="4.5" fill="white" />
      </g>

      {/* Con mắt — minh bạch dữ liệu */}
      <g>
        <circle cx="58" cy="82" r="24" fill="white" fillOpacity="0.1" stroke="white" strokeOpacity="0.25" />
        <path
          d="M46 82 C50 74 66 74 70 82 C66 90 50 90 46 82 Z"
          fill="none"
          stroke="white"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="58" cy="82" r="4" fill="white" />
      </g>

      {/* Ngăn lưu trữ có mã hoá */}
      <g>
        <circle cx="258" cy="102" r="24" fill="white" fillOpacity="0.1" stroke="white" strokeOpacity="0.25" />
        <ellipse cx="258" cy="94" rx="12" ry="4.5" fill="none" stroke="white" strokeWidth="2.2" />
        <path d="M246 94 v12 a12 4.5 0 0 0 24 0 v-12" fill="none" stroke="white" strokeWidth="2.2" />
        <path d="M246 100 a12 4.5 0 0 0 24 0" fill="none" stroke="white" strokeWidth="2.2" />
      </g>

      {/* Dấu chấm bảo vệ — quyền kiểm soát dữ liệu của bạn */}
      <g>
        <circle cx="246" cy="234" r="22" fill="white" fillOpacity="0.1" stroke="white" strokeOpacity="0.25" />
        <path d="M236 240 L243 247 L258 228" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** Chính sách bảo mật — nội dung mẫu, cần luật sư rà soát trước khi vận hành
 *  thật. Cùng khuôn mục lục dính + card icon như trang Điều khoản. */
export default function PrivacyPage() {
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
              Dữ liệu của bạn, <span className="al-gradient-text">luôn trong tầm kiểm soát</span>
            </h1>
            <p className="al-fade-up [animation-delay:90ms] mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-white/68 lg:mx-0">
              Cách AirLink thu thập, sử dụng và bảo vệ thông tin cá nhân của bạn — nói thẳng, không thuật ngữ khó
              hiểu.
            </p>
            <p className="al-fade-up [animation-delay:150ms] mt-4 text-[12.5px] text-white/45">
              Cập nhật lần gần nhất: 2026
            </p>
          </div>

          <PrivacyIllustration className="al-fade-up [animation-delay:180ms] h-[220px] w-[220px] shrink-0 sm:h-[260px] sm:w-[260px]" />
        </div>
      </section>

      {/* ===== Nội dung + mục lục ===== */}
      <section className="mx-auto w-full max-w-[1080px] flex-1 px-6 py-14 sm:px-10">
        <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
          <nav aria-label="Mục lục chính sách" className="hidden lg:block">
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

            <Card className="flex flex-col items-center gap-3 p-8 text-center sm:flex-row sm:justify-between sm:text-left">
              <div className="flex items-center gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#eef0fe,#e4f7fb)] text-brand">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[14.5px] font-bold text-ink">Muốn xoá hoặc chỉnh sửa dữ liệu?</p>
                  <p className="text-[12.5px] text-slate-mute">Liên hệ hỗ trợ, chúng tôi xử lý trong thời gian sớm nhất.</p>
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
