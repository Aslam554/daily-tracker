export interface DayWithTasks {
  id: number;
  dayNumber: number;
  date: string;
  tasks: { completed: boolean }[];
}

export function calculateStreaks(allDays: DayWithTasks[]) {
  if (!allDays || allDays.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  // Sort days by dayNumber ascending
  const sortedDays = [...allDays].sort((a, b) => a.dayNumber - b.dayNumber);

  // Map each day to whether it is fully completed (must have at least 1 task, and all tasks completed)
  const dayStatus = sortedDays.map((day) => {
    const total = day.tasks.length;
    const completed = day.tasks.filter((t) => t.completed).length;
    const isCompleted = total > 0 && completed === total;
    return {
      dayNumber: day.dayNumber,
      date: day.date,
      isCompleted,
    };
  });

  let bestStreak = 0;
  let tempStreak = 0;

  for (let i = 0; i < dayStatus.length; i++) {
    if (dayStatus[i].isCompleted) {
      tempStreak += 1;
      if (tempStreak > bestStreak) {
        bestStreak = tempStreak;
      }
    } else {
      tempStreak = 0;
    }
  }

  // Current streak calculation starting from latest day working backward
  let currentStreak = 0;
  let idx = dayStatus.length - 1;

  // If the very latest day is incomplete, check if it's the last entry (e.g. today)
  // If today is incomplete, we can count the streak up to yesterday, provided yesterday was completed.
  if (idx >= 0 && !dayStatus[idx].isCompleted) {
    idx -= 1; // skip incomplete latest day if looking for current active streak
  }

  while (idx >= 0 && dayStatus[idx].isCompleted) {
    currentStreak += 1;
    idx -= 1;
  }

  return {
    currentStreak,
    bestStreak,
  };
}
