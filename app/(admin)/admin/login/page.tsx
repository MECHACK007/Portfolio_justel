import Link from "next/link";
import { redirect } from "next/navigation";
import ActionForm, { Submit } from "@/components/admin/ActionForm";
import { btnCls, inputCls } from "@/components/admin/styles";
import AuthLayout, { authLink } from "@/components/admin/AuthLayout";
import Icon from "@/components/admin/Icon";
import PasswordField from "@/components/admin/PasswordField";
import { login } from "@/server/actions/auth";
import { adminOrNull } from "@/server/auth/session";
import { csrfAnonymous } from "@/server/security/csrf";

export const dynamic = "force-dynamic";
export const metadata = { title: "Connexion" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  // Base injoignable (MySQL arrêté, mauvaise config) : message clair au lieu d'une page d'erreur
  let dbDown = false;
  try {
    if (await adminOrNull()) redirect("/admin"); // session valide : directement au tableau de bord
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_")) throw e;
    console.error("[login]", e instanceof Error ? e.message : e);
    dbDown = true;
  }
  const { reset } = await searchParams;
  return (
    <AuthLayout
      icon="lock"
      title="Connexion"
      intro="Espace réservé à l'administratrice du site."
      footer={
        <>
          <Link href="/admin/mot-de-passe-oublie" className={authLink}>
            <Icon name="key" className="h-4 w-4" /> Mot de passe oublié ?
          </Link>
          <Link href="/" className={authLink}>
            <Icon name="arrowLeft" className="h-4 w-4" /> Retour au site
          </Link>
        </>
      }
    >
      {reset && (
        <p role="status" className="mb-5 flex items-start gap-2 rounded-xl bg-green-50 px-3.5 py-2.5 text-sm font-semibold text-green-800">
          <Icon name="checkCircle" className="mt-0.5 h-4 w-4" /> Mot de passe modifié. Vous pouvez vous connecter.
        </p>
      )}
      {dbDown && (
        <p role="alert" className="mb-5 flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-800">
          <Icon name="alert" className="mt-0.5 h-4 w-4" /> La base de données est injoignable. Vérifiez que MySQL est démarré (WAMP), puis rechargez la page.
        </p>
      )}
      <ActionForm action={login} csrf={csrfAnonymous("login")}>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email</label>
          <div className="relative">
            <Icon name="mail" className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-plum/40" />
            <input id="email" name="email" type="email" autoComplete="username" required autoFocus className={`${inputCls} pl-11`} />
          </div>
        </div>
        <PasswordField name="password" label="Mot de passe" autoComplete="current-password" />
        <Submit className={`${btnCls} mt-1 w-full py-3`}>
          Se connecter <Icon name="arrowRight" className="h-4 w-4" />
        </Submit>
      </ActionForm>
    </AuthLayout>
  );
}
