import Link from "next/link";
import { ArrowRight, Signal } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button, Eyebrow } from "@/components/ui";

/** Nhà mạng thật sự đang phục vụ các gói cước hiện có trên AirLink — lấy từ
 *  field `carriers` của dữ liệu gói, không liệt kê nhà mạng chưa có gói nào. */
const CARRIER_GROUPS = [
  { region: "Châu Á", carriers: ["SK Telecom (Hàn Quốc)", "NTT Docomo, SoftBank (Nhật Bản)", "Chunghwa Telecom (Đài Loan)", "Singtel (Singapore)", "AIS (Thái Lan)", "China Unicom, HK3 (Trung Quốc & Hồng Kông)"] },
  { region: "Châu Âu", carriers: ["Vodafone, Orange, Deutsche Telekom (đa quốc gia)", "Orange France (Pháp)"] },
  { region: "Châu Mỹ", carriers: ["Rogers, Bell (Canada)", "T-Mobile (Hoa Kỳ)"] },
  { region: "Châu Đại Dương", carriers: ["Telstra, Optus (Úc)"] },
];

/** Trang đối tác nhà mạng — nội dung tĩnh. */
export default function CarrierPartnersPage() {
  return (
    <main className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header />

      <section className="mx-auto w-full max-w-3xl flex-1 px-6 py-14 sm:px-10">
        <div className="text-center">
          <Eyebrow>Hạ tầng mạng</Eyebrow>
          <h1 className="mt-2 text-[32px] font-bold text-ink sm:text-[38px]">Đối tác nhà mạng</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-ink">
            AirLink kết nối qua mạng lưới nhà mạng viễn thông tại từng quốc gia, chọn nhà mạng có tốc độ tốt nhất
            trong khu vực phủ sóng của mỗi gói cước.
          </p>
        </div>

        <div className="mt-10 space-y-6">
          {CARRIER_GROUPS.map((group) => (
            <div key={group.region} className="rounded-xl border border-line bg-surface p-5 shadow-e1">
              <h2 className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.08em] text-slate-mute">
                <Signal className="h-3.5 w-3.5 text-brand" aria-hidden="true" /> {group.region}
              </h2>
              <ul className="mt-3 space-y-1.5">
                {group.carriers.map((carrier) => (
                  <li key={carrier} className="text-[13.5px] text-ink">
                    {carrier}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-[12px] text-slate-mute">
          Nhà mạng cụ thể của từng gói được ghi rõ trong trang chi tiết sản phẩm — có thể thay đổi theo thời gian tuỳ
          tình hình phủ sóng.
        </p>

        <div className="mt-10 text-center">
          <Button asChild variant="brand" size="lg">
            <Link href="/">
              Xem gói eSIM theo quốc gia <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      <Footer />
    </main>
  );
}
