import DashboardView from "@/components/admin/DashboardView";
import { requireAdmin } from "@/server/auth/session";
import { getAnalytics } from "@/server/services/analytics";
import { listAudit } from "@/server/services/audit";
import { listCvRequests } from "@/server/services/cv-requests";
import { getDashboardCounts } from "@/server/services/dashboard";

export const metadata = { title: "Tableau de bord" };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ periode?: string }> }) {
  await requireAdmin();
  const periode = Number((await searchParams).periode);
  const days = [7, 30, 90].includes(periode) ? periode : 30;
  const [counts, cvAll, log, audience] = await Promise.all([
    getDashboardCounts(),
    listCvRequests(100).catch(() => []),
    listAudit(6).catch(() => []),
    getAnalytics(days),
  ]);
  const pending = cvAll.filter((r) => r.statut === "en_attente");
  return <DashboardView days={days} counts={counts} pending={pending} log={log} audience={audience} />;
}
