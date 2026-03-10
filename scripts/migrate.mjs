#!/usr/bin/env node
/**
 * Run workspace foundation migration against your Supabase database.
 * Requires SUPABASE_DB_URL or DATABASE_URL in .env.local (from Supabase Dashboard → Project Settings → Database → Connection string → URI).
 * Usage: npm run db:migrate   (loads .env.local via dotenv)
 */

import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import pg from "pg";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

// Load .env.local so SUPABASE_DB_URL / DATABASE_URL are available
try {
  const envPath = join(root, ".env.local");
  const content = readFileSync(envPath, "utf8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const eq = trimmed.indexOf("=");
      if (eq > 0) {
        const key = trimmed.slice(0, eq).trim();
        const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
        if (!process.env[key]) process.env[key] = value;
      }
    }
  }
} catch (e) {
  // .env.local optional if vars set another way
}

const dbUrl = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;
if (!dbUrl || !dbUrl.startsWith("postgres")) {
  console.error("Missing SUPABASE_DB_URL or DATABASE_URL in .env.local");
  console.error("Get it from: Supabase Dashboard → Project Settings → Database → Connection string → URI");
  process.exit(1);
}

const migrationPath = join(root, "supabase/migrations/20250308000000_workspace_foundation.sql");
let sql;
try {
  sql = readFileSync(migrationPath, "utf8");
} catch (e) {
  console.error("Migration file not found:", migrationPath);
  process.exit(1);
}

const client = new pg.Client({ connectionString: dbUrl });
try {
  await client.connect();
  await client.query(sql);
  console.log("Migration completed. Tables: profiles, workspaces, workspace_members.");
} catch (e) {
  console.error("Migration failed:", e.message);
  process.exit(1);
} finally {
  await client.end();
}
