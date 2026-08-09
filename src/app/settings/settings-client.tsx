"use client";

import { useState, useTransition } from "react";
import { createCategory, deleteCategory } from "@/actions/categories";
import { createRole, deleteRole } from "@/actions/roles";
import { Plus, Trash2, Tag, Briefcase, Palette } from "lucide-react";
import { ThemeSelectorCards } from "@/components/theme-selector";

interface SettingsClientProps {
  categories: { id: number; name: string; slug: string }[];
  roles: { id: number; name: string }[];
}

export function SettingsClient({ categories, roles }: SettingsClientProps) {
  const [newCatName, setNewCatName] = useState("");
  const [newRoleName, setNewRoleName] = useState("");
  const [catError, setCatError] = useState("");
  const [roleError, setRoleError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    setCatError("");
    startTransition(async () => {
      const res = await createCategory({ name: newCatName.trim() });
      if (res.success) {
        setNewCatName("");
      } else {
        setCatError(res.error || "Failed to create category.");
      }
    });
  };

  const handleDeleteCategory = (id: number) => {
    startTransition(async () => {
      const res = await deleteCategory(id);
      if (!res.success) {
        setCatError(res.error || "Failed to delete category.");
      }
    });
  };

  const handleAddRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;

    setRoleError("");
    startTransition(async () => {
      const res = await createRole({ name: newRoleName.trim() });
      if (res.success) {
        setNewRoleName("");
      } else {
        setRoleError(res.error || "Failed to create role.");
      }
    });
  };

  const handleDeleteRole = (id: number) => {
    startTransition(async () => {
      await deleteRole(id);
    });
  };

  return (
    <div className="space-y-6 font-mono">
      {/* Header */}
      <div className="bg-theme-card p-4 sm:p-5 rounded-xl border border-theme shadow-2xs">
        <h1 className="text-lg sm:text-xl font-extrabold text-theme-main tracking-tight">
          Tracker Settings
        </h1>
        <p className="text-xs text-theme-muted mt-0.5">
          Customize UI themes, preparation categories, and target job roles
        </p>
      </div>

      {/* Theme Selection Section */}
      <div className="bg-theme-card border border-theme p-5 rounded-xl shadow-2xs space-y-4">
        <div className="flex items-center gap-2 border-b border-theme pb-3">
          <Palette className="w-4 h-4 text-theme-muted" />
          <h3 className="text-sm font-bold text-theme-main uppercase tracking-wide">
            Appearance & Theme
          </h3>
        </div>
        <ThemeSelectorCards />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Manage Categories */}
        <div className="bg-theme-card border border-theme p-5 rounded-xl shadow-2xs space-y-4">
          <div className="flex items-center gap-2 border-b border-theme pb-3">
            <Tag className="w-4 h-4 text-theme-muted" />
            <h3 className="text-sm font-bold text-theme-main uppercase tracking-wide">
              Manage Categories ({categories.length})
            </h3>
          </div>

          {catError && (
            <div className="text-xs bg-red-500/10 text-red-600 border border-red-500/20 p-2.5 rounded-lg">
              {catError}
            </div>
          )}

          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              placeholder="New category (e.g. System Design)"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs bg-theme-subtle border border-theme rounded-lg text-theme-main placeholder:text-theme-muted focus:outline-none focus:ring-1 focus:ring-theme-dark"
            />
            <button
              type="submit"
              disabled={isPending || !newCatName.trim()}
              className="px-3.5 py-1.5 text-xs bg-theme-dark text-theme-inverse rounded-lg hover:opacity-90 font-medium flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="divide-y divide-theme border border-theme rounded-lg overflow-hidden max-h-72 overflow-y-auto">
            {categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between p-2.5 bg-theme-card hover:bg-theme-subtle transition-colors text-xs text-theme-main font-medium"
              >
                <span>{c.name}</span>
                <button
                  onClick={() => handleDeleteCategory(c.id)}
                  disabled={isPending}
                  className="text-theme-muted hover:text-red-500 p-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Manage Roles */}
        <div className="bg-theme-card border border-theme p-5 rounded-xl shadow-2xs space-y-4">
          <div className="flex items-center gap-2 border-b border-theme pb-3">
            <Briefcase className="w-4 h-4 text-theme-muted" />
            <h3 className="text-sm font-bold text-theme-main uppercase tracking-wide">
              Manage Target Roles ({roles.length})
            </h3>
          </div>

          {roleError && (
            <div className="text-xs bg-red-500/10 text-red-600 border border-red-500/20 p-2.5 rounded-lg">
              {roleError}
            </div>
          )}

          <form onSubmit={handleAddRole} className="flex gap-2">
            <input
              type="text"
              placeholder="New target role (e.g. AI Engineer)"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs bg-theme-subtle border border-theme rounded-lg text-theme-main placeholder:text-theme-muted focus:outline-none focus:ring-1 focus:ring-theme-dark"
            />
            <button
              type="submit"
              disabled={isPending || !newRoleName.trim()}
              className="px-3.5 py-1.5 text-xs bg-theme-dark text-theme-inverse rounded-lg hover:opacity-90 font-medium flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="divide-y divide-theme border border-theme rounded-lg overflow-hidden max-h-72 overflow-y-auto">
            {roles.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between p-2.5 bg-theme-card hover:bg-theme-subtle transition-colors text-xs text-theme-main font-medium"
              >
                <span>{r.name}</span>
                <button
                  onClick={() => handleDeleteRole(r.id)}
                  disabled={isPending}
                  className="text-theme-muted hover:text-red-500 p-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
