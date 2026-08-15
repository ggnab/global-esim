"use client";

import { useState, type FormEvent } from "react";
import { MapPin, Trash2 } from "lucide-react";
import { useSession } from "@/contexts/session-context";
import { userApi } from "@/apis/user.api";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function AddressesPage() {
  const session = useSession();
  const user = session.user!;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const addAddress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);

    try {
      await userApi.addAddress({
        label: String(form.get("label") || "") || undefined,
        name: String(form.get("name")),
        phone: String(form.get("phone")),
        address: String(form.get("address")),
        city: String(form.get("city")),
        district: String(form.get("district")),
        ward: String(form.get("ward")),
      });
      event.currentTarget.reset();
      session.reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể thêm địa chỉ.");
    } finally {
      setPending(false);
    }
  };

  const removeAddress = async (addressId?: string) => {
    if (!addressId) return;
    setError("");
    try {
      await userApi.deleteAddress(addressId);
      session.reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể xoá địa chỉ.");
    }
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-[28px] font-extrabold text-ink">Địa chỉ</h1>
        <p className="mt-1.5 text-sm text-slate-ink">Địa chỉ giao hàng đã lưu trong tài khoản.</p>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
          {error}
        </div>
      )}

      <Card className="mb-6">
        <CardHeader>
          <div>
            <CardTitle>Địa chỉ đã lưu</CardTitle>
            <CardDescription>Dùng khi giao đơn hàng eSIM vật lý hoặc phụ kiện.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {user.addresses.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <MapPin className="h-6 w-6 text-slate-mute" aria-hidden="true" />
              <p className="text-[13px] text-slate-mute">Chưa có địa chỉ nào.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {user.addresses.map((address) => (
                <div
                  key={address._id}
                  className={cn(
                    "flex items-start justify-between gap-3 rounded-lg border border-line bg-surface p-4 shadow-e1",
                    address.isDefault && "border-brand-2",
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-[13.5px] font-semibold text-ink">{address.label || address.name}</strong>
                      {address.isDefault && <Badge variant="brand">Mặc định</Badge>}
                    </div>
                    <p className="mt-1 text-[12.5px] text-slate-mute">
                      {address.name} · {address.phone}
                      <br />
                      {address.address}, {address.ward}, {address.district}, {address.city}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeAddress(address._id)}
                    aria-label="Xoá địa chỉ"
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
          <CardTitle>Thêm địa chỉ mới</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={addAddress} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="label" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Nhãn (không bắt buộc)
                </label>
                <Input id="label" name="label" placeholder="Nhà riêng" />
              </div>
              <div>
                <label htmlFor="name" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Người nhận
                </label>
                <Input id="name" name="name" required />
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Số điện thoại
                </label>
                <Input id="phone" name="phone" type="tel" required />
              </div>
              <div>
                <label htmlFor="city" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Tỉnh/Thành
                </label>
                <Input id="city" name="city" required />
              </div>
              <div>
                <label htmlFor="district" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Quận/Huyện
                </label>
                <Input id="district" name="district" required />
              </div>
              <div>
                <label htmlFor="ward" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Phường/Xã
                </label>
                <Input id="ward" name="ward" required />
              </div>
            </div>
            <div>
              <label htmlFor="address" className="mb-1.5 block text-[13px] font-semibold text-ink">
                Địa chỉ chi tiết
              </label>
              <Input id="address" name="address" required />
            </div>
            <Button type="submit" variant="brand" disabled={pending}>
              {pending ? "Đang thêm…" : "Thêm địa chỉ"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
