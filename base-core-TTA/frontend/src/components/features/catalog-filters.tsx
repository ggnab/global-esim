"use client";

import { useState } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { Badge, Button, SearchInput, Select } from "@/components/ui";
import { DURATION_OPTIONS, SORT_OPTIONS } from "@/services/sim-plan.service";
import { cn } from "@/lib/utils";
import type { useCatalogPlans } from "@/hooks/use-catalog-plans";
import type { SimPlanSort } from "@/types/sim-plan";

type CatalogFiltersProps = {
  /** Toàn bộ state catalog do hook sở hữu — component này chỉ hiển thị. */
  catalog: ReturnType<typeof useCatalogPlans>;
};

const fieldLabel = "mb-1.5 block text-[12px] font-semibold text-ink";
const rangeInput =
  "al-tabular h-[38px] w-full min-w-0 rounded-[10px] border border-line bg-surface px-2.5 text-[13px] text-ink outline-none transition-all placeholder:text-slate-mute focus-visible:border-brand-2 focus-visible:ring-4 focus-visible:ring-brand-2/12";

/** Một ô "từ … đến …". Tách ra vì khoảng giá và khoảng dung lượng dùng chung y
 *  hệt bố cục, chỉ khác đơn vị và bước nhảy. */
function RangeField({
  idPrefix,
  label,
  unit,
  step,
  min,
  max,
  onMinChange,
  onMaxChange,
}: {
  idPrefix: string;
  label: string;
  unit: string;
  step: number;
  min: string;
  max: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className={fieldLabel}>
        {label} <span className="font-normal text-slate-mute">({unit})</span>
      </legend>
      <div className="flex items-center gap-1.5">
        <label htmlFor={`${idPrefix}-min`} className="sr-only">{`${label} từ (${unit})`}</label>
        <input
          id={`${idPrefix}-min`}
          type="number"
          inputMode="numeric"
          min={0}
          step={step}
          value={min}
          onChange={(event) => onMinChange(event.target.value)}
          placeholder="Từ"
          className={rangeInput}
        />
        <span aria-hidden="true" className="shrink-0 text-slate-mute">
          –
        </span>
        <label htmlFor={`${idPrefix}-max`} className="sr-only">{`${label} đến (${unit})`}</label>
        <input
          id={`${idPrefix}-max`}
          type="number"
          inputMode="numeric"
          min={0}
          step={step}
          value={max}
          onChange={(event) => onMaxChange(event.target.value)}
          placeholder="Đến"
          className={rangeInput}
        />
      </div>
    </fieldset>
  );
}

/**
 * Thanh lọc nằm ngang, đặt ngay dưới hàng chọn quốc gia và trên lưới sản phẩm.
 *
 * Nằm trong luồng chứ không dính theo cuộn: lưới sản phẩm được trả lại trọn bề
 * ngang như trước khi có bộ lọc, nên không còn cột nào để bám vào.
 */
export function CatalogFilters({ catalog }: CatalogFiltersProps) {
  // Chỉ có tác dụng dưới lg. Từ lg trở lên thanh lọc luôn hiện (lg:grid ghi đè),
  // nên state này không cần đồng bộ theo kích thước màn hình.
  const [openOnMobile, setOpenOnMobile] = useState(false);

  return (
    <div>
      {/* Điện thoại: xếp dọc thì 5 ô lọc cao hơn một màn hình, khách phải cuộn
          qua hết mới thấy sản phẩm. Thu lại sau một nút bấm. */}
      <button
        type="button"
        onClick={() => setOpenOnMobile((value) => !value)}
        aria-expanded={openOnMobile}
        aria-controls="catalog-filter-panel"
        className="flex w-full items-center justify-between gap-3 rounded-[14px] border border-line bg-surface px-4 py-3 text-[13.5px] font-semibold text-ink transition-colors hover:border-brand-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden"
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-brand" aria-hidden="true" />
          Bộ lọc &amp; sắp xếp
          {catalog.activeFilterCount > 0 && <Badge variant="brand">{catalog.activeFilterCount}</Badge>}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn("h-4 w-4 shrink-0 text-slate-mute transition-transform", openOnMobile && "rotate-180")}
        />
      </button>

      <div
        id="catalog-filter-panel"
        className={cn(
          "mt-3 rounded-[16px] border border-line bg-surface p-4 lg:mt-0 lg:block",
          !openOnMobile && "hidden",
        )}
      >
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
          <div className="min-w-0">
            <label htmlFor="filter-search" className={fieldLabel}>
              Tìm kiếm
            </label>
            <SearchInput
              id="filter-search"
              type="search"
              value={catalog.search}
              onChange={(event) => catalog.setSearch(event.target.value)}
              placeholder="Quốc gia hoặc tên gói"
              className="h-[38px] text-[13px]"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="filter-sort" className={fieldLabel}>
              Sắp xếp
            </label>
            <Select
              id="filter-sort"
              value={catalog.sort}
              onChange={(event) => catalog.setSort(event.target.value as SimPlanSort)}
              className="h-[38px] text-[13px]"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <RangeField
            idPrefix="filter-price"
            label="Khoảng giá"
            unit="đ"
            step={50000}
            min={catalog.priceMin}
            max={catalog.priceMax}
            onMinChange={catalog.setPriceMin}
            onMaxChange={catalog.setPriceMax}
          />

          <RangeField
            idPrefix="filter-data"
            label="Dung lượng"
            unit="GB"
            step={1}
            min={catalog.dataMin}
            max={catalog.dataMax}
            onMinChange={catalog.setDataMin}
            onMaxChange={catalog.setDataMax}
          />

          <div className="min-w-0">
            <label htmlFor="filter-duration" className={fieldLabel}>
              Thời hạn
            </label>
            <Select
              id="filter-duration"
              value={catalog.duration}
              onChange={(event) => catalog.setDuration(event.target.value)}
              className="h-[38px] text-[13px]"
            >
              {DURATION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {catalog.hasActiveFilters && (
          <div className="mt-3.5 flex justify-end border-t border-line-2 pt-3.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-[30px] gap-1.5 px-2.5 text-[12px] hover:bg-transparent hover:text-brand"
              onClick={catalog.resetFilters}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Xoá {catalog.activeFilterCount} bộ lọc
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
