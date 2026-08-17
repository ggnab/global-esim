/**
 * Cuộn tới một phần tử theo id.
 *
 * `scrollIntoView({ behavior: "smooth" })` KHÔNG tự tôn trọng
 * prefers-reduced-motion — cuộn mượt do JS kích hoạt vẫn chạy kể cả khi người
 * dùng đã tắt hiệu ứng ở hệ điều hành. Phải tự kiểm tra rồi nhảy thẳng.
 */
export function scrollToId(id: string) {
  const target = document.getElementById(id);
  if (!target) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}
