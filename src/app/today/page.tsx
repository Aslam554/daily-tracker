import { getDays, getTodayDay } from "@/actions/days";
import { getCategories } from "@/actions/categories";
import { getRoles } from "@/actions/roles";
import { DayCard } from "@/components/tracker/day-card";
import { CreateTodayButton } from "../create-today-button";
import { HeaderAddDay } from "@/components/tracker/header-add-day";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const [todayDay, allDays, categoriesList, rolesList] = await Promise.all([
    getTodayDay(),
    getDays("desc"),
    getCategories(),
    getRoles(),
  ]);

  const todayStr = new Date().toISOString().split("T")[0];
  const maxDayNum = allDays.length > 0 ? Math.max(...allDays.map((d: any) => d.dayNumber)) + 1 : 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 sm:p-5 rounded-xl border border-neutral-200 shadow-2xs font-mono">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-neutral-900 tracking-tight">
            Today&apos;s Preparation
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Focus on today&apos;s targets and keep the streak alive ({todayStr})
          </p>
        </div>

        <HeaderAddDay suggestedDayNumber={maxDayNum} />
      </div>

      {todayDay ? (
        <DayCard
          day={todayDay}
          categories={categoriesList}
          roles={rolesList}
          isToday={true}
        />
      ) : (
        <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center font-mono space-y-4 shadow-2xs">
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-base font-bold text-neutral-900 uppercase tracking-wide">
              No tracker created for today
            </h3>
            <p className="text-xs text-neutral-500">
              Create today&apos;s day card to start checking off your preparation topics for {todayStr}.
            </p>
          </div>
          <CreateTodayButton />
        </div>
      )}
    </div>
  );
}
