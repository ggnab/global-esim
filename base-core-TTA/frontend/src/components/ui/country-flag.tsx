import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Mã KHÔNG phải quốc gia thật, dùng cho gói phủ nhiều nước.
 *
 * Phải chặn riêng vì "GL" trong dữ liệu của dự án nghĩa là "toàn cầu", nhưng
 * theo chuẩn ISO 3166 thì GL là Greenland — ánh xạ thẳng sẽ ra cờ Greenland
 * cho gói Global Pass 130+ nước.
 */
const NON_COUNTRY_CODES = new Set(["GL", "GLOBAL", "WW"]);

/**
 * Cờ quốc gia dạng SVG từ gói `flag-icons`.
 *
 * Không dùng emoji cờ: Windows không có sẵn glyph cho chúng, 🇻🇳 hiện ra thành
 * hai chữ "VN" — nên trên máy Windows người dùng chẳng thấy cờ nào cả.
 *
 * Mã không nhận ra hoặc để trống thì rơi về icon quả cầu, không hiện ô trắng.
 */
export function CountryFlag({
  code,
  className,
  label,
}: {
  code?: string;
  className?: string;
  /** Tên nước để đọc cho screen reader; bỏ trống thì cờ chỉ là hình trang trí. */
  label?: string;
}) {
  const normalized = code?.trim().toUpperCase();
  const isCountry = !!normalized && normalized.length === 2 && !NON_COUNTRY_CODES.has(normalized);

  // Không cố định màu: icon này xuất hiện cả trên nền sáng (thẻ sản phẩm) lẫn
  // nền tối (đầu modal). Thừa kế currentColor để khung chứa quyết định.
  if (!isCountry) {
    return <Globe className="h-[55%] w-[55%]" aria-hidden="true" />;
  }

  return (
    <span
      // fi: lớp của flag-icons (nạp ảnh cờ). al-flag: buộc phủ kín khung cha —
      // xem ghi chú trong globals.css về việc vì sao không dùng được utility.
      className={cn("fi al-flag", `fi-${normalized.toLowerCase()}`, className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : "true"}
    />
  );
}
