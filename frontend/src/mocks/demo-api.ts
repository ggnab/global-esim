// Bộ định tuyến giả lập cho bản demo tĩnh (NEXT_PUBLIC_DEMO_MODE=1).
//
// Chỉ phục vụ đúng những gì trang công khai cần: danh sách gói eSIM. Mọi
// đường dẫn khác trả về lỗi có lời nhắn rõ ràng, thay vì để trình duyệt ném
// "Failed to fetch" — khách xem demo cần biết vì sao nút không hoạt động.
//
// Xoá bản demo: xoá cả thư mục src/mocks/, gỡ khối "DEMO_MODE" trong
// apis/client.ts và bỏ biến NEXT_PUBLIC_DEMO_MODE.
import { DEMO_PLANS } from "./demo-plans";
import type { SimPlan } from "@/types/sim-plan";

/** Lặp lại đúng cách lọc của backend: region khớp tuyệt đối, search là chuỗi
 *  con không phân biệt hoa thường trên title HOẶC country — xem
 *  backend/src/services/sim-plan.service.js. Giữ giống nhau để bản demo
 *  không hành xử khác bản thật. */
function listPlans(query: URLSearchParams): SimPlan[] {
  const region = query.get("region");
  const search = query.get("search")?.trim().toLowerCase();

  return DEMO_PLANS.filter((plan) => {
    if (region && plan.region !== region) return false;
    if (!search) return true;
    return plan.title.toLowerCase().includes(search) || plan.country.toLowerCase().includes(search);
  });
}

const AUTH_MESSAGE =
  "Đây là bản demo giao diện, chưa nối máy chủ nên chưa đăng nhập được. Bạn vẫn xem và lọc được toàn bộ danh sách gói eSIM ở trang chủ.";

export function demoRequest<T>(path: string, init: RequestInit = {}): T {
  const method = (init.method ?? "GET").toUpperCase();
  const [pathname, rawQuery = ""] = path.split("?");
  const query = new URLSearchParams(rawQuery);

  if (method === "GET" && pathname === "/api/v1/sim-plans") {
    return listPlans(query) as T;
  }

  if (method === "GET" && pathname.startsWith("/api/v1/sim-plans/")) {
    const id = pathname.slice("/api/v1/sim-plans/".length);
    const plan = DEMO_PLANS.find((item) => item.id === id);
    if (plan) return plan as T;
    throw new Error("Không tìm thấy gói eSIM này trong dữ liệu demo.");
  }

  if (pathname.startsWith("/api/v1/auth/")) throw new Error(AUTH_MESSAGE);

  throw new Error("Chức năng này cần máy chủ thật, bản demo chưa hỗ trợ.");
}
