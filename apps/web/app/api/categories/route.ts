import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { createCategory, listCategories } from "@/lib/categories-repository";

function apiError(error: unknown, status = 500) {
  const message = error instanceof Error ? error.message : "Không xử lý được danh mục.";
  return NextResponse.json({ error: message }, { status });
}

export async function GET() {
  try {
    const categories = await listCategories();
    return NextResponse.json({ categories });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Bạn cần đăng nhập admin để thêm danh mục." }, { status: 401 });
    }

    const body = await request.json();
    const category = await createCategory(String(body.name || ""));
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return apiError(error, 400);
  }
}
