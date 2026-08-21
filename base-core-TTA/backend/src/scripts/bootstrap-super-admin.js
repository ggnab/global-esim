// One-time / idempotent CLI — not exposed over HTTP. Run with:
//   node src/scripts/bootstrap-super-admin.js
// Reads SUPER_ADMIN_EMAIL / SUPER_ADMIN_PASSWORD / SUPER_ADMIN_NAME from env.
const bcrypt = require("bcryptjs");
const { connectDb } = require("../shared/lib/db");
const User = require("../modules/auth/user.model");

async function main() {
  const email = process.env.SUPER_ADMIN_EMAIL;
  const password = process.env.SUPER_ADMIN_PASSWORD;
  const name = process.env.SUPER_ADMIN_NAME || "Super Admin";

  if (!email || !password) {
    throw new Error("SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD are required");
  }

  await connectDb();
  const passwordHash = await bcrypt.hash(password, 10);
  const existing = await User.findOne({ where: { email: email.trim().toLowerCase() } });

  if (existing) {
    existing.passwordHash = passwordHash;
    existing.name = name;
    existing.role = "super_admin";
    existing.status = "active";
    existing.tokenVersion += 1;
    await existing.save();
    console.log(JSON.stringify({ updated: true, userId: existing.id, email }));
  } else {
    const user = await User.create({ name, email, passwordHash, role: "super_admin", status: "active" });
    console.log(JSON.stringify({ created: true, userId: user.id, email }));
  }

  process.exit(0);
}

main().catch((error) => {
  console.error("Failed to bootstrap super admin:", error);
  process.exit(1);
});
