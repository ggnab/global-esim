/** Bọc lại hình dạng phân trang dùng chung cho mọi list admin (users, orders,
 *  support-requests, audit-log...) — tránh lặp lại cùng 1 object literal ở
 *  từng service. */
function paginate({ rows, count, page, limit }) {
  return {
    items: rows.map((row) => row.toJSON()),
    pagination: { page, limit, total: count, totalPages: Math.max(1, Math.ceil(count / limit)) },
  };
}

module.exports = { paginate };
