"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Flame, Trophy, CheckCircle2, Calendar, Percent, Layers } from "lucide-react";

interface AnalyticsClientProps {
  totalDays: number;
  completedDays: number;
  totalTasks: number;
  completedTasks: number;
  overallProgress: number;
  currentStreak: number;
  bestStreak: number;
  weeklyData: { dayName: string; completed: number; total: number }[];
  categoryBreakdown: { categoryName: string; total: number; completed: number; pct: number }[];
}

export function AnalyticsClient({
  totalDays,
  completedDays,
  totalTasks,
  completedTasks,
  overallProgress,
  currentStreak,
  bestStreak,
  weeklyData,
  categoryBreakdown,
}: AnalyticsClientProps) {
  return (
    <div className="space-y-6 font-mono">
      {/* Header */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-neutral-200 shadow-2xs">
        <h1 className="text-lg sm:text-xl font-extrabold text-neutral-900 tracking-tight">
          Preparation Analytics
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Detailed metrics, daily streaks, weekly activity, and category mastery
        </p>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 p-4 rounded-xl shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-neutral-400">
            <span className="text-[11px] uppercase tracking-wider font-semibold">Total Days</span>
            <Calendar className="w-4 h-4 text-neutral-500" />
          </div>
          <div className="text-2xl font-extrabold text-neutral-900">
            {totalDays} <span className="text-xs font-normal text-neutral-500">({completedDays} done)</span>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 p-4 rounded-xl shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-neutral-400">
            <span className="text-[11px] uppercase tracking-wider font-semibold">Tasks Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-neutral-900">
            {completedTasks} / {totalTasks}
          </div>
        </div>

        <div className="bg-white border border-neutral-200 p-4 rounded-xl shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-neutral-400">
            <span className="text-[11px] uppercase tracking-wider font-semibold">Current Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-neutral-900">
            {currentStreak} <span className="text-xs font-normal text-neutral-500">days</span>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 p-4 rounded-xl shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-neutral-400">
            <span className="text-[11px] uppercase tracking-wider font-semibold">Best Streak</span>
            <Trophy className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-extrabold text-neutral-900">
            {bestStreak} <span className="text-xs font-normal text-neutral-500">days</span>
          </div>
        </div>
      </div>

      {/* Main Charts & Breakdown Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weekly Progress Chart */}
        <div className="bg-white border border-neutral-200 p-5 rounded-xl shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide">
              Weekly Progress (Topics Done)
            </h3>
            <span className="text-xs text-neutral-500 font-medium">Last 7 Days</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis
                  dataKey="dayName"
                  stroke="#888888"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#171717",
                    borderColor: "#171717",
                    borderRadius: "8px",
                    color: "#ffffff",
                    fontSize: "12px",
                    fontFamily: "monospace",
                  }}
                  itemStyle={{ color: "#ffffff" }}
                />
                <Bar dataKey="completed" radius={[4, 4, 0, 0]}>
                  {weeklyData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.completed > 0 ? "#111111" : "#e5e5e5"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category-wise Progress */}
        <div className="bg-white border border-neutral-200 p-5 rounded-xl shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide">
              Category Breakdown
            </h3>
            <span className="text-xs text-neutral-500 font-medium">Overall %</span>
          </div>

          <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
            {categoryBreakdown.length === 0 ? (
              <div className="text-xs text-neutral-400 italic py-4 text-center">
                No tasks available for category analytics.
              </div>
            ) : (
              categoryBreakdown.map((cat) => (
                <div key={cat.categoryName} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-neutral-800">
                    <span className="uppercase tracking-wider">{cat.categoryName}</span>
                    <span>
                      {cat.completed}/{cat.total} ({cat.pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-neutral-100 h-2.5 rounded-full overflow-hidden border border-neutral-200">
                    <div
                      className="bg-emerald-600 h-full transition-all duration-300 rounded-full"
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
