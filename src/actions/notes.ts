"use server";

import { db, ensureDbTables } from "@/db";
import { notes } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { createNoteSchema, updateNoteSchema } from "@/lib/validations";

export async function createNote(input: { dayId: number; content: string }) {
  await ensureDbTables();
  const validation = createNoteSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0].message };
  }

  const { dayId, content } = validation.data;

  const [newNote] = await db.insert(notes).values({
    dayId,
    content: content.trim(),
  }).returning();

  revalidatePath("/");
  revalidatePath("/all-days");
  revalidatePath("/today");

  return { success: true, note: newNote };
}

export async function updateNote(input: { id: number; content: string }) {
  await ensureDbTables();
  const validation = updateNoteSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0].message };
  }

  const { id, content } = validation.data;

  await db.update(notes).set({
    content: content.trim(),
    updatedAt: new Date(),
  }).where(eq(notes.id, id));

  revalidatePath("/");
  revalidatePath("/all-days");
  revalidatePath("/today");

  return { success: true };
}

export async function deleteNote(id: number) {
  await ensureDbTables();
  await db.delete(notes).where(eq(notes.id, id));

  revalidatePath("/");
  revalidatePath("/all-days");
  revalidatePath("/today");

  return { success: true };
}
