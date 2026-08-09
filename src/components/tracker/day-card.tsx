"use client";

import { useState, useTransition, useEffect } from "react";
import { TaskItem } from "./task-item";
import { AddTaskForm } from "./add-task-form";
import { NotesSection } from "./notes-section";
import { deleteDay } from "@/actions/days";
import { MoreVertical, Trash2, Calendar, CheckCircle2 } from "lucide-react";

interface Task {
  id: number;
  title: string;
  taskNumber?: number | null;
  completed: boolean;
  categoryId: number;
  roleId?: number | null;
  category?: { id: number; name: string } | null;
  role?: { id: number; name: string } | null;
}

interface Note {
  id: number;
  content: string;
}

interface DayCardProps {
  day: {
    id: number;
    dayNumber: number;
    date: string;
    tasks: Task[];
    notes: Note[];
  };
  categories: { id: number; name: string }[];
  roles: { id: number; name: string }[];
  isToday?: boolean;
}

export function DayCard({ day, categories, roles, isToday }: DayCardProps) {
  const [isPending, startTransition] = useTransition();
  const [showOptions, setShowOptions] = useState(false);

  // Local state to keep track of task completions for immediate overall calculations
  const [taskState, setTaskState] = useState<Record<number, boolean>>(() => {
    const map: Record<number, boolean> = {};
    day.tasks.forEach((t) => {
      map[t.id] = t.completed;
    });
    return map;
  });

  useEffect(() => {
    const map: Record<number, boolean> = {};
    day.tasks.forEach((t) => {
      map[t.id] = t.completed;
    });
    setTaskState(map);
  }, [day.tasks]);

  const handleTaskToggle = (taskId: number, newStatus: boolean) => {
    setTaskState((prev) => ({ ...prev, [taskId]: newStatus }));
  };

  const totalTasks = day.tasks.length;
  const completedTasks = day.tasks.filter(
    (t) => (taskState[t.id] !== undefined ? taskState[t.id] : t.completed)
  ).length;

  const percentage =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const isFullyDone = totalTasks > 0 && completedTasks === totalTasks;

  // Extract unique category names from tasks
  const categoryNames = Array.from(
    new Set(
      day.tasks
        .map((t) => t.category?.name)
        .filter((name): name is string => Boolean(name))
    )
  );

  // Format Date (e.g. 2026-08-08 -> Sat, 8 Aug)
  const formatDateStr = (dateStr: string) => {
    try {
      const parts = dateStr.split("-");
      if (parts.length === 3) {
        const d = new Date(
          parseInt(parts[0]),
          parseInt(parts[1]) - 1,
          parseInt(parts[2])
        );
        return d.toLocaleDateString("en-US", {
          weekday: "short",
          day: "numeric",
          month: "short",
        });
      }
    } catch (e) {
      // fallback
    }
    return dateStr;
  };

  const handleDeleteDay = () => {
    if (
      !confirm(
        `Are you sure you want to delete Day ${day.dayNumber}? All topics and notes will be deleted.`
      )
    )
      return;

    startTransition(async () => {
      await deleteDay(day.id);
    });
  };

  return (
    <div
      id={`day-${day.dayNumber}`}
      className="bg-theme-card border border-theme rounded-xl shadow-2xs overflow-hidden flex flex-col sm:flex-row mb-6 font-mono transition-all hover:shadow-md"
    >
      {/* Left Accent Section */}
      <div className="bg-theme-dark text-theme-inverse w-full sm:w-28 flex flex-row sm:flex-col items-center justify-between sm:justify-center p-4 sm:p-6 shrink-0 gap-1 border-b sm:border-b-0 sm:border-r border-theme">
        <span className="text-2xl sm:text-3xl font-extrabold tracking-tight font-mono">
          {day.dayNumber}
        </span>
        <span className="text-[11px] uppercase tracking-widest opacity-80 font-semibold">
          {isFullyDone ? "DONE" : `${percentage}%`}
        </span>
      </div>

      {/* Right Main Content Section */}
      <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-theme">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-theme-main">
              {formatDateStr(day.date)}
            </h2>
            {isToday && (
              <span className="bg-theme-subtle border border-theme text-theme-main text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                TODAY
              </span>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 font-mono text-xs">
            {/* Stats */}
            <span className="text-theme-muted font-medium">
              {completedTasks}/{totalTasks}
            </span>

            {/* Categories */}
            {categoryNames.length > 0 && (
              <div className="hidden md:flex items-center gap-2 text-theme-muted text-[11px] uppercase tracking-wider">
                {categoryNames.map((name) => (
                  <span key={name}>{name}</span>
                ))}
              </div>
            )}

            {/* Progress Bar */}
            <div className="w-24 sm:w-32 bg-theme-subtle h-2.5 rounded-full overflow-hidden border border-theme">
              <div
                className="bg-theme-dark h-full transition-all duration-300 rounded-full"
                style={{ width: `${percentage}%` }}
              />
            </div>

            {/* Options Menu */}
            <div className="relative">
              <button
                onClick={() => setShowOptions(!showOptions)}
                className="p-1 text-theme-muted hover:text-theme-main rounded hover:bg-theme-subtle transition-colors"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {showOptions && (
                <div className="absolute right-0 top-full mt-1 bg-theme-card border border-theme shadow-md rounded-lg p-1 z-10 w-32 font-mono text-xs">
                  <button
                    onClick={handleDeleteDay}
                    disabled={isPending}
                    className="w-full text-left px-3 py-1.5 text-red-500 hover:bg-red-500/10 rounded flex items-center gap-2 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete Day
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tasks List */}
        <div className="space-y-2.5 my-2">
          {day.tasks.length === 0 ? (
            <div className="text-xs text-neutral-400 text-center py-4 italic">
              No topics added yet. Add one below!
            </div>
          ) : (
            day.tasks.map((t) => (
              <TaskItem
                key={t.id}
                task={t}
                categories={categories}
                roles={roles}
                onToggleComplete={handleTaskToggle}
              />
            ))
          )}
        </div>

        {/* Add Task Form */}
        <AddTaskForm dayId={day.id} categories={categories} />

        {/* Notes Section */}
        <NotesSection dayId={day.id} notes={day.notes} />
      </div>
    </div>
  );
}
