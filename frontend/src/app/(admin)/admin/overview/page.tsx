"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ClipboardList, PackageCheck, Wallet } from "lucide-react";
import { ordersApi } from "@/apis/orders.api";
import { toVnd } from "@/lib/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Eyebrow, Spinner, Stat } from "@/components/ui";
import type { Order, OrderStatus } from "@/types/order";

/** Chỉ 3 trạng thái đơn có thật trong hệ thống — không có trạng thái "đang xử lý" riêng. */
const STATUS_META: Record<OrderStatus, { label: string; color: string }> = {
  paid: { label: "Đã thanh toán", color: "#4f46e5" },
  pending_payment: { label: "Chờ thanh toán", color: "#fbbf24" },
  cancelled: { label: "Đã huỷ", color: "#fb7185" },
};

const STATUS_ORDER: OrderStatus[] = ["paid", "pending_payment", "cancelled"];

const MAX_FETCH_PAGES = 5; // gộp tối đa 500 đơn đã thanh toán để tính doanh thu, đủ an toàn cho quy mô hiện tại

/** Gộp toàn bộ trang kết quả của một trạng thái để có tổng chính xác thay vì lấy mẫu 1 trang. */
async function fetchAllOrders(status?: OrderStatus): Promise<Order[]> {
  const limit = 100;
  let page = 1;
  let all: Order[] = [];
  while (page <= MAX_FETCH_PAGES) {
    const res = await ordersApi.adminList(page, limit, status);
    all = all.concat(res.items);
    if (all.length >= res.pagination.total || res.items.length === 0) break;
    page += 1;
  }
  return all;
}

function compactVnd(value: number) {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}tỷ`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}tr`;
  if (value >= 1_000) return `${Math.round(value / 1000)}k`;
  return String(Math.round(value));
}

