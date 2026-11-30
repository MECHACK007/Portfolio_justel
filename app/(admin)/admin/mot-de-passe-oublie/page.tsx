import Link from "next/link";
import ActionForm, { Submit } from "@/components/admin/ActionForm";
import { btnCls, inputCls } from "@/components/admin/styles";
import AuthLayout, { authLink } from "@/components/admin/AuthLayout";
import Icon from "@/components/admin/Icon";
import { forgotPassword } from "@/server/actions/auth";
import { csrfAnonymous } from "@/server/security/csrf";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mot de passe oublié" };

export default function ForgotPage() {
  return (
    <AuthLayout
      icon="key"
      title="Mot de passe oublié"
      intro="Indiquez l'email du compte : un lien de réinitialisation, valable 30 minutes, vous sera envoyé."
      footer={
        <Link href="/admin/login" className={authLink}>
          <Icon name="arrowLeft" className="h-4 w-4" /> Retour à la connexion
        </Link>
      }
    >
      <ActionForm action={forgotPassword} csrf={csrfAnonymous("forgot")}>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email</label>
          <div className="relative">
            <Icon name="mail" className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-plum/40" />
            <input id="email" name="email" type="email" autoComplete="username" required autoFocus className={`${inputCls} pl-11`} />
          </div>
        </div>
        <Submit className={`${btnCls} w-full py-3`}>
          <Icon name="mail" className="h-4 w-4" /> Envoyer le lien
        </Submit>
      </ActionForm>
    </AuthLayout>
  );
}
