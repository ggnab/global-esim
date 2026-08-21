# AirLink eSIM

Nền tảng bán và quản lý eSIM du lịch — gồm 2 phần: `frontend/` (Next.js) và `backend/` (Express + MySQL/Sequelize, kiến trúc monolith module-first).

## Cấu trúc

```
base-core-TTA/
├── frontend/     Next.js + Tailwind v4 + shadcn/ui — 1 app duy nhất (khách hàng + admin)
├── backend/      Express + Sequelize (MySQL) — module-first
│   └── src/
│       ├── modules/<domain>/   Mỗi nghiệp vụ 1 thư mục: *.routes.js, *.controller.js,
│       │                       *.service.js, *.validation.js, *.model.js — auth, users,
│       │                       catalog (sim-plans), orders, esims, support-requests,
│       │                       settings, audit
│       ├── shared/lib/         Hạ tầng dùng chung: db, env, jwt, app-error...
│       ├── shared/middlewares/ requireAuth, requireRole, validate, rate-limit...
│       ├── scripts/            migrate.js, bootstrap-super-admin.js (CLI, không qua HTTP)
│       └── api/index.js        Gắn router của từng module vào /api/v1
└── docker-compose.yml
```

## Chạy nhanh (Docker)

MySQL không nằm trong stack Docker này — dùng bản cài sẵn trên máy (native hoặc container riêng), cấu hình qua `backend/.env`. Trong container, biến `MYSQL_HOST` được compose đè thành `host.docker.internal` để gọi ngược ra máy host.

```powershell
docker compose up -d --build
```

- Frontend: http://localhost:3000
- Backend: http://localhost:4000 (health: `/health`)

## Chạy khi code (không cần Docker)

```powershell
# backend
cd backend
npm install
npm run migrate    # tạo/đồng bộ bảng trong schema MySQL đã cấu hình
npm start          # nodemon, hot reload

# frontend
cd frontend
npm install
npm run dev
```

Yêu cầu MySQL chạy sẵn theo đúng `MYSQL_HOST/PORT/DATABASE/USER/PASSWORD` trong `backend/.env`.

## Env

Mỗi app có đúng 1 file `.env` (đã commit sẵn, không dùng `.env.example`):

- `backend/.env` — `PORT`, `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `JWT_SECRET`, `CORS_ORIGIN`...
- `frontend/.env` — `NEXT_PUBLIC_API_URL`

**Trước khi triển khai thật**: đổi `JWT_SECRET` và mật khẩu MySQL, và cân nhắc bỏ `backend/.env` khỏi git (thêm vào `.gitignore`, chuyển sang biến môi trường của hạ tầng triển khai) thay vì giữ quy ước commit sẵn như lúc phát triển.

## Tài khoản đầu tiên

Không còn seed dữ liệu demo. Tạo tài khoản super admin đầu tiên bằng script idempotent (chạy lại vẫn an toàn, chỉ cập nhật lại đúng tài khoản đó):

```powershell
cd backend
SUPER_ADMIN_EMAIL=admin@airlink.vn SUPER_ADMIN_PASSWORD=<mật khẩu mạnh> SUPER_ADMIN_NAME="Quản trị viên" npm run bootstrap:super-admin
```

## Trạng thái

Backend đã chuyển từ MongoDB/Mongoose sang MySQL/Sequelize, dữ liệu demo đã được gỡ bỏ — schema tạo qua `npm run migrate`, tài khoản đầu tiên tạo qua `npm run bootstrap:super-admin`.
