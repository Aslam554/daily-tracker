import { getDays } from "@/actions/days";
import { getCategories } from "@/actions/categories";
import { calculateStreaks } from "@/lib/streak";
import { AnalyticsClient } from "./analytics-client";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const [allDays, categoriesList] = await Promise.all([
    getDays("asc"),
    getCategories(),
  ]);

  const totalDays = allDays.length;
  const completedDays = allDays.filter((d: any) => {
    const total = d.tasks.length;
    const completed = d.tasks.filter((t: any) => t.completed).length;
    return total > 0 && completed === total;
  }).length;

  const totalTasks = allDays.reduce((sum: number, d: any) => sum + d.tasks.length, 0);
  const completedTasks = allDays.reduce(
    (sum: number, d: any) => sum + d.tasks.filter((t: any) => t.completed).length,
    0
  );

  const overallProgress =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const { currentStreak, bestStreak } = calculateStreaks(allDays);

  // Weekly data calculation (Mon - Sun for last 7 days)
  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const weeklyMap: Record<string, { completed: number; total: number }> = {};
  daysOfWeek.forEach((d) => {
    weeklyMap[d] = { completed: 0, total: 0 };
  });

  const last7Days = allDays.slice(-7);
  last7Days.forEach((d: any) => {
    try {
      const parts = d.date.split("-");
      if (parts.length === 3) {
        const dateObj = new Date(
          parseInt(parts[0]),
          parseInt(parts[1]) - 1,
          parseInt(parts[2])
        );
        const dayIdx = (dateObj.getDay() + 6) % 7; // Convert Sun (0) -> 6, Mon (1) -> 0
        const dayName = daysOfWeek[dayIdx];
        const done = d.tasks.filter((t: any) => t.completed).length;
        weeklyMap[dayName].completed += done;
        weeklyMap[dayName].total += d.tasks.length;
      }
    } catch (e) {
      // ignore
    }
  });

  const weeklyData = daysOfWeek.map((dayName) => ({
    dayName,
    completed: weeklyMap[dayName].completed,
    total: weeklyMap[dayName].total,
  }));

  // Category breakdown
  const allTasks = allDays.flatMap((d: any) => d.tasks);
  const categoryBreakdown = categoriesList.map((cat: any) => {
    const catTasks = allTasks.filter((t: any) => t.categoryId === cat.id);
    const total = catTasks.length;
    const completed = catTasks.filter((t: any) => t.completed).length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      categoryName: cat.name,
      total,
      completed,
      pct,
    };
  }).filter((item: any) => item.total > 0);

  return (
    <AnalyticsClient
      totalDays={totalDays}
      completedDays={completedDays}
      totalTasks={totalTasks}
      completedTasks={completedTasks}
      overallProgress={overallProgress}
      currentStreak={currentStreak}
      bestStreak={bestStreak}
      weeklyData={weeklyData}
      categoryBreakdown={categoryBreakdown}
    />
  );
}
