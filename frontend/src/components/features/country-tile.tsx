"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";
import { CountryFlag } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { SimPlanCountryGroup } from "@/types/sim-plan";

/**
 * Ô quốc gia trên danh mục — hàng ngang gọn: cờ chữ nhật + tên + mũi tên, chỉ
 * cao bằng một dòng chữ. Bấm vào mới thấy hết lựa chọn ngày/data của nước đó
 * (xem `CountryPlanPicker`, mở ở `/products/[key]`).
 */
export function CountryTile({
  group,
  href,
  className,
  style,
}: {
  group: SimPlanCountryGroup;
  href: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      // tabIndex -1: không nằm trong luồng Tab bình thường, chỉ để nhận focus
      // bằng code sau khi bấm "Xem thêm" — xem plan-card.tsx (bản cũ) để rõ lý do.
      data-plan-card
      tabIndex={-1}
      style={style}
      className={cn(
        "group relative flex items-center gap-3.5 overflow-hidden rounded-xl border border-line bg-surface px-5 py-4 shadow-e1",
        "transition-[border-color,box-shadow] hover:border-brand-3 hover:shadow-e2",
        "outline-none focus-visible:ring-4 focus-visible:ring-brand-2/25",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="grid h-7 w-10 shrink-0 place-items-center overflow-hidden rounded-[5px] border border-line-2 bg-canvas text-slate-mute"
      >
        <CountryFlag code={group.countryCode} />
      </span>

      {/* Stretched link: ::after phủ kín thẻ nên bấm bất kỳ đâu cũng mở danh
          sách gói của nước này. */}
      <Link
        href={href}
        className="min-w-0 flex-1 truncate rounded-sm text-[15.5px] font-bold text-ink outline-none after:absolute after:inset-0 after:rounded-xl group-hover:text-brand focus-visible:underline"
      >
        {group.country}
      </Link>

      {/* Cố định cạnh mũi tên — không đổi vị trí theo độ dài tên quốc gia vì
          cả hai đều canh phải trong hàng flex. */}
      {group.isBestSeller && <Star aria-hidden="true" className="al-star-glow h-4 w-4 shrink-0 fill-current" />}

      <ChevronRight
        aria-hidden="true"
        className="h-[18px] w-[18px] shrink-0 text-slate-mute transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
      />
    </div>
  );
}
