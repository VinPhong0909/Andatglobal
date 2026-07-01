"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  Edit3,
  Eye,
  ImagePlus,
  Leaf,
  LogOut,
  PackageCheck,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { MarketplaceProduct } from "@/lib/product-types";
import type { ProductCategory } from "@/lib/categories-repository";

type AdminProduct = MarketplaceProduct;
type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "admin";
};

const maxImageSize = 900 * 1024;

const emptyForm: AdminProduct = {
  id: "",
  name: "",
  category: "Rau",
  province: "",
  price: 0,
  oldPrice: undefined,
  unit: "1kg",
  rating: 5,
  sold: 0,
  image: "",
  farm: "",
  badge: "VietGAP",
  stock: 0,
  status: "active",
};

const statusLabels: Record<NonNullable<AdminProduct["status"]>, string> = {
  active: "Đang bán",
  draft: "Bản nháp",
  hidden: "Đã ẩn",
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);

function defaultProductImage() {
  return "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80";
}

export default function AdminProductsPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [items, setItems] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AdminProduct>(emptyForm);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/admin/auth/me", { cache: "no-store" });
        const data = await response.json();

        if (!response.ok) {
          router.replace("/admin/login?redirect=/admin");
          return;
        }

        setAdmin(data.user);
        await Promise.all([loadProducts(), loadCategories()]);
      } catch {
        router.replace("/admin/login?redirect=/admin");
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuth();
  }, [router]);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  };

  const handleAuthError = (response: Response) => {
    if (response.status === 401) {
      router.replace("/admin/login?redirect=/admin");
      return true;
    }
    return false;
  };

  const loadProducts = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/products", { cache: "no-store" });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Không tải được sản phẩm từ MongoDB.");
      }

      setItems(data.products);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Không tải được sản phẩm từ MongoDB.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadCategories = async () => {
    const response = await fetch("/api/categories", { cache: "no-store" });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Không tải được danh mục.");
    }

    setCategories(data.categories);
    if (!form.category && data.categories[0]?.name) {
      setForm((current) => ({ ...current, category: data.categories[0].name }));
    }
  };

  const categoryNames = useMemo(() => categories.map((category) => category.name), [categories]);

  const filteredItems = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesKeyword =
        !keyword ||
        item.name.toLowerCase().includes(keyword) ||
        item.farm.toLowerCase().includes(keyword) ||
        item.province.toLowerCase().includes(keyword) ||
        item.category.toLowerCase().includes(keyword);
      const matchesStatus = status === "all" || item.status === status;
      return matchesKeyword && matchesStatus;
    });
  }, [items, query, status]);

  const stats = useMemo(() => {
    const totalValue = items.reduce((sum, item) => sum + item.price * item.stock, 0);
    return [
      { label: "Tổng sản phẩm", value: items.length.toString() },
      { label: "Đang bán", value: items.filter((item) => item.status === "active").length.toString() },
      { label: "Sắp hết hàng", value: items.filter((item) => item.stock <= 20).length.toString() },
      { label: "Giá trị kho", value: formatCurrency(totalValue) },
    ];
  }, [items]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm, category: categoryNames[0] || "Rau" });
    setIsFormOpen(true);
  };

  const openEditForm = (product: AdminProduct) => {
    setEditingId(product.id);
    setForm(product);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setIsFormOpen(false);
    setIsUploadingImage(false);
  };

  const handleImageFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Vui lòng chọn đúng file ảnh.");
      return;
    }

    if (file.size > maxImageSize) {
      setError("Ảnh tải lên tối đa 900KB để lưu ổn định trong MongoDB.");
      return;
    }

    setError("");
    setIsUploadingImage(true);

    const reader = new FileReader();
    reader.onload = () => {
      setForm((current) => ({ ...current, image: String(reader.result || "") }));
      setIsUploadingImage(false);
    };
    reader.onerror = () => {
      setError("Không đọc được ảnh. Vui lòng thử ảnh khác.");
      setIsUploadingImage(false);
    };
    reader.readAsDataURL(file);
  };

  const addCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName }),
      });
      const data = await response.json();

      if (handleAuthError(response)) return;
      if (!response.ok) {
        throw new Error(data.error || "Không thêm được danh mục.");
      }

      setCategories((current) => [...current, data.category].sort((a, b) => a.name.localeCompare(b.name, "vi")));
      setForm((current) => ({ ...current, category: data.category.name }));
      setNewCategoryName("");
      showNotice("Đã thêm danh mục mới.");
    } catch (categoryError) {
      setError(categoryError instanceof Error ? categoryError.message : "Không thêm được danh mục.");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const normalized: Partial<AdminProduct> = {
      ...form,
      price: Number(form.price) || 0,
      oldPrice: form.oldPrice ? Number(form.oldPrice) : undefined,
      rating: Number(form.rating) || 5,
      sold: Number(form.sold) || 0,
      stock: Number(form.stock) || 0,
      image: form.image || defaultProductImage(),
    };

    try {
      const response = await fetch(editingId ? `/api/products/${editingId}` : "/api/products", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(normalized),
      });
      const data = await response.json();

      if (handleAuthError(response)) return;
      if (!response.ok) {
        throw new Error(data.error || "Không lưu được sản phẩm vào MongoDB.");
      }

      if (editingId) {
        setItems(items.map((item) => (item.id === editingId ? data.product : item)));
        showNotice("Đã cập nhật sản phẩm trong MongoDB.");
      } else {
        setItems([data.product, ...items]);
        showNotice("Đã thêm sản phẩm mới vào MongoDB.");
      }

      setQuery("");
      setStatus("all");
      closeForm();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Không lưu được sản phẩm vào MongoDB.");
    }
  };

  const deleteProduct = async (productId: string) => {
    const product = items.find((item) => item.id === productId);
    if (!product) return;

    const confirmed = window.confirm(`Xóa sản phẩm "${product.name}"?`);
    if (!confirmed) return;

    setError("");

    try {
      const response = await fetch(`/api/products/${productId}`, { method: "DELETE" });
      const data = await response.json();

      if (handleAuthError(response)) return;
      if (!response.ok) {
        throw new Error(data.error || "Không xóa được sản phẩm trong MongoDB.");
      }

      setItems(items.filter((item) => item.id !== productId));
      showNotice("Đã xóa sản phẩm trong MongoDB.");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Không xóa được sản phẩm trong MongoDB.");
    }
  };

  const updateStatus = async (productId: string, nextStatus: AdminProduct["status"]) => {
    const existing = items.find((item) => item.id === productId);
    if (!existing) return;

    setItems(items.map((item) => (item.id === productId ? { ...item, status: nextStatus } : item)));
    setError("");

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...existing, status: nextStatus }),
      });
      const data = await response.json();

      if (handleAuthError(response)) return;
      if (!response.ok) {
        throw new Error(data.error || "Không cập nhật trạng thái trong MongoDB.");
      }

      setItems((currentItems) => currentItems.map((item) => (item.id === productId ? data.product : item)));
    } catch (statusError) {
      setItems(items);
      setError(statusError instanceof Error ? statusError.message : "Không cập nhật trạng thái trong MongoDB.");
    }
  };

  const resetSeedData = async () => {
    const confirmed = window.confirm("Khôi phục dữ liệu mẫu và xóa các thay đổi hiện tại?");
    if (!confirmed) return;
    setError("");

    try {
      const response = await fetch("/api/products/seed", { method: "POST" });
      const data = await response.json();

      if (handleAuthError(response)) return;
      if (!response.ok) {
        throw new Error(data.error || "Không khôi phục dữ liệu mẫu trong MongoDB.");
      }

      setItems(data.products);
      setQuery("");
      setStatus("all");
      showNotice("Đã khôi phục dữ liệu mẫu trong MongoDB.");
    } catch (seedError) {
      setError(seedError instanceof Error ? seedError.message : "Không khôi phục dữ liệu mẫu trong MongoDB.");
    }
  };

  const logout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.replace("/admin/login");
  };

  if (isCheckingAuth) {
    return (
      <main className="grid min-h-screen place-items-center bg-field px-4 text-center text-ink">
        <div>
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-leaf text-white shadow-soft">
            <Leaf size={24} />
          </div>
          <h1 className="mt-4 text-2xl font-black">Đang kiểm tra phiên đăng nhập</h1>
          <p className="mt-2 text-sm text-slate-600">Vui lòng chờ trong giây lát.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-field text-ink">
      <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <Link href="/" className="flex items-center gap-2 font-black text-leafDark">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-leaf text-white">
              <Leaf size={20} />
            </span>
            Quản trị Marketplace
          </Link>
          <div className="flex items-center gap-2">
            {admin ? (
              <span className="hidden rounded-full bg-emerald-50 px-4 py-2 text-xs font-black text-leafDark sm:inline-flex">
                {admin.name}
              </span>
            ) : null}
            <Link href="/" className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-4 py-2 text-sm font-black text-leafDark">
              <ArrowLeft size={16} /> Trang chủ
            </Link>
            <button className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-black text-white" onClick={logout} type="button">
              <LogOut size={16} /> Đăng xuất
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-citrus">Quản trị sản phẩm</p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">Admin quản lý nông sản</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Thêm, sửa, xóa, ẩn/hiện sản phẩm, cập nhật ảnh, danh mục, giá, tồn kho và thông tin nhà cung cấp.
            </p>
            {notice ? (
              <div className="mt-3 inline-flex rounded-full bg-emerald-50 px-4 py-2 text-sm font-black text-leafDark">
                {notice}
              </div>
            ) : null}
            {error ? (
              <div className="mt-3 max-w-2xl rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm font-bold leading-6 text-red-600">
                {error}
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-100 bg-white px-5 py-3 text-sm font-black text-leafDark"
              onClick={resetSeedData}
              type="button"
            >
              <PackageCheck size={17} /> Dữ liệu mẫu
            </button>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-full bg-leaf px-5 py-3 text-sm font-black text-white shadow-soft"
              onClick={openCreateForm}
              type="button"
            >
              <Plus size={18} /> Thêm sản phẩm
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-lg border border-emerald-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-slate-500">{stat.label}</span>
                <BarChart3 className="text-leafDark" size={18} />
              </div>
              <b className="mt-3 block text-2xl">{stat.value}</b>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="rounded-lg border border-emerald-100 bg-white p-4 shadow-sm">
            <div className="grid gap-3 lg:grid-cols-[1fr_220px]">
              <div className="flex items-center rounded-full border border-emerald-100 bg-field px-4 py-2.5">
                <Search className="text-leaf" size={18} />
                <input
                  className="w-full bg-transparent px-3 text-sm outline-none"
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Tìm theo tên sản phẩm, nhà cung cấp, địa phương..."
                  value={query}
                />
              </div>
              <select
                className="rounded-full border border-emerald-100 bg-field px-4 py-2.5 text-sm font-bold outline-none"
                onChange={(event) => setStatus(event.target.value)}
                value={status}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="active">Đang bán</option>
                <option value="draft">Bản nháp</option>
                <option value="hidden">Đã ẩn</option>
              </select>
            </div>

            <div className="mt-4">
              {isLoading ? (
                <div className="py-10 text-center text-sm font-bold text-slate-500">Đang tải sản phẩm từ MongoDB...</div>
              ) : null}

              {!isLoading && filteredItems.length > 0 ? (
                <div className="grid gap-3 lg:hidden">
                  {filteredItems.map((product) => (
                    <article key={product.id} className="rounded-lg border border-emerald-100 bg-white p-3 shadow-sm">
                      <div className="flex gap-3">
                        <img className="h-20 w-20 shrink-0 rounded-lg object-cover" src={product.image} alt={product.name} />
                        <div className="min-w-0 flex-1">
                          <div className="break-anywhere font-black leading-snug">{product.name}</div>
                          <div className="mt-1 text-xs font-bold text-slate-500">{product.category} · {product.province}</div>
                          <div className="mt-2 text-sm font-black text-leafDark">{formatCurrency(product.price)}</div>
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                        <div className="rounded-lg bg-field p-3">
                          <span className="block font-bold text-slate-500">Tồn kho</span>
                          <b>{product.stock} {product.unit}</b>
                        </div>
                        <div className="rounded-lg bg-field p-3">
                          <span className="block font-bold text-slate-500">Nhà cung cấp</span>
                          <b className="break-anywhere">{product.farm}</b>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <select
                          className="min-w-0 flex-1 rounded-full border border-emerald-100 bg-field px-3 py-2 text-xs font-black outline-none"
                          onChange={(event) => updateStatus(product.id, event.target.value as AdminProduct["status"])}
                          value={product.status}
                        >
                          {Object.entries(statusLabels).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                        <Link
                          className="grid h-9 w-9 place-items-center rounded-full border border-emerald-100 text-leafDark"
                          href={`/products/${product.id}`}
                          title="Xem"
                        >
                          <Eye size={16} />
                        </Link>
                        <button
                          className="grid h-9 w-9 place-items-center rounded-full border border-emerald-100 text-leafDark"
                          onClick={() => openEditForm(product)}
                          title="Sửa"
                          type="button"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          className="grid h-9 w-9 place-items-center rounded-full border border-red-100 text-red-500"
                          onClick={() => deleteProduct(product.id)}
                          title="Xóa"
                          type="button"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : null}

              <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[980px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-emerald-100 text-xs uppercase tracking-[0.12em] text-slate-500">
                    <th className="py-3 pr-4">Sản phẩm</th>
                    <th className="px-4 py-3">Danh mục</th>
                    <th className="px-4 py-3">Giá</th>
                    <th className="px-4 py-3">Tồn kho</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3">Nhà cung cấp</th>
                    <th className="py-3 pl-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {!isLoading &&
                    filteredItems.map((product) => (
                      <tr key={product.id} className="border-b border-emerald-50 last:border-0">
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-3">
                            <img className="h-14 w-14 rounded-lg object-cover" src={product.image} alt={product.name} />
                            <div>
                              <b className="block">{product.name}</b>
                              <span className="text-xs text-slate-500">{product.province} · {product.badge}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 font-bold">{product.category}</td>
                        <td className="px-4 py-4">
                          <b className="block text-leafDark">{formatCurrency(product.price)}</b>
                          {product.oldPrice ? <span className="text-xs text-slate-400 line-through">{formatCurrency(product.oldPrice)}</span> : null}
                        </td>
                        <td className="px-4 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-black ${product.stock <= 20 ? "bg-red-50 text-red-600" : "bg-emerald-50 text-leafDark"}`}>
                            {product.stock} {product.unit}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <select
                            className="rounded-full border border-emerald-100 bg-field px-3 py-2 text-xs font-black outline-none"
                            onChange={(event) => updateStatus(product.id, event.target.value as AdminProduct["status"])}
                            value={product.status}
                          >
                            {Object.entries(statusLabels).map(([value, label]) => (
                              <option key={value} value={value}>{label}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-4 text-slate-600">{product.farm}</td>
                        <td className="py-4 pl-4">
                          <div className="flex justify-end gap-2">
                            <Link
                              className="grid h-9 w-9 place-items-center rounded-full border border-emerald-100 text-leafDark"
                              href={`/products/${product.id}`}
                              title="Xem"
                            >
                              <Eye size={16} />
                            </Link>
                            <button
                              className="grid h-9 w-9 place-items-center rounded-full border border-emerald-100 text-leafDark"
                              onClick={() => openEditForm(product)}
                              title="Sửa"
                              type="button"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              className="grid h-9 w-9 place-items-center rounded-full border border-red-100 text-red-500"
                              onClick={() => deleteProduct(product.id)}
                              title="Xóa"
                              type="button"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              </div>
              {!isLoading && filteredItems.length === 0 ? (
                <div className="py-10 text-center text-sm font-bold text-slate-500">
                  Không có sản phẩm phù hợp.
                  <button
                    className="ml-2 rounded-full bg-emerald-50 px-4 py-2 text-leafDark"
                    onClick={() => {
                      setQuery("");
                      setStatus("all");
                    }}
                    type="button"
                  >
                    Xóa bộ lọc
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          <aside className="rounded-lg border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-citrus">Danh mục</p>
                <h2 className="mt-1 text-xl font-black">Quản lý danh mục</h2>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-leafDark">{categories.length}</span>
            </div>
            <form className="mt-4 flex gap-2" onSubmit={addCategory}>
              <input
                className="min-w-0 flex-1 rounded-full border border-emerald-100 bg-field px-4 py-2.5 text-sm outline-none focus:border-leaf"
                onChange={(event) => setNewCategoryName(event.target.value)}
                placeholder="Ví dụ: Nấm sạch"
                value={newCategoryName}
              />
              <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-leaf text-white" type="submit" title="Thêm danh mục">
                <Plus size={18} />
              </button>
            </form>
            <div className="mt-4 flex flex-wrap gap-2">
              {categoryNames.map((category) => (
                <button
                  className="rounded-full border border-emerald-100 bg-field px-3 py-1.5 text-xs font-black text-slate-700 hover:border-leaf hover:bg-emerald-50"
                  key={category}
                  onClick={() => {
                    setStatus("all");
                    setQuery(category);
                  }}
                  type="button"
                >
                  {category}
                </button>
              ))}
            </div>
          </aside>
        </div>
      </section>

      {isFormOpen ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/50 p-4 backdrop-blur-sm">
          <form className="mx-auto my-6 max-w-4xl rounded-lg bg-white p-5 shadow-soft md:p-6" onSubmit={handleSubmit}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-citrus">{editingId ? "Cập nhật" : "Tạo mới"}</p>
                <h2 className="mt-1 text-2xl font-black">{editingId ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h2>
              </div>
              <button className="grid h-10 w-10 place-items-center rounded-full border border-emerald-100" onClick={closeForm} type="button">
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[260px_1fr]">
              <div>
                <div className="overflow-hidden rounded-lg border border-emerald-100 bg-field">
                  {form.image ? (
                    <img className="aspect-square w-full object-cover" src={form.image} alt="Ảnh sản phẩm" />
                  ) : (
                    <div className="grid aspect-square place-items-center text-center text-sm font-bold text-slate-500">
                      <ImagePlus className="mx-auto mb-2 text-leaf" size={30} />
                      Chưa có ảnh
                    </div>
                  )}
                </div>
                <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-full border border-emerald-100 bg-white px-4 py-3 text-sm font-black text-leafDark hover:bg-emerald-50">
                  <Upload size={17} />
                  {isUploadingImage ? "Đang đọc ảnh..." : "Tải ảnh từ máy"}
                  <input accept="image/*" className="hidden" type="file" onChange={handleImageFile} />
                </label>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Ảnh sẽ được lưu trực tiếp vào MongoDB dưới dạng base64. Nên dùng ảnh nhỏ hơn 900KB.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="grid gap-2 text-sm font-bold">
                  Tên sản phẩm
                  <input className="rounded-lg border border-emerald-100 px-4 py-3 font-normal outline-none focus:border-leaf" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                </label>
                <label className="grid gap-2 text-sm font-bold">
                  Danh mục
                  <select className="rounded-lg border border-emerald-100 px-4 py-3 font-normal outline-none focus:border-leaf" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                    {categoryNames.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-bold">
                  Giá bán
                  <input className="rounded-lg border border-emerald-100 px-4 py-3 font-normal outline-none focus:border-leaf" min={0} required type="number" value={form.price} onChange={(event) => setForm({ ...form, price: Number(event.target.value) })} />
                </label>
                <label className="grid gap-2 text-sm font-bold">
                  Giá gốc/giá so sánh
                  <input className="rounded-lg border border-emerald-100 px-4 py-3 font-normal outline-none focus:border-leaf" min={0} type="number" value={form.oldPrice ?? ""} onChange={(event) => setForm({ ...form, oldPrice: event.target.value ? Number(event.target.value) : undefined })} />
                </label>
                <label className="grid gap-2 text-sm font-bold">
                  Tồn kho
                  <input className="rounded-lg border border-emerald-100 px-4 py-3 font-normal outline-none focus:border-leaf" min={0} required type="number" value={form.stock} onChange={(event) => setForm({ ...form, stock: Number(event.target.value) })} />
                </label>
                <label className="grid gap-2 text-sm font-bold">
                  Đơn vị
                  <input className="rounded-lg border border-emerald-100 px-4 py-3 font-normal outline-none focus:border-leaf" required value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} />
                </label>
                <label className="grid gap-2 text-sm font-bold">
                  Tỉnh/thành xuất xứ
                  <input className="rounded-lg border border-emerald-100 px-4 py-3 font-normal outline-none focus:border-leaf" required value={form.province} onChange={(event) => setForm({ ...form, province: event.target.value })} />
                </label>
                <label className="grid gap-2 text-sm font-bold">
                  Nhà cung cấp
                  <input className="rounded-lg border border-emerald-100 px-4 py-3 font-normal outline-none focus:border-leaf" required value={form.farm} onChange={(event) => setForm({ ...form, farm: event.target.value })} />
                </label>
                <label className="grid gap-2 text-sm font-bold">
                  Chứng nhận/nhãn
                  <input className="rounded-lg border border-emerald-100 px-4 py-3 font-normal outline-none focus:border-leaf" value={form.badge} onChange={(event) => setForm({ ...form, badge: event.target.value })} />
                </label>
                <label className="grid gap-2 text-sm font-bold">
                  Trạng thái
                  <select className="rounded-lg border border-emerald-100 px-4 py-3 font-normal outline-none focus:border-leaf" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as AdminProduct["status"] })}>
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-bold md:col-span-2">
                  URL ảnh hoặc dữ liệu ảnh
                  <input className="rounded-lg border border-emerald-100 px-4 py-3 font-normal outline-none focus:border-leaf" placeholder="https://... hoặc tải ảnh từ máy" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} />
                </label>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button className="rounded-full border border-emerald-100 px-6 py-3 font-black text-leafDark" onClick={closeForm} type="button">Hủy</button>
              <button className="rounded-full bg-leaf px-6 py-3 font-black text-white shadow-soft" type="submit">
                {editingId ? "Lưu thay đổi" : "Thêm sản phẩm"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </main>
  );
}
