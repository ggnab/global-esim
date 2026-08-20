"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button, Eyebrow } from "@/components/ui";
import { cn } from "@/lib/utils";

/** Số câu hiện sẵn; phần còn lại nằm sau nút "Xem thêm" để khối không quá dài. */
const VISIBLE_COUNT = 5;

const FAQ_ITEMS = [
  {
    q: "eSIM là gì và dùng như thế nào?",
    a: "eSIM là SIM điện tử nằm sẵn trong máy, không cần thẻ nhựa. Bạn mua gói, nhận mã QR qua email, quét mã là máy tự tải hồ sơ nhà mạng về. Toàn bộ quá trình mất chưa tới một phút và không cần ra cửa hàng.",
  },
  {
    q: "Điện thoại của tôi có hỗ trợ eSIM không?",
    a: "Hầu hết máy ra mắt từ 2018 trở lại đây đều hỗ trợ: iPhone XS trở lên, Samsung Galaxy S20 trở lên, Google Pixel 3 trở lên. Kiểm tra nhanh bằng cách vào Cài đặt và tìm mục thêm eSIM. Máy cũng phải được mở khoá nhà mạng.",
  },
  {
    q: "Tôi có giữ được SIM chính để nhận OTP ngân hàng không?",
    a: "Có, và đây là lý do chính nên dùng eSIM du lịch. SIM chính vẫn nằm nguyên trong máy để nhận tin nhắn và cuộc gọi, còn eSIM AirLink chỉ đảm nhận phần dữ liệu. Bạn vẫn nhận được mã OTP của ngân hàng bình thường.",
  },
  {
    q: "Thời hạn gói được tính từ lúc nào?",
    a: "Từ lúc eSIM kết nối vào mạng lần đầu tại điểm đến, không phải từ lúc mua. Bạn có thể mua trước chuyến đi vài tuần mà không sợ hết hạn. Sau khi kích hoạt, gói chạy liên tục theo số ngày đã ghi.",
  },
  {
    q: "Mua xong bao lâu thì nhận được mã QR?",
    a: "Ngay sau khi đơn hàng được xác nhận thanh toán. Mã QR xuất hiện trong mục eSIM của tôi trong tài khoản, đồng thời gửi kèm qua email. Bạn nên cài đặt khi còn ở nhà và đang có Wi-Fi.",
  },
  {
    q: "Có gọi điện và nhắn tin SMS được không?",
    a: "Các gói eSIM AirLink là gói dữ liệu, không kèm số thuê bao nên không gọi hay nhắn tin theo cách truyền thống. Bạn vẫn gọi và nhắn bình thường qua các ứng dụng dùng Internet như Zalo, Messenger, WhatsApp hay FaceTime.",
  },
  {
    q: "Có phát Wi-Fi cho thiết bị khác được không?",
    a: "Được. Bật điểm phát sóng cá nhân trên máy là chia sẻ mạng cho laptop, máy tính bảng hay người đi cùng. Không mất thêm phí, nhưng dung lượng thiết bị khác dùng vẫn trừ vào gói của bạn.",
  },
  {
    q: "Hết dung lượng giữa chuyến đi thì làm sao?",
    a: "Bạn mua thêm một gói mới cho cùng điểm đến, không cần quét lại mã QR hay tháo lắp gì. Trong mục eSIM của tôi có sẵn nút nạp thêm dung lượng cho hồ sơ đang dùng.",
  },
  {
    q: "Tôi có được hoàn tiền không?",
    a: "Có, nếu eSIM không kết nối được vì lỗi kỹ thuật từ phía chúng tôi. Hãy liên hệ hỗ trợ kèm ảnh chụp màn hình tình trạng mạng. Gói đã kích hoạt và sử dụng bình thường thì không thuộc diện hoàn tiền.",
  },
  {
    q: "Một mã QR dùng được cho mấy máy?",
    a: "Một mã chỉ cài được trên một thiết bị. Sau khi cài, hồ sơ gắn với máy đó và không chuyển sang máy khác được. Nếu cần dùng cho hai máy, bạn mua hai gói riêng.",
  },
];

/**
 * Khối câu hỏi thường gặp ở cuối trang chủ.
 *
 * Mỗi câu là một <button aria-expanded> điều khiển đúng một vùng nội dung, thay
 * vì <div> gắn onClick — nhờ vậy bàn phím dùng được và screen reader đọc ra
 * trạng thái đóng/mở.
 */
export function FaqSection() {
  // Mở một câu tại một thời điểm: mở hết cùng lúc thì khối dài ra rất nhanh và
  // người đọc mất dấu câu mình đang xem.
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [expanded, setExpanded] = useState(false);

  const items = expanded ? FAQ_ITEMS : FAQ_ITEMS.slice(0, VISIBLE_COUNT);
  const remaining = FAQ_ITEMS.length - VISIBLE_COUNT;

  return (
    <section id="faq" className="bg-canvas pb-24">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10">
        <div className="text-center">
          <Eyebrow>Giải đáp</Eyebrow>
          <h2 className="mt-2 text-[30px] font-bold text-ink">Câu hỏi thường gặp</h2>
        </div>

        {/* Rộng bằng đúng container chung, thẳng hàng với lưới "3 bước" phía
            trên. Độ dài dòng được kiểm soát ở đoạn trả lời chứ không phải bằng
            cách bóp hẹp cả khung. */}
        <div className="mt-10 overflow-hidden rounded-xl border border-line bg-surface shadow-e1">
          <ul>
            {items.map((item, index) => {
              const open = openIndex === index;
              const panelId = `faq-panel-${index}`;
              const buttonId = `faq-button-${index}`;

              return (
                <li key={item.q} className="border-b border-line-2 last:border-b-0">
                  <h3>
                    <button
                      type="button"
                      id={buttonId}
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(open ? null : index)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[16px] font-semibold text-ink transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand sm:px-6"
                    >
                      {item.q}
                      <ChevronDown
                        aria-hidden="true"
                        className={cn(
                          "h-4 w-4 shrink-0 text-slate-mute transition-transform",
                          open && "rotate-180",
                        )}
                      />
                    </button>
                  </h3>

                  {/* Lưới 0fr↔1fr thay vì gắn/gỡ <div> theo `open`: animate được cả
                      lúc đóng lẫn mở, không riêng lúc mở như trước (chỉ mount-in). */}
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    aria-hidden={!open}
                    className={cn(
                      "grid transition-[grid-template-rows] duration-300 [transition-timing-function:var(--al-ease-out)]",
                      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 pb-5 text-[14.5px] leading-relaxed text-slate-ink sm:px-6">{item.a}</div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {!expanded && remaining > 0 && (
          <div className="mt-6 flex justify-center">
            <Button type="button" variant="outline" onClick={() => setExpanded(true)}>
              Xem thêm {remaining} câu hỏi
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
