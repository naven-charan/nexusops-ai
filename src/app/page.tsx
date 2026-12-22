import { OpsPlatform } from "@/components/OpsPlatform";
import { getEnterpriseOverview } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialData = await getEnterpriseOverview("CEO");
  return <OpsPlatform initialData={initialData} />;
}
