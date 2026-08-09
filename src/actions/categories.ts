"use server";

import { db, ensureDbTables } from "@/db";
import { categories, tasks } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { createCategorySchema } from "@/lib/validations";

export async function getCategories() {
  await ensureDbTables();
  const result = await db.query.categories.findMany({
    orderBy: [asc(categories.name)],
  });
  return result;
}

export async function createCategory(input: { name: string }) {
  await ensureDbTables();
  const validation = createCategorySchema.safeParse(input);
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0].message };
  }

  const name = validation.data.name.trim();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  const existing = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  if (existing.length > 0) {
    return { success: false, error: `Category '${name}' already exists.` };
  }

  const [newCat] = await db.insert(categories).values({ name, slug }).returning();

  revalidatePath("/");
  revalidatePath("/all-days");
  revalidatePath("/today");
  revalidatePath("/settings");

  return { success: true, category: newCat };
}

export async function deleteCategory(id: number) {
  await ensureDbTables();
  // Check if any tasks use this category
  const taskCount = await db.select().from(tasks).where(eq(tasks.categoryId, id)).limit(1);
  if (taskCount.length > 0) {
    return { success: false, error: "Cannot delete category assigned to existing tasks." };
  }

  await db.delete(categories).where(eq(categories.id, id));

  revalidatePath("/");
  revalidatePath("/all-days");
  revalidatePath("/today");
  revalidatePath("/settings");

  return { success: true };
}
