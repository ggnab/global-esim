"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Info, Search } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Badge, Button, Card, Eyebrow, SearchInput } from "@/components/ui";
import { cn } from "@/lib/utils";

type DeviceEntry = {
  model: string;
  supported: boolean;
  note?: string;
};

type DeviceGroup = {
  brand: string;
  devices: DeviceEntry[];
};

/**
 * Danh sách tra cứu tĩnh, không đầy đủ mọi model — mục tiêu là phủ các dòng
 * phổ biến để đa số khách tra được ngay. Máy không có tên ở đây vẫn tự kiểm
 * tra được bằng 3 bước thủ công trong `MANUAL_CHECK_STEPS`.
 */
const DEVICE_GROUPS: DeviceGroup[] = [
  {
    brand: "Apple",
    devices: [
      { model: "iPhone 16 / 16 Plus / 16 Pro / 16 Pro Max", supported: true },
      { model: "iPhone 15 / 15 Plus / 15 Pro / 15 Pro Max", supported: true },
      {
        model: "iPhone 14 / 14 Plus / 14 Pro / 14 Pro Max",
        supported: true,
        note: "Bản bán tại Mỹ chỉ có eSIM, không còn khay SIM vật lý.",
      },
      { model: "iPhone 13 / 13 mini / 13 Pro / 13 Pro Max", supported: true },
      { model: "iPhone 12 / 12 mini / 12 Pro / 12 Pro Max", supported: true },
      { model: "iPhone 11 / 11 Pro / 11 Pro Max", supported: true },
      {
        model: "iPhone XS / XS Max / XR",
        supported: true,
        note: "Bản bán tại Trung Quốc đại lục và Hồng Kông dùng 2 SIM vật lý, không có eSIM.",
      },
      { model: "iPhone X trở về trước", supported: false },
    ],
  },
  {
    brand: "Samsung",
    devices: [
      {
        model: "Galaxy S20 đến S25 (kể cả bản +, Ultra)",
        supported: true,
        note: "Một số bản bán qua nhà mạng Mỹ có thể bị khoá tính năng eSIM.",
      },
      { model: "Galaxy Z Fold (mọi thế hệ)", supported: true },
      { model: "Galaxy Z Flip (mọi thế hệ)", supported: true },
      { model: "Galaxy Note 20 / Note 20 Ultra", supported: true },
      { model: "Galaxy A54 / A55 / A35", supported: true },
      { model: "Dòng Galaxy A giá rẻ khác, Galaxy S10 trở về trước", supported: false },
    ],
  },
  {
    brand: "Google",
    devices: [
      { model: "Pixel 6 đến Pixel 9 (kể cả bản Pro, a)", supported: true },
      {
        model: "Pixel 3 / 4 / 5",
        supported: true,
        note: "Bản Pixel 3 bán qua nhà mạng Verizon (Mỹ) bị khoá eSIM.",
      },
      { model: "Pixel 2 trở về trước", supported: false },
    ],
  },
  {
    brand: "Xiaomi",
    devices: [
      {
        model: "Xiaomi 14 / 14 Pro / 14 Ultra",
        supported: true,
        note: "Bản bán tại Trung Quốc đại lục thường không có eSIM — kiểm tra kỹ trước khi mua.",
      },
      { model: "Xiaomi 13 / 13 Pro / 13T Pro", supported: true },
      { model: "Xiaomi 12T Pro (bản châu Âu)", supported: true },
      { model: "Dòng Redmi, Poco và các Xiaomi đời cũ hơn", supported: false },
    ],
  },
  {
    brand: "Sony",
    devices: [
      { model: "Sony Xperia 1 VII", supported: true },
      { model: "Sony Xperia 1 V XQ-DQ54 (nano-SIM + eSIM)", supported: true },
      { model: "Sony Xperia 1 VI XQ-EC54 (nano-SIM + eSIM)", supported: true },
      { model: "Sony Xperia 5 V XQ-DE54 (nano-SIM + eSIM)", supported: true },
      { model: "Sony Xperia 10 V XQ-DC54 (nano-SIM + eSIM)", supported: true },
      { model: "Sony Xperia 10 VI XQ-ES54 (nano-SIM + eSIM)", supported: true },
      { model: "Sony Xperia 1 IV", supported: true },
      { model: "Sony Xperia 5 IV", supported: true },
      { model: "Sony Xperia 10 IV", supported: true },
      { model: "Sony Xperia 10 III Lite", supported: true },
      { model: "Xperia 5 III, Xperia 10 III và các dòng Xperia cũ hơn", supported: false },
    ],
  },
  {
    brand: "Oppo",
    devices: [
      {
        model: "Find X7 Ultra / Find X6 Pro / Find X5 Pro",
        supported: true,
        note: "Chỉ một số thị trường (chủ yếu châu Âu) — kiểm tra kỹ trước khi mua.",
      },
      {
        model: "Find N3 / Find N3 Flip / Find N2 Flip",
        supported: true,
        note: "Dòng máy gập, cũng chỉ một số thị trường.",
      },
      { model: "Dòng Oppo Reno, A-series và các model phổ thông khác", supported: false },
    ],
  },
];

