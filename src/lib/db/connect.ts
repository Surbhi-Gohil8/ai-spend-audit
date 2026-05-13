import mongoose from "mongoose";
import { env } from "@/lib/env";

declare global {
  var mongooseConn: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined;
}

const g = globalThis as typeof globalThis & {
  mongooseConn?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
};

const cached = g.mongooseConn ?? { conn: null, promise: null };
g.mongooseConn = cached;

export async function connectDb(): Promise<typeof mongoose> {
  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured");
  }
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(env.MONGODB_URI, {
      bufferCommands: false,
      maxPoolSize: 10,
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

export function isDbConfigured() {
  return Boolean(env.MONGODB_URI && env.MONGODB_URI.length > 0);
}
