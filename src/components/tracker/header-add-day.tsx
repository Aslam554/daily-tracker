"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AddDayDialog } from "./add-day-dialog";

interface HeaderAddDayProps {
  suggestedDayNumber?: number;
}

export function HeaderAddDay({ suggestedDayNumber = 1 }: HeaderAddDayProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 bg-neutral-900 hover:bg-neutral-800 text-white px-4 py-2 rounded-lg text-xs font-mono font-medium shadow-2xs transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add Day
      </button>

      <AddDayDialog
        suggestedDayNumber={suggestedDayNumber}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
