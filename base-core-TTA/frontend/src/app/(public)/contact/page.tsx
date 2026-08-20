import { Mail, MessageCircle, Clock } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Eyebrow } from "@/components/ui";

const CHANNELS = [
  {
    icon: Mail,
    title: "Email hỗ trợ",
    value: "support@airlink-esim.vn",
    desc: "Phản hồi trong vòng 24 giờ làm việc.",
  },
  {
    icon: MessageCircle,
    title: "Chat trực tuyến",
    value: "Góc dưới bên phải mọi trang",
    desc: "Nhấn biểu tượng chat để nói chuyện trực tiếp với đội hỗ trợ.",
  },
  {
    icon: Clock,
    title: "Giờ hỗ trợ",
    value: "24/7",
    desc: "Kể cả cuối tuần và ngày lễ — phù hợp khách đang ở múi giờ khác.",
  },
];

/** Trang liên hệ — chỉ thông tin, không có form gửi vì backend chưa có API
 *  nhận yêu cầu liên hệ (tránh dựng form giả không thật sự gửi đi đâu). */
export default function ContactPage() {
  return (
    <main className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header />

      <section className="mx-auto w-full max-w-2xl flex-1 px-6 py-14 sm:px-10">
        <div className="text-center">
          <Eyebrow>Hỗ trợ</Eyebrow>
          <h1 className="mt-2 text-[32px] font-bold text-ink sm:text-[38px]">Liên hệ với chúng tôi</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-ink">
            Có thắc mắc về gói cước, đơn hàng hay cách cài đặt eSIM? Chọn một trong các kênh dưới đây.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {CHANNELS.map((channel) => (
            <div key={channel.title} className="flex items-start gap-3.5 rounded-xl border border-line bg-surface p-5 shadow-e1">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-[linear-gradient(135deg,#eef0fe,#e4f7fb)] text-brand">
                <channel.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-ink">{channel.title}</p>
                <p className="mt-0.5 text-[13.5px] font-semibold text-brand">{channel.value}</p>
                <p className="mt-1 text-[12.5px] text-slate-mute">{channel.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-line bg-surface p-5 text-center shadow-e1">
          <p className="text-[13px] font-semibold text-ink">Công ty cổ phần AirLink eSIM JSC</p>
          <p className="mt-1 text-[12.5px] text-slate-mute">TP. Hồ Chí Minh, Việt Nam</p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
