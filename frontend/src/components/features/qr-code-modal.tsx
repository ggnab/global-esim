"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Copy } from "lucide-react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui";
import type { PurchasedEsim } from "@/types/order";

const STEPS = [
  "Vào Cài đặt → Mạng di động (Cellular) → Thêm eSIM (Add eSIM).",
  "Chọn Sử dụng mã QR và quét mã ở trên, hoặc chọn nhập thủ công rồi dán mã kích hoạt.",
  "Khi tới nơi, bật Chuyển vùng dữ liệu (Data Roaming) cho eSIM vừa thêm.",
];

export function QrCodeModal({ esim, onClose }: { esim: PurchasedEsim | null; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const copy = async (value: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQr = () => {
    if (!esim) return;
    const link = document.createElement("a");
    link.href = esim.qrCodeData;
    link.download = `esim-${esim.iccid}.png`;
    link.click();
  };

  const lpaCode = esim ? `LPA:1$${esim.smdpAddress}$${esim.activationCode}` : "";

  return (
    <Dialog
      open={!!esim}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-2xl">
        {esim && (
          <>
            <DialogHeader>
              <DialogTitle>{esim.planTitle}</DialogTitle>
              <DialogDescription className="font-mono">
                Mã đơn #{esim.orderId.slice(-8)} · ICCID {esim.iccid}
              </DialogDescription>
            </DialogHeader>

            <DialogBody className="max-h-[70vh] overflow-y-auto">
              <div className="flex flex-col items-center gap-3">
                <div className="rounded-md border border-line bg-surface p-2.5">
                  <Image
                    src={esim.qrCodeData}
                    alt="Mã QR kích hoạt eSIM"
                    width={176}
                    height={176}
                    unoptimized
                    className="h-44 w-44 rounded-md object-contain"
                  />
                </div>

                <div className="w-full">
                  <p className="mb-1.5 text-center text-[12.5px] text-slate-mute">Hoặc nhập tay mã kích hoạt</p>
                  <div className="flex items-center gap-2 rounded-[9px] bg-[#f1f3f9] px-3 py-2.5 font-mono text-[12.5px] text-ink">
                    <span className="min-w-0 flex-1 break-all">{lpaCode}</span>
                    <button
                      type="button"
                      onClick={() => copy(lpaCode)}
                      aria-label="Sao chép mã kích hoạt"
                      className="shrink-0 rounded-md p-1.5 text-brand transition-colors hover:bg-white"
                    >
                      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                {STEPS.map((step, index) => (
                  <div key={step} className="flex gap-3 border-t border-line-2 py-2.5 text-[13px] text-slate-ink">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#eef0fe] text-[11px] font-bold text-brand">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </DialogBody>

            <DialogFooter>
              <Button type="button" className="flex-1" onClick={downloadQr}>
                Tải ảnh QR
              </Button>
              {/* Backend chưa có endpoint gửi lại QR — tạm để copy mã kích hoạt
                  thay vì một nút bấm không làm gì. */}
              <Button type="button" variant="outline" className="flex-1" onClick={() => copy(lpaCode)}>
                {copied ? "Đã copy mã" : "Copy mã kích hoạt"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
