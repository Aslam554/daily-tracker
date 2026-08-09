"use server";

import { db, ensureDbTables } from "@/db";
import { roles, tasks } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { createRoleSchema } from "@/lib/validations";

export async function getRoles() {
  await ensureDbTables();
  const result = await db.query.roles.findMany({
    orderBy: [asc(roles.name)],
  });
  return result;
}

export async function createRole(input: { name: string }) {
  await ensureDbTables();
  const validation = createRoleSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0].message };
  }

  const name = validation.data.name.trim();

  const [newRole] = await db.insert(roles).values({ name }).returning();

  revalidatePath("/role-wise");
  revalidatePath("/settings");

  return { success: true, role: newRole };
}

export async function deleteRole(id: number) {
  await ensureDbTables();
  await db.delete(roles).where(eq(roles.id, id));

  revalidatePath("/role-wise");
  revalidatePath("/settings");

  return { success: true };
}
