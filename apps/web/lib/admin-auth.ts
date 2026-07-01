import crypto from "crypto";
import { cookies } from "next/headers";
import { Collection } from "mongodb";
import { getMongoDb } from "@/lib/mongodb";

const ADMIN_USERS = "admin_users";
const ADMIN_SESSIONS = "admin_sessions";
const PASSWORD_RESETS = "admin_password_resets";
const ADMIN_APPROVALS = "admin_approvals";
const SESSION_COOKIE = "andat_admin_session";
const SESSION_DAYS = 7;
const RESET_MINUTES = 30;
const APPROVAL_DAYS = 7;

export type AdminRole = "pending" | "admin";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
};

type AdminSession = {
  tokenHash: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
};

type PasswordReset = {
  tokenHash: string;
  userId: string;
  expiresAt: string;
  usedAt?: string;
  createdAt: string;
};

type AdminApproval = {
  tokenHash: string;
  userId: string;
  email: string;
  expiresAt: string;
  acceptedAt?: string;
  createdAt: string;
};

export type PublicAdminUser = Pick<AdminUser, "id" | "name" | "email" | "role">;

function nowIso() {
  return new Date().toISOString();
}

function expiresIn(ms: number) {
  return new Date(Date.now() + ms).toISOString();
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function randomToken() {
  return crypto.randomBytes(32).toString("base64url");
}

function sha256(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function toPublicUser(user: AdminUser): PublicAdminUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 64, "sha512").toString("hex");
  return `pbkdf2$120000$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [method, iterationsText, salt, hash] = stored.split("$");
  if (method !== "pbkdf2" || !iterationsText || !salt || !hash) return false;

  const iterations = Number(iterationsText);
  const candidate = crypto.pbkdf2Sync(password, salt, iterations, 64, "sha512").toString("hex");
  return crypto.timingSafeEqual(Buffer.from(candidate, "hex"), Buffer.from(hash, "hex"));
}

async function usersCollection(): Promise<Collection<AdminUser>> {
  const db = await getMongoDb();
  const collection = db.collection<AdminUser>(ADMIN_USERS);
  await collection.createIndex({ email: 1 }, { unique: true });
  await collection.createIndex({ id: 1 }, { unique: true });
  await collection.createIndex({ role: 1 });
  return collection;
}

async function sessionsCollection(): Promise<Collection<AdminSession>> {
  const db = await getMongoDb();
  const collection = db.collection<AdminSession>(ADMIN_SESSIONS);
  await collection.createIndex({ tokenHash: 1 }, { unique: true });
  await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  return collection;
}

async function resetsCollection(): Promise<Collection<PasswordReset>> {
  const db = await getMongoDb();
  const collection = db.collection<PasswordReset>(PASSWORD_RESETS);
  await collection.createIndex({ tokenHash: 1 }, { unique: true });
  await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  return collection;
}

async function approvalsCollection(): Promise<Collection<AdminApproval>> {
  const db = await getMongoDb();
  const collection = db.collection<AdminApproval>(ADMIN_APPROVALS);
  await collection.createIndex({ tokenHash: 1 }, { unique: true });
  await collection.createIndex({ userId: 1 });
  await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  return collection;
}

export async function createAdminUser(input: { name: string; email: string; password: string }) {
  const name = input.name.trim();
  const email = normalizeEmail(input.email);

  if (name.length < 2) throw new Error("Tên người dùng phải có ít nhất 2 ký tự.");
  if (!email.includes("@")) throw new Error("Email không hợp lệ.");
  if (input.password.length < 8) throw new Error("Mật khẩu phải có ít nhất 8 ký tự.");

  const collection = await usersCollection();
  const existing = await collection.findOne({ email });
  if (existing) throw new Error("Email này đã được đăng ký.");

  const timestamp = nowIso();
  const user: AdminUser = {
    id: `admin_${crypto.randomUUID()}`,
    name,
    email,
    passwordHash: hashPassword(input.password),
    role: "pending",
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  await collection.insertOne(user);
  return toPublicUser(user);
}

export async function createAdminApproval(user: PublicAdminUser) {
  const token = randomToken();
  const expiresAt = expiresIn(APPROVAL_DAYS * 24 * 60 * 60 * 1000);
  const approvals = await approvalsCollection();

  await approvals.deleteMany({ userId: user.id, acceptedAt: { $exists: false } });
  await approvals.insertOne({
    tokenHash: sha256(token),
    userId: user.id,
    email: user.email,
    expiresAt,
    createdAt: nowIso(),
  });

  return { token, expiresAt };
}

export async function approveAdminWithToken(token: string) {
  const approvals = await approvalsCollection();
  const approval = await approvals.findOne({
    tokenHash: sha256(token),
    acceptedAt: { $exists: false },
    expiresAt: { $gt: nowIso() },
  });

  if (!approval) {
    throw new Error("Liên kết duyệt admin không hợp lệ hoặc đã hết hạn.");
  }

  const users = await usersCollection();
  const now = nowIso();
  const result = await users.findOneAndUpdate(
    { id: approval.userId },
    { $set: { role: "admin", approvedAt: now, updatedAt: now } },
    { returnDocument: "after" },
  );

  await approvals.updateOne({ tokenHash: approval.tokenHash }, { $set: { acceptedAt: now } });

  if (!result) {
    throw new Error("Không tìm thấy tài khoản cần duyệt.");
  }

  return toPublicUser(result);
}

export async function authenticateAdmin(email: string, password: string) {
  const collection = await usersCollection();
  const user = await collection.findOne({ email: normalizeEmail(email) });

  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new Error("Email hoặc mật khẩu không đúng.");
  }

  if (user.role !== "admin") {
    throw new Error("Tài khoản này không thể đăng nhập vì chưa được duyệt quyền admin.");
  }

  return toPublicUser(user);
}

export async function createAdminSession(userId: string) {
  const token = randomToken();
  const session: AdminSession = {
    tokenHash: sha256(token),
    userId,
    expiresAt: expiresIn(SESSION_DAYS * 24 * 60 * 60 * 1000),
    createdAt: nowIso(),
  };

  const collection = await sessionsCollection();
  await collection.insertOne(session);

  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
    path: "/",
  });
}

export async function clearAdminSession() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token) {
    const collection = await sessionsCollection();
    await collection.deleteOne({ tokenHash: sha256(token) });
  }
  cookies().delete(SESSION_COOKIE);
}

export async function getCurrentAdmin() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const sessions = await sessionsCollection();
  const session = await sessions.findOne({ tokenHash: sha256(token), expiresAt: { $gt: nowIso() } });
  if (!session) return null;

  const users = await usersCollection();
  const user = await users.findOne({ id: session.userId });
  return user?.role === "admin" ? toPublicUser(user) : null;
}

export async function createPasswordReset(email: string) {
  const users = await usersCollection();
  const user = await users.findOne({ email: normalizeEmail(email) });

  if (!user) return null;

  const token = randomToken();
  const expiresAt = expiresIn(RESET_MINUTES * 60 * 1000);
  const resets = await resetsCollection();
  await resets.insertOne({
    tokenHash: sha256(token),
    userId: user.id,
    expiresAt,
    createdAt: nowIso(),
  });

  return {
    token,
    expiresAt,
  };
}

export async function resetPassword(token: string, password: string) {
  if (password.length < 8) throw new Error("Mật khẩu mới phải có ít nhất 8 ký tự.");

  const resets = await resetsCollection();
  const reset = await resets.findOne({ tokenHash: sha256(token), usedAt: { $exists: false }, expiresAt: { $gt: nowIso() } });
  if (!reset) throw new Error("Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.");

  const users = await usersCollection();
  await users.updateOne(
    { id: reset.userId },
    { $set: { passwordHash: hashPassword(password), updatedAt: nowIso() } },
  );
  await resets.updateOne({ tokenHash: reset.tokenHash }, { $set: { usedAt: nowIso() } });

  const sessions = await sessionsCollection();
  await sessions.deleteMany({ userId: reset.userId });
}
