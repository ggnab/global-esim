const { Sequelize } = require("sequelize");
const { MYSQL_HOST, MYSQL_PORT, MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD, NODE_ENV } = require("./env");

const sequelize = new Sequelize(MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD, {
  host: MYSQL_HOST,
  port: MYSQL_PORT,
  dialect: "mysql",
  logging: false,
  define: { charset: "utf8mb4", collate: "utf8mb4_unicode_ci" },
});

let connected = false;

async function connectDb() {
  if (connected) return sequelize;
  await sequelize.authenticate();
  // require("../../modules") wires up every module's model + the
  // cross-module associations exactly once, before anything else touches
  // the database.
  require("../../modules");
  if (NODE_ENV !== "production") {
    // Dev convenience only — production schema changes go through
    // `npm run migrate` (src/scripts/migrate.js) instead of an implicit sync.
    await sequelize.sync();
  }
  connected = true;
  return sequelize;
}

function dbState() {
  return connected ? "connected" : "disconnected";
}

module.exports = { sequelize, connectDb, dbState };
