"use server";

import { db, ensureDbTables } from "@/db";
import { tasks, days, categories, notes } from "@/db/schema";
import { eq, or, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { createTaskSchema, updateTaskSchema } from "@/lib/validations";

export async function createTask(input: {
  dayId: number;
  categoryId: number;
  roleId?: number | null;
  title: string;
  taskNumber?: number | null;
}) {
  try {
    await ensureDbTables();
    const validation = createTaskSchema.safeParse(input);
    if (!validation.success) {
      return { success: false, error: validation.error.issues[0].message };
    }

    const data = validation.data;

    // Verify target day exists
    const dayExists = await db.select().from(days).where(eq(days.id, data.dayId)).limit(1);
    if (dayExists.length === 0) {
      return { success: false, error: `Day record #${data.dayId} not found.` };
    }

    // Verify category exists or fallback
    const catExists = await db.select().from(categories).where(eq(categories.id, data.categoryId)).limit(1);
    if (catExists.length === 0) {
      const firstCat = await db.select().from(categories).limit(1);
      if (firstCat.length > 0) {
        data.categoryId = firstCat[0].id;
      } else {
        return { success: false, error: "No category found. Please create a category first." };
      }
    }

    const existingTasks = await db.select({ position: tasks.position }).from(tasks).where(eq(tasks.dayId, data.dayId));
    const maxPos = existingTasks.reduce((max: number, t: { position: number }) => Math.max(max, t.position), 0);

    const [newTask] = await db.insert(tasks).values({
      dayId: data.dayId,
      categoryId: data.categoryId,
      roleId: data.roleId || null,
      title: data.title.trim(),
      taskNumber: data.taskNumber || null,
      completed: false,
      position: maxPos + 1,
    }).returning();

    revalidatePath("/");
    revalidatePath("/all-days");
    revalidatePath("/today");
    revalidatePath("/role-wise");
    revalidatePath("/analytics");

    return { success: true, task: newTask };
  } catch (err: any) {
    console.error("Error creating task:", err);
    return { success: false, error: err?.message || "Failed to create task." };
  }
}

export async function toggleTask(id: number, completed: boolean) {
  try {
    await ensureDbTables();
    await db.update(tasks).set({ completed, updatedAt: new Date() }).where(eq(tasks.id, id));

    revalidatePath("/");
    revalidatePath("/all-days");
    revalidatePath("/today");
    revalidatePath("/role-wise");
    revalidatePath("/analytics");

    return { success: true };
  } catch (err: any) {
    console.error("Error toggling task:", err);
    return { success: false, error: err?.message || "Failed to toggle task status." };
  }
}

export async function updateTask(input: {
  id: number;
  categoryId?: number;
  roleId?: number | null;
  title?: string;
  taskNumber?: number | null;
  completed?: boolean;
}) {
  try {
    await ensureDbTables();
    const validation = updateTaskSchema.safeParse(input);
    if (!validation.success) {
      return { success: false, error: validation.error.issues[0].message };
    }

    const { id, ...updates } = validation.data;

    await db.update(tasks).set({
      ...updates,
      updatedAt: new Date(),
    }).where(eq(tasks.id, id));

    revalidatePath("/");
    revalidatePath("/all-days");
    revalidatePath("/today");
    revalidatePath("/role-wise");
    revalidatePath("/analytics");

    return { success: true };
  } catch (err: any) {
    console.error("Error updating task:", err);
    return { success: false, error: err?.message || "Failed to update task." };
  }
}

export async function deleteTask(id: number) {
  try {
    await ensureDbTables();
    await db.delete(tasks).where(eq(tasks.id, id));

    revalidatePath("/");
    revalidatePath("/all-days");
    revalidatePath("/today");
    revalidatePath("/role-wise");
    revalidatePath("/analytics");

    return { success: true };
  } catch (err: any) {
    console.error("Error deleting task:", err);
    return { success: false, error: err?.message || "Failed to delete task." };
  }
}

export async function searchTasks(query: string) {
  await ensureDbTables();
  if (!query || query.trim().length === 0) {
    return { tasks: [], notesList: [] };
  }

  const cleanQuery = `%${query.trim().toLowerCase()}%`;

  const rawMatchingTasks = await db
    .select({
      id: tasks.id,
      title: tasks.title,
      taskNumber: tasks.taskNumber,
      completed: tasks.completed,
      dayNumber: days.dayNumber,
      categoryName: categories.name,
    })
    .from(tasks)
    .innerJoin(days, eq(tasks.dayId, days.id))
    .innerJoin(categories, eq(tasks.categoryId, categories.id))
    .where(
      or(
        sql`LOWER(${tasks.title}) LIKE ${cleanQuery}`,
        sql`CAST(${tasks.taskNumber} AS TEXT) LIKE ${cleanQuery}`
      )
    )
    .limit(20);

  const rawMatchingNotes = await db
    .select({
      id: notes.id,
      content: notes.content,
      dayNumber: days.dayNumber,
    })
    .from(notes)
    .innerJoin(days, eq(notes.dayId, days.id))
    .where(sql`LOWER(${notes.content}) LIKE ${cleanQuery}`)
    .limit(10);

  return {
    tasks: rawMatchingTasks.map((t: any) => ({
      id: t.id,
      title: t.title,
      completed: t.completed,
      day: { dayNumber: t.dayNumber },
      category: { name: t.categoryName },
    })),
    notesList: rawMatchingNotes.map((n: any) => ({
      id: n.id,
      content: n.content,
      day: { dayNumber: n.dayNumber },
    })),
  };
}
