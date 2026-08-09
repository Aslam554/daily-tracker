import { getDays } from "@/actions/days";
import { getCategories } from "@/actions/categories";
import { getRoles } from "@/actions/roles";
import { AllDaysClient } from "./all-days-client";

export const dynamic = "force-dynamic";

export default async function AllDaysPage() {
  const [allDays, categoriesList, rolesList] = await Promise.all([
    getDays("desc"),
    getCategories(),
    getRoles(),
  ]);

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <AllDaysClient
      initialDays={allDays}
      categories={categoriesList}
      roles={rolesList}
      todayDateStr={todayStr}
    />
  );
}
