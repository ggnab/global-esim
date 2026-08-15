import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        className={cn(
          "flex h-[42px] w-full appearance-none rounded-[11px] border border-line bg-surface px-3.5 pr-9 text-sm font-medium text-ink outline-none transition-all focus-visible:border-brand-2 focus-visible:ring-4 focus-visible:ring-brand-2/12 disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-mute" size={16} />
    </div>
  );
}

export { Select };
