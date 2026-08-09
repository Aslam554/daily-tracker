import { getCategories } from "@/actions/categories";
import { getRoles } from "@/actions/roles";
import { SettingsClient } from "./settings-client";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [categoriesList, rolesList] = await Promise.all([
    getCategories(),
    getRoles(),
  ]);

  return <SettingsClient categories={categoriesList} roles={rolesList} />;
}
