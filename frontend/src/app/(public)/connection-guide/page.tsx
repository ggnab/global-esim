"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, HelpCircle, Wifi } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button, Card, Eyebrow } from "@/components/ui";
import { Segmented, type TabItem } from "@/components/ui/tabs";

type Platform = "ios" | "android";

const PLATFORM_TABS: TabItem<Platform>[] = [
  { id: "ios", label: "iPhone (iOS)" },
  { id: "android", label: "Android" },
];

const STEPS: Record<Platform, string[]> = {
  ios: [
    "Kết nối Wi-Fi trước khi bắt đầu — cài eSIM cần mạng để tải hồ sơ nhà mạng.",
    "Mở mã QR trong mục \"eSIM của tôi\" — tốt nhất mở trên một máy khác hoặc bản in, không mở ngay trên máy sắp cài.",
    "Vào Cài đặt → Di động (Cellular) → Thêm gói cước eSIM → Dùng camera quét mã QR.",
    "Đặt tên cho gói (ví dụ \"Nhật Bản\") để dễ phân biệt với SIM chính.",
    "Vào \"Đường truyền dữ liệu di động mặc định\", chọn eSIM AirLink cho dữ liệu — giữ SIM chính cho cuộc gọi và SMS.",
    "Bật \"Chuyển vùng dữ liệu\" (Data Roaming) cho eSIM AirLink trong phần cài đặt của gói — thiếu bước này máy sẽ không có mạng ở nước ngoài.",
  ],
  android: [
    "Kết nối Wi-Fi trước khi bắt đầu — cài eSIM cần mạng để tải hồ sơ nhà mạng.",
    "Mở mã QR trong mục \"eSIM của tôi\" trên một máy khác — không mở ngay trên máy sắp cài.",
    "Vào Cài đặt → Mạng & Internet (hoặc Kết nối) → SIM → Thêm eSIM / Tải gói cước bằng mã QR.",
    "Quét mã QR, chờ máy tải hồ sơ nhà mạng — mất khoảng 30 giây.",
    "Đặt tên cho gói và chọn eSIM AirLink làm SIM dữ liệu di động mặc định.",
    "Bật \"Chuyển vùng dữ liệu\" (Data Roaming) cho eSIM vừa thêm — thiếu bước này máy sẽ không có mạng ở nước ngoài.",
  ],
};

const TROUBLESHOOTING = [
  {
    q: "Không quét được mã QR?",
    a: "Đảm bảo đang có Wi-Fi. Thử phóng to ảnh mã QR, hoặc nhập thủ công địa chỉ SM-DP+ và mã kích hoạt in kèm bên dưới mã QR trong email.",
  },
  {
    q: "Đến nơi mà máy không có mạng?",
    a: "Kiểm tra đã bật \"Chuyển vùng dữ liệu\" cho eSIM, và đường truyền dữ liệu di động mặc định đang chọn đúng eSIM AirLink chứ không phải SIM chính.",
  },
  {
    q: "Muốn giữ SIM chính để nhận OTP ngân hàng?",
    a: "Chọn SIM chính làm đường truyền mặc định cho cuộc gọi và SMS, chỉ đặt eSIM AirLink làm mặc định cho riêng dữ liệu di động.",
  },
];

/** Hướng dẫn cài đặt eSIM sau khi mua — tách theo iOS/Android vì đường dẫn
 *  cài đặt hai hệ điều hành khác nhau. Nội dung tĩnh, chỉ có state chọn tab. */
export default function ConnectionGuidePage() {
  const [platform, setPlatform] = useState<Platform>("ios");

  return (
    <main className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header />

      <section className="mx-auto w-full max-w-[780px] flex-1 px-6 py-14 sm:px-10">
        <div className="text-center">
          <Eyebrow>Sau khi mua</Eyebrow>
          <h1 className="mt-2 text-[32px] font-bold text-ink sm:text-[38px]">Cài đặt eSIM chỉ mất chưa tới 1 phút</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-ink">
            Làm theo đúng thứ tự bên dưới ngay khi vừa nhận mã QR, tốt nhất là lúc còn đang có Wi-Fi ở nhà.
          </p>
        </div>

        <div className="mt-8 flex justify-center">
          <Segmented items={PLATFORM_TABS} value={platform} onChange={setPlatform} ariaLabel="Chọn hệ điều hành" />
        </div>

        <Card className="mt-6 p-6 sm:p-7">
          <ol className="space-y-5">
            {STEPS[platform].map((step, i) => (
              <li key={step} className="flex gap-4">
                <div className="al-tabular grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-[linear-gradient(135deg,#eef0fe,#e4f7fb)] text-[13px] font-bold text-brand">
                  {i + 1}
                </div>
                <p className="pt-1 text-[13.5px] leading-relaxed text-ink">{step}</p>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="mt-5 flex items-start gap-3.5 p-5">
          <Wifi className="mt-0.5 h-5 w-5 shrink-0 text-[#047857]" aria-hidden="true" />
          <p className="text-[13px] leading-relaxed text-slate-ink">
            <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
            Xong bước cuối là xong — máy tự bắt sóng ngay khi tới điểm đến, không cần thao tác gì thêm.
          </p>
        </Card>

        <div className="mt-12">
          <h2 className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.08em] text-slate-mute">
            <HelpCircle className="h-4 w-4" aria-hidden="true" /> Vướng mắc thường gặp
          </h2>
          <div className="mt-3 space-y-3">
            {TROUBLESHOOTING.map((item) => (
              <div key={item.q} className="rounded-xl border border-line bg-surface p-4 shadow-e1">
                <p className="text-[13.5px] font-semibold text-ink">{item.q}</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-mute">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <Button asChild variant="brand" size="lg">
            <Link href="/account/esims">
              Xem mã QR của tôi <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/device-check">Kiểm tra thiết bị trước khi mua</Link>
          </Button>
        </div>
      </section>

      <Footer />
    </main>
  );
}
