import { redirect } from "next/navigation";
import ActionForm, { Submit } from "@/components/admin/ActionForm";
import { btnCls, inputCls } from "@/components/admin/styles";
import AuthLayout, { authLink } from "@/components/admin/AuthLayout";
import Icon from "@/components/admin/Icon";
import { logout, verify2fa } from "@/server/actions/auth";
import { requirePending } from "@/server/auth/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Vérification en deux étapes" };

export default async function TwoFactorPage() {
  const s = await requirePending();
  if (s.twofaDone && s.admin.totpEnabled) redirect("/admin");
  if (!s.admin.totpEnabled) redirect("/admin/2fa/setup");
  return (
    <AuthLayout
      icon="shieldCheck"
      title="Vérification en deux étapes"
      intro="Ouvrez votre application d'authentification et saisissez le code à 6 chiffres."
      footer={
        <form action={logout}>
          <input type="hidden" name="csrf" value={s.csrf} />
          <button type="submit" className={authLink}>
            <Icon name="arrowLeft" className="h-4 w-4" /> Changer de compte
          </button>
        </form>
      }
    >
      <ActionForm action={verify2fa} csrf={s.csrf}>
        <div>
          <label htmlFor="code" className="mb-1.5 block text-sm font-semibold">Code de vérification</label>
          <input
            id="code"
            name="code"
            inputMode="text"
            autoComplete="one-time-code"
            autoFocus
            required
            maxLength={20}
            placeholder="000 000"
            className={`${inputCls} text-center font-mono text-2xl tracking-[0.4em]`}
          />
          <p className="mt-2 flex items-start gap-1.5 text-xs text-plum/55">
            <Icon name="info" className="mt-px h-3.5 w-3.5" /> Plus de téléphone ? Saisissez l&apos;un de vos codes de secours (format xxxxx-xxxxx).
          </p>
        </div>
        <Submit className={`${btnCls} w-full py-3`}>
          <Icon name="shieldCheck" className="h-4 w-4" /> Valider
        </Submit>
      </ActionForm>
    </AuthLayout>
  );
}
