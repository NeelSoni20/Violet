import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Product from "../src/models/Product";
import User from "../src/models/User";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const rawVal = trimmed.slice(eqIdx + 1).trim();
    const value = rawVal.replace(/^["']|["']$/g, "");
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

async function seed() {
  loadEnvLocal();

  const uri = (
    process.env.MONGODB_URI ||
    process.env.DB_URL ||
    process.env.DB_url
  )?.trim();
  if (!uri || uri === "db_url") {
    throw new Error(
      "Missing valid MONGODB_URI or DB_URL in environment or .env.local",
    );
  }
  if (uri.includes("<db_password>") || uri.includes("<password>")) {
    throw new Error(
      "Replace <db_password> in .env.local with your actual MongoDB Atlas password before running seed.",
    );
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const productFilePath = path.join(process.cwd(), "product.json");
  if (fs.existsSync(productFilePath)) {
    const products = JSON.parse(
      fs.readFileSync(productFilePath, "utf-8"),
    ) as Array<Record<string, unknown>>;

    for (const item of products) {
      const slug = String(
        item.slug ||
          String(item.name)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-"),
      );
      await Product.findOneAndUpdate(
        { slug },
        {
          $set: {
            id: typeof item.id === "number" ? item.id : undefined,
            name: item.name,
            slug,
            description: item.description ?? "",
            price: Number(item.price ?? 0),
            stock: Number(item.stock ?? 0),
            category: String(item.category ?? "general").toLowerCase(),
            subcategory: String(item.subcategory ?? "").toLowerCase(),
            brand: item.brand ?? "",
            image: item.image ?? "/globe.svg",
            variants: Array.isArray(item.variants)
              ? item.variants.map((v) => String(v))
              : [],
            rating: Number(item.rating ?? 0),
            reviewCount: Number(item.reviewCount ?? 0),
            isFeatured: Boolean(item.isFeatured),
            isActive: item.isActive !== undefined ? Boolean(item.isActive) : true,
          },
        },
        { upsert: true, returnDocument: "after" },
      );
    }
    console.log(`Seeded ${products.length} products from product.json`);
  } else {
    console.warn("product.json not found at project root; skipping products");
  }

  const adminEmail = (
    process.env.SEED_ADMIN_EMAIL || "admin@example.com"
  ).toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "AdminPassword123!";
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  await User.findOneAndUpdate(
    { email: adminEmail },
    {
      $set: {
        name: "Store Admin",
        username: "admin",
        email: adminEmail,
        password: hashedPassword,
        role: "ADMIN",
      },
    },
    { upsert: true, returnDocument: "after" },
  );

  console.log(`Seeded admin user: ${adminEmail}`);
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
