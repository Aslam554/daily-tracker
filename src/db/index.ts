import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { PGlite } from "@electric-sql/pglite";
import { neon } from "@neondatabase/serverless";
import { Pool } from "pg";
import { sql, eq } from "drizzle-orm";
import path from "path";
import os from "os";
import * as schema from "./schema";

const dbUrl = process.env.DATABASE_URL;
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

const globalForDb = globalThis as unknown as {
  db: any;
  pgliteClient: PGlite | undefined;
  pgPool: Pool | undefined;
};

function createDbInstance() {
  if (globalForDb.db) {
    return globalForDb.db;
  }

  if (dbUrl && (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://"))) {
    // For Neon Postgres or serverless environments, neon-http adapter is fast and socket-safe
    if (dbUrl.includes("neon.tech") || isServerless) {
      let cleanUrl = dbUrl;
      try {
        const u = new URL(dbUrl);
        u.searchParams.delete("channel_binding");
        u.hostname = u.hostname.replace("-pooler", "");
        cleanUrl = u.toString();
      } catch (e) {}

      const sqlClient = neon(cleanUrl);
      const dbInstance = drizzleNeon(sqlClient, { schema });
      if (process.env.NODE_ENV !== "production") globalForDb.db = dbInstance;
      return dbInstance;
    } else {
      const pool = new Pool({
        connectionString: dbUrl,
        max: isServerless ? 1 : 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000,
        ssl: dbUrl.includes("localhost") || dbUrl.includes("127.0.0.1") ? false : { rejectUnauthorized: false },
      });
      globalForDb.pgPool = pool;
      const dbInstance = drizzlePg(pool, { schema });
      if (process.env.NODE_ENV !== "production") globalForDb.db = dbInstance;
      return dbInstance;
    }
  } else {
    if (isServerless) {
      console.warn("⚠️ [WARNING] DATABASE_URL environment variable is missing on Vercel! Falling back to ephemeral PGlite. Data will NOT persist across page reloads until DATABASE_URL is set in Vercel Project Settings.");
    }
    // In Vercel serverless environment, current working directory is read-only.
    // Use os.tmpdir() when running on Vercel/serverless, or ./.pgdata locally.
    const pglitePath = dbUrl || (isServerless ? path.join(os.tmpdir(), ".pgdata") : path.resolve(process.cwd(), "./.pgdata"));
    const client = globalForDb.pgliteClient || new PGlite(pglitePath);
    globalForDb.pgliteClient = client;
    const dbInstance = drizzlePglite({ client, schema });
    if (process.env.NODE_ENV !== "production") globalForDb.db = dbInstance;
    return dbInstance;
  }
}

export const db = createDbInstance();

let tablesInitialized = false;
let initPromise: Promise<void> | null = null;

export async function ensureDbTables() {
  if (tablesInitialized) return;
  if (!initPromise) {
    initPromise = (async () => {
      try {
        // Fast single query check if tables already exist
        const existingCats = await db.select({ id: schema.categories.id }).from(schema.categories).limit(1);
        tablesInitialized = true;
        if (existingCats.length === 0) {
          await autoSeed();
        }
      } catch {
        // Tables don't exist yet - run DDL creation
        try {
          await db.execute(sql`
            CREATE TABLE IF NOT EXISTS days (
              id SERIAL PRIMARY KEY,
              day_number INTEGER NOT NULL UNIQUE,
              date DATE NOT NULL,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
              updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
            );
          `);

          await db.execute(sql`
            CREATE TABLE IF NOT EXISTS categories (
              id SERIAL PRIMARY KEY,
              name TEXT NOT NULL,
              slug TEXT NOT NULL UNIQUE,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
            );
          `);

          await db.execute(sql`
            CREATE TABLE IF NOT EXISTS roles (
              id SERIAL PRIMARY KEY,
              name TEXT NOT NULL,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
            );
          `);

          await db.execute(sql`
            CREATE TABLE IF NOT EXISTS tasks (
              id SERIAL PRIMARY KEY,
              day_id INTEGER NOT NULL REFERENCES days(id) ON DELETE CASCADE,
              category_id INTEGER NOT NULL REFERENCES categories(id),
              role_id INTEGER REFERENCES roles(id) ON DELETE SET NULL,
              title TEXT NOT NULL,
              task_number INTEGER,
              completed BOOLEAN DEFAULT FALSE NOT NULL,
              position INTEGER DEFAULT 0 NOT NULL,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
              updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
            );
          `);

          await db.execute(sql`
            CREATE TABLE IF NOT EXISTS notes (
              id SERIAL PRIMARY KEY,
              day_id INTEGER NOT NULL REFERENCES days(id) ON DELETE CASCADE,
              content TEXT NOT NULL,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
              updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
            );
          `);

          tablesInitialized = true;
          await autoSeed();
        } catch (createErr) {
          initPromise = null;
          console.error("Database table initialization error:", createErr);
        }
      }
    })();
  }
  return initPromise;
}

async function autoSeed() {
  const defaultCategories = [
    { name: "DSA", slug: "dsa" },
    { name: "Core", slug: "core" },
    { name: "Backend", slug: "backend" },
    { name: "GenAI", slug: "genai" },
    { name: "Project", slug: "project" },
    { name: "DBMS", slug: "dbms" },
    { name: "OS", slug: "os" },
    { name: "CN", slug: "cn" },
    { name: "System Design", slug: "system-design" },
    { name: "Aptitude", slug: "aptitude" },
    { name: "Other", slug: "other" },
  ];

  const categoryMap = new Map<string, number>();
  for (const cat of defaultCategories) {
    const existing = await db.select().from(schema.categories).where(eq(schema.categories.slug, cat.slug)).limit(1);
    if (existing.length > 0) {
      categoryMap.set(cat.name, existing[0].id);
    } else {
      const [inserted] = await db.insert(schema.categories).values(cat).returning();
      categoryMap.set(cat.name, inserted.id);
    }
  }

  const defaultRoles = [
    "Software Engineer",
    "Backend Developer",
    "Frontend Developer",
    "Full Stack Developer",
    "AI Engineer",
    "Data Engineer",
  ];

  const roleMap = new Map<string, number>();
  for (const roleName of defaultRoles) {
    const existing = await db.select().from(schema.roles).where(eq(schema.roles.name, roleName)).limit(1);
    if (existing.length > 0) {
      roleMap.set(roleName, existing[0].id);
    } else {
      const [inserted] = await db.insert(schema.roles).values({ name: roleName }).returning();
      roleMap.set(roleName, inserted.id);
    }
  }

  const sweRoleId = roleMap.get("Software Engineer");
  const backendRoleId = roleMap.get("Backend Developer");
  const aiRoleId = roleMap.get("AI Engineer");

  const existingDay51 = await db.select().from(schema.days).where(eq(schema.days.dayNumber, 51)).limit(1);
  if (existingDay51.length === 0) {
    const [day51] = await db.insert(schema.days).values({
      dayNumber: 51,
      date: "2026-08-06",
    }).returning();

    await db.insert(schema.tasks).values([
      {
        dayId: day51.id,
        categoryId: categoryMap.get("DSA")!,
        roleId: sweRoleId,
        title: "DSA 151: Maximum Depth of Binary Tree",
        taskNumber: 151,
        completed: true,
        position: 1,
      },
      {
        dayId: day51.id,
        categoryId: categoryMap.get("DSA")!,
        roleId: sweRoleId,
        title: "DSA 152: Balanced Binary Tree",
        taskNumber: 152,
        completed: true,
        position: 2,
      },
      {
        dayId: day51.id,
        categoryId: categoryMap.get("DSA")!,
        roleId: sweRoleId,
        title: "DSA 153: Diameter of Tree",
        taskNumber: 153,
        completed: true,
        position: 3,
      },
      {
        dayId: day51.id,
        categoryId: categoryMap.get("Core")!,
        roleId: sweRoleId,
        title: "CN: Topologies + Types of Network + Modem + Router + IP address",
        completed: true,
        position: 4,
      },
    ]);

    const [day52] = await db.insert(schema.days).values({
      dayNumber: 52,
      date: "2026-08-07",
    }).returning();

    await db.insert(schema.tasks).values([
      {
        dayId: day52.id,
        categoryId: categoryMap.get("Backend")!,
        roleId: backendRoleId,
        title: "Docker: Containers + Images",
        completed: true,
        position: 1,
      },
      {
        dayId: day52.id,
        categoryId: categoryMap.get("GenAI")!,
        roleId: aiRoleId,
        title: "GenAI: Worked on Project",
        completed: true,
        position: 2,
      },
      {
        dayId: day52.id,
        categoryId: categoryMap.get("Core")!,
        roleId: sweRoleId,
        title: "CN: Network concepts",
        completed: true,
        position: 3,
      },
      {
        dayId: day52.id,
        categoryId: categoryMap.get("DBMS")!,
        roleId: backendRoleId,
        title: "DBMS: Indexing & B+ Trees",
        completed: false,
        position: 4,
      },
    ]);

    const [day53] = await db.insert(schema.days).values({
      dayNumber: 53,
      date: "2026-08-08",
    }).returning();

    await db.insert(schema.tasks).values([
      {
        dayId: day53.id,
        categoryId: categoryMap.get("Backend")!,
        roleId: backendRoleId,
        title: "Docker: Containers + Images",
        completed: true,
        position: 1,
      },
      {
        dayId: day53.id,
        categoryId: categoryMap.get("GenAI")!,
        roleId: aiRoleId,
        title: "GenAI: Worked on Project",
        completed: true,
        position: 2,
      },
      {
        dayId: day53.id,
        categoryId: categoryMap.get("Core")!,
        roleId: sweRoleId,
        title: "CN:",
        completed: true,
        position: 3,
      },
    ]);

    await db.insert(schema.notes).values([
      {
        dayId: day53.id,
        content: "Project: Worked on Research paper of major project",
      },
    ]);
  }
}
