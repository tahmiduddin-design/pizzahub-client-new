import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error(
    "Missing MONGODB_URI. Copy .env.example to .env.local and fill it in.",
  );
}

// Reusable singleton: one MongoClient for the whole process.
// In dev, Next.js hot-reloads modules, so cache it on globalThis to
// avoid opening a new client (and connection pool) on every reload.
// Never close this client per request — that causes MongoTopologyClosedError.
const globalForMongo = globalThis;

export const mongoClient =
  globalForMongo.__pizzahubMongoClient ?? new MongoClient(uri);

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__pizzahubMongoClient = mongoClient;
}

// `db(undefined)` falls back to the database named in MONGODB_URI.
export const db = mongoClient.db(process.env.MONGODB_DB_NAME || undefined);

export function getDb() {
  return db;
}
