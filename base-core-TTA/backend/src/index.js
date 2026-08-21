const http = require("http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");

const { PORT, NODE_ENV, CORS_ORIGIN } = require("./shared/lib/env");
const { connectDb } = require("./shared/lib/db");
const { initRealtime } = require("./shared/lib/realtime");
const { registerSupportRequestSocket } = require("./modules/support-requests/support-request.socket");
const apiRouter = require("./api");
const notFound = require("./shared/middlewares/not-found");
const errorHandler = require("./shared/middlewares/error-handler");

const app = express();

app.set("trust proxy", 1);
app.use(helmet());
app.use(compression());
app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json());
app.use(morgan(NODE_ENV === "development" ? "dev" : "combined"));

app.use("/api/v1", apiRouter);
app.get("/health", (_req, res) => res.json({ status: "ok", service: "airlink-backend" }));

app.use(notFound);
app.use(errorHandler);

async function start() {
  await connectDb();

  // Socket.IO cần cùng một HTTP server với Express (không phải 2 cổng khác
  // nhau) — nên tạo server tường minh thay vì để app.listen() tự ẩn nó đi.
  const httpServer = http.createServer(app);
  initRealtime(httpServer);
  registerSupportRequestSocket();

  httpServer.listen(PORT, () => {
    console.log(`airlink-backend listening on :${PORT} (${NODE_ENV})`);
  });
}

start().catch((err) => {
  console.error("Failed to start airlink-backend:", err);
  process.exit(1);
});
