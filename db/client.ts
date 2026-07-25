import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "@/db/schema";

export function getDb() {
  // Runtime queries use the pooled connection — serverless invocations open many
  // short-lived connections, and the pooler keeps us under Postgres's connection limit.
  const databaseUrl = process.env.DATABASE_URL_POOLED;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL_POOLED is required to save contact submissions.");
  }

  const sql = neon(databaseUrl);

  return drizzle(sql, { schema });
};