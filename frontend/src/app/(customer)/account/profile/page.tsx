"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera } from "lucide-react";
import { useSession } from "@/contexts/session-context";
import { useAvatar } from "@/contexts/avatar-context";
import { userApi } from "@/apis/user.api";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from "@/components/ui";

/**
 * Trường `avatar` thật ở backend giới hạn 500 ký tự nên không chứa nổi ảnh
 * thật — ảnh chọn ở đây chỉ lưu ở avatar-context (localStorage theo user).
 */
function AvatarPicker({ name }: { name: string }) {
  const avatar = useAvatar();
  const inputRef = useRef<HTMLInputElement>(null);
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("");

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") avatar.setAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex items-center gap-4">
      <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-[linear-gradient(135deg,var(--color-brand-2),var(--color-aqua))] text-[26px] font-bold text-white">
        {avatar.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar.avatarUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          initials
        )}
      </span>
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
            <Camera className="h-3.5 w-3.5" aria-hidden="true" /> Đổi ảnh đại diện
          </Button>
          {avatar.avatarUrl && (
            <button
              type="button"
              onClick={avatar.clearAvatar}
              className="text-[12.5px] font-semibold text-slate-mute underline-offset-2 hover:text-ink hover:underline"
            >
              Xoá ảnh
            </button>
          )}
        </div>
        <p className="text-[11.5px] text-slate-mute">JPG hoặc PNG, chỉ hiển thị trên trình duyệt này.</p>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
      </div>
    </div>
  );
}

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
          <form onSubmit={submit} className="space-y-5">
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

            <AvatarPicker name={user.name} />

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
