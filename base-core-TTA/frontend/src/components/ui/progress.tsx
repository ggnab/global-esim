import { cn } from "@/lib/utils";

type ProgressProps = {
  /** 0–100. Giá trị ngoài khoảng sẽ được kẹp lại. */
  value: number;
  className?: string;
  /** Bar chuyển xám khi gói đã hết hạn / đã dùng hết. */
  tone?: "brand" | "muted" | "warning";
  label?: string;
};

const TONES: Record<NonNullable<ProgressProps["tone"]>, string> = {
  brand: "bg-[linear-gradient(90deg,var(--color-brand-2),var(--color-aqua))]",
  muted: "bg-[#c6cbda]",
  warning: "bg-[linear-gradient(90deg,#f59e0b,#f43f5e)]",
};

function Progress({ value, className, tone = "brand", label }: ProgressProps) {
  const pct = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-[#edf0f7]", className)}
    >
      <span className={cn("block h-full rounded-full transition-[width]", TONES[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}

export { Progress };
