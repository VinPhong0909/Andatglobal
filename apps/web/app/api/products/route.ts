import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { createProduct, listProducts } from "@/lib/products-repository";

function apiError(error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown API error";
  return NextResponse.json({ error: message }, { status: 500 });
}

export async function GET() {
  try {
    const products = await listProducts();
    return NextResponse.json({ products });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Bạn cần đăng nhập admin để thêm sản phẩm." }, { status: 401 });
    }

    const body = await request.json();
    const product = await createProduct(body);
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
