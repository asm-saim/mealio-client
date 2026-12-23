import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set");

const globalForMongo = globalThis as unknown as { _mongoClient?: MongoClient };

export const mongoClient =
  globalForMongo._mongoClient ?? new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
if (process.env.NODE_ENV !== "production") globalForMongo._mongoClient = mongoClient;

// Database name comes from the URI (mealio)
export const db = mongoClient.db();

/**
 * Call before using the database. A failed first connection leaves the client closed;
 * connect() opens it again, and does nothing when it is already connected.
 */
export async function ensureMongo() {
  await mongoClient.connect();
}
