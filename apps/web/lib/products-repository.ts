import { Collection } from "mongodb";
import { products } from "@/lib/data";
import { getMongoDb } from "@/lib/mongodb";
import { MarketplaceProduct, ProductStatus } from "@/lib/product-types";

const COLLECTION = "products";

export function makeProductId(name: string) {
  const slug = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return `${slug || "product"}-${Date.now().toString(36)}`;
}

export function seedProducts(): MarketplaceProduct[] {
  return products.map((product) => ({
    ...product,
    status: "active" as const,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));
}

function toProduct(document: MarketplaceProduct & { _id?: unknown }) {
  const { _id, ...product } = document;
  return product;
}

function normalizeProduct(input: Partial<MarketplaceProduct>, existing?: MarketplaceProduct): MarketplaceProduct {
  const now = new Date().toISOString();
  const name = String(input.name || existing?.name || "San pham moi").trim();

  return {
    id: existing?.id || input.id || makeProductId(name),
    name,
    category: String(input.category || existing?.category || "Rau"),
    province: String(input.province || existing?.province || ""),
    price: Number(input.price ?? existing?.price ?? 0),
    oldPrice: input.oldPrice ? Number(input.oldPrice) : existing?.oldPrice,
    unit: String(input.unit || existing?.unit || "1kg"),
    rating: Number(input.rating ?? existing?.rating ?? 5),
    sold: Number(input.sold ?? existing?.sold ?? 0),
    image:
      String(input.image || existing?.image || "") ||
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80",
    farm: String(input.farm || existing?.farm || ""),
    badge: String(input.badge || existing?.badge || "VietGAP"),
    stock: Number(input.stock ?? existing?.stock ?? 0),
    status: (input.status || existing?.status || "active") as ProductStatus,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
}

async function getCollection(): Promise<Collection<MarketplaceProduct>> {
  const db = await getMongoDb();
  const collection = db.collection<MarketplaceProduct>(COLLECTION);
  await collection.createIndex({ id: 1 }, { unique: true });
  await collection.createIndex({ name: "text", farm: "text", province: "text", category: "text" });
  return collection;
}

export async function ensureSeededProducts() {
  const collection = await getCollection();
  const count = await collection.countDocuments();

  if (count === 0) {
    await collection.insertMany(seedProducts());
  }

  return collection;
}

export async function listProducts() {
  const collection = await ensureSeededProducts();
  const docs = await collection.find({}).sort({ updatedAt: -1 }).toArray();
  return docs.map(toProduct);
}

export async function getProduct(id: string) {
  const collection = await ensureSeededProducts();
  const doc = await collection.findOne({ id });
  return doc ? toProduct(doc) : null;
}

export async function createProduct(input: Partial<MarketplaceProduct>) {
  const collection = await ensureSeededProducts();
  const product = normalizeProduct(input);
  await collection.insertOne(product);
  return product;
}

export async function updateProduct(id: string, input: Partial<MarketplaceProduct>) {
  const collection = await ensureSeededProducts();
  const existing = await collection.findOne({ id });

  if (!existing) {
    return null;
  }

  const product = normalizeProduct(input, toProduct(existing));
  await collection.updateOne({ id }, { $set: product });
  return product;
}

export async function deleteProduct(id: string) {
  const collection = await ensureSeededProducts();
  const result = await collection.deleteOne({ id });
  return result.deletedCount > 0;
}

export async function resetProducts() {
  const collection = await getCollection();
  await collection.deleteMany({});
  const seeded = seedProducts();
  await collection.insertMany(seeded);
  return seeded;
}
