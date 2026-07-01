export type Product = {
  id: string;
  name: string;
  category: string;
  province: string;
  price: number;
  oldPrice?: number;
  unit: string;
  rating: number;
  sold: number;
  image: string;
  farm: string;
  badge: string;
  stock: number;
};

export const categories = [
  "Rau", "Cu", "Qua", "Trai cay", "Gao", "Hai san", "Thit", "Gi? vi", "Trung", "Dac san", "Huu co",
];

export const products: Product[] = [
  { id: "p1", name: "Rau cai huu co Da Lat", category: "Rau", province: "Lam Dong", price: 28000, oldPrice: 35000, unit: "500g", rating: 4.9, sold: 1320, image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80", farm: "Trang trai Xanh Da Lat", badge: "VietGAP", stock: 260 },
  { id: "p2", name: "X?ai cat Hoa Loc", category: "Trai cay", province: "Tien Gi?ng", price: 69000, oldPrice: 82000, unit: "1kg", rating: 4.8, sold: 980, image: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=80", farm: "HTX Mekong Fresh", badge: "Theo mua", stock: 120 },
  { id: "p3", name: "Gao ST25 tui 5kg", category: "Gao", province: "Soc Trang", price: 185000, unit: "5kg", rating: 4.9, sold: 2140, image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80", farm: "Lua Viet Premium", badge: "Ban chay", stock: 420 },
  { id: "p4", name: "Tom su tuoi size 30", category: "Hai san", province: "Ca Mau", price: 219000, oldPrice: 245000, unit: "1kg", rating: 4.7, sold: 640, image: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=900&q=80", farm: "Bien Sach Ca Mau", badge: "Gi?o nhanh", stock: 75 },
  { id: "p5", name: "Trung ga tha vuon", category: "Trung", province: "Dong Nai", price: 42000, unit: "10 qua", rating: 4.8, sold: 1688, image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=900&q=80", farm: "Farm An Nhien", badge: "Moi ve", stock: 360 },
  { id: "p6", name: "Bo sap Dak Lak", category: "Trai cay", province: "Dak Lak", price: 76000, oldPrice: 90000, unit: "1kg", rating: 4.8, sold: 730, image: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=900&q=80", farm: "Cao Nguyen Farm", badge: "Flash sale", stock: 95 },
];

export const dashboardStats = [
  { label: "Doanh thu", value: "1.82 ty", trend: "+18%" },
  { label: "Don hang", value: "12,480", trend: "+11%" },
  { label: "Loi nhuan", value: "428 tr", trend: "+9%" },
  { label: "Nguoi dung", value: "268k", trend: "+24%" },
];
