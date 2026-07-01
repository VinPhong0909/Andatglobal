import nodemailer from "nodemailer";
import { PublicAdminUser } from "@/lib/admin-auth";

type PasswordResetEmail = {
  to: string;
  resetUrl: string;
  expiresAt: string;
};

type AdminApprovalEmail = {
  user: PublicAdminUser;
  approveUrl: string;
  expiresAt: string;
};

function getSmtpConfig() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user;

  if (!host || !user || !pass || !from) {
    return null;
  }

  return {
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    from,
  };
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(value));
}

async function sendMail(input: { to: string; subject: string; text: string; html: string }) {
  const config = getSmtpConfig();

  if (!config) {
    return { sent: false, reason: "SMTP chưa được cấu hình." };
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
  });

  await transporter.sendMail({
    from: config.from,
    ...input,
  });

  return { sent: true };
}

export function isSmtpConfigured() {
  return Boolean(getSmtpConfig());
}

export function makeAppUrl(path: string) {
  const baseUrl = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || "http://127.0.0.1:3000";
  return new URL(path, baseUrl).toString();
}

export function getAdminApprovalEmail() {
  return process.env.ADMIN_APPROVAL_EMAIL || "thosanvht@gmail.com";
}

export async function sendPasswordResetEmail({ to, resetUrl, expiresAt }: PasswordResetEmail) {
  const expiresText = formatDateTime(expiresAt);

  return sendMail({
    to,
    subject: "Đặt lại mật khẩu admin Andat Global",
    text: [
      "Bạn vừa yêu cầu đặt lại mật khẩu admin Andat Global.",
      "",
      `Liên kết đặt lại mật khẩu: ${resetUrl}`,
      `Liên kết hết hạn lúc: ${expiresText}`,
      "",
      "Nếu bạn không yêu cầu thao tác này, vui lòng bỏ qua email.",
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#17211b;max-width:560px">
        <h2 style="color:#176a3a">Đặt lại mật khẩu admin Andat Global</h2>
        <p>Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản quản trị.</p>
        <p>
          <a href="${resetUrl}" style="display:inline-block;background:#176a3a;color:#fff;text-decoration:none;padding:12px 18px;border-radius:999px;font-weight:700">
            Đặt lại mật khẩu
          </a>
        </p>
        <p>Liên kết hết hạn lúc <strong>${expiresText}</strong>.</p>
        <p style="color:#64748b;font-size:13px">Nếu bạn không yêu cầu thao tác này, vui lòng bỏ qua email.</p>
      </div>
    `,
  });
}

export async function sendAdminApprovalEmail({ user, approveUrl, expiresAt }: AdminApprovalEmail) {
  const expiresText = formatDateTime(expiresAt);
  const to = getAdminApprovalEmail();

  return sendMail({
    to,
    subject: `Duyệt quyền admin cho ${user.email}`,
    text: [
      "Có tài khoản mới yêu cầu quyền admin Andat Global.",
      "",
      `Họ tên: ${user.name}`,
      `Email: ${user.email}`,
      `Role hiện tại: ${user.role}`,
      "",
      `Bấm Accept để duyệt: ${approveUrl}`,
      `Liên kết hết hạn lúc: ${expiresText}`,
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#17211b;max-width:600px">
        <h2 style="color:#176a3a">Yêu cầu cấp quyền admin</h2>
        <p>Có tài khoản mới vừa đăng ký và đang chờ bạn duyệt quyền.</p>
        <table style="border-collapse:collapse;margin:16px 0;width:100%">
          <tr><td style="padding:8px;border:1px solid #d9f0e0;font-weight:700">Họ tên</td><td style="padding:8px;border:1px solid #d9f0e0">${user.name}</td></tr>
          <tr><td style="padding:8px;border:1px solid #d9f0e0;font-weight:700">Email</td><td style="padding:8px;border:1px solid #d9f0e0">${user.email}</td></tr>
          <tr><td style="padding:8px;border:1px solid #d9f0e0;font-weight:700">Role</td><td style="padding:8px;border:1px solid #d9f0e0">${user.role}</td></tr>
        </table>
        <p>
          <a href="${approveUrl}" style="display:inline-block;background:#f97316;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:800">
            Accept - cấp quyền admin
          </a>
        </p>
        <p>Liên kết hết hạn lúc <strong>${expiresText}</strong>.</p>
        <p style="color:#64748b;font-size:13px">Chỉ bấm Accept nếu bạn tin tưởng tài khoản này.</p>
      </div>
    `,
  });
}
