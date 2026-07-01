import { NextResponse } from "next/server";
import { approveAdminWithToken } from "@/lib/admin-auth";
import { makeAppUrl } from "@/lib/email";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") || "";

  try {
    const user = await approveAdminWithToken(token);
    const redirectUrl = makeAppUrl(`/admin/login?approved=1&email=${encodeURIComponent(user.email)}`);
    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không duyệt được tài khoản admin.";
    const redirectUrl = makeAppUrl(`/admin/login?approved=0&message=${encodeURIComponent(message)}`);
    return NextResponse.redirect(redirectUrl);
  }
}
