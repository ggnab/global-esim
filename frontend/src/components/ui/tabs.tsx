"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";

export type TabItem<T extends string> = {
  id: T;
  label: string;
  /** Số đếm hiển thị trong pill nhỏ bên phải nhãn. */
  count?: number;
  icon?: string;
};

type SegmentedProps<T extends string> = {
  items: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
  ariaLabel?: string;
};

/** Bộ chuyển tab nền xám, viên đang chọn nổi trắng — dùng ở bảng admin. */
function Segmented<T extends string>({ items, value, onChange, className, ariaLabel }: SegmentedProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "al-scroll flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-md bg-[#eaeef6] p-[3px]",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-[9px] px-4 py-[7px] text-[13px] font-semibold transition-all",
              active ? "bg-surface text-ink shadow-e1" : "text-slate-ink hover:text-ink",
            )}
          >
            {item.label}
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "al-tabular rounded-[5px] px-1.5 py-px text-[11px] font-bold",
                  active ? "bg-[#eef0fe] text-brand" : "bg-[#dfe4ef] text-slate-ink",
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Chip lọc dạng viên tròn — dùng ở catalog công khai và thanh lọc admin. */
function FilterChip({
  active,
  className,
  ...props
}: React.ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        // rounded-[10px] chu khong phai rounded-full: quy tac bo goc chung chua
        // rounded-full lai de danh cho cac hinh TRON thuc su (huy hieu dem, nut noi),
        // nen chip dang vien thuoc se khong bao gio nhan duoc 10px chung.
        "inline-flex h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] border px-3.5 text-[12.5px] font-semibold transition-all",
        active
          ? "border-ink bg-ink text-white"
          : "border-line bg-surface text-slate-ink shadow-e1 hover:border-[#cbd2e2] hover:text-ink",
        className,
      )}
      {...props}
    />
  );
}

export { Segmented, FilterChip };
