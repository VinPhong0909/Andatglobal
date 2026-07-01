import { NextResponse } from "next/server";
import { createPasswordReset } from "@/lib/admin-auth";
import { makeAppUrl, sendPasswordResetEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "");
    const reset = await createPasswordReset(email);

    if (!reset) {
      return NextResponse.json({
        message: "Nếu email tồn tại, hệ thống sẽ gửi hướng dẫn đặt lại mật khẩu.",
        emailSent: false,
        resetLink: null,
        expiresAt: null,
      });
    }

    const resetPath = `/admin/reset-password?token=${reset.token}`;
    const resetUrl = makeAppUrl(resetPath);
    const result = await sendPasswordResetEmail({
      to: email,
      resetUrl,
      expiresAt: reset.expiresAt,
    });

    return NextResponse.json({
      message: result.sent
        ? "Đã gửi email đặt lại mật khẩu. Vui lòng kiểm tra hộp thư."
        : "SMTP chưa được cấu hình, hệ thống hiển thị liên kết đặt lại để bạn test.",
      emailSent: result.sent,
      resetLink: result.sent ? null : resetPath,
      expiresAt: reset.expiresAt,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không tạo được yêu cầu đặt lại mật khẩu.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
