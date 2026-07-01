import { NextResponse } from "next/server";
import { createAdminApproval, createAdminUser } from "@/lib/admin-auth";
import { getAdminApprovalEmail, makeAppUrl, sendAdminApprovalEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = await createAdminUser({
      name: String(body.name || ""),
      email: String(body.email || ""),
      password: String(body.password || ""),
    });

    const approval = await createAdminApproval(user);
    const approveUrl = makeAppUrl(`/api/admin/auth/approve?token=${approval.token}`);
    const mail = await sendAdminApprovalEmail({
      user,
      approveUrl,
      expiresAt: approval.expiresAt,
    });

    return NextResponse.json(
      {
        user,
        approvalEmail: getAdminApprovalEmail(),
        approvalEmailSent: mail.sent,
        message: mail.sent
          ? "Đã tạo tài khoản. Hệ thống đã gửi email duyệt quyền admin tới chủ hệ thống."
          : "Đã tạo tài khoản. SMTP chưa sẵn sàng nên chưa gửi được email duyệt quyền.",
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không tạo được tài khoản.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
