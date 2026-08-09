"use client";

import { useState, useTransition } from "react";
import { createRole, deleteRole } from "@/actions/roles";
import { Briefcase, Plus, Trash2, CheckCircle2, Award } from "lucide-react";

interface RoleWiseClientProps {
  roles: { id: number; name: string }[];
  allDays: any[];
  categories: { id: number; name: string }[];
}

export function RoleWiseClient({
  roles,
  allDays,
  categories,
}: RoleWiseClientProps) {
  const [newRoleName, setNewRoleName] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleAddRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;

    setError("");
    startTransition(async () => {
      const res = await createRole({ name: newRoleName.trim() });
      if (res.success) {
        setNewRoleName("");
        setIsAdding(false);
      } else {
        setError(res.error || "Failed to create role.");
      }
    });
  };

  const handleDeleteRole = (id: number) => {
    if (!confirm("Are you sure you want to delete this target role?")) return;
    startTransition(async () => {
      await deleteRole(id);
    });
  };

  // Extract all tasks across all days
  const allTasks = allDays.flatMap((d) => d.tasks || []);

  return (
    <div className="space-y-6 font-mono">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-xl border border-neutral-200 shadow-2xs">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-neutral-900 tracking-tight">
            Role-Wise Preparation
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Track category progress tailored to your specific target career roles
          </p>
        </div>

        {isAdding ? (
          <form onSubmit={handleAddRole} className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              placeholder="e.g. AI Engineer"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              className="px-3 py-1.5 text-xs bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
              autoFocus
            />
            <button
              type="submit"
              disabled={isPending}
              className="px-3 py-1.5 text-xs bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 font-medium"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-2 py-1.5 text-xs text-neutral-500 hover:text-neutral-700"
            >
              Cancel
            </button>
          </form>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center gap-1.5 bg-neutral-900 hover:bg-neutral-800 text-white px-4 py-2 rounded-lg text-xs font-medium shadow-2xs transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Custom Role
          </button>
        )}
      </div>

      {error && (
        <div className="text-xs bg-red-50 text-red-600 border border-red-200 p-3 rounded-xl">
          {error}
        </div>
      )}

      {/* Role Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {roles.map((role) => {
          // Filter tasks assigned to this role, OR if no tasks assigned to role specifically, match categories
          const roleTasks = allTasks.filter((t) => t.roleId === role.id);
          const totalRoleTasks = roleTasks.length;
          const completedRoleTasks = roleTasks.filter((t) => t.completed).length;
          const roleTotalPct =
            totalRoleTasks > 0
              ? Math.round((completedRoleTasks / totalRoleTasks) * 100)
              : 0;

          // Group by category for this role
          const categoryBreakdown = categories.map((cat) => {
            const catRoleTasks = roleTasks.filter((t) => t.categoryId === cat.id);
            const total = catRoleTasks.length;
            const completed = catRoleTasks.filter((t) => t.completed).length;
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
            return {
              categoryName: cat.name,
              total,
              completed,
              pct,
            };
          }).filter((item) => item.total > 0);

          return (
            <div
              key={role.id}
              className="bg-white border border-neutral-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-100">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-neutral-500" />
                    <h3 className="text-base font-bold text-neutral-900">
                      {role.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold bg-neutral-900 text-white px-2.5 py-1 rounded-md">
                      {roleTotalPct}% Total
                    </span>
                    <button
                      onClick={() => handleDeleteRole(role.id)}
                      className="text-neutral-400 hover:text-red-600 p-1"
                      title="Delete role"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Overall Role Bar */}
                <div className="mb-5 bg-neutral-50 p-3 rounded-lg border border-neutral-200">
                  <div className="flex justify-between text-xs font-medium text-neutral-700 mb-1.5">
                    <span>Target Readiness</span>
                    <span>
                      {completedRoleTasks} / {totalRoleTasks} topics completed
                    </span>
                  </div>
                  <div className="w-full bg-neutral-200 h-3 rounded-full overflow-hidden">
                    <div
                      className="bg-neutral-900 h-full transition-all duration-300 rounded-full"
                      style={{ width: `${roleTotalPct}%` }}
                    />
                  </div>
                </div>

                {/* Category-wise Breakdown */}
                <div className="space-y-3">
                  <div className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                    Category Breakdown
                  </div>

                  {categoryBreakdown.length === 0 ? (
                    <div className="text-xs text-neutral-400 italic py-2">
                      No topics assigned to this role yet. Edit topics in day cards to assign them to {role.name}.
                    </div>
                  ) : (
                    categoryBreakdown.map((item) => (
                      <div key={item.categoryName} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium text-neutral-800">
                          <span>{item.categoryName}</span>
                          <span>
                            {item.completed}/{item.total} ({item.pct}%)
                          </span>
                        </div>
                        <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden border border-neutral-200">
                          <div
                            className="bg-emerald-600 h-full transition-all duration-300 rounded-full"
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
