// Tạo/đồng bộ toàn bộ bảng cần thiết trong schema MySQL đã cấu hình (xem
// .env: MYSQL_HOST/PORT/DATABASE/USER/PASSWORD). An toàn chạy lại nhiều lần
// — chỉ thêm bảng/cột còn thiếu, không xoá dữ liệu đã có (alter:true, không
// force:true). Chạy: node src/scripts/migrate.js
const { sequelize } = require("../shared/lib/db");
const models = require("../modules");

async function main() {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
  console.log(
    JSON.stringify({
      migrated: true,
      database: sequelize.getDatabaseName(),
      tables: Object.values(models).map((m) => m.getTableName()),
    }),
  );
  process.exit(0);
}

main().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
