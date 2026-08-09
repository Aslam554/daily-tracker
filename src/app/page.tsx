import { getDays, getTodayDay, getOrCreateTodayDay } from "@/actions/days";
import { getCategories } from "@/actions/categories";
import { getRoles } from "@/actions/roles";
import { DayCard } from "@/components/tracker/day-card";
import { calculateStreaks } from "@/lib/streak";
import { CreateTodayButton } from "./create-today-button";
import { HeaderAddDay } from "@/components/tracker/header-add-day";
import { Trophy, CheckCircle2, ListTodo, Flame, Percent } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [allDays, categoriesList, rolesList] = await Promise.all([
    getDays("desc"),
    getCategories(),
    getRoles(),
  ]);

  const todayStr = new Date().toISOString().split("T")[0];
  const todayDay = allDays.find((d: any) => d.date === todayStr) || null;

  const { currentStreak, bestStreak } = calculateStreaks(allDays);

  const totalTasks = allDays.reduce((sum: number, d: any) => sum + d.tasks.length, 0);
  const completedTasks = allDays.reduce(
    (sum: number, d: any) => sum + d.tasks.filter((t: any) => t.completed).length,
    0
  );
  const overallProgress =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const maxDayNum = allDays.length > 0 ? Math.max(...allDays.map((d: any) => d.dayNumber)) + 1 : 1;

  return (
    <div className="space-y-6">
      {/* Top Banner / Actions Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-theme-card p-4 sm:p-5 rounded-xl border border-theme shadow-2xs font-mono">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-theme-main tracking-tight">
            Road to Offer
          </h1>
          <p className="text-xs text-theme-muted mt-0.5">
            Daily Preparation Tracker & Offer Dashboard
          </p>
        </div>

        <HeaderAddDay suggestedDayNumber={maxDayNum} />
      </div>

      {/* Today's Card Section */}
      <div>
        {todayDay ? (
          <DayCard
            day={todayDay}
            categories={categoriesList}
            roles={rolesList}
            isToday={true}
          />
        ) : (
          <div className="bg-theme-card border border-theme rounded-xl p-8 text-center font-mono space-y-4 shadow-2xs">
            <div className="max-w-md mx-auto space-y-2">
              <h3 className="text-base font-bold text-theme-main uppercase tracking-wide">
                No tracker created for today
              </h3>
              <p className="text-xs text-theme-muted">
                Start tracking your daily preparation topics, DSA questions, and notes for today ({todayStr}).
              </p>
            </div>
            <CreateTodayButton />
          </div>
        )}
      </div>

      {/* Summary Dashboard Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono">
        <div className="bg-theme-card border border-theme p-4 rounded-xl shadow-2xs flex items-center gap-3">
          <div className="p-2.5 bg-theme-subtle rounded-lg text-theme-main">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-theme-muted font-semibold">
              Overall Progress
            </div>
            <div className="text-xl font-extrabold text-theme-main">
              {overallProgress}%
            </div>
          </div>
        </div>

        <div className="bg-theme-card border border-theme p-4 rounded-xl shadow-2xs flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-lg">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-theme-muted font-semibold">
              Current Streak
            </div>
            <div className="text-xl font-extrabold text-theme-main">
              {currentStreak} <span className="text-xs font-normal text-theme-muted">days</span>
            </div>
          </div>
        </div>

        <div className="bg-theme-card border border-theme p-4 rounded-xl shadow-2xs flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-theme-muted font-semibold">
              Tasks Completed
            </div>
            <div className="text-xl font-extrabold text-theme-main">
              {completedTasks} / {totalTasks}
            </div>
          </div>
        </div>

        <div className="bg-theme-card border border-theme p-4 rounded-xl shadow-2xs flex items-center gap-3">
          <div className="p-2.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-lg">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-theme-muted font-semibold">
              Best Streak
            </div>
            <div className="text-xl font-extrabold text-theme-main">
              {bestStreak} <span className="text-xs font-normal text-theme-muted">days</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
