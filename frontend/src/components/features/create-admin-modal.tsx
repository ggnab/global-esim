"use client";

import { useState, type FormEvent } from "react";
import { ShieldPlus } from "lucide-react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Spinner,
} from "@/components/ui";
import { createAdminAccount } from "@/apis/auth.api";

export function CreateAdminModal({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => Promise<void>;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const phone = String(data.get("phone") || "");

    try {
      await createAdminAccount({
        name: String(data.get("name")),
        email: String(data.get("email")),
        phone: phone || undefined,
        password: String(data.get("password")),
      });
      form.reset();
      await onCreated();
      onOpenChange(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể tạo tài khoản admin.");
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader className="flex items-start gap-3.5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[13px] bg-[#eef0fe] text-brand">
            <ShieldPlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <DialogTitle>Tạo admin mới</DialogTitle>
            <DialogDescription>Tài khoản được cấp quyền admin ngay khi tạo.</DialogDescription>
          </div>
        </DialogHeader>

        <form onSubmit={submit} id="create-admin-form">
          <div className="space-y-4 px-6 py-5">
            <div>
              <label htmlFor="admin-name" className="mb-1.5 block text-[13px] font-semibold text-ink">
                Họ và tên
              </label>
              <Input id="admin-name" name="name" required placeholder="Nguyễn Văn A" />
            </div>
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-[13px] font-semibold text-ink">
                Địa chỉ email
              </label>
              <Input id="admin-email" name="email" type="email" required placeholder="admin@congty.com" />
            </div>
            <div>
              <label htmlFor="admin-phone" className="mb-1.5 block text-[13px] font-semibold text-ink">
                Số điện thoại
              </label>
              <Input id="admin-phone" name="phone" type="tel" placeholder="09xxxxxxxx" />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-[13px] font-semibold text-ink">
                Mật khẩu
              </label>
              <Input id="admin-password" name="password" type="password" required minLength={6} placeholder="Tối thiểu 6 ký tự" />
            </div>

            {error && (
              <div role="alert" className="rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
                {error}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="submit" form="create-admin-form" variant="brand" disabled={pending} className="w-full">
              {pending ? <Spinner size={16} /> : "Tạo admin"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
