import {
  BadgeCheck,
  BarChart3,
  Bell,
  Bike,
  ChevronRight,
  Clock3,
  Heart,
  Leaf,
  MapPin,
  Menu,
  MessageCircle,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Store,
  Truck,
  UserRound,
  WalletCards,
} from "lucide-react";
import Link from "next/link";
import { CartCount } from "@/components/CartCount";
import { dashboardStats } from "@/lib/data";
import { listCategories } from "@/lib/categories-repository";
import { listProducts } from "@/lib/products-repository";
import { MarketplaceProduct } from "@/lib/product-types";

export const dynamic = "force-dynamic";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);

const categoryStyles = [
  "bg-emerald-50 text-emerald-700",
  "bg-orange-50 text-orange-700",
  "bg-lime-50 text-lime-700",
  "bg-sky-50 text-sky-700",
  "bg-amber-50 text-amber-700",
  "bg-teal-50 text-teal-700",
];

function SectionTitle({
  eyebrow,
  title,
  desc,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
}) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-citrus">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-black leading-tight text-ink sm:text-3xl">{title}</h2>
        {desc ? <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{desc}</p> : null}
      </div>
      <a className="inline-flex items-center gap-1 text-sm font-bold text-leafDark" href="#products">
        Xem tất cả <ChevronRight size={16} />
      </a>
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100/80 bg-white/88 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 lg:px-6">
        <button
          className="grid h-10 w-10 place-items-center rounded-full border border-emerald-100 bg-white lg:hidden"
          aria-label="Menu"
        >
          <Menu size={20} />
        </button>
        <a href="#home" className="flex min-w-fit items-center gap-2">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-leaf text-white shadow-soft">
            <Leaf size={22} />
          </span>
          <span className="hidden leading-tight sm:block">
            <b className="block text-lg text-leafDark">Andat Global</b>
            <span className="text-xs font-semibold text-slate-500">Chợ nông sản sạch</span>
          </span>
        </a>
        <div className="hidden flex-1 items-center rounded-full border border-emerald-100 bg-field px-4 py-2.5 md:flex">
          <Search className="text-leaf" size={18} />
          <input
            className="w-full bg-transparent px-3 text-sm outline-none"
            placeholder="Tìm rau hữu cơ, gạo ST25, xoài cát, hải sản tươi..."
          />
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-leafDark">TP.HCM</span>
        </div>
        <nav className="ml-auto hidden items-center gap-6 text-sm font-bold text-slate-700 lg:flex">
          <a className="hover:text-leafDark" href="#products">Sản phẩm</a>
          <a className="hover:text-leafDark" href="#farms">Trang trại</a>
          <a className="hover:text-leafDark" href="#seller">Người bán</a>
          <a className="hover:text-leafDark" href="#news">Tin tức</a>
        </nav>
        <button className="grid h-10 w-10 place-items-center rounded-full border border-emerald-100 bg-white" aria-label="Thông báo">
          <Bell size={19} />
        </button>
        <Link href="/cart" className="relative grid h-10 w-10 place-items-center rounded-full bg-citrus text-white shadow-soft" aria-label="Giỏ hàng">
          <ShoppingCart size={19} />
          <CartCount />
        </Link>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <div className="flex items-center rounded-full border border-emerald-100 bg-field px-4 py-2.5">
          <Search className="text-leaf" size={18} />
          <input className="w-full bg-transparent px-3 text-sm outline-none" placeholder="Tìm nông sản sạch..." />
        </div>
      </div>
    </header>
  );
}

