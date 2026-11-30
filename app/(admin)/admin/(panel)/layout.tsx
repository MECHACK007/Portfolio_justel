import AdminShell from "@/components/admin/AdminShell";
import Logo from "@/components/Logo";
import { logout } from "@/server/actions/auth";
import { requireAdmin } from "@/server/auth/session";
import { getDashboardCounts } from "@/server/services/dashboard";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const s = await requireAdmin(); // revérifié à chaque rendu, indépendamment du proxy
  const { cvPending, testimonialsPending } = await getDashboardCounts().catch(() => ({ cvPending: 0, testimonialsPending: 0 }));
  return (
    <AdminShell logo={<Logo variant="mark" size="md" />}
      logoLarge={<Logo variant="full" size="xl" />} email={s.admin.email} csrf={s.csrf} badges={{ "/admin/cv": cvPending, "/admin/temoignages": testimonialsPending }} logoutAction={logout}>
      {children}
    </AdminShell>
  );
}
