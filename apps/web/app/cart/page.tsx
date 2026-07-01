"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Minus, Plus, ShoppingCart, Trash2, Truck } from "lucide-react";
import {
  CART_UPDATED_EVENT,
  CartItem,
  clearCart,
  readCart,
  updateCartItem,
} from "@/lib/cart";
import { MarketplaceProduct } from "@/lib/product-types";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const sync = () => setItems(readCart());

    sync();
    window.addEventListener(CART_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Không tải được sản phẩm từ MongoDB.");
        }

        setProducts(data.products);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Không tải được sản phẩm từ MongoDB.");
      }
    };

    loadProducts();
  }, []);

  const cartProducts = useMemo(
    () =>
      items
        .map((item) => {
          const product = products.find((entry) => entry.id === item.productId);
          return product ? { ...item, product } : null;
        })
        .filter(Boolean) as Array<CartItem & { product: MarketplaceProduct }>,
    [items, products],
  );

  const subtotal = cartProducts.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = subtotal >= 299000 ? 32000 : 0;
  const shippingFee = subtotal >= 299000 || subtotal === 0 ? 0 : 25000;
  const total = Math.max(subtotal - discount + shippingFee, 0);

  const setQuantity = (productId: string, quantity: number) => {
    updateCartItem(productId, quantity);
    setItems(readCart());
  };

  const handleClear = () => {
    clearCart();
    setItems([]);
  };

  return (
    <main className="min-h-screen bg-field text-ink">
      <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-2 font-black text-leafDark">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-leaf text-white">
              <ShoppingCart size={20} />
            </span>
            <span className="truncate">Giỏ hàng</span>
          </Link>
          <Link href="/#products" className="inline-flex shrink-0 items-center gap-2 text-sm font-black text-leafDark">
            <ArrowLeft size={16} /> Tiếp tục mua
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-6 sm:py-8 lg:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-citrus">Andat Global</p>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">Giỏ hàng của bạn</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Kiểm tra sản phẩm, số lượng và tổng tiền trước khi thanh toán.
            </p>
            {error ? <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{error}</p> : null}
          </div>
          {cartProducts.length ? (
            <button className="inline-flex items-center justify-center gap-2 rounded-full border border-red-100 bg-white px-5 py-3 text-sm font-black text-red-600" onClick={handleClear} type="button">
              <Trash2 size={17} /> Xóa giỏ hàng
            </button>
          ) : null}
        </div>

        {cartProducts.length === 0 ? (
          <div className="mt-6 rounded-lg border border-emerald-100 bg-white p-6 text-center shadow-sm sm:mt-8 sm:p-8">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-leafDark">
              <ShoppingCart size={28} />
            </div>
            <h2 className="mt-4 text-2xl font-black">Giỏ hàng đang trống</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Hãy chọn rau, trái cây, gạo hoặc hải sản tươi cho đơn hàng đầu tiên.
            </p>
            <Link href="/#products" className="mt-5 inline-flex rounded-full bg-leaf px-6 py-3 font-black text-white">
              Mua sản phẩm
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
            <div className="rounded-lg bg-white p-3 shadow-sm sm:p-5">
              {cartProducts.map(({ product, quantity }) => (
                <div key={product.id} className="border-b border-emerald-50 py-4 first:pt-0 last:border-0">
                  <div className="grid grid-cols-[88px_1fr] gap-3 sm:grid-cols-[104px_1fr_auto] sm:items-center">
                    <Link href={`/products/${product.id}`} className="block">
                      <img className="aspect-square rounded-lg object-cover sm:h-24 sm:w-24" style={{ height: 88, width: 88 }} src={product.image} alt={product.name} />
                    </Link>
                    <div className="min-w-0">
                      <Link href={`/products/${product.id}`} className="break-anywhere text-base font-black leading-snug hover:text-leafDark sm:text-lg">
                        {product.name}
                      </Link>
                      <div className="mt-1 text-sm text-slate-500">{product.farm} · {product.province}</div>
                      <div className="mt-2 font-black text-leafDark">{formatCurrency(product.price)} / {product.unit}</div>
                    </div>
                    <div className="col-span-2 mt-3 flex items-center justify-between gap-3 sm:col-span-1 sm:mt-0 sm:flex-col sm:items-end">
                      <div className="flex items-center rounded-full border border-emerald-100 bg-white">
                        <button className="grid h-10 w-10 place-items-center" onClick={() => setQuantity(product.id, quantity - 1)} type="button" aria-label="Giảm">
                          <Minus size={16} />
                        </button>
                        <span className="w-10 text-center font-black">{quantity}</span>
                        <button className="grid h-10 w-10 place-items-center" onClick={() => setQuantity(product.id, quantity + 1)} type="button" aria-label="Tăng">
                          <Plus size={16} />
                        </button>
                      </div>
                      <button className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-2 text-sm font-black text-red-500" onClick={() => setQuantity(product.id, 0)} type="button">
                        <Trash2 size={15} /> Xóa
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="h-fit rounded-lg border border-emerald-100 bg-white p-5 shadow-sm lg:sticky lg:top-24">
              <h2 className="text-xl font-black">Tổng đơn hàng</h2>
              <div className="mt-4 rounded-lg bg-emerald-50 p-4 text-sm font-bold text-leafDark">
                <Truck className="mb-2" size={18} />
                Freeship cho đơn từ 299.000đ
              </div>
              <div className="mt-5 space-y-3 text-sm text-slate-600">
                <div className="flex justify-between gap-4"><span>Tạm tính</span><b>{formatCurrency(subtotal)}</b></div>
                <div className="flex justify-between gap-4"><span>Voucher</span><b className="text-citrus">-{formatCurrency(discount)}</b></div>
                <div className="flex justify-between gap-4"><span>Phí giao hàng</span><b>{formatCurrency(shippingFee)}</b></div>
                <div className="flex justify-between gap-4 border-t pt-3 text-lg text-ink"><span>Tổng cộng</span><b>{formatCurrency(total)}</b></div>
              </div>
              <button className="mt-5 w-full rounded-full bg-citrus px-5 py-3.5 font-black text-white shadow-soft" type="button">
                Thanh toán
              </button>
              <Link href="/#products" className="mt-3 block text-center text-sm font-black text-leafDark">
                Tiếp tục mua hàng
              </Link>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}
