import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set");

// Cache on globalThis in production too: Vercel reuses warm serverless instances,
// so a module-scoped client gets recreated with a closed topology after each invocation.
const globalForMongo = globalThis as unknown as { _mongoClient?: MongoClient };

export const mongoClient =
  globalForMongo._mongoClient ??
  (globalForMongo._mongoClient = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5_000,
    maxIdleTimeMS: 30_000,
    retryWrites: true,
    w: "majority",
  }));

// Database name comes from the URI (mealio)
export const db = mongoClient.db();