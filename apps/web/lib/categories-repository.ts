import { Collection } from "mongodb";
import { categories as seedCategoryNames } from "@/lib/data";
import { getMongoDb } from "@/lib/mongodb";

const COLLECTION = "categories";

export type ProductCategory = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

const defaultCategoryNames = [
  "Rau",
  "Củ",
  "Quả",
  "Trái cây",
  "Gạo",
  "Hải sản",
  "Thịt",
  "Gia vị",
  "Trứng",
  "Đặc sản vùng miền",
  "Thực phẩm hữu cơ",
];

function makeCategoryId(name: string) {
  const slug = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return `${slug || "category"}-${Date.now().toString(36)}`;
}

function normalizeName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}

function seedCategories(): ProductCategory[] {
  const now = new Date().toISOString();
  const names = defaultCategoryNames.length > 0 ? defaultCategoryNames : seedCategoryNames;

  return names.map((name) => ({
    id: makeCategoryId(name),
    name,
    createdAt: now,
    updatedAt: now,
  }));
}

function toCategory(document: ProductCategory & { _id?: unknown }) {
  const { _id, ...category } = document;
  return category;
}

async function getCollection(): Promise<Collection<ProductCategory>> {
  const db = await getMongoDb();
  const collection = db.collection<ProductCategory>(COLLECTION);
  await collection.createIndex({ id: 1 }, { unique: true });
  await collection.createIndex({ name: 1 }, { unique: true });
  return collection;
}

export async function ensureSeededCategories() {
  const collection = await getCollection();
  const count = await collection.countDocuments();

  if (count === 0) {
    await collection.insertMany(seedCategories());
  }

  return collection;
}

export async function listCategories() {
  const collection = await ensureSeededCategories();
  const docs = await collection.find({}).sort({ name: 1 }).toArray();
  return docs.map(toCategory);
}

export async function createCategory(nameInput: string) {
  const name = normalizeName(nameInput);
  if (name.length < 2) {
    throw new Error("Tên danh mục phải có ít nhất 2 ký tự.");
  }

  const collection = await ensureSeededCategories();
  const existing = await collection.findOne({ name });
  if (existing) {
    throw new Error("Danh mục này đã tồn tại.");
  }

  const now = new Date().toISOString();
  const category: ProductCategory = {
    id: makeCategoryId(name),
    name,
    createdAt: now,
    updatedAt: now,
  };

  await collection.insertOne(category);
  return category;
}
