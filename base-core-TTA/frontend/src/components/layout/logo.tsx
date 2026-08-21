import { cn } from "@/lib/utils";

const sizes = {
  sm: { box: "w-8 h-8 rounded-[10px]", icon: 16, text: "text-[17px]" },
  md: { box: "w-9 h-9 rounded-[11px]", icon: 18, text: "text-lg" },
  lg: { box: "w-10 h-10 rounded-[13px]", icon: 20, text: "text-xl" },
};

/** Dấu hiệu nhận diện: ô bo góc gradient indigo→cyan + sóng tín hiệu. */
function LogoMark({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" width={size} height={size} className={className} aria-hidden="true">
      <path d="M4 15.5c4.5-9 11.5-9 16 0" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="18" r="2.4" fill="currentColor" />
    </svg>
  );
}

function Logo({
  size = "md",
  className,
  suffix,
  iconOnly = false,
}: {
  size?: keyof typeof sizes;
  className?: string;
  /** Nhãn phụ sau tên, ví dụ "ADMIN". */
  suffix?: string;
  /** Chỉ hiện ô dấu hiệu gradient, ẩn hẳn chữ "AirLink" + suffix — dùng cho
   *  sidebar admin thu gọn còn icon. */
  iconOnly?: boolean;
}) {
  const s = sizes[size];
  const mark = (
    <span
      className={cn(
        "grid place-items-center bg-[linear-gradient(135deg,var(--color-brand-2),var(--color-aqua))] text-white shadow-[0_6px_16px_rgba(79,70,229,0.35)]",
        s.box,
      )}
    >
      <LogoMark size={s.icon} />
    </span>
  );

  if (iconOnly) return <span className={className}>{mark}</span>;

  return (
    <span className={cn("flex items-center gap-2.5 font-extrabold tracking-[-0.03em]", className)}>
      {mark}
      <span className={s.text}>AirLink</span>
      {suffix ? (
        <span className="rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] font-semibold tracking-normal">{suffix}</span>
      ) : null}
    </span>
  );
}

export { Logo, LogoMark };
