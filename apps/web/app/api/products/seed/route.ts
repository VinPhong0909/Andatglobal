import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { resetProducts } from "@/lib/products-repository";

export async function POST() {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Bạn cần đăng nhập admin để khôi phục dữ liệu mẫu." }, { status: 401 });
    }

    const products = await resetProducts();
    return NextResponse.json({ products });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown API error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
