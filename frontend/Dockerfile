# syntax=docker/dockerfile:1

# Phụ thuộc cài BÊN TRONG image từ package*.json — không copy node_modules host.
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Hai biến này bị NHÚNG THẲNG vào bundle JS lúc build, không đọc lúc chạy. Đổi
# giá trị bắt buộc phải build lại image — đặt vào compose environment sẽ không
# có tác dụng gì.
ARG NEXT_PUBLIC_API_URL=http://localhost:4000
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}

# "1" bật chế độ demo: frontend chạy một mình bằng dữ liệu tĩnh trong src/mocks,
# không cần backend lẫn database. Mặc định tắt.
ARG NEXT_PUBLIC_DEMO_MODE=""
ENV NEXT_PUBLIC_DEMO_MODE=${NEXT_PUBLIC_DEMO_MODE}

RUN npm run build

# `output: "standalone"` trong next.config.ts khiến Next chỉ truy vết đúng những
# phụ thuộc mỗi route thật sự dùng, nên image chạy không cần cả cây node_modules
# mà chỉ cần bản rút gọn này.
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static

# Next ghi cache tối ưu ảnh vào .next/cache LÚC CHẠY. Bản standalone không có
# sẵn thư mục này, mà /app thuộc root nên user node không tự tạo được — quá
# trình sẽ chết với EACCES ngay request đầu tiên có ảnh. Tạo sẵn và trao quyền
# trước khi đổi user.
RUN mkdir -p .next/cache && chown -R node:node .next

USER node

EXPOSE 3000
CMD ["node", "server.js"]
