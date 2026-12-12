import { AutoServiceShell } from "@/components/AutoServiceShell";
import { getPublicSiteData } from "@/lib/content-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { content, services, qaEntries } = await getPublicSiteData();

  return (
    <AutoServiceShell
      content={content}
      services={services}
      qaEntries={qaEntries}
    />
  );
}
