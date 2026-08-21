const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { Op } = require("sequelize");
const User = require("./user.model");
const { AppError } = require("../../shared/lib/app-error");
const { paginate } = require("../../shared/lib/paginate");
const { signAccessToken, signRefreshToken, verifyToken, JWT_EXPIRES_IN, REFRESH_EXPIRES_IN } = require("../../shared/lib/jwt");
const notificationService = require("./notification.service");

const OTP_EXPIRES_MINUTES = 5;
const normalizeEmail = (email) => email.trim().toLowerCase();

const buildSession = (user) => ({
  user: user.toJSON(),
  accessToken: signAccessToken(user),
  accessTokenExpiresIn: JWT_EXPIRES_IN,
  refreshToken: signRefreshToken(user),
  refreshTokenExpiresIn: REFRESH_EXPIRES_IN,
});

async function register({ name, email, phone, password }) {
  const existing = await User.findOne({ where: { email: normalizeEmail(email) } });
  if (existing) throw new AppError("Email is already registered", 409, "EMAIL_TAKEN");

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, phone, passwordHash });
  return buildSession(user);
}

async function authenticate({ email, password }) {
  const user = await User.findOne({ where: { email: normalizeEmail(email) } });
  if (!user) throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");

  if (user.status !== "active") throw new AppError("Account is not active", 403, "ACCOUNT_INACTIVE");
  return user;
}

async function login(input) {
  const user = await authenticate(input);
  return buildSession(user);
}

async function adminLogin(input) {
  const user = await authenticate(input);
  if (!["admin", "super_admin"].includes(user.role)) {
    throw new AppError("Sign in with an administrator account", 403, "NOT_ADMIN");
  }
  return buildSession(user);
}

async function refresh(refreshToken) {
  let payload;
  try {
    payload = verifyToken(refreshToken);
  } catch {
    throw new AppError("Refresh token is invalid or expired", 401, "INVALID_REFRESH_TOKEN");
  }
  if (payload.type !== "refresh") throw new AppError("Invalid token type", 401, "INVALID_REFRESH_TOKEN");

  const user = await User.findByPk(payload.sub);
  if (!user || user.tokenVersion !== payload.tokenVersion) {
    throw new AppError("Refresh token is invalid or expired", 401, "INVALID_REFRESH_TOKEN");
  }
  if (user.status !== "active") throw new AppError("Account is not active", 403, "ACCOUNT_INACTIVE");

  return buildSession(user);
}

async function me(userId) {
  const user = await User.findByPk(userId);
  if (!user) throw new AppError("Account not found", 404, "NOT_FOUND");
  return user.toJSON();
}

async function forgotPassword(email) {
  const user = await User.findOne({ where: { email: normalizeEmail(email) } });
  // Always respond the same way whether or not the account exists, so the
  // endpoint can't be used to enumerate registered emails.
  if (!user) return { message: "If that email exists, a reset code has been sent." };

  const otp = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  user.resetOtpHash = await bcrypt.hash(otp, 10);
  user.resetOtpExpiresAt = new Date(Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000);
  await user.save();

  await notificationService.sendPasswordResetOtp(email, otp);
  return { message: "If that email exists, a reset code has been sent." };
}

async function resetPassword({ email, otp, password }) {
  const user = await User.findOne({ where: { email: normalizeEmail(email) } });
  if (!user || !user.resetOtpHash || !user.resetOtpExpiresAt || user.resetOtpExpiresAt < new Date()) {
    throw new AppError("Reset code is invalid or expired", 400, "INVALID_OTP");
  }

  const match = await bcrypt.compare(otp, user.resetOtpHash);
  if (!match) throw new AppError("Reset code is invalid or expired", 400, "INVALID_OTP");

  user.passwordHash = await bcrypt.hash(password, 10);
  user.resetOtpHash = null;
  user.resetOtpExpiresAt = null;
  user.tokenVersion += 1; // revoke every existing session
  await user.save();

  return { message: "Password has been reset. Please sign in again." };
}

async function adminListUsers({ page = 1, limit = 20, search = "", status }) {
  const where = {};
  if (status) where.status = status;
  if (search) {
    where[Op.or] = [{ name: { [Op.like]: `%${search}%` } }, { email: { [Op.like]: `%${search}%` } }];
  }

  const offset = (page - 1) * limit;
  const { rows, count } = await User.findAndCountAll({ where, order: [["createdAt", "DESC"]], offset, limit });
  return paginate({ rows, count, page, limit });
}

async function adminUpdateStatus(userId, status, actorId) {
  if (userId === actorId && status !== "active") {
    throw new AppError("You cannot lock or disable your own account", 400, "SELF_LOCKOUT");
  }
  const user = await User.findByPk(userId);
  if (!user) throw new AppError("Account not found", 404, "NOT_FOUND");
  user.status = status;
  user.tokenVersion += 1; // force re-auth immediately on lock/disable
  await user.save();
  return user.toJSON();
}

async function adminUpdateAccess(userId, role, actorId) {
  if (userId === actorId && role !== "super_admin") {
    throw new AppError("You cannot remove your own super admin access", 400, "SELF_DEMOTION");
  }
  const user = await User.findByPk(userId);
  if (!user) throw new AppError("Account not found", 404, "NOT_FOUND");
  user.role = role;
  user.tokenVersion += 1;
  await user.save();
  return user.toJSON();
}

module.exports = {
  register,
  login,
  adminLogin,
  refresh,
  me,
  forgotPassword,
  resetPassword,
  adminListUsers,
  adminUpdateStatus,
  adminUpdateAccess,
};
