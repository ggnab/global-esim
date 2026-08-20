import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Eyebrow } from "@/components/ui";

const SECTIONS = [
  {
    title: "1. Phạm vi dịch vụ",
    body: "AirLink eSIM cung cấp gói dữ liệu di động quốc tế dưới dạng eSIM, giao qua mã QR sau khi đơn hàng được xác nhận thanh toán. Chúng tôi không bán SIM vật lý và không cung cấp số điện thoại đi kèm gói, trừ khi mô tả gói ghi rõ khác.",
  },
  {
    title: "2. Tài khoản người dùng",
    body: "Bạn cần tạo tài khoản với thông tin chính xác để đặt mua và quản lý eSIM. Bạn chịu trách nhiệm bảo mật thông tin đăng nhập và mọi hoạt động phát sinh từ tài khoản của mình.",
  },
  {
    title: "3. Đặt hàng và thanh toán",
    body: "Đơn hàng được xử lý sau khi xác nhận đã nhận thanh toán qua chuyển khoản ngân hàng. Giá hiển thị tại thời điểm đặt hàng là giá cuối cùng, đã bao gồm các loại phí áp dụng (nếu có).",
  },
  {
    title: "4. Kích hoạt eSIM",
    body: "Mã QR được cấp ngay sau khi xác nhận thanh toán, hiển thị trong mục eSIM của tôi và gửi kèm qua email. Mỗi mã QR chỉ cài đặt được trên một thiết bị; thời hạn gói tính từ lúc eSIM kết nối mạng lần đầu tại điểm đến, không phải từ lúc mua.",
  },
  {
    title: "5. Hoàn tiền và huỷ đơn",
    body: "Đơn hàng được hoàn tiền nếu eSIM không kết nối được do lỗi kỹ thuật từ phía AirLink, có xác nhận qua ảnh chụp màn hình tình trạng mạng gửi tới bộ phận hỗ trợ. Gói đã kích hoạt và sử dụng bình thường không thuộc diện hoàn tiền.",
  },
  {
    title: "6. Trách nhiệm người dùng",
    body: "Bạn cam kết sử dụng dịch vụ đúng mục đích, không vi phạm pháp luật Việt Nam và pháp luật tại điểm đến. Máy phải hỗ trợ eSIM và đã mở khoá nhà mạng — AirLink không chịu trách nhiệm nếu thiết bị không tương thích.",
  },
  {
    title: "7. Giới hạn trách nhiệm",
    body: "AirLink không chịu trách nhiệm với gián đoạn dịch vụ nằm ngoài kiểm soát hợp lý (sự cố hạ tầng nhà mạng đối tác, thiên tai, chính sách viễn thông tại điểm đến...). Trách nhiệm bồi thường tối đa không vượt quá giá trị đơn hàng liên quan.",
  },
  {
    title: "8. Thay đổi điều khoản",
    body: "Điều khoản này có thể được cập nhật theo thời gian. Phiên bản mới có hiệu lực ngay khi đăng tải trên trang này; việc tiếp tục sử dụng dịch vụ sau khi cập nhật đồng nghĩa bạn chấp nhận điều khoản mới.",
  },
];

/** Điều khoản sử dụng — nội dung mẫu, cần luật sư rà soát trước khi vận hành
 *  thật. Xem thêm ghi chú trong phản hồi khi bàn giao trang này. */
export default function TermsPage() {
  return (
    <main className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header />

      <section className="mx-auto w-full max-w-3xl flex-1 px-6 py-14 sm:px-10">
        <div className="text-center">
          <Eyebrow>Pháp lý</Eyebrow>
          <h1 className="mt-2 text-[32px] font-bold text-ink sm:text-[38px]">Điều khoản sử dụng</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-ink">
            Áp dụng cho mọi giao dịch mua gói eSIM trên AirLink. Cập nhật lần gần nhất: 2026.
          </p>
        </div>

        <div className="mt-10 space-y-6">
          {SECTIONS.map((section) => (
            <div key={section.title}>
              <h2 className="text-[15px] font-bold text-ink">{section.title}</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-slate-ink">{section.body}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
