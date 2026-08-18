import Link from "next/link";
import { Logo } from "./logo";

const COLUMNS = [
  {
    title: "Sản phẩm",
    links: ["Gói theo quốc gia", "Gói khu vực", "Gói toàn cầu", "Dành cho doanh nghiệp"],
  },
  {
    title: "Hỗ trợ",
    links: ["Thiết bị tương thích", "Hướng dẫn cài đặt eSIM", "Câu hỏi thường gặp", "Liên hệ"],
  },
  {
    title: "Công ty",
    links: ["Về AirLink", "Điều khoản sử dụng", "Chính sách bảo mật", "Đối tác nhà mạng"],
  },
];

export function Footer() {
  return (
    <footer className="mt-14 rounded-t-[24px] bg-[#0a0f22] text-white/55 sm:mt-20 sm:rounded-t-[40px]">
      <div className="mx-auto max-w-[1240px] px-6 py-10 sm:px-10 sm:py-14">
        {/* Điện thoại: 3 nhóm link xếp 2 cột cho đỡ dài; khối thương hiệu chiếm trọn hàng đầu. */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[1.6fr_1fr_1fr_1fr] md:gap-10">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="text-white">
              <Logo />
            </Link>
            <p className="mt-3.5 max-w-[380px] text-[13.5px] leading-relaxed md:max-w-[280px]">
              Nền tảng eSIM du lịch cho người Việt. Giữ nguyên SIM chính, quét QR là có mạng. Hỗ trợ tiếng Việt 24/7.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h5 className="mb-3.5 text-[13px] font-semibold text-white">{col.title}</h5>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link} className="text-[13.5px] transition-colors hover:text-white">
                    {link}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 h-px bg-white/10 sm:mt-9" />
        <div className="mt-5 flex flex-col gap-2 text-[12.5px] sm:flex-row sm:justify-between">
          <span>© 2026 AirLink eSIM JSC.</span>
          <span>Tiếng Việt · VND</span>
        </div>
      </div>
    </footer>
  );
}
