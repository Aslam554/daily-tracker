"use client";

import { useState, useTransition } from "react";
import { createNote, updateNote, deleteNote } from "@/actions/notes";
import { Plus, Edit2, Trash2, Check, X } from "lucide-react";

interface Note {
  id: number;
  content: string;
}

interface NotesSectionProps {
  dayId: number;
  notes: Note[];
}

export function NotesSection({ dayId, notes }: NotesSectionProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newContent, setNewContent] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;

    startTransition(async () => {
      const res = await createNote({ dayId, content: newContent.trim() });
      if (res.success) {
        setNewContent("");
        setIsAdding(false);
      }
    });
  };

  const handleEditSubmit = (id: number) => {
    if (!editContent.trim()) return;

    startTransition(async () => {
      const res = await updateNote({ id, content: editContent.trim() });
      if (res.success) {
        setEditingId(null);
      }
    });
  };

  const handleDelete = (id: number) => {
    startTransition(async () => {
      await deleteNote(id);
    });
  };

  return (
    <div className="mt-4 pt-3 border-t border-neutral-100 font-mono text-xs text-neutral-600 space-y-2">
      {notes.map((note) => (
        <div key={note.id} className="group flex items-start justify-between gap-2">
          {editingId === note.id ? (
            <div className="flex items-center gap-2 w-full">
              <input
                type="text"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full px-2.5 py-1 text-xs bg-neutral-50 border border-neutral-300 rounded text-neutral-900 focus:outline-none"
                autoFocus
              />
              <button
                onClick={() => handleEditSubmit(note.id)}
                disabled={isPending}
                className="p-1 bg-neutral-900 text-white rounded hover:bg-neutral-800"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setEditingId(null)}
                className="p-1 bg-neutral-200 text-neutral-700 rounded hover:bg-neutral-300"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <>
              <p className="whitespace-pre-wrap leading-relaxed text-neutral-700 font-medium">
                {note.content}
              </p>
              <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 shrink-0">
                <button
                  onClick={() => {
                    setEditingId(note.id);
                    setEditContent(note.content);
                  }}
                  className="p-1 text-neutral-400 hover:text-neutral-700"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(note.id)}
                  className="p-1 text-neutral-400 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
      ))}

      {isAdding ? (
        <form onSubmit={handleAddSubmit} className="flex items-center gap-2 pt-1">
          <input
            type="text"
            placeholder="Write your note..."
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
            autoFocus
          />
          <button
            type="submit"
            disabled={isPending}
            className="px-3 py-1.5 text-xs bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 shrink-0 font-medium"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setIsAdding(false)}
            className="px-2 py-1.5 text-xs text-neutral-500 hover:text-neutral-700 shrink-0"
          >
            Cancel
          </button>
        </form>
      ) : (
        <button
          onClick={() => setIsAdding(true)}
          className="inline-flex items-center gap-1 text-neutral-500 hover:text-neutral-900 transition-colors pt-1 font-medium"
        >
          <Plus className="w-3.5 h-3.5" /> Add note
        </button>
      )}
    </div>
  );
}
