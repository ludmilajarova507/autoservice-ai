import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getAdminOverviewData } from "@/lib/admin-service";
import { isAdminAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Панель управления — Апекс Сервис",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const initialData = authenticated ? await getAdminOverviewData() : null;

  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      initialData={initialData}
    />
  );
}
