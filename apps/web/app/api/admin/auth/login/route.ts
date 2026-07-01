import { NextResponse } from "next/server";
import { authenticateAdmin, createAdminSession } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = await authenticateAdmin(String(body.email || ""), String(body.password || ""));
    await createAdminSession(user.id);
    return NextResponse.json({ user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không đăng nhập được.";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
