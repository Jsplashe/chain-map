#!/usr/bin/env node
/**
 * Run all migrations in supabase/migrations against your Supabase database.
 * Migrations are discovered by listing .sql files, sorted by filename, and executed in order.
 * Requires SUPABASE_DB_URL or DATABASE_URL in .env.local (from Supabase Dashboard → Project Settings → Database → Connection string → URI).
 * Usage: npm run db:migrate
 */

import { readdirSync, readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import pg from "pg";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const migrationsDir = join(root, "supabase/migrations");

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

// Discover all .sql files and sort by filename (timestamp prefix gives correct order)
let files;
try {
  files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
} catch (e) {
  console.error("Migrations directory not found:", migrationsDir);
  process.exit(1);
}

if (files.length === 0) {
  console.log("No migration files in supabase/migrations.");
  process.exit(0);
}

const client = new pg.Client({ connectionString: dbUrl });
try {
  await client.connect();

  for (const file of files) {
    const path = join(migrationsDir, file);
    const sql = readFileSync(path, "utf8");
    await client.query(sql);
    console.log("Applied:", file);
  }

  console.log(`Migration completed. Applied ${files.length} migration(s): ${files.join(", ")}`);
} catch (e) {
  console.error("Migration failed:", e.message);
  process.exit(1);
} finally {
  await client.end();
}
