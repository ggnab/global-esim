import type { ReactNode } from "react";

/**
 * Layout riêng cho nhóm (public): thêm slot `@modal` để `/products/[id]` mở
 * dạng modal chồng lên trang hiện tại khi bấm từ trong ứng dụng (intercepting
 * route), còn vào thẳng URL hoặc F5 thì render trang đầy đủ. Xem
 * `@modal/(.)products/[id]/page.tsx`.
 */
export default function PublicLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
