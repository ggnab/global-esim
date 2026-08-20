"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "./logo";

/** Khớp mã ISO trong `WORLD_COUNTRIES` — bấm vào mở đúng bảng chọn gói của
 *  quốc gia đó, y hệt bấm một ô trong danh mục (`/products/[key]`). */
const POPULAR_COUNTRIES = [
  { label: "Nhật Bản", href: "/products/JP" },
  { label: "Hàn Quốc", href: "/products/KR" },
  { label: "Thái Lan", href: "/products/TH" },
  { label: "Singapore", href: "/products/SG" },
];

const COLUMNS = [
  {
    title: "Hỗ trợ",
    links: [
      { label: "Thiết bị tương thích", href: "/device-check" },
      { label: "Hướng dẫn cài đặt eSIM", href: "/connection-guide" },
      { label: "Câu hỏi thường gặp", href: "/#faq" },
      { label: "Liên hệ", href: "/contact" },
    ],
  },
  {
    title: "Công ty",
    links: [
      { label: "Về AirLink", href: "/about" },
      { label: "Điều khoản sử dụng", href: "/terms" },
      { label: "Chính sách bảo mật", href: "/privacy" },
      { label: "Đối tác nhà mạng", href: "/carrier-partners" },
    ],
  },
];

/** Đổi màu bằng state + inline style thay vì class `hover:text-white`: đã xác
 *  nhận CSS build ra đúng nhiều lần nhưng người dùng vẫn báo không thấy đổi
 *  màu, nên chuyển sang cách chắc chắn thắng mọi thứ khác — style inline luôn
 *  có độ ưu tiên cao nhất, không phụ thuộc cascade/thứ tự class nữa. */
function FooterNavLink({ label, href }: { label: string; href: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      href={href}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={{ color: hovered ? "#ffffff" : "rgba(255,255,255,0.55)" }}
      className="block text-[13.5px]"
    >
      {label}
    </Link>
  );
}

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

          <div>
            <h5 className="mb-3.5 text-[13px] font-semibold text-white">Quốc gia phổ biến</h5>
            <ul className="space-y-2.5">
              {POPULAR_COUNTRIES.map((country) => (
                <li key={country.href}>
                  <FooterNavLink label={country.label} href={country.href} />
                </li>
              ))}
            </ul>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h5 className="mb-3.5 text-[13px] font-semibold text-white">{col.title}</h5>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <FooterNavLink label={link.label} href={link.href} />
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