const MANUAL_CHECK_STEPS = [
  "Bấm *#06# trên bàn phím gọi — nếu màn hình hiện dòng \"EID\", máy có hỗ trợ eSIM.",
  "Hoặc vào Cài đặt → Di động/Mạng di động → tìm mục \"Thêm eSIM\" (Add eSIM/Cellular Plan) — có mục này là dùng được.",
  "Máy phải đã mở khoá nhà mạng (unlocked). Máy đang khoá theo nhà mạng có thể chặn eSIM dù dòng máy hỗ trợ.",
];

/**
 * Trang tra cứu thiết bị tương thích eSIM. Dữ liệu tĩnh trong file — chưa có
 * API riêng cho việc này ở backend, và danh sách máy hỗ trợ eSIM đổi rất
 * chậm nên không đáng dựng CRUD chỉ để sửa vài dòng thỉnh thoảng.
 */
export default function DeviceCheckPage() {
  const [search, setSearch] = useState("");
  // Thu gọn theo hãng như một accordion; đang tìm kiếm thì mở hết nhóm khớp
  // luôn, không bắt bấm thêm một lần nữa để xem kết quả vừa gõ.
  const [openBrand, setOpenBrand] = useState<string | null>(null);
  const searching = search.trim().length > 0;

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return DEVICE_GROUPS;
    return DEVICE_GROUPS.map((group) => ({
      ...group,
      devices: group.devices.filter(
        (d) => d.model.toLowerCase().includes(q) || group.brand.toLowerCase().includes(q),
      ),
    })).filter((group) => group.devices.length > 0);
  }, [search]);

  const hasResults = filteredGroups.length > 0;

  return (
    <main className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header />

      <section className="mx-auto w-full max-w-[880px] flex-1 px-6 py-14 sm:px-10">
        <div className="text-center">
          <Eyebrow>Trước khi mua</Eyebrow>
          <h1 className="mt-2 text-[32px] font-bold text-ink sm:text-[38px]">Máy của bạn có dùng được eSIM không?</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-ink">
            Tra nhanh theo tên máy, hoặc tự kiểm tra trực tiếp trên điện thoại chỉ trong 10 giây.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-md">
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nhập tên máy, ví dụ: iPhone 13, Galaxy S22..."
            aria-label="Tìm thiết bị"
          />
        </div>

        {/* Luôn hiện, kể cả khi tìm không ra: máy không có trong danh sách vẫn
            tự kiểm tra được bằng 3 bước này. */}
        <Card className="mt-8 flex gap-3.5 p-5">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold text-ink">Không thấy tên máy? Tự kiểm tra trong 10 giây</h2>
            <ol className="mt-2.5 space-y-2">
              {MANUAL_CHECK_STEPS.map((step, i) => (
                <li key={step} className="flex gap-2.5 text-[13px] leading-relaxed text-slate-ink">
                  <span className="al-tabular shrink-0 font-bold text-brand">{i + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </Card>

        <div className="mt-10">
          {!hasResults && (
            <p className="py-8 text-center text-sm text-slate-mute">
              <Search className="mx-auto mb-2 h-8 w-8 text-line" aria-hidden="true" />
              Không tìm thấy máy khớp "{search}" trong danh sách — thử cách kiểm tra thủ công phía trên.
            </p>
          )}

          {hasResults && (
            <ul className="overflow-hidden rounded-xl border border-line bg-surface shadow-e1">
              {filteredGroups.map((group) => {
                const open = searching || openBrand === group.brand;
                const panelId = `device-panel-${group.brand}`;
                const buttonId = `device-button-${group.brand}`;

                return (
                  <li key={group.brand} className="border-b border-line-2 last:border-b-0">
                    <h2>
                      <button
                        type="button"
                        id={buttonId}
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => setOpenBrand(open ? null : group.brand)}
                        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
                      >
                        <span className="text-[14.5px] font-bold text-ink">{group.brand}</span>
                        <ChevronRight
                          aria-hidden="true"
                          className={cn(
                            "h-4 w-4 shrink-0 text-slate-mute transition-transform",
                            open && "rotate-90",
                          )}
                        />
                      </button>
                    </h2>

                    {open && (
                      <div id={panelId} role="region" aria-labelledby={buttonId} className="al-card-in px-5 pb-5">
                        <ul className="space-y-2.5 border-t border-line-2 pt-4">
                          {group.devices.map((device) => (
                            <li key={device.model} className="flex items-start justify-between gap-3">
                              <span className="flex min-w-0 gap-2">
                                <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-slate-mute" />
                                <span className="min-w-0">
                                  <span className="text-[13px] font-medium text-ink">{device.model}</span>
                                  {device.note && (
                                    <span className="block text-[11.5px] text-slate-mute">{device.note}</span>
                                  )}
                                </span>
                              </span>
                              <Badge variant={device.supported ? "success" : "danger"} className="shrink-0">
                                {device.supported ? "Hỗ trợ" : "Không hỗ trợ"}
                              </Badge>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-4 rounded-md bg-canvas px-3.5 py-3 text-[11.5px] leading-relaxed text-slate-mute">
                          <strong className="font-semibold text-ink">Lưu ý:</strong> máy phải đã mở khoá nhà mạng mới
                          dùng được eSIM. Trong cùng một dòng máy có thể có bản có eSIM và bản không — kiểm tra đúng
                          model trước khi mua.
                        </p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="mt-12 text-center">
          <Button asChild variant="brand" size="lg">
            <Link href="/">
              Máy hỗ trợ rồi, chọn gói eSIM <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      <Footer />
    </main>
  );
}
