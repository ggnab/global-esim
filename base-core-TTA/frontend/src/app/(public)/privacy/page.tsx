import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Eyebrow } from "@/components/ui";

const SECTIONS = [
  {
    title: "1. Thông tin thu thập",
    body: "Chúng tôi thu thập họ tên, email, số điện thoại khi bạn tạo tài khoản; thông tin đơn hàng và lịch sử mua khi bạn đặt gói eSIM. Chúng tôi không lưu thông tin thẻ ngân hàng — thanh toán qua chuyển khoản được xử lý ngoài hệ thống của AirLink.",
  },
  {
    title: "2. Mục đích sử dụng",
    body: "Thông tin được dùng để xử lý đơn hàng, cấp và gửi mã QR eSIM, hỗ trợ khách hàng, và thông báo về đơn hàng/tài khoản của bạn. Chúng tôi không dùng dữ liệu cho quảng cáo bên thứ ba.",
  },
  {
    title: "3. Chia sẻ dữ liệu",
    body: "Thông tin chỉ được chia sẻ với nhà cung cấp hạ tầng eSIM/nhà mạng đối tác ở mức cần thiết để cấp gói dữ liệu cho bạn, hoặc khi pháp luật yêu cầu. Chúng tôi không bán dữ liệu cá nhân cho bên thứ ba.",
  },
  {
    title: "4. Bảo mật và lưu trữ",
    body: "Dữ liệu được lưu trữ có mã hoá và giới hạn quyền truy cập nội bộ. Chúng tôi giữ dữ liệu tài khoản trong thời gian bạn còn sử dụng dịch vụ, và dữ liệu đơn hàng theo thời hạn lưu trữ chứng từ kế toán bắt buộc.",
  },
  {
    title: "5. Quyền của bạn",
    body: "Bạn có quyền xem, sửa thông tin cá nhân trong mục Hồ sơ, và yêu cầu xoá tài khoản bằng cách liên hệ bộ phận hỗ trợ. Một số dữ liệu đơn hàng có thể được giữ lại theo nghĩa vụ pháp lý dù đã xoá tài khoản.",
  },
  {
    title: "6. Cookie",
    body: "AirLink dùng cookie kỹ thuật cần thiết để duy trì phiên đăng nhập và giỏ hàng. Chúng tôi không dùng cookie theo dõi quảng cáo xuyên trang.",
  },
];

/** Chính sách bảo mật — nội dung mẫu, cần luật sư rà soát trước khi vận hành
 *  thật. Xem thêm ghi chú trong phản hồi khi bàn giao trang này. */
export default function PrivacyPage() {
  return (
    <main className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header />

      <section className="mx-auto w-full max-w-3xl flex-1 px-6 py-14 sm:px-10">
        <div className="text-center">
          <Eyebrow>Pháp lý</Eyebrow>
          <h1 className="mt-2 text-[32px] font-bold text-ink sm:text-[38px]">Chính sách bảo mật</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-ink">
            Cách AirLink thu thập, sử dụng và bảo vệ thông tin cá nhân của bạn. Cập nhật lần gần nhất: 2026.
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
