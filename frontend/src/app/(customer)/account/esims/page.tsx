"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { QrCode } from "lucide-react";
import { esimsApi } from "@/apis/esims.api";
import { QrCodeModal } from "@/components/features/qr-code-modal";
import { Badge, BadgeDot, Button, Card, Progress, Spinner, Stat } from "@/components/ui";
import type { PurchasedEsim } from "@/types/order";

const STATUS_BADGE: Record<PurchasedEsim["status"], { label: string; variant: "success" | "warning" | "default" }> = {
  active: { label: "Đang hoạt động", variant: "success" },
  pending: { label: "Chờ kích hoạt", variant: "warning" },
  expired: { label: "Đã hết hạn", variant: "default" },
};

/** Số ngày còn lại tới khi hết hạn, không cho về âm. */
const daysLeft = (expiryDate: string) => {
  const diff = new Date(expiryDate).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

export default function EsimsPage() {
  const [esims, setEsims] = useState<PurchasedEsim[] | null>(null);
  const [error, setError] = useState("");
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [qrEsim, setQrEsim] = useState<PurchasedEsim | null>(null);

  const load = () => {
    esimsApi
      .mine()
      .then(setEsims)
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Không thể tải danh sách eSIM."));
  };

  useEffect(load, []);

  const activate = async (esimId: string) => {
    setActivatingId(esimId);
    try {
      await esimsApi.activate(esimId);
      load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể kích hoạt eSIM.");
    } finally {
      setActivatingId(null);
    }
  };

  const stats = useMemo(() => {
    const list = esims ?? [];
    const activeCount = list.filter((e) => e.status === "active").length;
    const dataRemaining = list.reduce((sum, e) => sum + Math.max(0, e.dataTotalGb - e.dataUsedGb), 0);
    const dataUsed = list.reduce((sum, e) => sum + e.dataUsedGb, 0);
    const countries = new Set(list.map((e) => e.country).filter(Boolean)).size;
    return { activeCount, dataRemaining, dataUsed, countries };
  }, [esims]);

  const featuredEsim = useMemo(() => {
    const active = (esims ?? []).filter((e) => e.status === "active");
    if (active.length === 0) return null;
    return [...active].sort((a, b) => {
      const aDate = new Date(a.activationDate ?? a.purchaseDate).getTime();
      const bDate = new Date(b.activationDate ?? b.purchaseDate).getTime();
      return bDate - aDate;
    })[0];
  }, [esims]);

  const otherEsims = (esims ?? []).filter((e) => e.id !== featuredEsim?.id);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-[28px] font-extrabold text-ink">eSIM của tôi</h1>
          <p className="mt-1 text-sm text-slate-ink">Quản lý và cài đặt các gói eSIM bạn đã mua.</p>
        </div>
        <Button variant="brand" asChild>
          <Link href="/">+ Mua eSIM mới</Link>
        </Button>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-line bg-[#feecef] p-3 text-xs text-[#be123c]">
          {error}
        </div>
      )}

      {!esims && !error && (
        <div className="flex justify-center py-16">
          <Spinner size={28} />
        </div>
      )}

      {esims && esims.length === 0 && (
        <Card className="p-10 text-center">
          <p className="text-sm font-semibold text-ink">Bạn chưa có eSIM nào</p>
          <p className="mt-1.5 text-[12.5px] text-slate-mute">
            eSIM sẽ xuất hiện ở đây sau khi đơn hàng của bạn được xác nhận thanh toán.
          </p>
          <Button variant="brand" className="mt-5" asChild>
            <Link href="/">Về trang chủ mua eSIM</Link>
          </Button>
        </Card>
      )}

      {esims && esims.length > 0 && (
        <div className="space-y-8">
          <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Đang hoạt động" value={stats.activeCount} />
            <Stat label="Data còn lại" value={stats.dataRemaining.toFixed(1)} unit="GB" />
            <Stat label="Đã dùng" value={stats.dataUsed.toFixed(1)} unit="GB" />
            <Stat label="Quốc gia đã đi" value={stats.countries} />
          </div>

          {featuredEsim && (
            <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-e2">
              <div
                className="relative p-6 text-white"
                style={{
                  backgroundImage:
                    "radial-gradient(520px 260px at 92% -30%, rgba(6,182,212,0.6), transparent 60%), linear-gradient(120deg, #312e81, #4338ca 60%, #0e7490)",
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[15px] border border-white/20 bg-white/14 text-2xl">
                      {featuredEsim.flag}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[17px] font-bold leading-tight sm:text-[20px]">{featuredEsim.planTitle}</p>
                      {/* break-all: ICCID là chuỗi 19-20 chữ số liền, không có
                          chỗ nào để trình duyệt ngắt dòng tự nhiên. */}
                      <p className="mt-1 break-all font-mono text-[12px] text-white/60 sm:text-[12.5px]">
                        ICCID {featuredEsim.iccid}
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-mint/20 text-[#6ee7b7]">
                    <BadgeDot /> {STATUS_BADGE.active.label}
                  </Badge>
                </div>
              </div>

              <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_240px]">
                <div>
                  <div className="flex items-baseline justify-between text-[13px] text-slate-ink">
                    <span>Dung lượng đã dùng</span>
                    <span>
                      <b className="text-[19px] text-ink">{featuredEsim.dataUsedGb.toFixed(1)} GB</b> / {featuredEsim.dataTotalGb} GB
                    </span>
                  </div>
                  <Progress
                    className="mt-2.5"
                    value={featuredEsim.dataTotalGb > 0 ? (featuredEsim.dataUsedGb / featuredEsim.dataTotalGb) * 100 : 0}
                    label="Dung lượng đã dùng"
                  />
                  <div className="mt-2 space-y-0.5 text-[12.5px] text-slate-mute">
                    <p>Còn lại {Math.max(0, featuredEsim.dataTotalGb - featuredEsim.dataUsedGb).toFixed(1)} GB</p>
                    <p>
                      Hết hạn ngày {new Date(featuredEsim.expiryDate).toLocaleDateString("vi-VN")} · còn {daysLeft(featuredEsim.expiryDate)} ngày
                    </p>
                  </div>

                  {/* 3 cột trên màn 375px chỉ còn ~100px mỗi ô, tên nhà mạng
                      dài sẽ vỡ thành nhiều dòng lệch nhau. */}
                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line-2 pt-5 sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-mute">Nhà mạng</p>
                      <p className="mt-1 text-[13px] font-semibold text-ink">{featuredEsim.carrier ?? "—"}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-mute">Kích hoạt</p>
                      <p className="mt-1 text-[13px] font-semibold text-ink">
                        {featuredEsim.activationDate ? new Date(featuredEsim.activationDate).toLocaleDateString("vi-VN") : "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-mute">Hết hạn</p>
                      <p className="mt-1 text-[13px] font-semibold text-ink">
                        {new Date(featuredEsim.expiryDate).toLocaleDateString("vi-VN")}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <Button type="button" size="sm">
                      Nạp thêm data
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => setQrEsim(featuredEsim)}>
                      Hướng dẫn cài đặt
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-3 rounded-md border border-line bg-[#fafbfe] p-3.5 text-center">
                  <div className="grid h-32 w-32 place-items-center rounded-md border border-line-2 bg-surface">
                    <QrCode className="h-10 w-10 text-slate-mute" aria-hidden="true" />
                  </div>
                  <p className="text-[12px] text-slate-mute">Quét mã QR để cài đặt eSIM lên thiết bị.</p>
                  <Button type="button" variant="outline" className="w-full" onClick={() => setQrEsim(featuredEsim)}>
                    Xem mã QR
                  </Button>
                </div>
              </div>
            </div>
          )}

          {otherEsims.length > 0 && (
            <div>
              <h2 className="mb-3.5 text-[17px] font-bold text-ink">eSIM khác</h2>
              <div className="space-y-3">
                {otherEsims.map((esim) => {
                  const badge = STATUS_BADGE[esim.status];
                  const isExpired = esim.status === "expired";
                  const usedPercent = esim.dataTotalGb > 0 ? (esim.dataUsedGb / esim.dataTotalGb) * 100 : 0;
                  return (
                    <div
                      key={esim.id}
                      className={`flex items-center gap-4 rounded-lg border border-line bg-surface p-4 shadow-e1 ${isExpired ? "opacity-70" : ""}`}
                    >
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[13px] bg-[#f1f3f9] text-xl">
                        {esim.flag}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-semibold text-ink">{esim.planTitle}</p>
                        <p className="truncate font-mono text-[11.5px] text-slate-mute">{esim.iccid}</p>
                      </div>
                      {esim.dataTotalGb > 0 && (
                        <div className="hidden w-[88px] shrink-0 sm:block">
                          <p className="al-tabular mb-1 text-[11.5px] text-slate-mute">
                            {esim.dataUsedGb.toFixed(1)} / {esim.dataTotalGb} GB
                          </p>
                          <Progress value={usedPercent} tone={isExpired ? "muted" : "brand"} />
                        </div>
                      )}
                      <Badge variant={badge.variant} className="shrink-0">
                        <BadgeDot /> {badge.label}
                      </Badge>
                      <p className="hidden shrink-0 text-[12px] text-slate-mute md:block">
                        {new Date(esim.purchaseDate).toLocaleDateString("vi-VN")}
                      </p>
                      {esim.status === "pending" ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="shrink-0"
                          disabled={activatingId === esim.id}
                          onClick={() => activate(esim.id)}
                        >
                          {activatingId === esim.id ? <Spinner size={14} /> : "Kích hoạt"}
                        </Button>
                      ) : (
                        <Button type="button" size="sm" variant="outline" className="shrink-0" onClick={() => setQrEsim(esim)}>
                          Xem mã QR
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <QrCodeModal esim={qrEsim} onClose={() => setQrEsim(null)} />
    </>
  );
}
