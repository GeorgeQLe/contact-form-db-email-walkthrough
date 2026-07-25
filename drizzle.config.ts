import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// drizzle-kit runs as a plain Node process and does NOT inherit Next.js's
// automatic .env.local loading, so load it explicitly before reading process.env.
config({ path: ".env.local" });

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    // Migrations use the direct/unpooled connection — DDL needs a stable session
    // that PgBouncer's transaction pooling can interfere with.
    url: process.env.DATABASE_URL_UNPOOLED!,
  },
});