import { NextResponse } from "next/server";
import { resetPassword } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    await resetPassword(String(body.token || ""), String(body.password || ""));
    return NextResponse.json({ message: "Đã đặt lại mật khẩu. Bạn có thể đăng nhập bằng mật khẩu mới." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không đặt lại được mật khẩu.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
