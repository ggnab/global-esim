"use client";

import { useState, type FormEvent } from "react";
import { Wallet } from "lucide-react";
import { useWallet } from "@/contexts/wallet-context";
import { toVnd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from "@/components/ui";

const TOPUP_PRESETS = [50_000, 100_000, 200_000, 500_000, 1_000_000];

export default function TopUpPage() {
  const wallet = useWallet();
  const [amount, setAmount] = useState<number | null>(null);
  const [custom, setCustom] = useState("");
  const [message, setMessage] = useState("");

  const chosen = custom ? Number(custom) : amount;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!chosen || chosen <= 0) return;
    wallet.topUp(chosen);
    setMessage(`Đã nạp ${toVnd(chosen)} vào ví.`);
    setAmount(null);
    setCustom("");
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-[28px] font-extrabold text-ink">Nạp tiền</h1>
        <p className="mt-1.5 text-sm text-slate-ink">Nạp điểm vào ví để thanh toán hoá đơn — 1 điểm quy đổi bằng 1đ.</p>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Ví điểm</CardTitle>
            <CardDescription>Số dư được trừ thẳng khi thanh toán gói eSIM, không cần thanh toán trực tiếp.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 rounded-[12px] border border-line bg-canvas p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] bg-[#eef0fe] text-brand">
              <Wallet className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-slate-mute">Số dư hiện tại</p>
              <p className="al-tabular text-[22px] font-extrabold text-ink">{toVnd(wallet.balanceVnd)}</p>
            </div>
          </div>

          <form onSubmit={submit} className="mt-4 space-y-3">
            {message && (
              <div className="rounded-[12px] border border-[#bbf0da] bg-[#e7f8f1] px-3.5 py-3 text-[13px] text-[#047857]">
                {message}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {TOPUP_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmount(preset);
                    setCustom("");
                    setMessage("");
                  }}
                  className={cn(
                    "rounded-[10px] border px-3.5 py-2 text-[13px] font-semibold transition-colors",
                    amount === preset && !custom
                      ? "border-brand-2 bg-[#f7f8ff] text-brand"
                      : "border-line text-slate-ink hover:border-brand-2 hover:text-brand",
                  )}
                >
                  {toVnd(preset)}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="custom-amount" className="mb-1.5 block text-[13px] font-semibold text-ink">
                Hoặc nhập số tiền khác (VND)
              </label>
              <Input
                id="custom-amount"
                type="number"
                min={1000}
                step={1000}
                placeholder="Ví dụ: 150000"
                value={custom}
                onChange={(event) => {
                  setCustom(event.target.value);
                  setMessage("");
                }}
              />
            </div>

            <Button type="submit" variant="brand" disabled={!chosen || chosen <= 0}>
              Nạp {chosen ? toVnd(chosen) : "tiền"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
