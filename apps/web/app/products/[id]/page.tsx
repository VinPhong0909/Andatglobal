import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Heart,
  Leaf,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  Truck,
} from "lucide-react";
import { AddToCartButton } from "@/components/AddToCartButton";
import { CartCount } from "@/components/CartCount";
import { getProduct, listProducts } from "@/lib/products-repository";

export const dynamic = "force-dynamic";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);

export async function generateMetadata({ params }: { params: { id: string } }) {
  const product = await getProduct(params.id);

  return {
    title: product ? `${product.name} | Andat Global` : "Sản phẩm | Andat Global",
    description: product
      ? `${product.name} từ ${product.farm}, xuất xứ ${product.province}.`
      : "Chi tiết sản phẩm nông sản sạch.",
  };
}

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
  const product = await getProduct(params.id);

  if (!product) {
    notFound();
  }

  const allProducts = await listProducts();
  const related = allProducts
    .filter((item) => item.id !== product.id && item.status !== "hidden")
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 4);

  const gallery = [
    product.image,
    ...related.slice(0, 3).map((item) => item.image),
  ].filter(Boolean);

  return (
    <main className="min-h-screen bg-field text-ink">
      <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <Link href="/" className="flex items-center gap-2 font-black text-leafDark">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-leaf text-white">
              <Leaf size={21} />
            </span>
            Andat Global
          </Link>
          <div className="flex items-center gap-2">
            <button className="grid h-10 w-10 place-items-center rounded-full border border-emerald-100 bg-white" aria-label="Yêu thích">
              <Heart size={18} />
            </button>
            <Link href="/cart" className="relative grid h-10 w-10 place-items-center rounded-full bg-citrus text-white" aria-label="Giỏ hàng">
              <ShoppingCart size={18} />
              <CartCount />
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-6 lg:px-6">
        <Link href="/#products" className="inline-flex items-center gap-2 text-sm font-black text-leafDark">
          <ArrowLeft size={16} /> Quay lại danh sách
        </Link>

        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-lg bg-white p-3 shadow-sm">
            <div className="grid gap-3 sm:grid-cols-[88px_1fr]">
              <div className="hidden gap-3 sm:grid">
                {gallery.map((src) => (
                  <img key={src} className="h-20 w-20 rounded-lg border-2 border-emerald-50 object-cover" src={src} alt={product.name} />
                ))}
              </div>
              <div className="relative overflow-hidden rounded-lg bg-emerald-50">
                <img className="aspect-square w-full object-cover" src={product.image} alt={product.name} />
                <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/92 px-4 py-2 text-sm font-black text-leafDark shadow-sm">
                  <BadgeCheck size={16} /> {product.badge}
                </span>
              </div>
            </div>
          </div>

          <aside className="rounded-lg bg-white p-5 shadow-sm md:p-6">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 font-black text-leafDark">{product.category}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1.5 font-black text-citrus">
                <ShieldCheck size={15} /> Truy xuất nguồn gốc
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">{product.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1 font-black text-amber-500">
                <Star size={16} fill="currentColor" /> {product.rating}
              </span>
              <span>Đã bán {product.sold}</span>
              <span>Tồn kho {product.stock}</span>
              <span className="inline-flex items-center gap-1"><MapPin size={15} /> {product.province}</span>
            </div>

            <div className="mt-5 rounded-lg border border-emerald-100 bg-field p-5">
              <div className="flex flex-wrap items-end gap-3">
                <div className="text-3xl font-black text-leafDark">{formatCurrency(product.price)}</div>
                {product.oldPrice ? <div className="pb-1 text-sm font-bold text-slate-400 line-through">{formatCurrency(product.oldPrice)}</div> : null}
              </div>
              <p className="mt-2 text-sm text-slate-500">Giá tính theo {product.unit}. Ưu đãi cho đơn hàng số lượng lớn.</p>
            </div>

            <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-lg border border-emerald-100 p-4">
                <b className="flex items-center gap-2"><Store size={16} /> Nhà cung cấp</b>
                <p className="mt-1 text-slate-600">{product.farm}</p>
              </div>
              <div className="rounded-lg border border-emerald-100 p-4">
                <b className="flex items-center gap-2"><Truck size={16} /> Giao hàng</b>
                <p className="mt-1 text-slate-600">Tracking realtime, dự kiến 2-6 giờ nội thành.</p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <span className="text-sm font-black">Số lượng</span>
              <div className="flex items-center rounded-full border border-emerald-100 bg-white">
                <button className="grid h-10 w-10 place-items-center" aria-label="Giảm"><Minus size={16} /></button>
                <span className="w-10 text-center font-black">1</span>
                <button className="grid h-10 w-10 place-items-center" aria-label="Tăng"><Plus size={16} /></button>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <button className="inline-flex items-center justify-center gap-2 rounded-full border border-leaf px-5 py-3 font-black text-leaf">
                <MessageCircle size={18} /> Chat
              </button>
              <AddToCartButton productId={product.id} />
              <button className="rounded-full bg-citrus px-5 py-3 font-black text-white shadow-soft">Mua ngay</button>
            </div>
          </aside>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-10 lg:grid-cols-[1fr_.55fr] lg:px-6">
        <div className="rounded-lg bg-white p-5 shadow-sm md:p-6">
          <h2 className="text-2xl font-black">Mô tả sản phẩm</h2>
          <p className="mt-3 leading-7 text-slate-600">
            {product.name} được thu hoạch và đóng gói trong ngày, phù hợp cho bữa ăn gia đình, nhà hàng và đơn hàng B2B. Sản phẩm có thông tin xuất xứ rõ ràng, quy trình bảo quản lạnh và đối tác giao hàng theo dõi được trạng thái.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              ["Xuất xứ", product.province],
              ["Khối lượng", product.unit],
              ["Chứng nhận", product.badge],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-field p-4">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">{label}</span>
                <b className="mt-1 block">{value}</b>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg bg-white p-5 shadow-sm md:p-6">
          <h2 className="text-2xl font-black">Đánh giá</h2>
          <div className="mt-4 rounded-lg bg-amber-50 p-4">
            <div className="font-black text-amber-600">★★★★★ {product.rating}/5</div>
            <p className="mt-2 text-sm leading-6 text-slate-600">Sản phẩm tươi, giao nhanh, đóng gói sạch. Phù hợp mua lặp lại hằng tuần.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 lg:px-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-citrus">Gợi ý thêm</p>
            <h2 className="mt-2 text-2xl font-black">Sản phẩm liên quan</h2>
          </div>
          <Link href="/#products" className="text-sm font-black text-leafDark">Xem tất cả</Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
          {related.map((item) => (
            <Link key={item.id} href={`/products/${item.id}`} className="overflow-hidden rounded-lg border border-emerald-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-soft">
              <img className="aspect-[4/3] w-full object-cover" src={item.image} alt={item.name} />
              <div className="p-4">
                <b className="line-clamp-2">{item.name}</b>
                <div className="mt-2 text-sm text-slate-500">{item.province}</div>
                <div className="mt-2 font-black text-leafDark">{formatCurrency(item.price)}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
