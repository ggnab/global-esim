import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[11px] text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /** Nút chính trên nền sáng: ink đặc, dùng cho hành động chính của trang. */
        default: "bg-ink text-white shadow-[0_6px_18px_rgba(7,11,24,0.22)] hover:bg-ink-2",
        /** Nút nhấn mạnh nhất — CTA mua hàng/thanh toán. */
        brand:
          "bg-[linear-gradient(120deg,var(--color-brand),var(--color-brand-2)_60%,var(--color-aqua))] text-white shadow-brand hover:brightness-[1.06]",
        destructive: "bg-destructive text-destructive-foreground hover:brightness-95",
        outline: "border border-line bg-surface text-ink shadow-e1 hover:bg-canvas",
        secondary: "bg-secondary text-secondary-foreground hover:brightness-[0.97]",
        ghost: "text-slate-ink hover:bg-line-2 hover:text-ink",
        link: "text-brand underline-offset-4 hover:underline",
      },
      size: {
        default: "h-[42px] px-5",
        sm: "h-[34px] rounded-[9px] px-3.5 text-[13px]",
        lg: "h-[52px] rounded-[13px] px-6 text-[15.5px]",
        icon: "h-[42px] w-[42px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
