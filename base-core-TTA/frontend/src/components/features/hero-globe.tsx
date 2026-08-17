import type { CSSProperties } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/** Điểm phủ sóng nhấp nháy trên mặt cầu. `delay` để chúng không nháy cùng lúc. */
const COVERAGE_PINGS = [
  { id: "jp", top: "32%", left: "72%", delay: "0s" },
  { id: "eu", top: "26%", left: "52%", delay: "0.7s" },
  { id: "af", top: "58%", left: "56%", delay: "1.4s" },
  { id: "us", top: "44%", left: "22%", delay: "2.1s" },
];

/**
 * Quả địa cầu trang trí ở hero, dựng quanh ảnh `public/globe.png`.
 *
 * Ảnh là quả cầu ĐÃ render sẵn chứ không phải bản đồ phẳng, nên không thể cho
 * nó tự xoay — xoay cả ảnh thì nguồn sáng và bóng xoay theo, nhìn ra ngay là
 * sai. Chuyển động vì vậy đến từ lớp xung quanh: quầng sáng thở, vệt loé quét
 * ngang, hai vành quỹ đạo nghiêng và các điểm phủ sóng.
 *
 * Mọi animation chỉ đụng `transform` / `opacity` nên chạy trên compositor.
 * `aria-hidden` vì đây là hình trang trí, không mang thông tin nào mà phần chữ
 * bên cạnh chưa nói.
 */
function HeroGlobe({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("al-globe relative aspect-square", className)}>
      <div className="al-globe-glow" />

      <div className="al-globe-body">
        <div className="al-globe-disc">
          <Image
            src="/globe.png"
            alt=""
            fill
            sizes="(min-width: 1280px) 420px, 380px"
            priority
            // object-top cắt bỏ dải bóng đổ xám đục ở đáy ảnh gốc (250x288);
            // để nguyên thì trên nền hero tối nó thành vệt sáng bẩn.
            className="object-cover object-top"
          />
          <div className="al-globe-sheen" />

          {COVERAGE_PINGS.map((ping) => (
            <span
              key={ping.id}
              className="al-globe-ping"
              // Animation nằm ở ::after nên delay phải đi qua biến CSS,
              // style inline không nhắm được pseudo-element.
              style={{ top: ping.top, left: ping.left, "--al-ping-delay": ping.delay } as CSSProperties}
            />
          ))}
        </div>

        <div className="al-globe-rim" />
        <div className="al-globe-orbit al-globe-orbit--a" />
        <div className="al-globe-orbit al-globe-orbit--b" />
      </div>
    </div>
  );
}

export { HeroGlobe };
