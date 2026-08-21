# syntax=docker/dockerfile:1

# Phụ thuộc luôn được cài BÊN TRONG image từ package*.json — không bao giờ copy
# node_modules của máy host vào (tránh phình image và lệch kiến trúc CPU).
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY package*.json ./
COPY src ./src

# Chạy bằng user không phải root. Image node đã có sẵn user "node" uid 1000.
USER node

EXPOSE 4000

# Container tự báo tình trạng thay vì để compose đoán. /health không đụng
# database nên nó trả lời được ngay cả khi MySQL đang chập chờn — đúng thứ ta
# cần để phân biệt "app chết" với "database chết".
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:4000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "src/index.js"]
