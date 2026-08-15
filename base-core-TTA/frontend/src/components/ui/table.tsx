import * as React from "react";
import { cn } from "@/lib/utils";

/** Bọc bảng trong khối bo góc + cuộn ngang khi hẹp (admin dùng nhiều cột). */
function TableWrap({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("al-scroll overflow-x-auto", className)} {...props} />;
}

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return <table className={cn("w-full border-collapse text-[13.5px]", className)} {...props} />;
}

function THead({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead className={cn("", className)} {...props} />;
}

function TH({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      className={cn(
        "whitespace-nowrap px-4 pb-3 pt-4 text-left text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-mute",
        className,
      )}
      {...props}
    />
  );
}

function TBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody className={cn("", className)} {...props} />;
}

function TR({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr className={cn("transition-colors hover:bg-[#fafbfe]", className)} {...props} />;
}

function TD({ className, ...props }: React.ComponentProps<"td">) {
  return <td className={cn("border-t border-line-2 px-4 py-3.5 align-middle", className)} {...props} />;
}

/** Ô trống khi không có dữ liệu — giữ chiều cao để bảng không nhảy. */
function TableEmpty({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="border-t border-line-2 px-4 py-14 text-center text-[13px] text-slate-mute">
        {children}
      </td>
    </tr>
  );
}

export { TableWrap, Table, THead, TH, TBody, TR, TD, TableEmpty };
