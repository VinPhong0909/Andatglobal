import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { deleteProduct, getProduct, updateProduct } from "@/lib/products-repository";

function apiError(error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown API error";
  return NextResponse.json({ error: message }, { status: 500 });
}

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const product = await getProduct(params.id);

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Bạn cần đăng nhập admin để sửa sản phẩm." }, { status: 401 });
    }

    const body = await request.json();
    const product = await updateProduct(params.id, body);

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Bạn cần đăng nhập admin để xóa sản phẩm." }, { status: 401 });
    }

    const deleted = await deleteProduct(params.id);

    if (!deleted) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
