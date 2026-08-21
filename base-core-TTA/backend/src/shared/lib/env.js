require("dotenv").config();

const required = (name, fallback) => {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
};

module.exports = {
  PORT: Number(process.env.PORT || 4000),
  NODE_ENV: process.env.NODE_ENV || "development",
  MYSQL_HOST: required("MYSQL_HOST"),
  MYSQL_PORT: Number(process.env.MYSQL_PORT || 3306),
  MYSQL_DATABASE: required("MYSQL_DATABASE"),
  MYSQL_USER: required("MYSQL_USER"),
  MYSQL_PASSWORD: required("MYSQL_PASSWORD"),
  REDIS_HOST: process.env.REDIS_HOST || "localhost",
  REDIS_PORT: Number(process.env.REDIS_PORT || 6379),
  REDIS_PASSWORD: process.env.REDIS_PASSWORD || undefined,
  JWT_SECRET: required("JWT_SECRET"),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "15m",
  CORS_ORIGIN: (process.env.CORS_ORIGIN || "http://localhost:3000").split(",").map((o) => o.trim()),
};
