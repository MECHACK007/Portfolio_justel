import AuthLayout from "@/components/admin/AuthLayout";
import SetupForm from "@/components/admin/SetupForm";
import { requirePending } from "@/server/auth/session";
import { prepareTotpSetup } from "@/server/services/account";

export const dynamic = "force-dynamic";
export const metadata = { title: "Activer la 2FA" };

export default async function SetupPage() {
  const s = await requirePending();
  let qr: string | undefined;
  let secret: string | undefined;
  if (!s.admin.totpEnabled) ({ qr, secret } = await prepareTotpSetup(s.admin));
  return (
    <AuthLayout
      icon="shieldCheck"
      title="Vérification en deux étapes"
      intro="Obligatoire pour accéder à l'espace admin : à chaque connexion, un code de votre téléphone sera demandé."
    >
      <SetupForm csrf={s.csrf} enabled={s.admin.totpEnabled} qr={qr} secret={secret} />
    </AuthLayout>
  );
}
