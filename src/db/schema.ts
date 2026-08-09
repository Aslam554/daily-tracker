import { pgTable, serial, integer, text, boolean, timestamp, date, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const days = pgTable("days", {
  id: serial("id").primaryKey(),
  dayNumber: integer("day_number").notNull().unique(),
  date: date("date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("days_date_idx").on(table.date),
  index("days_number_idx").on(table.dayNumber),
]);

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const roles = pgTable("roles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  dayId: integer("day_id").notNull().references(() => days.id, { onDelete: "cascade" }),
  categoryId: integer("category_id").notNull().references(() => categories.id),
  roleId: integer("role_id").references(() => roles.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  taskNumber: integer("task_number"),
  completed: boolean("completed").default(false).notNull(),
  position: integer("position").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("tasks_day_id_idx").on(table.dayId),
  index("tasks_category_id_idx").on(table.categoryId),
  index("tasks_completed_idx").on(table.completed),
  index("tasks_title_idx").on(table.title),
]);

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  dayId: integer("day_id").notNull().references(() => days.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("notes_day_id_idx").on(table.dayId),
]);

// Drizzle Relations
export const daysRelations = relations(days, ({ many }) => ({
  tasks: many(tasks),
  notes: many(notes),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  tasks: many(tasks),
}));

export const rolesRelations = relations(roles, ({ many }) => ({
  tasks: many(tasks),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  day: one(days, {
    fields: [tasks.dayId],
    references: [days.id],
  }),
  category: one(categories, {
    fields: [tasks.categoryId],
    references: [categories.id],
  }),
  role: one(roles, {
    fields: [tasks.roleId],
    references: [roles.id],
  }),
}));

export const notesRelations = relations(notes, ({ one }) => ({
  day: one(days, {
    fields: [notes.dayId],
    references: [days.id],
  }),
}));

export type Day = typeof days.$inferSelect;
export type NewDay = typeof days.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Role = typeof roles.$inferSelect;
export type NewRole = typeof roles.$inferInsert;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
export type Note = typeof notes.$inferSelect;
export type NewNote = typeof notes.$inferInsert;
