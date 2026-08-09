"use client";

import { useState, useTransition } from "react";
import { createDay } from "@/actions/days";
import { Plus, X, Calendar } from "lucide-react";

interface AddDayDialogProps {
  suggestedDayNumber?: number;
  isOpen: boolean;
  onClose: () => void;
}

export function AddDayDialog({
  suggestedDayNumber = 1,
  isOpen,
  onClose,
}: AddDayDialogProps) {
  const [dayNumber, setDayNumber] = useState<string>(String(suggestedDayNumber));
  const [date, setDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(dayNumber, 10);
    if (isNaN(num) || num < 1) {
      setError("Please enter a valid positive day number.");
      return;
    }
    if (!date) {
      setError("Please select a valid date.");
      return;
    }

    setError("");
    startTransition(async () => {
      const res = await createDay({ dayNumber: num, date });
      if (res.success) {
        onClose();
      } else {
        setError(res.error || "Failed to create day.");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white border border-neutral-200 rounded-xl shadow-xl w-full max-w-md overflow-hidden font-mono">
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 bg-neutral-50">
          <h3 className="text-sm font-semibold text-neutral-900 uppercase tracking-wide">
            Add Preparation Day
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
              Day Number
            </label>
            <input
              type="number"
              value={dayNumber}
              onChange={(e) => setDayNumber(e.target.value)}
              placeholder="e.g. 54"
              className="w-full px-3 py-2 text-sm bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
              required
              min={1}
            />
            <span className="text-[11px] text-neutral-400 mt-1 block">
              Manually set your preparation day count.
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-600 uppercase mb-1">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100 mt-4">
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
              className="px-4 py-1.5 text-xs bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg font-medium transition-colors"
            >
              {isPending ? "Creating..." : "Create Day"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
