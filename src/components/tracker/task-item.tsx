"use client";

import { useState, useOptimistic, useTransition } from "react";
import { toggleTask } from "@/actions/tasks";
import { Check, Edit2, MoreVertical, Trash2 } from "lucide-react";
import { EditTaskDialog } from "./edit-task-dialog";

interface TaskItemProps {
  task: {
    id: number;
    title: string;
    taskNumber?: number | null;
    completed: boolean;
    categoryId: number;
    roleId?: number | null;
    category?: { id: number; name: string } | null;
    role?: { id: number; name: string } | null;
  };
  categories: { id: number; name: string }[];
  roles: { id: number; name: string }[];
  onToggleComplete?: (taskId: number, newStatus: boolean) => void;
}

export function TaskItem({
  task,
  categories,
  roles,
  onToggleComplete,
}: TaskItemProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Optimistic UI for immediate toggle feedback
  const [optimisticCompleted, setOptimisticCompleted] = useOptimistic(
    task.completed,
    (_, newStatus: boolean) => newStatus
  );

  const handleToggle = () => {
    const nextStatus = !optimisticCompleted;
    setOptimisticCompleted(nextStatus);

    if (onToggleComplete) {
      onToggleComplete(task.id, nextStatus);
    }

    startTransition(async () => {
      await toggleTask(task.id, nextStatus);
    });
  };

  return (
    <>
      <div
        className={`group relative flex items-center justify-between p-3 sm:p-3.5 rounded-lg border transition-all duration-150 font-mono text-sm ${
          optimisticCompleted
            ? "bg-[#dcfce7]/90 border-[#bbf7d0] text-[#14532d]"
            : "bg-white border-neutral-200 text-neutral-900 hover:border-neutral-300 shadow-2xs"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1 pr-2">
          {/* Checkbox */}
          <button
            type="button"
            onClick={handleToggle}
            className={`w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors ${
              optimisticCompleted
                ? "bg-[#16a34a] text-white shadow-2xs"
                : "border-2 border-neutral-300 bg-white hover:border-neutral-400"
            }`}
          >
            {optimisticCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </button>

          {/* Task Title */}
          <span
            onClick={handleToggle}
            className="cursor-pointer font-medium select-none truncate"
          >
            {task.title}
          </span>
        </div>

        {/* Category Pill + Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`text-xs px-2.5 py-1 rounded font-mono uppercase tracking-wider border ${
              optimisticCompleted
                ? "bg-white/80 border-[#bbf7d0] text-[#166534]"
                : "bg-neutral-100 border-neutral-200 text-neutral-600"
            }`}
          >
            {task.category?.name || "Topic"}
          </span>

          <button
            onClick={() => setIsEditOpen(true)}
            className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 text-neutral-400 hover:text-neutral-700 transition-opacity"
            title="Edit topic"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <EditTaskDialog
        task={task}
        categories={categories}
        roles={roles}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
      />
    </>
  );
}
