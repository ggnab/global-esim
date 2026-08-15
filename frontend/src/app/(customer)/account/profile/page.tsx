"use client";

import { useState, type FormEvent } from "react";
import { useSession } from "@/contexts/session-context";
import { userApi } from "@/apis/user.api";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from "@/components/ui";

export default function ProfilePage() {
  const session = useSession();
  const user = session.user!;
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    const form = new FormData(event.currentTarget);
    const phone = String(form.get("phone") || "");

    try {
      await userApi.updateMe({ name: String(form.get("name")), phone: phone || undefined });
      setMessage("Đã cập nhật hồ sơ.");
      session.reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể cập nhật hồ sơ.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-[28px] font-extrabold text-ink">Hồ sơ</h1>
        <p className="mt-1.5 text-sm text-slate-ink">Cập nhật thông tin cá nhân của bạn.</p>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Thông tin cá nhân</CardTitle>
            <CardDescription>Thông tin này hiển thị trên đơn hàng và eSIM của bạn.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            {message && (
              <div className="rounded-[12px] border border-[#bbf0da] bg-[#e7f8f1] px-3.5 py-3 text-[13px] text-[#047857]">
                {message}
              </div>
            )}
            {error && (
              <div role="alert" className="rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Họ và tên
                </label>
                <Input id="name" name="name" defaultValue={user.name} required />
              </div>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Email
                </label>
                <Input id="email" defaultValue={user.email} disabled />
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Số điện thoại
                </label>
                <Input id="phone" name="phone" type="tel" defaultValue={user.phone ?? ""} />
              </div>
            </div>

            <Button type="submit" variant="brand" disabled={pending}>
              {pending ? "Đang lưu…" : "Lưu thay đổi"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