function dayKey(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

type ActivityEvent = { id: string; label: string; at: string; color: string };

export default function AdminOverviewPage() {
  const [summary, setSummary] = useState<Record<OrderStatus, number> | null>(null);
  const [paidOrders, setPaidOrders] = useState<Order[] | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    Promise.all([ordersApi.adminSummary(), fetchAllOrders("paid"), ordersApi.adminList(1, 20)])
      .then(([summaryRes, paidRes, recentRes]) => {
        if (cancelled) return;
        setSummary(summaryRes);
        setPaidOrders(paidRes);
        setRecentOrders(
          [...recentRes.items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
        );
      })
      .catch((reason) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : "Không thể tải dữ liệu tổng quan.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const totalOrders = summary ? summary.paid + summary.pending_payment + summary.cancelled : null;
  const revenueTotal = paidOrders ? paidOrders.reduce((sum, o) => sum + o.totalVnd, 0) : null;
  const esimsIssued = paidOrders
    ? paidOrders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0)
    : null;
  const pendingCount = summary?.pending_payment ?? null;

  const dailySeries = useMemo(() => {
    if (!paidOrders) return null;
    const days: { key: string; label: string; revenue: number }[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      days.push({
        key: dayKey(d.toISOString()),
        label: `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`,
        revenue: 0,
      });
    }
    const map = new Map(days.map((d) => [d.key, d]));
    paidOrders.forEach((o) => {
      const bucket = map.get(dayKey(o.paidAt ?? o.createdAt));
      if (bucket) bucket.revenue += o.totalVnd;
    });
    return days;
  }, [paidOrders]);

  const daysWithRevenue = dailySeries ? dailySeries.filter((d) => d.revenue > 0).length : 0;
  const hasChartData = daysWithRevenue >= 2;

  const chart = useMemo(() => {
    if (!dailySeries || !hasChartData) return null;
    const width = 700;
    const height = 260;
    const padTop = 20;
    const padBottom = 30;
    const padLeft = 56;
    const padRight = 16;
    const innerW = width - padLeft - padRight;
    const innerH = height - padTop - padBottom;
    const max = Math.max(...dailySeries.map((d) => d.revenue), 1);
    const points = dailySeries.map((d, i) => ({
      ...d,
      x: padLeft + (innerW * i) / (dailySeries.length - 1),
      y: padTop + innerH - (d.revenue / max) * innerH,
    }));
    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const baseY = height - padBottom;
    const areaPath = `M${points[0].x.toFixed(1)},${baseY} ${points
      .map((p) => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ")} L${points[points.length - 1].x.toFixed(1)},${baseY} Z`;
    const gridLines = [0, 1 / 3, 2 / 3, 1].map((f) => ({
      y: padTop + innerH * f,
      value: max * (1 - f),
    }));
    return { width, height, points, linePath, areaPath, gridLines };
  }, [dailySeries, hasChartData]);

  const donut = useMemo(() => {
    if (!summary) return null;
    const total = summary.paid + summary.pending_payment + summary.cancelled;
    if (total === 0) {
      return { total: 0, slices: [] as { key: OrderStatus; count: number; pct: number; dashPct: number; offset: number; color: string; label: string }[] };
    }
    const gapPct = 1.4;
    let cumulative = 0;
    const slices = STATUS_ORDER.map((key) => {
      const count = summary[key];
      const pct = (count / total) * 100;
      const dashPct = Math.max(pct - gapPct, 0);
      const offset = -cumulative;
      cumulative += pct;
      return { key, count, pct, dashPct, offset, color: STATUS_META[key].color, label: STATUS_META[key].label };
    });
    return { total, slices };
  }, [summary]);

  const paidSharePct = donut && donut.total > 0 && summary ? Math.round((summary.paid / donut.total) * 100) : null;

  const topDestinations = useMemo(() => {
    if (!paidOrders) return null;
    const map = new Map<string, { key: string; country: string; flag: string; count: number }>();
    paidOrders.forEach((o) => {
      o.items.forEach((item) => {
        const key = item.country || item.planTitle;
        const existing = map.get(key);
        if (existing) existing.count += item.quantity;
        else map.set(key, { key, country: item.country || item.planTitle, flag: item.flag || "🌐", count: item.quantity });
      });
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [paidOrders]);

  const activity = useMemo<ActivityEvent[] | null>(() => {
    if (!recentOrders) return null;
    const events: ActivityEvent[] = [];
    recentOrders.forEach((o) => {
      const shortId = o.id.slice(-8);
      events.push({ id: `${o.id}-created`, label: `Đơn #${shortId} được tạo`, at: o.createdAt, color: "#6366f1" });
      if (o.paidAt) events.push({ id: `${o.id}-paid`, label: `Đơn #${shortId} đã xác nhận thanh toán`, at: o.paidAt, color: "#10b981" });
      if (o.cancelledAt) events.push({ id: `${o.id}-cancelled`, label: `Đơn #${shortId} đã bị huỷ`, at: o.cancelledAt, color: "#fb7185" });
    });
    return events.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()).slice(0, 6);
  }, [recentOrders]);

  const maxDestinationCount = topDestinations && topDestinations.length > 0 ? topDestinations[0].count : 0;

  return (
    <div className="space-y-5">
      <div>
        <Eyebrow>AirLink eSIM</Eyebrow>
        <h1 className="mt-1 text-2xl font-bold text-ink">Tổng quan cửa hàng</h1>
        <p className="mt-1.5 text-sm text-slate-ink">Doanh thu, đơn hàng và eSIM đã cấp cho khách hàng.</p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-[#fbd5dc] bg-[#feecef] p-3 text-xs text-[#9f1239]">
          {error}
        </div>
      )}

      {loading && !summary && (
        <div className="flex justify-center py-16">
          <Spinner size={28} />
        </div>
      )}

      {!loading && (
        <div className="space-y-4.5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat
              label="Doanh thu"
              value={revenueTotal !== null ? toVnd(revenueTotal) : "—"}
              hint="Tổng các đơn đã thanh toán"
              icon={<Wallet size={17} aria-hidden="true" />}
              iconClassName="bg-[#eef0fe] text-brand"
            />
            <Stat
              label="Đơn hàng"
              value={totalOrders ?? "—"}
              hint="Tổng số đơn đã ghi nhận"
              icon={<ClipboardList size={17} aria-hidden="true" />}
              iconClassName="bg-[#e4f7fb] text-[#0e7490]"
            />
            <Stat
              label="eSIM đã cấp"
              value={esimsIssued ?? "—"}
              hint="Số lượng eSIM trong các đơn đã thanh toán"
              icon={<PackageCheck size={17} aria-hidden="true" />}
              iconClassName="bg-[#e7f8f1] text-[#047857]"
            />
            <Stat
              label="Đơn cần xử lý"
              value={pendingCount ?? "—"}
              hint="Đang chờ xác nhận thanh toán"
              trend={pendingCount ? "down" : "neutral"}
              icon={<AlertCircle size={17} aria-hidden="true" />}
              iconClassName="bg-[#feecef] text-[#be123c]"
            />
          </div>

          <div className="grid gap-4.5 lg:grid-cols-[1.62fr_1fr]">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Doanh thu &amp; đơn hàng</CardTitle>
                  <CardDescription>Doanh thu từ đơn đã thanh toán, 7 ngày gần nhất.</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                {!paidOrders && <p className="py-10 text-center text-[12.5px] text-slate-mute">Không thể tải dữ liệu doanh thu.</p>}
                {paidOrders && !hasChartData && (
                  <div className="py-10 text-center">
                    <p className="text-sm font-semibold text-ink">Chưa đủ dữ liệu theo ngày để vẽ biểu đồ</p>
                    <p className="mt-1 text-[12.5px] text-slate-mute">
                      {daysWithRevenue === 0
                        ? "Chưa có đơn nào được thanh toán trong 7 ngày qua."
                        : "Cần ít nhất 2 ngày có doanh thu để hiển thị đường xu hướng."}
                    </p>
                  </div>
                )}
                {chart && (
                  <svg viewBox={`0 0 ${chart.width} ${chart.height}`} role="img" aria-label="Biểu đồ doanh thu theo ngày" className="h-auto w-full">
                    <defs>
                      <linearGradient id="al-revenue-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgba(79,70,229,.22)" />
                        <stop offset="100%" stopColor="rgba(79,70,229,0)" />
                      </linearGradient>
                    </defs>
                    {chart.gridLines.map((g) => (
                      <g key={g.y}>
                        <line x1={56} x2={chart.width - 16} y1={g.y} y2={g.y} stroke="#edf0f7" />
                        <text x={46} y={g.y} textAnchor="end" dominantBaseline="middle" fill="#8b93ac" fontSize="10.5">
                          {compactVnd(g.value)}
                        </text>
                      </g>
                    ))}
                    <path d={chart.areaPath} fill="url(#al-revenue-fill)" />
                    <path d={chart.linePath} stroke="#4f46e5" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    {chart.points.map((p) => (
                      <text key={`label-${p.key}`} x={p.x} y={chart.height - 8} textAnchor="middle" fill="#8b93ac" fontSize="10.5">
                        {p.label}
                      </text>
                    ))}
                    {(() => {
                      const last = chart.points[chart.points.length - 1];
                      return (
                        <g key="last-point">
                          <circle cx={last.x} cy={last.y} r="10" fill="#4f46e5" opacity="0.15" />
                          <circle cx={last.x} cy={last.y} r="5.5" fill="#4f46e5" stroke="#fff" strokeWidth="2" />
                        </g>
                      );
                    })()}
                  </svg>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Trạng thái đơn</CardTitle>
              </CardHeader>
              <CardContent>
                {!donut && <p className="py-10 text-center text-[12.5px] text-slate-mute">Không thể tải dữ liệu.</p>}
                {donut && donut.total === 0 && (
                  <p className="py-10 text-center text-[12.5px] text-slate-mute">Chưa có đơn hàng nào.</p>
                )}
                {donut && donut.total > 0 && (
                  <>
                    <div className="mx-auto grid place-items-center">
                      <svg viewBox="0 0 180 180" className="h-[168px] w-[168px]" role="img" aria-label="Tỷ lệ đơn hàng theo trạng thái">
                        <g transform="rotate(-90 90 90)">
                          {donut.slices.map((s) => (
                            <circle
                              key={s.key}
                              cx="90"
                              cy="90"
                              r="52.5"
                              fill="none"
                              stroke={s.color}
                              strokeWidth="27"
                              pathLength={100}
                              strokeDasharray={`${s.dashPct} ${100 - s.dashPct}`}
                              strokeDashoffset={s.offset}
                            />
                          ))}
                        </g>
                        <text x="90" y="84" textAnchor="middle" className="al-tabular" fontSize="26" fontWeight="800" fill="#070b18">
                          {paidSharePct}%
                        </text>
                        <text x="90" y="104" textAnchor="middle" fontSize="10.5" fill="#8b93ac">
                          Đã thanh toán
                        </text>
                      </svg>
                    </div>
                    <div className="mt-1">
                      {donut.slices.map((s) => (
                        <div key={s.key} className="flex items-center gap-3 border-t border-line-2 py-2.5 text-[13.5px]">
                          <span aria-hidden="true" className="h-[9px] w-[9px] shrink-0 rounded-[3px]" style={{ backgroundColor: s.color }} />
                          <span className="flex-1 text-slate-ink">{s.label}</span>
                          <span className="al-tabular font-bold text-ink">{s.count}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4.5 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Top điểm đến</CardTitle>
              </CardHeader>
              <CardContent>
                {!topDestinations && <p className="py-6 text-center text-[12.5px] text-slate-mute">Không thể tải dữ liệu.</p>}
                {topDestinations && topDestinations.length === 0 && (
                  <p className="py-6 text-center text-[12.5px] text-slate-mute">Chưa có eSIM nào được bán.</p>
                )}
                {topDestinations && topDestinations.length > 0 && (
                  <div className="space-y-3">
                    {topDestinations.map((d) => (
                      <div key={d.key} className="flex items-center gap-3 text-[13px]">
                        <span className="w-5 shrink-0 text-base">{d.flag}</span>
                        <span className="w-[76px] shrink-0 truncate text-ink">{d.country}</span>
                        <span className="h-[7px] flex-1 overflow-hidden rounded-full bg-[#edf0f7]">
                          <span
                            className="block h-full rounded-full bg-[linear-gradient(90deg,#4f46e5,#818cf8)]"
                            style={{ width: `${maxDestinationCount > 0 ? Math.max((d.count / maxDestinationCount) * 100, 6) : 0}%` }}
                          />
                        </span>
                        <span className="al-tabular w-6 shrink-0 text-right font-semibold text-ink">{d.count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Đơn gần đây</CardTitle>
              </CardHeader>
              <CardContent>
                {!recentOrders && <p className="py-6 text-center text-[12.5px] text-slate-mute">Không thể tải dữ liệu.</p>}
                {recentOrders && recentOrders.length === 0 && (
                  <p className="py-6 text-center text-[12.5px] text-slate-mute">Chưa có đơn hàng nào.</p>
                )}
                {recentOrders && recentOrders.length > 0 && (
                  <div className="space-y-2.5">
                    {recentOrders.slice(0, 5).map((o) => (
                      <div key={o.id} className="flex items-center justify-between gap-2.5 border-b border-line-2 pb-2.5 text-[13px] last:border-0 last:pb-0">
                        <div className="min-w-0">
                          <p className="font-mono text-[12px] font-semibold text-ink">#{o.id.slice(-8)}</p>
                          <p className="mt-0.5 text-[11px] text-slate-mute">{new Date(o.createdAt).toLocaleDateString("vi-VN")}</p>
                        </div>
                        <span
                          className="shrink-0 rounded-[7px] px-2 py-0.5 text-[11px] font-semibold"
                          style={{ backgroundColor: `${STATUS_META[o.status].color}1f`, color: STATUS_META[o.status].color }}
                        >
                          {STATUS_META[o.status].label}
                        </span>
                        <span className="al-tabular shrink-0 font-semibold text-ink">{toVnd(o.totalVnd)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Hoạt động gần đây</CardTitle>
              </CardHeader>
              <CardContent>
                {!activity && <p className="py-6 text-center text-[12.5px] text-slate-mute">Không thể tải dữ liệu.</p>}
                {activity && activity.length === 0 && (
                  <p className="py-6 text-center text-[12.5px] text-slate-mute">Chưa có hoạt động nào.</p>
                )}
                {activity && activity.length > 0 && (
                  <div className="space-y-3">
                    {activity.map((ev) => (
                      <div key={ev.id} className="flex items-start gap-2.5 text-[13px]">
                        <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: ev.color }} />
                        <div className="min-w-0 flex-1">
                          <p className="text-ink">{ev.label}</p>
                          <p className="text-[11.5px] text-slate-mute">{new Date(ev.at).toLocaleString("vi-VN")}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
