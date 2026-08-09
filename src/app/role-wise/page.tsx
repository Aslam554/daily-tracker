import { getRoles } from "@/actions/roles";
import { getDays } from "@/actions/days";
import { getCategories } from "@/actions/categories";
import { RoleWiseClient } from "./role-wise-client";

export const dynamic = "force-dynamic";

export default async function RoleWisePage() {
  const [rolesList, allDays, categoriesList] = await Promise.all([
    getRoles(),
    getDays("desc"),
    getCategories(),
  ]);

  return (
    <RoleWiseClient
      roles={rolesList}
      allDays={allDays}
      categories={categoriesList}
    />
  );
}
