"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, Gift, Globe2, Wallet } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loading";
import { authApi } from "@/apis/auth.api";
import { useSession } from "@/contexts/session-context";

const HIGHLIGHTS = [
  {
    icon: Globe2,
    title: "190+ quốc gia & vùng lãnh thổ",
    desc: "Một tài khoản dùng cho mọi điểm đến trên thế giới.",
  },
  {
    icon: Wallet,
    title: "Thanh toán trực tuyến",
    desc: "Chuyển khoản ngân hàng, xác nhận nhanh và có lịch sử đơn rõ ràng.",
  },
  {
    icon: Gift,
    title: "Ưu đãi thành viên",
    desc: "Nhận thông báo khuyến mãi và mã giảm giá riêng cho tài khoản.",
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const session = useSession();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const phone = String(form.get("phone") || "");

    try {
      const result = await authApi.register({
        name: String(form.get("name")),
        email: String(form.get("email")),
        phone: phone || undefined,
        password: String(form.get("password")),
      });
      session.setUser(result.user);
      router.push("/account/profile");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể tạo tài khoản.");
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <section className="relative hidden overflow-hidden al-mesh p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="absolute inset-0 al-grid-overlay opacity-35" />

        <div className="relative">
          <Link href="/">
            <Logo />
          </Link>
        </div>

        <div className="relative">
          <h1 className="text-[40px] font-extrabold leading-[1.05] tracking-[-0.04em]">
            Tạo tài khoản, <span className="al-gradient-text">bắt đầu hành trình</span>
          </h1>
          <p className="mt-4 max-w-md text-white/60">
            Đăng ký miễn phí để mua eSIM, theo dõi đơn hàng và quản lý gói dữ liệu cho mọi chuyến đi.
          </p>
        </div>

        <div className="relative space-y-5">
          {HIGHLIGHTS.map((item) => (
            <div key={item.title} className="flex items-start gap-3.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-white/10">
                <item.icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="text-[12.5px] text-white/55">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex items-center justify-center bg-canvas px-6 py-12">
        <div className="w-full max-w-[420px]">
          <Link href="/" className="mb-8 inline-block lg:hidden">
            <Logo />
          </Link>

          <h2 className="text-[28px] font-extrabold text-ink">Tạo tài khoản</h2>
          <p className="mt-1 mb-6 text-sm text-slate-ink">Đăng ký để mua và quản lý eSIM của bạn.</p>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-[13px] font-semibold text-ink">
                Họ và tên
              </label>
              <Input id="name" name="name" type="text" required />
            </div>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13px] font-semibold text-ink">
                Địa chỉ e-mail
              </label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div>
              <label htmlFor="phone" className="mb-1.5 block text-[13px] font-semibold text-ink">
                Số điện thoại (không bắt buộc)
              </label>
              <Input id="phone" name="phone" type="tel" />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-[13px] font-semibold text-ink">
                Mật khẩu
              </label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={passwordVisible ? "text" : "password"}
                  minLength={6}
                  required
                  className="pr-11"
                />
                <button
                  type="button"
                  aria-label={passwordVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  onClick={() => setPasswordVisible(!passwordVisible)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-mute hover:text-ink"
                >
                  {passwordVisible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
                {error}
              </div>
            )}

            <Button type="submit" variant="brand" size="lg" className="w-full" disabled={pending}>
              {pending ? (
                <>
                  <Spinner size={16} /> Đang tạo tài khoản…
                </>
              ) : (
                <>
                  Tạo tài khoản <ArrowRight size={16} aria-hidden="true" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-5 text-center text-[13.5px] text-slate-ink">
            Đã có tài khoản?{" "}
            <Link href="/login" className="font-semibold text-brand hover:underline">
              Đăng nhập
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
