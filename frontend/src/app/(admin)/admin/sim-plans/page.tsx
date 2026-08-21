"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ChevronDown, Pencil, PlusCircle, Star, Trash2 } from "lucide-react";
import { useSimPlans } from "@/hooks/use-sim-plans";
import { slugify, parseGb, splitList } from "@/services/sim-plan.service";
import { toVnd } from "@/lib/format";
import { getPageNumbers } from "@/lib/pagination";
import { cn } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  SearchInput,
  Select,
  Spinner,
} from "@/components/ui";
import type { SimPlan, SimPlanDraft, SimPlanRegion } from "@/types/sim-plan";

const REGIONS: SimPlanRegion[] = ["ASIA", "EUROPE", "AMERICAS", "GLOBAL"];

type AdminCountryGroup = { key: string; country: string; flag: string; isBestSeller: boolean; plans: SimPlan[] };

/**
 * Gom gói theo quốc gia riêng cho trang quản trị — KHÔNG dùng
 * `groupPlansByCountry` của trang công khai vì hàm đó lọc bỏ gói có dung
 * lượng/số ngày bằng 0 (dòng lỗi). Admin cần thấy và xoá được cả những dòng
 * đó nên gom hết, không lọc gì.
 */
const groupAllPlansByCountry = (plans: SimPlan[]): AdminCountryGroup[] => {
  const groups = new Map<string, AdminCountryGroup>();
  plans.forEach((plan) => {
    const key = plan.countryCode?.toUpperCase() || slugify(plan.country);
    const existing = groups.get(key);
    if (existing) {
      existing.plans.push(plan);
      existing.isBestSeller = existing.isBestSeller || plan.isBestSeller;
      return;
    }
    groups.set(key, { key, country: plan.country, flag: plan.flag, isBestSeller: plan.isBestSeller, plans: [plan] });
  });
  return Array.from(groups.values());
};

type FormState = {
  id: string;
  country: string;
  countryCode: string;
  flag: string;
  region: SimPlanRegion;
  title: string;
  dataAmount: string;
  dataAmountGb: string;
  validityDays: string;
  networkSpeed: string;
  carriers: string;
  priceVnd: string;
  originalPriceVnd: string;
  features: string;
  coverageDetails: string;
  isBestSeller: boolean;
  rating: string;
  reviewsCount: string;
};

const emptyForm: FormState = {
  id: "",
  country: "",
  countryCode: "",
  flag: "🌐",
  region: "ASIA",
  title: "",
  dataAmount: "",
  dataAmountGb: "",
  validityDays: "",
  networkSpeed: "5G Tốc Độ Cao",
  carriers: "",
  priceVnd: "",
  originalPriceVnd: "",
  features: "",
  coverageDetails: "",
  isBestSeller: false,
  rating: "4.8",
  reviewsCount: "0",
};

