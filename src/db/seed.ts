import { db, ensureDbTables } from "./index";
import { days, categories, roles, tasks, notes } from "./schema";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("🌱 Ensuring database tables exist...");
  await ensureDbTables();

  console.log("🌱 Seeding database...");

  // Seed Categories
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
    const existing = await db.select().from(categories).where(eq(categories.slug, cat.slug)).limit(1);
    if (existing.length > 0) {
      categoryMap.set(cat.name, existing[0].id);
    } else {
      const [inserted] = await db.insert(categories).values(cat).returning();
      categoryMap.set(cat.name, inserted.id);
    }
  }

  // Seed Roles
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
    const existing = await db.select().from(roles).where(eq(roles.name, roleName)).limit(1);
    if (existing.length > 0) {
      roleMap.set(roleName, existing[0].id);
    } else {
      const [inserted] = await db.insert(roles).values({ name: roleName }).returning();
      roleMap.set(roleName, inserted.id);
    }
  }

  const sweRoleId = roleMap.get("Software Engineer");
  const backendRoleId = roleMap.get("Backend Developer");
  const aiRoleId = roleMap.get("AI Engineer");

  // Check if Day 51 already exists
  const existingDay51 = await db.select().from(days).where(eq(days.dayNumber, 51)).limit(1);

  if (existingDay51.length === 0) {
    // Day 51
    const [day51] = await db.insert(days).values({
      dayNumber: 51,
      date: "2026-08-06",
    }).returning();

    await db.insert(tasks).values([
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

    // Day 52
    const [day52] = await db.insert(days).values({
      dayNumber: 52,
      date: "2026-08-07",
    }).returning();

    await db.insert(tasks).values([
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

    // Day 53
    const [day53] = await db.insert(days).values({
      dayNumber: 53,
      date: "2026-08-08",
    }).returning();

    await db.insert(tasks).values([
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

    await db.insert(notes).values([
      {
        dayId: day53.id,
        content: "Project: Worked on Research paper of major project",
      },
    ]);
  }

  console.log("✅ Database seeded successfully!");
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
