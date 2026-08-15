import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type StatProps = {
  label: string;
  value: ReactNode;
  /** Đơn vị in nhỏ ngay sau số (GB, %, tr₫…). */
  unit?: string;
  hint?: ReactNode;
  /** up = xanh, down = đỏ, neutral = xám. Chỉ đổi màu dòng `hint`. */
  trend?: "up" | "down" | "neutral";
  icon?: ReactNode;
  iconClassName?: string;
  className?: string;
};

const TREND_TONE = {
  up: "text-[#047857]",
  down: "text-[#be123c]",
  neutral: "text-slate-mute",
} as const;

/** Ô số liệu dùng chung cho KPI admin và tóm tắt tài khoản khách. */
function Stat({ label, value, unit, hint, trend = "neutral", icon, iconClassName, className }: StatProps) {
  return (
    <div className={cn("rounded-lg border border-line bg-surface p-[18px] shadow-e1", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12.5px] font-medium text-slate-ink">{label}</p>
          <p className="al-tabular mt-2.5 text-[29px] font-extrabold leading-none tracking-[-0.038em] text-ink">
            {value}
            {unit ? <span className="ml-1 text-base font-semibold text-slate-mute">{unit}</span> : null}
          </p>
          {hint ? <p className={cn("mt-1.5 text-xs font-semibold", TREND_TONE[trend])}>{hint}</p> : null}
        </div>
        {icon ? (
          <span className={cn("grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[11px]", iconClassName)}>
            {icon}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export { Stat };