export default function SimPlansPage() {
  const { plans, loading, error, createPlan, deletePlan, toggleCountryBestSeller } = useSimPlans();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [isIdManual, setIsIdManual] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingKey, setTogglingKey] = useState<string | null>(null);
  const [groupPage, setGroupPage] = useState(1);
  const [groupSearch, setGroupSearch] = useState("");

  // "Bán chạy" bật theo cả quốc gia — gom gói theo nước để hiện một công tắc
  // duy nhất mỗi nhóm thay vì một nút cho từng gói lẻ.
  const countryGroups = useMemo(() => groupAllPlansByCountry(plans), [plans]);

  // Tìm theo tên quốc gia hoặc theo id/tiêu đề một gói cụ thể — khớp gói lẻ
  // thì vẫn hiện cả nhóm quốc gia chứa gói đó, không chỉ khớp đúng tên nước.
  const filteredGroups = useMemo(() => {
    const q = groupSearch.trim().toLowerCase();
    if (!q) return countryGroups;
    return countryGroups.filter(
      (group) =>
        group.country.toLowerCase().includes(q) ||
        group.plans.some((p) => p.id.toLowerCase().includes(q) || p.title.toLowerCase().includes(q)),
    );
  }, [countryGroups, groupSearch]);

  // API sim-plans chưa hỗ trợ page/limit nên phân trang ngay ở client, trên
  // danh sách đã lọc — 10 nước/trang thay vì cuộn một khối dài.
  // Kẹp về trang cuối nếu trang đang xem vượt quá tổng số trang mới (vd sau
  // khi xoá hết gói của trang cuối cùng, hoặc đổi từ khoá tìm kiếm).
  const GROUPS_PER_PAGE = 10;
  const groupTotalPages = Math.max(1, Math.ceil(filteredGroups.length / GROUPS_PER_PAGE));
  const currentGroupPage = Math.min(groupPage, groupTotalPages);
  const pagedGroups = filteredGroups.slice((currentGroupPage - 1) * GROUPS_PER_PAGE, currentGroupPage * GROUPS_PER_PAGE);

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const generatedId = form.country && form.title ? slugify(`esim ${form.country} ${form.title}`) : "";
  const effectiveId = isIdManual ? form.id : generatedId;

  const resetForm = () => {
    setForm(emptyForm);
    setIsIdManual(false);
    setShowAdvanced(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");
    setSuccessMessage("");
    setSubmitting(true);

    const draft: SimPlanDraft = {
      id: effectiveId,
      country: form.country,
      countryCode: form.countryCode,
      flag: form.flag || "🌐",
      region: form.region,
      title: form.title,
      dataAmount: form.dataAmount,
      dataAmountGb: Number(form.dataAmountGb) || parseGb(form.dataAmount),
      validityDays: Number(form.validityDays) || 0,
      networkSpeed: form.networkSpeed,
      carriers: splitList(form.carriers),
      priceVnd: Number(form.priceVnd) || 0,
      originalPriceVnd: Number(form.originalPriceVnd) || Number(form.priceVnd) || 0,
      features: splitList(form.features),
      coverageDetails: form.coverageDetails,
      isBestSeller: form.isBestSeller,
      rating: Number(form.rating) || 0,
      reviewsCount: Number(form.reviewsCount) || 0,
    };

    try {
      await createPlan(draft);
      setSuccessMessage(`Đã thêm "${draft.title}" vào danh mục.`);
      resetForm();
    } catch (reason) {
      setSubmitError(reason instanceof Error ? reason.message : "Không thể thêm gói eSIM.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[25px] font-extrabold text-ink">Quản lý gói eSIM</h1>
        <p className="mt-1.5 text-sm text-slate-ink">Thêm hoặc xoá gói cước eSIM hiển thị trên cửa hàng.</p>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <PlusCircle className="h-4 w-4 text-brand" aria-hidden="true" /> Thêm gói eSIM mới
            </CardTitle>
            <CardDescription>Điền các trường bắt buộc, mở tuỳ chọn nâng cao nếu cần tinh chỉnh thêm.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="country" className="mb-1.5 block text-[13px] font-semibold text-ink">
                    Quốc gia *
                  </label>
                  <Input
                    id="country"
                    required
                    placeholder="Nhật Bản"
                    value={form.country}
                    onChange={(e) => updateField("country", e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="priceVnd" className="mb-1.5 block text-[13px] font-semibold text-ink">
                    Giá bán (VNĐ) *
                  </label>
                  <Input
                    id="priceVnd"
                    type="number"
                    required
                    min={0}
                    placeholder="250000"
                    value={form.priceVnd}
                    onChange={(e) => updateField("priceVnd", e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="title" className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Tiêu đề gói cước *
                </label>
                <Input
                  id="title"
                  required
                  placeholder="eSIM Nhật Bản Unlimited 5G"
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="dataAmount" className="mb-1.5 block text-[13px] font-semibold text-ink">
                    Mô tả dung lượng
                  </label>
                  <Input
                    id="dataAmount"
                    placeholder="10 GB Tốc Độ Cao"
                    value={form.dataAmount}
                    onChange={(e) => updateField("dataAmount", e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="validityDays" className="mb-1.5 block text-[13px] font-semibold text-ink">
                    Thời hạn (ngày)
                  </label>
                  <Input
                    id="validityDays"
                    type="number"
                    min={0}
                    placeholder="7"
                    value={form.validityDays}
                    onChange={(e) => updateField("validityDays", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2 rounded-md border border-line-2 bg-canvas p-3">
                {isIdManual ? (
                  <div>
                    <label htmlFor="planId" className="mb-1.5 block text-[13px] font-semibold text-ink">
                      ID gói (duy nhất) *
                    </label>
                    <Input
                      id="planId"
                      required
                      placeholder="esim-nhat-ban-5g"
                      value={form.id}
                      onChange={(e) => updateField("id", e.target.value)}
                    />
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="block text-[13px] font-semibold text-ink">ID gói (tự động tạo)</span>
                      <span className="block truncate font-mono text-[11.5px] text-slate-mute">
                        {generatedId || "Nhập quốc gia và tiêu đề để tạo ID"}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        updateField("id", generatedId);
                        setIsIdManual(true);
                      }}
                      className="shrink-0"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Sửa
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-line-2 pt-4">
              <button
                type="button"
                onClick={() => setShowAdvanced((o) => !o)}
                className="flex items-center gap-2 text-[13px] font-semibold text-slate-ink hover:text-brand"
              >
                <ChevronDown className={cn("h-4 w-4 transition-transform", showAdvanced && "rotate-180")} aria-hidden="true" />
                Tuỳ chọn nâng cao (cờ, khu vực, nhà mạng, đặc điểm…)
              </button>

              {showAdvanced && (
                <div className="mt-4 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                    <div>
                      <label htmlFor="countryCode" className="mb-1.5 block text-[13px] font-semibold text-ink">
                        Mã quốc gia
                      </label>
                      <Input
                        id="countryCode"
                        placeholder="JP"
                        value={form.countryCode}
                        onChange={(e) => updateField("countryCode", e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="flag" className="mb-1.5 block text-[13px] font-semibold text-ink">
                        Cờ (emoji)
                      </label>
                      <Input id="flag" placeholder="🇯🇵" value={form.flag} onChange={(e) => updateField("flag", e.target.value)} />
                    </div>
                    <div>
                      <label htmlFor="region" className="mb-1.5 block text-[13px] font-semibold text-ink">
                        Khu vực
                      </label>
                      <Select id="region" value={form.region} onChange={(e) => updateField("region", e.target.value as SimPlanRegion)}>
                        {REGIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div>
                      <label htmlFor="networkSpeed" className="mb-1.5 block text-[13px] font-semibold text-ink">
                        Tốc độ mạng
                      </label>
                      <Input
                        id="networkSpeed"
                        placeholder="5G Tốc Độ Cao"
                        value={form.networkSpeed}
                        onChange={(e) => updateField("networkSpeed", e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="dataAmountGb" className="mb-1.5 block text-[13px] font-semibold text-ink">
                        Dung lượng (GB, số)
                      </label>
                      <Input
                        id="dataAmountGb"
                        type="number"
                        min={0}
                        placeholder={String(parseGb(form.dataAmount) || 0)}
                        value={form.dataAmountGb}
                        onChange={(e) => updateField("dataAmountGb", e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="originalPriceVnd" className="mb-1.5 block text-[13px] font-semibold text-ink">
                        Giá gốc (VNĐ)
                      </label>
                      <Input
                        id="originalPriceVnd"
                        type="number"
                        min={0}
                        placeholder="Để trống = giá bán"
                        value={form.originalPriceVnd}
                        onChange={(e) => updateField("originalPriceVnd", e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="carriers" className="mb-1.5 block text-[13px] font-semibold text-ink">
                      Nhà mạng (cách nhau bởi dấu phẩy)
                    </label>
                    <Input
                      id="carriers"
                      placeholder="NTT Docomo, SoftBank"
                      value={form.carriers}
                      onChange={(e) => updateField("carriers", e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="features" className="mb-1.5 block text-[13px] font-semibold text-ink">
                      Đặc điểm nổi bật (cách nhau bởi dấu phẩy)
                    </label>
                    <Input
                      id="features"
                      placeholder="Kích hoạt tức thì, Hỗ trợ Hotspot"
                      value={form.features}
                      onChange={(e) => updateField("features", e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="coverageDetails" className="mb-1.5 block text-[13px] font-semibold text-ink">
                      Chi tiết vùng phủ sóng
                    </label>
                    <textarea
                      id="coverageDetails"
                      rows={2}
                      value={form.coverageDetails}
                      onChange={(e) => updateField("coverageDetails", e.target.value)}
                      className="w-full resize-none rounded-[11px] border border-line bg-surface p-2.5 text-sm text-ink outline-none transition-all placeholder:text-slate-mute focus-visible:border-brand-2 focus-visible:ring-4 focus-visible:ring-brand-2/12"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-6">
                    <label className="flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-ink">
                      <input
                        type="checkbox"
                        checked={form.isBestSeller}
                        onChange={(e) => updateField("isBestSeller", e.target.checked)}
                        className="h-4 w-4 accent-brand"
                      />
                      Đánh dấu Bán Chạy Nhất
                    </label>
                    <div className="flex items-center gap-2">
                      <label htmlFor="rating" className="text-[13px] font-semibold text-ink">
                        Đánh giá:
                      </label>
                      <Input
                        id="rating"
                        type="number"
                        min={0}
                        max={5}
                        step={0.1}
                        value={form.rating}
                        onChange={(e) => updateField("rating", e.target.value)}
                        className="w-20"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label htmlFor="reviewsCount" className="text-[13px] font-semibold text-ink">
                        Số lượt đánh giá:
                      </label>
                      <Input
                        id="reviewsCount"
                        type="number"
                        min={0}
                        value={form.reviewsCount}
                        onChange={(e) => updateField("reviewsCount", e.target.value)}
                        className="w-24"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {successMessage && (
              <div className="rounded-[12px] border border-[#bbf0da] bg-[#e7f8f1] px-3.5 py-3 text-[13px] text-[#047857]">
                {successMessage}
              </div>
            )}
            {submitError && (
              <div role="alert" className="rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
                {submitError}
              </div>
            )}

            <Button type="submit" variant="brand" disabled={submitting || !effectiveId}>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              {submitting ? "Đang thêm…" : "Thêm gói eSIM"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CardTitle>Danh mục hiện có ({plans.length} gói)</CardTitle>
              {loading && <Spinner size={16} />}
            </div>
            <div className="w-full sm:w-[260px]">
              <SearchInput
                placeholder="Tìm theo quốc gia hoặc tên gói…"
                value={groupSearch}
                onChange={(e) => {
                  setGroupSearch(e.target.value);
                  setGroupPage(1);
                }}
                aria-label="Tìm gói eSIM"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <div role="alert" className="mb-4 rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
              {error}
            </div>
          )}
          {!loading && plans.length === 0 && (
            <p className="py-6 text-center text-[13px] text-slate-mute">Chưa có gói eSIM nào. Hãy thêm gói đầu tiên ở trên.</p>
          )}
          {!loading && plans.length > 0 && filteredGroups.length === 0 && (
            <p className="py-6 text-center text-[13px] text-slate-mute">Không tìm thấy quốc gia hoặc gói eSIM nào khớp với "{groupSearch}".</p>
          )}
          <div className="space-y-3">
            {pagedGroups.map((group) => {
              const planIds = group.plans.map((p) => p.id);
              const toggling = togglingKey === group.key;
              return (
                <div key={group.key} className="overflow-hidden rounded-lg border border-line shadow-e1">
                  <div className="flex items-center justify-between gap-3 bg-canvas p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="shrink-0 text-2xl">{group.flag}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-[13.5px] font-semibold text-ink">{group.country}</p>
                          {group.isBestSeller && (
                            <Badge variant="warning" className="shrink-0">
                              <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" /> Bán chạy
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11.5px] text-slate-mute">{group.plans.length} gói</p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={toggling}
                      onClick={async () => {
                        setTogglingKey(group.key);
                        await toggleCountryBestSeller(planIds, !group.isBestSeller);
                        setTogglingKey(null);
                      }}
                      aria-label={
                        group.isBestSeller
                          ? `Bỏ đánh dấu bán chạy cho ${group.country}`
                          : `Đánh dấu bán chạy cho ${group.country}`
                      }
                      className={cn(
                        "shrink-0",
                        group.isBestSeller ? "text-[#b45309] hover:bg-[#fef3e2]" : "hover:text-[#b45309]",
                      )}
                    >
                      {toggling ? (
                        <Spinner size={16} />
                      ) : (
                        <Star className={cn("h-4 w-4", group.isBestSeller && "fill-current")} aria-hidden="true" />
                      )}
                      {group.isBestSeller ? "Bỏ bán chạy" : "Đánh dấu bán chạy"}
                    </Button>
                  </div>

                  <div className="divide-y divide-line-2 border-t border-line">
                    {group.plans.map((plan) => (
                      <div key={plan.id} className="flex items-center justify-between gap-3 bg-surface p-3.5 pl-[60px]">
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-ink">{plan.title}</p>
                          <p className="al-tabular truncate font-mono text-[11px] text-slate-mute">
                            {plan.id} · {toVnd(plan.priceVnd)} · bởi {plan.createdByName}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={deletingId === plan.id}
                          onClick={async () => {
                            setDeletingId(plan.id);
                            await deletePlan(plan.id);
                            setDeletingId(null);
                          }}
                          aria-label="Xoá gói eSIM"
                          className="shrink-0 text-[#be123c] hover:bg-[#feecef] hover:text-[#9f1239]"
                        >
                          {deletingId === plan.id ? <Spinner size={16} /> : <Trash2 className="h-4 w-4" aria-hidden="true" />}
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {groupTotalPages > 1 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line-2 pt-4 text-[13px]">
              <p className="al-tabular text-slate-mute">
                Trang {currentGroupPage} / {groupTotalPages} ({filteredGroups.length} quốc gia)
              </p>
              <div className="flex items-center gap-1.5">
                {getPageNumbers(currentGroupPage, groupTotalPages).map((p, i) =>
                  p === "…" ? (
                    <span key={`ellipsis-${i}`} className="px-1 text-slate-mute">
                      …
                    </span>
                  ) : (
                    <button
                      key={p}
                      type="button"
                      aria-current={p === currentGroupPage ? "page" : undefined}
                      onClick={() => setGroupPage(p)}
                      className={cn(
                        "al-tabular h-[30px] w-[30px] rounded-[9px] border border-line text-[12.5px] font-semibold transition-colors",
                        p === currentGroupPage ? "border-ink bg-ink text-white" : "bg-surface text-slate-ink hover:bg-line-2",
                      )}
                    >
                      {p}
                    </button>
                  ),
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
