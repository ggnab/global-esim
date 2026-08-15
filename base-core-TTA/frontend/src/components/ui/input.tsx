import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-[42px] w-full rounded-[11px] border border-line bg-surface px-3.5 text-sm text-ink outline-none transition-all placeholder:text-slate-mute focus-visible:border-brand-2 focus-visible:ring-4 focus-visible:ring-brand-2/12 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

/** Ô tìm kiếm có icon kính lúp cố định bên trái. */
function SearchInput({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <div className="relative w-full">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-mute"
      >
        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
        <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <Input className={cn("pl-10", className)} {...props} />
    </div>
  );
}

export { Input, SearchInput };
