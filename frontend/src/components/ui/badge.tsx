import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[7px] px-2.5 h-6 text-[11.5px] font-semibold tracking-[0.01em]",
  {
    variants: {
      variant: {
        default: "bg-[#f1f3f9] text-slate-ink",
        success: "bg-[#e7f8f1] text-[#047857]",
        warning: "bg-[#fef3e2] text-[#b45309]",
        danger: "bg-[#feecef] text-[#be123c]",
        brand: "bg-[#eef0fe] text-brand",
        aqua: "bg-[#e4f7fb] text-[#0e7490]",
        /** Dùng trên nền tối (hero, sidebar admin, thẻ eSIM). */
        onDark: "bg-white/12 text-white/85",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export type BadgeProps = React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}

/** Chấm tròn 6px đứng trước nhãn trạng thái, thừa hưởng màu chữ của Badge. */
function BadgeDot({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("h-1.5 w-1.5 shrink-0 rounded-full bg-current", className)} />;
}

export { Badge, BadgeDot, badgeVariants };
