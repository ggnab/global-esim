"use client";

import { useState, type FormEvent } from "react";
import { CreditCard, Trash2 } from "lucide-react";
import { useSession } from "@/contexts/session-context";
import { userApi } from "@/apis/user.api";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Select } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function PaymentMethodsPage() {
  const session = useSession();
  const user = session.user!;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const addPaymentMethod = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);

    try {
      await userApi.addPaymentMethod({
        type: String(form.get("type")),
        label: String(form.get("label")),
        provider: String(form.get("provider") || "") || undefined,
        last4: String(form.get("last4") || "") || undefined,
      });
      event.currentTarget.reset();
      session.reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể thêm phương thức thanh toán.");
    } finally {
      setPending(false);
    }
  };

  const removePaymentMethod = async (id?: string) => {
    if (!id) return;
    setError("");
    try {
      await userApi.deletePaymentMethod(id);
      session.reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể xoá phương thức thanh toán.");
    }
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-[28px] font-extrabold text-ink">Thanh toán</h1>
        <p className="mt-1.5 text-sm text-slate-ink">Phương thức thanh toán đã lưu trong tài khoản.</p>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
          {error}
        </div>
      )}

      <Card className="mb-6">
        <CardHeader>
          <div>
            <CardTitle>Đã lưu</CardTitle>
            <CardDescription>Phương thức mặc định được ưu tiên khi thanh toán nhanh.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {user.paymentMethods.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <CreditCard className="h-6 w-6 text-slate-mute" aria-hidden="true" />
              <p className="text-[13px] text-slate-mute">Chưa có phương thức thanh toán nào.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {user.paymentMethods.map((method) => (
                <div
                  key={method._id}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-lg border border-line bg-surface p-4 shadow-e1",
                    method.isDefault && "border-brand-2",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-[#eef0fe] text-brand">
                      <CreditCard className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="truncate text-[13.5px] font-semibold text-ink">{method.label}</strong>
                        {method.isDefault && <Badge variant="brand">Mặc định</Badge>}
                      </div>
                      <p className="mt-1 text-[12.5px] text-slate-mute">
                        {method.type}
                        {method.provider ? ` · ${method.provider}` : ""}
                        {method.last4 ? ` · •••• ${method.last4}` : ""}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removePaymentMethod(method._id)}
                    aria-label="Xoá phương thức thanh toán"
                    className="shrink-0 text-[#be123c] hover:bg-[#feecef] hover:text-[#9f1239]"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Thêm phương thức thanh toán</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={addPaymentMethod} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="type" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Loại
                </label>
                <Select id="type" name="type" defaultValue="card" required>
                  <option value="card">Thẻ</option>
                  <option value="bank">Chuyển khoản</option>
                  <option value="wallet">Ví điện tử</option>
                  <option value="cod">Thanh toán khi nhận hàng</option>
                </Select>
              </div>
              <div>
                <label htmlFor="label" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Nhãn
                </label>
                <Input id="label" name="label" placeholder="Visa cá nhân" required />
              </div>
              <div>
                <label htmlFor="provider" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Nhà cung cấp (không bắt buộc)
                </label>
                <Input id="provider" name="provider" placeholder="Visa" />
              </div>
              <div>
                <label htmlFor="last4" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  4 số cuối (không bắt buộc)
                </label>
                <Input id="last4" name="last4" maxLength={4} pattern="[0-9]{4}" />
              </div>
            </div>
            <Button type="submit" variant="brand" disabled={pending}>
              {pending ? "Đang thêm…" : "Thêm phương thức"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
