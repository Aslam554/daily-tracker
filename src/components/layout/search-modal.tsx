"use client";

import { useState, useEffect, useTransition } from "react";
import { searchTasks } from "@/actions/tasks";
import { Search, X, Calendar, CheckCircle2, Circle, FileText } from "lucide-react";
import Link from "next/link";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

export function SearchModal({ isOpen, onClose, initialQuery = "" }: SearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<{ tasks: any[]; notesList: any[] }>({ tasks: [], notesList: [] });
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ tasks: [], notesList: [] });
      return;
    }

    const timer = setTimeout(() => {
      startTransition(async () => {
        const res = await searchTasks(query);
        setResults(res);
      });
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 bg-black/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white border border-neutral-200 w-full max-w-2xl rounded-xl shadow-xl overflow-hidden font-mono">
        {/* Search header */}
        <div className="flex items-center px-4 py-3 border-b border-neutral-200 bg-neutral-50 gap-3">
          <Search className="w-5 h-5 text-neutral-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, categories, notes..."
            className="w-full bg-transparent border-none outline-none text-sm text-neutral-900 placeholder:text-neutral-400 font-mono"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="text-neutral-400 hover:text-neutral-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs bg-neutral-200 hover:bg-neutral-300 px-2 py-1 rounded text-neutral-700 font-mono"
          >
            ESC
          </button>
        </div>

        {/* Results Body */}
        <div className="p-4 max-h-[60vh] overflow-y-auto">
          {isPending && (
            <div className="text-center py-6 text-xs text-neutral-500 font-mono">
              Searching topics...
            </div>
          )}

          {!isPending && query.trim() && results.tasks.length === 0 && results.notesList.length === 0 && (
            <div className="text-center py-8 text-sm text-neutral-500 font-mono">
              No topics found matching &quot;{query}&quot;
            </div>
          )}

          {!query.trim() && (
            <div className="text-center py-8 text-xs text-neutral-400 font-mono">
              Type a topic, problem name, category, or note keyword...
            </div>
          )}

          {/* Tasks Results */}
          {results.tasks.length > 0 && (
            <div className="space-y-2 mb-4">
              <div className="text-xs uppercase tracking-wider text-neutral-400 font-semibold px-2">
                Topics ({results.tasks.length})
              </div>
              <div className="divide-y divide-neutral-100 border border-neutral-200 rounded-lg overflow-hidden">
                {results.tasks.map((task) => (
                  <Link
                    key={task.id}
                    href={`/all-days#day-${task.day.dayNumber}`}
                    onClick={onClose}
                    className="flex items-center justify-between p-3 hover:bg-neutral-50 transition-colors group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-neutral-300 shrink-0" />
                      )}
                      <span className="text-xs text-neutral-800 font-medium truncate">
                        {task.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-3">
                      <span className="text-[10px] bg-neutral-100 border border-neutral-200 text-neutral-600 px-1.5 py-0.5 rounded font-mono uppercase">
                        {task.category?.name}
                      </span>
                      <span className="text-[11px] bg-neutral-900 text-white px-2 py-0.5 rounded font-mono">
                        Day {task.day.dayNumber}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Notes Results */}
          {results.notesList.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs uppercase tracking-wider text-neutral-400 font-semibold px-2">
                Notes ({results.notesList.length})
              </div>
              <div className="divide-y divide-neutral-100 border border-neutral-200 rounded-lg overflow-hidden">
                {results.notesList.map((note) => (
                  <Link
                    key={note.id}
                    href={`/all-days#day-${note.day.dayNumber}`}
                    onClick={onClose}
                    className="flex items-center justify-between p-3 hover:bg-neutral-50 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-neutral-400 shrink-0" />
                      <span className="text-xs text-neutral-700 italic truncate">
                        {note.content}
                      </span>
                    </div>
                    <span className="text-[11px] bg-neutral-900 text-white px-2 py-0.5 rounded font-mono shrink-0 ml-3">
                      Day {note.day.dayNumber}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
