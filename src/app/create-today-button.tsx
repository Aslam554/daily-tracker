"use client";

import { useTransition } from "react";
import { getOrCreateTodayDay } from "@/actions/days";
import { Plus } from "lucide-react";

export function CreateTodayButton() {
  const [isPending, startTransition] = useTransition();

  const handleCreateToday = () => {
    startTransition(async () => {
      await getOrCreateTodayDay();
    });
  };

  return (
    <button
      onClick={handleCreateToday}
      disabled={isPending}
      className="inline-flex items-center gap-2 bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 text-white px-5 py-2.5 rounded-lg text-xs font-mono font-medium shadow-sm transition-all"
    >
      <Plus className="w-4 h-4" />
      {isPending ? "Creating Today's Day..." : "+ Create Today's Day"}
    </button>
  );
}
