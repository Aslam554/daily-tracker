"use client";

import { useState, useTransition } from "react";
import { updateTask, deleteTask } from "@/actions/tasks";
import { X } from "lucide-react";

interface EditTaskDialogProps {
  task: {
    id: number;
    title: string;
    taskNumber?: number | null;
    categoryId: number;
    roleId?: number | null;
  };
  categories: { id: number; name: string }[];
  roles: { id: number; name: string }[];
  isOpen: boolean;
  onClose: () => void;
}

export function EditTaskDialog({
  task,
  categories,
  roles,
  isOpen,
  onClose,
}: EditTaskDialogProps) {
  const [title, setTitle] = useState(task.title);
  const [taskNumber, setTaskNumber] = useState<string>(
    task.taskNumber ? String(task.taskNumber) : ""
  );
  const [categoryId, setCategoryId] = useState<number>(task.categoryId);
  const [roleId, setRoleId] = useState<string>(
    task.roleId ? String(task.roleId) : ""
  );
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    startTransition(async () => {
      const res = await updateTask({
        id: task.id,
        title: title.trim(),
        taskNumber: taskNumber ? parseInt(taskNumber, 10) : null,
        categoryId,
        roleId: roleId ? parseInt(roleId, 10) : null,
      });

      if (res.success) {
        onClose();
      } else {
        setError(res.error || "Failed to update task.");
      }
    });
  };

  const handleDelete = () => {
    if (!confirm("Are you sure you want to delete this topic?")) return;

    startTransition(async () => {
      await deleteTask(task.id);
      onClose();
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white border border-neutral-200 rounded-xl shadow-xl w-full max-w-md overflow-hidden font-mono">
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 bg-neutral-50">
          <h3 className="text-sm font-semibold text-neutral-900 uppercase tracking-wide">
            Edit Topic
          </h3>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="text-xs bg-red-50 text-red-600 border border-red-200 p-2.5 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-600 uppercase mb-1">
              Topic Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-600 uppercase mb-1">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-600 uppercase mb-1">
                Task # (Optional)
              </label>
              <input
                type="number"
                value={taskNumber}
                onChange={(e) => setTaskNumber(e.target.value)}
                placeholder="e.g. 151"
                className="w-full px-3 py-2 text-sm bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-600 uppercase mb-1">
              Target Role (Optional)
            </label>
            <select
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
            >
              <option value="">-- No specific role --</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-neutral-100 mt-4">
            <button
              type="button"
              onClick={handleDelete}
              disabled={isPending}
              className="text-xs text-red-600 hover:text-red-700 font-semibold px-2 py-1"
            >
              Delete Topic
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-xs text-neutral-600 hover:bg-neutral-100 rounded-lg border border-neutral-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="px-4 py-1.5 text-xs bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg font-medium"
              >
                {isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
