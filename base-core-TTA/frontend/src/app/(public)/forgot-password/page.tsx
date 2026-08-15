"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loading";
import { authApi } from "@/apis/auth.api";

const HIGHLIGHTS = [
  {
    icon: Mail,
    title: "Xác thực qua email",
    desc: "Mã đặt lại được gửi trực tiếp đến email đã đăng ký.",
  },
  {
    icon: KeyRound,
    title: "Mã có hiệu lực ngắn",
    desc: "Hoàn tất đặt lại mật khẩu trong thời gian mã còn hiệu lực.",
  },
  {
    icon: ShieldCheck,
    title: "An toàn tuyệt đối",
    desc: "Không ai khác có thể truy cập tài khoản của bạn nếu không có mã.",
  },
];

const STEPS: { id: "request" | "reset"; label: string }[] = [
  { id: "request", label: "Nhập email" },
  { id: "reset", label: "Đặt lại mật khẩu" },
];

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const requestOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    const value = String(new FormData(event.currentTarget).get("email"));

    try {
      const response = await authApi.forgotPassword(value);
      setEmail(value);
      setMessage(response.message);
      setStep("reset");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể gửi mã đặt lại.");
    } finally {
      setPending(false);
    }
  };

  const resetPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);

    try {
      await authApi.resetPassword({ email, otp: String(form.get("otp")), password: String(form.get("password")) });
      router.push("/login");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể đặt lại mật khẩu.");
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
            Khôi phục <span className="al-gradient-text">quyền truy cập</span> tài khoản
          </h1>
          <p className="mt-4 max-w-md text-white/60">
            Chỉ mất vài bước để lấy lại quyền truy cập và tiếp tục quản lý eSIM của bạn.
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

          <div className="mb-6 flex items-center gap-2" aria-hidden="true">
            {STEPS.map((s, index) => (
              <span key={s.id} className="flex items-center gap-2">
                <span
                  className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold ${
                    step === s.id || (step === "reset" && s.id === "request")
                      ? "bg-brand text-white"
                      : "bg-line-2 text-slate-mute"
                  }`}
                >
                  {index + 1}
                </span>
                {index < STEPS.length - 1 && <span className="h-px w-8 bg-line" />}
              </span>
            ))}
          </div>

          {step === "request" ? (
            <>
              <h2 className="text-[28px] font-extrabold text-ink">Đặt lại mật khẩu</h2>
              <p className="mt-1 mb-6 text-sm text-slate-ink">Nhập email để nhận mã đặt lại mật khẩu.</p>
              <form onSubmit={requestOtp} className="space-y-4">
                {error && (
                  <div role="alert" className="rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
                    {error}
                  </div>
                )}
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-[13px] font-semibold text-ink">
                    Địa chỉ e-mail
                  </label>
                  <Input id="email" name="email" type="email" required />
                </div>
                <Button type="submit" variant="brand" size="lg" className="w-full" disabled={pending}>
                  {pending ? (
                    <>
                      <Spinner size={16} /> Đang gửi…
                    </>
                  ) : (
                    <>
                      Gửi mã đặt lại <ArrowRight size={16} aria-hidden="true" />
                    </>
                  )}
                </Button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-[28px] font-extrabold text-ink">Nhập mật khẩu mới</h2>
              <p className="mt-1 mb-6 text-sm text-slate-ink">Kiểm tra {email} để lấy mã.</p>
              <form onSubmit={resetPassword} className="space-y-4">
                {message && (
                  <div className="rounded-[12px] border border-[#bff0dc] bg-[#e7f8f1] px-3.5 py-3 text-[13px] text-[#047857]">{message}</div>
                )}
                {error && (
                  <div role="alert" className="rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
                    {error}
                  </div>
                )}
                <div>
                  <label htmlFor="otp" className="mb-1.5 block text-[13px] font-semibold text-ink">
                    Mã đặt lại
                  </label>
                  <Input id="otp" name="otp" type="text" inputMode="numeric" required />
                </div>
                <div>
                  <label htmlFor="password" className="mb-1.5 block text-[13px] font-semibold text-ink">
                    Mật khẩu mới
                  </label>
                  <Input id="password" name="password" type="password" minLength={6} required />
                </div>
                <Button type="submit" variant="brand" size="lg" className="w-full" disabled={pending}>
                  {pending ? (
                    <>
                      <Spinner size={16} /> Đang đặt lại…
                    </>
                  ) : (
                    <>
                      Đặt lại mật khẩu <ArrowRight size={16} aria-hidden="true" />
                    </>
                  )}
                </Button>
              </form>
            </>
          )}

          <p className="mt-5 text-center text-[13.5px]">
            <Link href="/login" className="font-semibold text-brand hover:underline">
              Quay lại đăng nhập
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
