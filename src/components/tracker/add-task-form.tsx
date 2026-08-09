"use client";

import { useState, useTransition } from "react";
import { createTask } from "@/actions/tasks";
import { Plus } from "lucide-react";

interface AddTaskFormProps {
  dayId: number;
  categories: { id: number; name: string }[];
}

export function AddTaskForm({ dayId, categories }: AddTaskFormProps) {
  const [title, setTitle] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number>(
    categories.length > 0 ? categories[0].id : 1
  );
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !selectedCategoryId) return;

    startTransition(async () => {
      const res = await createTask({
        dayId,
        categoryId: selectedCategoryId,
        title: title.trim(),
      });

      if (res.success) {
        setTitle("");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center gap-2 mt-4 font-mono">
      {/* Category selector */}
      <div className="w-full sm:w-auto">
        <select
          value={selectedCategoryId}
          onChange={(e) => setSelectedCategoryId(Number(e.target.value))}
          className="w-full sm:w-28 px-3 py-2 text-xs bg-neutral-50 hover:bg-neutral-100 border border-neutral-300 rounded-lg text-neutral-800 font-semibold focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer"
        >
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Topic input */}
      <div className="w-full flex-1">
        <input
          type="text"
          placeholder="Add topic..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 text-xs bg-neutral-50 hover:bg-white focus:bg-white border border-neutral-300 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900"
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isPending || !title.trim()}
        className="w-full sm:w-auto px-4 py-2 text-xs bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-1 shrink-0"
      >
        <Plus className="w-3.5 h-3.5" />
        {isPending ? "Adding..." : "+ Add"}
      </button>
    </form>
  );
}
