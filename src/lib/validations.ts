import { z } from "zod";

export const createDaySchema = z.object({
  dayNumber: z.number().int().min(1, "Day number must be at least 1"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
});

export const updateDaySchema = z.object({
  id: z.number().int(),
  dayNumber: z.number().int().min(1, "Day number must be at least 1"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
});

export const createTaskSchema = z.object({
  dayId: z.number().int(),
  categoryId: z.number().int(),
  roleId: z.number().int().optional().nullable(),
  title: z.string().min(1, "Topic title is required"),
  taskNumber: z.number().int().optional().nullable(),
});

export const updateTaskSchema = z.object({
  id: z.number().int(),
  categoryId: z.number().int().optional(),
  roleId: z.number().int().optional().nullable(),
  title: z.string().min(1, "Topic title is required").optional(),
  taskNumber: z.number().int().optional().nullable(),
  completed: z.boolean().optional(),
});

export const createNoteSchema = z.object({
  dayId: z.number().int(),
  content: z.string().min(1, "Note content cannot be empty"),
});

export const updateNoteSchema = z.object({
  id: z.number().int(),
  content: z.string().min(1, "Note content cannot be empty"),
});

export const createCategorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
});

export const createRoleSchema = z.object({
  name: z.string().min(1, "Role name is required"),
});
