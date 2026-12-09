import mongoose from "mongoose";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.mongooseCache = cached;

export function getMongoUri(): string | undefined {
  const raw =
    process.env.MONGODB_URI || process.env.DB_URL || process.env.DB_url;
  const uri = raw?.trim();
  if (
    !uri ||
    uri === "db_url" ||
    uri.includes("<db_password>") ||
    uri.includes("<password>")
  ) {
    return undefined;
  }
  return uri;
}

export function hasValidMongoUri(): boolean {
  const uri = getMongoUri();
  return Boolean(
    uri && (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://")),
  );
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  const raw =
    process.env.MONGODB_URI || process.env.DB_URL || process.env.DB_url;
  if (raw && (raw.includes("<db_password>") || raw.includes("<password>"))) {
    throw new Error(
      "Replace <db_password> in .env.local with your actual MongoDB Atlas password.",
    );
  }

  const uri = getMongoUri();
  if (!uri) {
    throw new Error(
      "Missing database connection string. Set MONGODB_URI or DB_URL in .env.local.",
    );
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
      serverSelectionTimeoutMS:
        process.env.NEXT_PHASE === "phase-production-build" ? 4000 : 10000,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}
