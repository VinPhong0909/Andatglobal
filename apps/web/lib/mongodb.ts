import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "andatglobal";

type MongoGlobal = typeof globalThis & {
  _andatMongoClientPromise?: Promise<MongoClient>;
};

export async function getMongoClient() {
  if (!uri) {
    throw new Error("Missing MONGODB_URI. Add it to apps/web/.env.local.");
  }

  const globalForMongo = globalThis as MongoGlobal;

  if (!globalForMongo._andatMongoClientPromise) {
    const client = new MongoClient(uri);
    globalForMongo._andatMongoClientPromise = client.connect();
  }

  return globalForMongo._andatMongoClientPromise;
}

export async function getMongoDb() {
  const client = await getMongoClient();
  return client.db(dbName);
}
