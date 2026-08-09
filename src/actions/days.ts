"use server";

import { db, ensureDbTables } from "@/db";
import { days, tasks, notes, categories, roles } from "@/db/schema";
import { eq, desc, asc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { createDaySchema, updateDaySchema } from "@/lib/validations";

export async function getDays(sortOrder: "desc" | "asc" = "desc") {
  await ensureDbTables();
  const orderBy = sortOrder === "desc" ? desc(days.dayNumber) : asc(days.dayNumber);

  const [rawDays, rawTasks, rawNotes] = await Promise.all([
    db.select().from(days).orderBy(orderBy),
    db
      .select({
        id: tasks.id,
        dayId: tasks.dayId,
        categoryId: tasks.categoryId,
        roleId: tasks.roleId,
        title: tasks.title,
        taskNumber: tasks.taskNumber,
        completed: tasks.completed,
        position: tasks.position,
        categoryName: categories.name,
        roleName: roles.name,
      })
      .from(tasks)
      .leftJoin(categories, eq(tasks.categoryId, categories.id))
      .leftJoin(roles, eq(tasks.roleId, roles.id))
      .orderBy(asc(tasks.position), asc(tasks.id)),
    db.select().from(notes).orderBy(asc(notes.id)),
  ]);

  return rawDays.map((day: any) => ({
    ...day,
    tasks: rawTasks
      .filter((t: any) => t.dayId === day.id)
      .map((t: any) => ({
        id: t.id,
        dayId: t.dayId,
        categoryId: t.categoryId,
        roleId: t.roleId,
        title: t.title,
        taskNumber: t.taskNumber,
        completed: t.completed,
        position: t.position,
        category: t.categoryName ? { id: t.categoryId, name: t.categoryName } : null,
        role: t.roleName ? { id: t.roleId, name: t.roleName } : null,
      })),
    notes: rawNotes.filter((n: any) => n.dayId === day.id),
  }));
}

export async function getTodayDay() {
  await ensureDbTables();
  const todayStr = new Date().toISOString().split("T")[0];

  const [todayRecord] = await db.select().from(days).where(eq(days.date, todayStr)).limit(1);
  if (!todayRecord) return null;

  const [rawTasks, rawNotes] = await Promise.all([
    db
      .select({
        id: tasks.id,
        dayId: tasks.dayId,
        categoryId: tasks.categoryId,
        roleId: tasks.roleId,
        title: tasks.title,
        taskNumber: tasks.taskNumber,
        completed: tasks.completed,
        position: tasks.position,
        categoryName: categories.name,
        roleName: roles.name,
      })
      .from(tasks)
      .leftJoin(categories, eq(tasks.categoryId, categories.id))
      .leftJoin(roles, eq(tasks.roleId, roles.id))
      .where(eq(tasks.dayId, todayRecord.id))
      .orderBy(asc(tasks.position), asc(tasks.id)),
    db.select().from(notes).where(eq(notes.dayId, todayRecord.id)).orderBy(asc(notes.id)),
  ]);

  return {
    ...todayRecord,
    tasks: rawTasks.map((t: any) => ({
      id: t.id,
      dayId: t.dayId,
      categoryId: t.categoryId,
      roleId: t.roleId,
      title: t.title,
      taskNumber: t.taskNumber,
      completed: t.completed,
      position: t.position,
      category: t.categoryName ? { id: t.categoryId, name: t.categoryName } : null,
      role: t.roleName ? { id: t.roleId, name: t.roleName } : null,
    })),
    notes: rawNotes,
  };
}

export async function getMaxDayNumber() {
  await ensureDbTables();
  const [maxRecord] = await db.select({ dayNumber: days.dayNumber }).from(days).orderBy(desc(days.dayNumber)).limit(1);
  return maxRecord ? maxRecord.dayNumber + 1 : 1;
}

export async function createDay(input: { dayNumber: number; date: string }) {
  try {
    await ensureDbTables();
    const validation = createDaySchema.safeParse(input);
    if (!validation.success) {
      return { success: false, error: validation.error.issues[0].message };
    }

    const { dayNumber, date } = validation.data;

    const existingDayNum = await db.select().from(days).where(eq(days.dayNumber, dayNumber)).limit(1);
    if (existingDayNum.length > 0) {
      return { success: false, error: `Day ${dayNumber} already exists.` };
    }

    const [newDay] = await db.insert(days).values({
      dayNumber,
      date,
    }).returning();

    revalidatePath("/", "layout");

    return { success: true, day: newDay };
  } catch (err: any) {
    console.error("Error creating day:", err);
    return { success: false, error: err?.message || "Failed to create day." };
  }
}

export async function getOrCreateTodayDay() {
  try {
    await ensureDbTables();
    const todayStr = new Date().toISOString().split("T")[0];
    
    const existing = await db.select().from(days).where(eq(days.date, todayStr)).limit(1);

    if (existing.length > 0) {
      return { success: true, day: existing[0] };
    }

    const [maxRecord] = await db.select({ dayNumber: days.dayNumber }).from(days).orderBy(desc(days.dayNumber)).limit(1);
    const nextDayNumber = maxRecord ? maxRecord.dayNumber + 1 : 1;

    const [newDay] = await db.insert(days).values({
      dayNumber: nextDayNumber,
      date: todayStr,
    }).returning();

    revalidatePath("/", "layout");

    return { success: true, day: newDay };
  } catch (err: any) {
    console.error("Error in getOrCreateTodayDay:", err);
    return { success: false, error: err?.message || "Failed to get or create today's day." };
  }
}

export async function deleteDay(id: number) {
  try {
    await ensureDbTables();
    await db.delete(days).where(eq(days.id, id));

    revalidatePath("/", "layout");

    return { success: true };
  } catch (err: any) {
    console.error("Error deleting day:", err);
    return { success: false, error: err?.message || "Failed to delete day." };
  }
}

export async function updateDay(input: { id: number; dayNumber: number; date: string }) {
  try {
    await ensureDbTables();
    const validation = updateDaySchema.safeParse(input);
    if (!validation.success) {
      return { success: false, error: validation.error.issues[0].message };
    }

    const { id, dayNumber, date } = validation.data;

    const existing = await db.select().from(days).where(eq(days.dayNumber, dayNumber)).limit(1);
    if (existing.length > 0 && existing[0].id !== id) {
      return { success: false, error: `Day ${dayNumber} is already used by another day.` };
    }

    await db.update(days).set({ dayNumber, date, updatedAt: new Date() }).where(eq(days.id, id));

    revalidatePath("/", "layout");

    return { success: true };
  } catch (err: any) {
    console.error("Error updating day:", err);
    return { success: false, error: err?.message || "Failed to update day." };
  }
}
