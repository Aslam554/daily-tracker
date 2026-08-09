"use client";

import { useState } from "react";
import { DayCard } from "@/components/tracker/day-card";
import { HeaderAddDay } from "@/components/tracker/header-add-day";
import { Filter, ArrowUpDown, Layers } from "lucide-react";

interface AllDaysClientProps {
  initialDays: any[];
  categories: { id: number; name: string }[];
  roles: { id: number; name: string }[];
  todayDateStr: string;
}

export function AllDaysClient({
  initialDays,
  categories,
  roles,
  todayDateStr,
}: AllDaysClientProps) {
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "incomplete">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  // Filter logic
  let filteredDays = initialDays.filter((day) => {
    const total = day.tasks.length;
    const completedCount = day.tasks.filter((t: any) => t.completed).length;
    const isDone = total > 0 && completedCount === total;

    if (statusFilter === "completed" && !isDone) return false;
    if (statusFilter === "incomplete" && isDone) return false;

    if (categoryFilter !== "all") {
      const hasCategory = day.tasks.some(
        (t: any) => t.category?.name?.toLowerCase() === categoryFilter.toLowerCase()
      );
      if (!hasCategory) return false;
    }

    return true;
  });

  // Sort logic
  filteredDays = [...filteredDays].sort((a, b) => {
    if (sortOrder === "newest") {
      return b.dayNumber - a.dayNumber;
    } else {
      return a.dayNumber - b.dayNumber;
    }
  });

  const maxDayNum = initialDays.length > 0 ? Math.max(...initialDays.map((d) => d.dayNumber)) + 1 : 1;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-xl border border-neutral-200 shadow-2xs font-mono">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-neutral-900 tracking-tight">
            All Days Preparation
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Review your complete journey day by day ({initialDays.length} days total)
          </p>
        </div>

        <HeaderAddDay suggestedDayNumber={maxDayNum} />
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-white p-3 sm:p-4 rounded-xl border border-neutral-200 shadow-2xs font-mono text-xs flex flex-wrap items-center justify-between gap-3">
        {/* Status Filter */}
        <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-lg border border-neutral-200">
          {(["all", "completed", "incomplete"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`capitalize px-3 py-1 rounded-md transition-colors ${
                statusFilter === st
                  ? "bg-neutral-900 text-white font-medium shadow-2xs"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Category Filter + Sort */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Selector */}
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-neutral-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5 text-xs text-neutral-800 focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-neutral-400" />
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "newest" | "oldest")}
              className="bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5 text-xs text-neutral-800 focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>
      </div>

      {/* Days List */}
      <div className="space-y-4">
        {filteredDays.length === 0 ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center font-mono space-y-4 shadow-2xs">
            <p className="text-sm text-neutral-500">
              {initialDays.length === 0
                ? "No preparation days yet."
                : "No days match the selected filters."}
            </p>
            {initialDays.length === 0 && (
              <HeaderAddDay suggestedDayNumber={1} />
            )}
          </div>
        ) : (
          filteredDays.map((day) => (
            <DayCard
              key={day.id}
              day={day}
              categories={categories}
              roles={roles}
              isToday={day.date === todayDateStr}
            />
          ))
        )}
      </div>
    </div>
  );
}