function Hero({ products }: { products: MarketplaceProduct[] }) {
  return (
    <section id="home" className="relative overflow-hidden bg-emerald-950">
      <img
        className="absolute inset-0 h-full w-full object-cover"
        src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1800&q=85"
        alt="Cánh đồng nông sản sạch"
      />
      <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(5,46,22,.90),rgba(15,122,53,.64),rgba(255,255,255,.06))]" />
      <div className="relative mx-auto grid min-h-[520px] max-w-7xl items-end gap-6 px-4 pb-7 pt-10 sm:min-h-[620px] lg:grid-cols-[1.05fr_.95fr] lg:px-6 lg:pb-14">
        <div className="pb-4 text-white">
          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/14 px-3 py-2 text-xs font-semibold backdrop-blur sm:px-4 sm:text-sm">
            <Sparkles size={16} /> Từ nông trại Việt đến bàn ăn mỗi ngày
          </div>
          <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight sm:text-5xl lg:text-6xl">
            Mua nông sản sạch, rõ nguồn gốc, giao nhanh trong ngày
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-50 sm:mt-5 sm:text-lg sm:leading-8">
            Kết nối trực tiếp nông dân, hợp tác xã và trang trại uy tín với gia đình, nhà hàng, khách sạn và siêu thị trên một nền tảng hiện đại.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href="#products" className="inline-flex items-center justify-center gap-2 rounded-full bg-citrus px-6 py-3.5 font-black text-white shadow-soft">
              Mua nông sản ngay <ChevronRight size={18} />
            </a>
            <a href="#seller" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 font-black text-leafDark">
              Mở gian hàng
            </a>
          </div>
          <div className="mt-7 grid max-w-2xl grid-cols-3 gap-2 sm:gap-3">
            {[
              ["2h", "giao nội thành"],
              ["680+", "trang trại"],
              ["4.9/5", "đánh giá"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-lg border border-white/15 bg-white/12 p-3 backdrop-blur sm:p-4">
                <b className="block text-xl sm:text-2xl">{value}</b>
                <span className="text-xs font-semibold text-emerald-50">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-lg border border-white/40 p-4 shadow-soft sm:p-5">
          <div className="rounded-lg bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-leafDark">
                <Search size={22} />
              </div>
              <div>
                <b className="text-lg text-ink">Tìm nông sản gần bạn</b>
                <p className="text-sm text-slate-500">Lọc theo giá, địa phương, chứng nhận</p>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
              <input
                className="rounded-full border border-emerald-100 bg-field px-5 py-3 text-sm outline-none focus:border-leaf"
                placeholder="Ví dụ: rau cải Đà Lạt, tôm Cà Mau..."
              />
              <button className="rounded-full bg-leaf px-6 py-3 font-black text-white">Tìm kiếm</button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {["VietGAP", "Hữu cơ", "Giao 2h", "Giá tốt", "Theo mùa"].map((tag) => (
                <span key={tag} className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-leafDark">{tag}</span>
              ))}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {products.slice(1, 3).map((product) => (
              <div key={product.id} className="rounded-lg bg-white p-3 shadow-sm">
                <img className="aspect-[4/3] w-full rounded-md object-cover" src={product.image} alt={product.name} />
                <b className="mt-2 block line-clamp-2 text-sm">{product.name}</b>
                <span className="text-sm font-black text-leafDark">{formatCurrency(product.price)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CategoryStrip({ categories }: { categories: string[] }) {
  return (
    <section className="relative z-10 -mt-6 mx-auto max-w-7xl px-4 lg:px-6">
      <div className="rounded-lg border border-emerald-100 bg-white p-3 shadow-soft">
        <div className="no-scrollbar flex gap-3 overflow-x-auto">
          {categories.map((item, index) => (
            <button
              key={item}
              className="flex min-w-[112px] flex-col items-center gap-2 rounded-lg border border-transparent px-4 py-3 text-sm font-black text-slate-700 transition hover:border-leaf hover:bg-emerald-50"
            >
              <span className={`grid h-10 w-10 place-items-center rounded-2xl ${categoryStyles[index % categoryStyles.length]}`}>
                <Leaf size={18} />
              </span>
              {item}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureBand() {
  const items = [
    { icon: Truck, title: "Giao nhanh theo khu vực", desc: "Tracking realtime, ETA rõ ràng, thông báo liên tục." },
    { icon: ShieldCheck, title: "Nguồn gốc minh bạch", desc: "Hồ sơ trang trại, chứng nhận, vùng trồng và lô hàng." },
    { icon: WalletCards, title: "Thanh toán linh hoạt", desc: "COD, VNPay, MoMo, ZaloPay và chuyển khoản." },
    { icon: BarChart3, title: "AI dự báo tồn kho", desc: "Gợi ý nhập hàng, giá bán và nhu cầu theo mùa vụ." },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
      <div className="grid gap-4 md:grid-cols-4">
        {items.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-lg border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-leafDark">
              <Icon size={21} />
            </div>
            <h3 className="mt-4 font-black">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProductCard({ product }: { product: MarketplaceProduct }) {
  return (
    <article className="group overflow-hidden rounded-lg border border-emerald-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-soft">
      <div className="relative aspect-[4/3] overflow-hidden bg-emerald-50">
        <img className="h-full w-full object-cover transition duration-500 group-hover:scale-105" src={product.image} alt={product.name} />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/92 px-3 py-1 text-xs font-black text-leafDark shadow-sm">{product.badge}</span>
        <button className="grid h-9 w-9 place-items-center rounded-full bg-white/92 text-citrus shadow-sm" aria-label="Yêu thích">
            <Heart size={17} />
          </button>
        </div>
        <div className="absolute bottom-3 left-3 rounded-full bg-ink/72 px-3 py-1 text-xs font-bold text-white backdrop-blur">
          Tồn {product.stock}
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
            <Star size={14} fill="currentColor" /> {product.rating}
            <span className="font-semibold text-slate-400">Đã bán {product.sold}</span>
          </div>
          <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-black text-leafDark">{product.category}</span>
        </div>
        <h3 className="mt-3 min-h-[44px] font-black leading-snug text-ink">{product.name}</h3>
        <div className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-slate-500">
          <MapPin className="mt-0.5 shrink-0" size={14} /> {product.province} · {product.farm}
        </div>
        <div className="mt-4 flex items-end justify-between gap-2">
          <div>
            <div className="text-lg font-black text-leafDark">{formatCurrency(product.price)}</div>
            <div className="text-xs text-slate-400">
              /{product.unit} {product.oldPrice ? <span className="ml-1 line-through">{formatCurrency(product.oldPrice)}</span> : null}
            </div>
          </div>
          <button className="grid h-10 w-10 place-items-center rounded-full bg-citrus text-white shadow-sm" aria-label="Thêm vào giỏ">
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}

function ProductSections({ products }: { products: MarketplaceProduct[] }) {
  return (
    <section id="products" className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
      <SectionTitle
        eyebrow="Chợ nông sản hôm nay"
        title="Sản phẩm tươi ngon đang được đặt nhiều"
        desc="Lựa chọn nhanh theo mùa vụ, khu vực và chứng nhận chất lượng."
      />
      <div className="mt-5 flex gap-2 overflow-x-auto pb-1 text-sm font-bold">
        {["Phổ biến", "Flash sale", "Gần bạn", "Hữu cơ", "Giá tốt"].map((filter, index) => (
          <button
            key={filter}
            className={`min-w-fit rounded-full px-4 py-2.5 ${index === 0 ? "bg-leaf text-white" : "bg-white text-slate-700"}`}
          >
            {filter}
          </button>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {products.map((product) => (
          <Link key={product.id} href={`/products/${product.id}`} className="block">
            <ProductCard product={product} />
          </Link>
        ))}
      </div>
    </section>
  );
}

function FarmSpotlight() {
  return (
    <section id="farms" className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
      <div className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
          <img
            className="h-72 w-full object-cover lg:h-full"
            src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=85"
            alt="Trang trại rau hữu cơ"
          />
        </div>
        <div className="rounded-lg border border-emerald-100 bg-white p-6 shadow-sm md:p-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-citrus">Trang trại nổi bật</p>
          <h2 className="mt-2 text-3xl font-black">Trang trại Xanh Đà Lạt</h2>
          <p className="mt-3 leading-7 text-slate-600">
            Cung cấp rau hữu cơ, rau ăn lá và combo salad theo ngày. Mỗi lô hàng có mã truy xuất, lịch thu hoạch và chứng nhận VietGAP.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              [BadgeCheck, "VietGAP"],
              [Clock3, "Thu hoach 24h"],
              [Bike, "Giao lạnh"],
            ].map(([Icon, label]) => {
              const FarmIcon = Icon as typeof BadgeCheck;
              return (
                <div key={label as string} className="rounded-lg bg-field p-4">
                  <FarmIcon className="text-leafDark" size={20} />
                  <b className="mt-2 block text-sm">{label as string}</b>
                </div>
              );
            })}
          </div>
          <button className="mt-6 inline-flex items-center gap-2 rounded-full bg-leaf px-6 py-3 font-black text-white">
            Xem gian hàng <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}

function ProductDetailMock({ products }: { products: MarketplaceProduct[] }) {
  if (products.length === 0) return null;

  const product = products[0];
  return (
    <section className="bg-white py-12">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 lg:grid-cols-[1fr_1fr] lg:px-6">
        <div className="grid gap-3 sm:grid-cols-[88px_1fr]">
          <div className="hidden gap-3 sm:grid">
            {[product.image, products[1].image, products[4].image].map((src) => (
              <img key={src} className="h-20 w-20 rounded-lg border-2 border-emerald-50 object-cover" src={src} alt="Ảnh sản phẩm" />
            ))}
          </div>
          <div className="relative overflow-hidden rounded-lg">
            <img className="aspect-square w-full object-cover" src={product.image} alt={product.name} />
            <span className="absolute left-4 top-4 rounded-full bg-white/92 px-4 py-2 text-sm font-black text-leafDark shadow-sm">
              Truy xuất QR
            </span>
          </div>
        </div>
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-bold text-leafDark">
            <ShieldCheck size={16} /> Chứng nhận {product.badge}
          </div>
          <h2 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">{product.name}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <span className="font-bold text-amber-500">★★★★★</span>
            <span>{product.rating}/5</span>
            <span>Tồn kho {product.stock}</span>
            <span>Xuất xứ {product.province}</span>
          </div>
          <div className="mt-5 rounded-lg border border-emerald-100 bg-field p-5">
            <div className="text-3xl font-black text-leafDark">{formatCurrency(product.price)}</div>
            <div className="mt-1 text-sm text-slate-500">Giá ưu đãi cho đơn hàng từ 5kg. Hỗ trợ COD, VNPay, MoMo, ZaloPay.</div>
          </div>
          <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            {[
              ["Nhà cung cấp", product.farm],
              ["Thành phần", "100% rau tươi, không chất bảo quản"],
              ["Khối lượng", product.unit],
              ["Giao hàng", "Tracking realtime, dự kiến 2-6 giờ nội thành"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-emerald-100 p-4">
                <b>{label}</b>
                <p className="mt-1 text-slate-600">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex gap-3">
            <button className="flex flex-1 items-center justify-center gap-2 rounded-full border border-leaf px-5 py-3 font-black text-leaf">
              <MessageCircle size={18} /> Chat
            </button>
            <button className="flex flex-1 items-center justify-center gap-2 rounded-full bg-citrus px-5 py-3 font-black text-white shadow-soft">
              <ShoppingBag size={18} /> Mua ngay
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function CheckoutMock({ products }: { products: MarketplaceProduct[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
      <SectionTitle eyebrow="Checkout nhanh" title="Giỏ hàng, voucher và thanh toán trong một màn hình" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
        <div className="rounded-lg bg-white p-5 shadow-sm">
          {products.slice(0, 3).map((product) => (
            <div key={product.id} className="flex gap-3 border-b border-emerald-50 py-4 first:pt-0 last:border-0">
              <img className="h-20 w-20 rounded-lg object-cover" src={product.image} alt={product.name} />
              <div className="flex-1">
                <div className="font-black">{product.name}</div>
                <div className="mt-1 text-sm text-slate-500">{product.farm}</div>
                <div className="mt-2 font-black text-leafDark">{formatCurrency(product.price)}</div>
              </div>
              <div className="self-center rounded-full bg-field px-3 py-1 text-sm font-black">x1</div>
            </div>
          ))}
        </div>
        <aside className="rounded-lg border border-emerald-100 bg-white p-5 shadow-sm">
          <h3 className="text-xl font-black">Tóm tắt đơn hàng</h3>
          <div className="mt-4 rounded-lg bg-emerald-50 p-4 text-sm font-bold text-leafDark">
            Miễn phí giao hàng cho đơn từ 299.000đ trong bán kính 8km
          </div>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="flex justify-between"><span>Tạm tính</span><b>282.000đ</b></div>
            <div className="flex justify-between"><span>Voucher</span><b className="text-citrus">-32.000d</b></div>
            <div className="flex justify-between"><span>Giao hàng</span><b>25.000đ</b></div>
            <div className="flex justify-between border-t pt-3 text-lg text-ink"><span>Tổng</span><b>275.000đ</b></div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2 text-sm">
            {["COD", "VNPay", "MoMo", "ZaloPay"].map((pay) => (
              <button key={pay} className="rounded-lg border border-emerald-100 p-3 font-black hover:border-leaf hover:bg-emerald-50">{pay}</button>
            ))}
          </div>
          <button className="mt-5 w-full rounded-full bg-leaf px-5 py-3.5 font-black text-white shadow-soft">Đặt hàng</button>
        </aside>
      </div>
    </section>
  );
}

function DashboardMock() {
  return (
    <section id="seller" className="bg-[linear-gradient(135deg,#0f2f1d,#155e36)] py-12 text-white">
      <div className="mx-auto max-w-7xl px-4 lg:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-200">Người bán và quản trị</p>
            <h2 className="mt-2 text-3xl font-black">Bảng điều khiển vận hành marketplace</h2>
          </div>
          <button className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-black text-leafDark">
            <Store size={18} /> Vào bảng điều khiển
          </button>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {dashboardStats.map((stat) => (
            <div key={stat.label} className="rounded-lg border border-white/12 bg-white/10 p-5 backdrop-blur">
              <div className="text-sm text-emerald-100">{stat.label}</div>
              <div className="mt-2 text-2xl font-black">{stat.value}</div>
              <div className="mt-1 text-sm font-black text-orange-200">{stat.trend}</div>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.3fr_.7fr]">
          <div className="rounded-lg bg-white p-5 text-ink shadow-soft">
            <div className="flex items-center justify-between">
              <b>Doanh thu theo tháng</b>
              <span className="rounded-full bg-field px-3 py-1 text-sm font-bold text-slate-500">2026</span>
            </div>
            <div className="mt-6 flex h-52 items-end gap-3">
              {[48, 62, 55, 72, 88, 80, 96, 110, 102, 130, 124, 148].map((h, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-2">
                  <div className="w-full rounded-t bg-gradient-to-t from-leafDark to-leaf" style={{ height: `${h}px` }} />
                  <span className="text-xs text-slate-400">T{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
          <div id="admin" className="rounded-lg bg-white p-5 text-ink shadow-soft">
            <b>Đơn hàng theo trạng thái</b>
            <div className="mt-5 space-y-4">
              {["Chờ xác nhận", "Đang giao", "Đã giao", "Khiếu nại"].map((item, i) => (
                <div key={item}>
                  <div className="mb-1 flex justify-between text-sm"><span>{item}</span><b>{[32, 46, 78, 4][i]}%</b></div>
                  <div className="h-2 rounded-full bg-field">
                    <div className="h-2 rounded-full bg-citrus" style={{ width: `${[32, 46, 78, 4][i]}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function NewsSection() {
  return (
    <section id="news" className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
      <SectionTitle eyebrow="Cẩm nang mua sắm" title="Tin tức nông nghiệp và đánh giá khách hàng" />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          ["Mua rau Đà Lạt vào chính vụ", "Chọn rau giòn, bảo quản lâu và nhận biết lô hàng mới thu hoạch."],
          ["Cách bảo quản hải sản tươi", "Mẹo giữ nhiệt, đóng gói lạnh và theo dõi giao hàng."],
          ["Nhà hàng tin dùng nguồn cung sạch", "Quy trình đặt hàng B2B, hóa đơn và dự báo nhu cầu theo tuần."],
        ].map(([title, desc]) => (
          <article key={title} className="rounded-lg border border-emerald-100 bg-white p-5 shadow-sm">
            <h3 className="font-black">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p>
            <a className="mt-4 inline-flex items-center gap-1 text-sm font-black text-leafDark" href="#home">
              Đọc tiếp <ChevronRight size={15} />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const products = await listProducts();
  const categories = (await listCategories()).map((category) => category.name);

  return (
    <main>
      <Header />
      <Hero products={products} />
      <CategoryStrip categories={categories} />
      <FeatureBand />
      <ProductSections products={products} />
      <FarmSpotlight />
      <ProductDetailMock products={products} />
      <CheckoutMock products={products} />
      <NewsSection />
      <footer className="bg-white px-4 py-8 text-center text-sm font-semibold text-slate-500">
        Andat Global Marketplace © 2026 · Nông sản sạch Việt Nam
      </footer>
    </main>
  );
}
