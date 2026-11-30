import Link from "next/link";
import ActionForm, { Submit } from "@/components/admin/ActionForm";
import { btnCls } from "@/components/admin/styles";
import AuthLayout, { authLink } from "@/components/admin/AuthLayout";
import Icon from "@/components/admin/Icon";
import PasswordField from "@/components/admin/PasswordField";
import { resetPassword } from "@/server/actions/auth";
import { isResetTokenValid } from "@/server/services/account";
import { csrfAnonymous } from "@/server/security/csrf";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nouveau mot de passe" };

export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const valid = await isResetTokenValid(token);
  return (
    <AuthLayout
      icon={valid ? "key" : "alert"}
      title={valid ? "Nouveau mot de passe" : "Lien expiré"}
      intro={valid ? "Choisissez un nouveau mot de passe. Toutes les sessions ouvertes seront fermées." : "Ce lien est invalide, a déjà servi ou a expiré (il est valable 30 minutes)."}
      footer={
        <Link href="/admin/login" className={authLink}>
          <Icon name="arrowLeft" className="h-4 w-4" /> Retour à la connexion
        </Link>
      }
    >
      {valid ? (
        <ActionForm action={resetPassword} csrf={csrfAnonymous("reset")}>
          <input type="hidden" name="token" value={token} />
          <PasswordField name="password" label="Nouveau mot de passe" autoComplete="new-password" minLength={8} autoFocus hint="8 caractères minimum, avec au moins une minuscule, une majuscule et un chiffre." />
          <PasswordField name="confirm" label="Confirmation" autoComplete="new-password" minLength={8} />
          <Submit className={`${btnCls} w-full py-3`}>
            <Icon name="check" className="h-4 w-4" /> Enregistrer le mot de passe
          </Submit>
        </ActionForm>
      ) : (
        <Link href="/admin/mot-de-passe-oublie" className={`${btnCls} w-full py-3`}>
          <Icon name="refresh" className="h-4 w-4" /> Refaire une demande
        </Link>
      )}
    </AuthLayout>
  );
}
