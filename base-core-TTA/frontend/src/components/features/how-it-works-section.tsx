import { Card, Eyebrow } from "@/components/ui";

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

/** Khối "Đơn giản chỉ với 3 bước" ở cuối trang chủ. Nội dung tĩnh, không state. */
export function HowItWorksSection() {
  return (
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
  );
}
