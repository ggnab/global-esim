"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck, Smartphone, Zap } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loading";
import { authApi } from "@/apis/auth.api";
import { isAdminUser } from "@/services/role.service";
import { useSession } from "@/contexts/session-context";

function sanitizeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

const HIGHLIGHTS = [
  {
    icon: Zap,
    title: "Kích hoạt tức thì",
    desc: "eSIM sẵn sàng dùng chỉ sau vài phút xác nhận thanh toán.",
  },
  {
    icon: Smartphone,
    title: "Quản lý mọi thiết bị",
    desc: "Theo dõi dung lượng, gia hạn gói và lịch sử đơn hàng ở một nơi.",
  },
  {
    icon: ShieldCheck,
    title: "Bảo mật tài khoản",
    desc: "Thông tin đăng nhập được mã hoá, không chia sẻ cho bên thứ ba.",
  },
];

export default function LoginPage() {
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

    try {
      const result = await authApi.login({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      session.setUser(result.user);
      const next = sanitizeNext(new URLSearchParams(window.location.search).get("next"));
      router.push(next ?? (isAdminUser(result.user.role) ? "/admin/overview" : "/account/profile"));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Đăng nhập thất bại. Vui lòng thử lại.");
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
            Kết nối toàn cầu <span className="al-gradient-text">chỉ trong vài giây</span>
          </h1>
          <p className="mt-4 max-w-md text-white/60">
            Đăng nhập để tiếp tục quản lý eSIM, theo dõi đơn hàng và mua thêm gói dữ liệu cho chuyến đi tiếp theo.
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

      {/* pt-20 ở mobile: chừa chỗ cho nút "Trang chủ" tuyệt đối, không cho nó đè lên logo bên dưới. */}
      <section className="relative flex items-center justify-center bg-canvas px-6 pb-12 pt-20 lg:py-12">
        <Button asChild variant="outline" size="sm" className="absolute left-5 top-5">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Trang chủ
          </Link>
        </Button>

        <div className="w-full max-w-[420px]">
          <Link href="/" className="mb-8 inline-block lg:hidden">
            <Logo />
          </Link>

          <h2 className="text-[28px] font-extrabold text-ink">Chào mừng trở lại</h2>
          <p className="mt-1 mb-6 text-sm text-slate-ink">Đăng nhập để quản lý eSIM và tài khoản của bạn.</p>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13px] font-semibold text-ink">
                Địa chỉ e-mail
              </label>
              <Input id="email" name="email" type="email" autoComplete="email" placeholder="vi-du@email.com" required />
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
                  autoComplete="current-password"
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
                  <Spinner size={16} /> Đang đăng nhập…
                </>
              ) : (
                <>
                  Đăng nhập <ArrowRight size={16} aria-hidden="true" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-5 text-center text-[13.5px]">
            <Link href="/forgot-password" className="font-semibold text-brand hover:underline">
              Quên mật khẩu?
            </Link>
          </p>
          <p className="mt-2 text-center text-[13.5px] text-slate-ink">
            Chưa có tài khoản?{" "}
            <Link href="/register" className="font-semibold text-brand hover:underline">
              Đăng ký
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
