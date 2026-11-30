import { notFound } from "next/navigation";
import ActionForm, { Submit } from "@/components/admin/ActionForm";
import { btnCls, btnDangerCls, btnGhostCls } from "@/components/admin/styles";
import Icon, { type IconName } from "@/components/admin/Icon";
import { Avatar, Card, PageHeader, Pill, type PillTone } from "@/components/admin/ui";
import { decideCv } from "@/server/actions/content";
import { requireAdmin } from "@/server/auth/session";
import { getCvRequest, STATUT_LABEL } from "@/server/services/cv-requests";

export const metadata = { title: "Demande de CV" };

const TZ = "Africa/Brazzaville";
const fmt = (d: Date | null) => (d ? d.toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: TZ }) : null);
const TONE: Record<string, PillTone> = { en_attente: "amber", autorisee: "green", refusee: "red", revoquee: "plum" };

/** Page de confirmation : la consultation (GET) ne modifie rien ; chaque décision est un POST explicite. */
export default async function CvDetail({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireAdmin();
  const n = Number((await params).id);
  if (!Number.isInteger(n) || n <= 0) notFound();
  const r = await getCvRequest(n);
  if (!r) notFound();

  // fonction (et non composant) : appelée directement dans le rendu
  const btn = (p: { action: string; label: string; confirm: string; icon: IconName; cls?: string }) => (
    <ActionForm key={p.action} action={decideCv} csrf={s.csrf} className="contents" confirm={p.confirm}>
      <input type="hidden" name="id" value={r.id} />
      <input type="hidden" name="action" value={p.action} />
      <Submit className={p.cls ?? btnCls}>
        <Icon name={p.icon} className="h-4 w-4" /> {p.label}
      </Submit>
    </ActionForm>
  );

  const decided = r.statut !== "en_attente";
  const steps: { label: string; date: string | null; done: boolean; icon: IconName; bad?: boolean }[] = [
    { label: "Demande reçue", date: fmt(r.createdAt), done: true, icon: "inbox" },
    {
      label: r.statut === "refusee" ? "Demande refusée" : r.statut === "revoquee" ? "Lien révoqué" : decided ? "Autorisée, lien envoyé" : "En attente de votre décision",
      date: fmt(r.decidedAt),
      done: decided,
      icon: r.statut === "refusee" || r.statut === "revoquee" ? "xCircle" : "mail",
      bad: r.statut === "refusee" || r.statut === "revoquee",
    },
    { label: "CV téléchargé", date: fmt(r.utiliseLe), done: Boolean(r.utiliseLe), icon: "download" },
  ];

  return (
    <>
      <PageHeader
        icon="file"
        eyebrow="Demande de CV"
        title={r.nom}
        back={{ href: "/admin/cv", label: "Toutes les demandes" }}
        aside={<Pill tone={TONE[r.statut]}>{STATUT_LABEL[r.statut]}</Pill>}
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid content-start gap-6">
          <Card id="d-who" title="Demandeur" icon="user">
            <div className="flex items-center gap-4">
              <Avatar name={r.nom} />
              <div className="min-w-0">
                <p className="font-display text-lg font-extrabold">{r.nom}</p>
                <p className="text-sm text-plum/55">{r.organisation || "Organisation non précisée"}</p>
              </div>
            </div>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-blush/60 p-4">
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-plum/50"><Icon name="mail" className="h-4 w-4" /> Email</dt>
                <dd className="mt-1 break-all font-semibold">
                  <a href={`mailto:${r.email}`} className="hover:text-rose-deep hover:underline">{r.email}</a>
                </dd>
              </div>
              <div className="rounded-2xl bg-blush/60 p-4">
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-plum/50"><Icon name="clock" className="h-4 w-4" /> Reçue le</dt>
                <dd className="mt-1 font-semibold">{fmt(r.createdAt)}</dd>
              </div>
            </dl>
          </Card>

          <Card id="d-why" title="Motif de la demande" icon="quote">
            <blockquote className="relative rounded-2xl bg-blush/60 p-5 pl-6">
              <span aria-hidden="true" className="absolute inset-y-4 left-0 w-1 rounded-full bg-rose-deep" />
              <p className="whitespace-pre-wrap text-lg italic leading-relaxed text-plum/85">{r.motif}</p>
            </blockquote>
          </Card>
        </div>

        <div className="grid content-start gap-6">
          <Card id="d-action" title="Décision" icon="checkCircle" className={r.statut === "en_attente" ? "ring-2 ring-amber-300" : ""}>
            {r.statut === "en_attente" && (
              <>
                <p className="mb-4 text-sm text-plum/70">« Autoriser » envoie immédiatement à {r.email} un lien personnel, valable 48 h et utilisable une seule fois.</p>
                <div className="flex flex-wrap gap-3">
                  {btn({ action: "autoriser", label: "Autoriser et envoyer le lien", icon: "mail", confirm: `Autoriser ${r.nom} ? Un lien de téléchargement unique sera envoyé à ${r.email}.` })}
                  {btn({ action: "refuser", label: "Refuser", icon: "x", cls: btnDangerCls, confirm: "Refuser cette demande ?" })}
                </div>
              </>
            )}
            {r.statut === "autorisee" && (
              <>
                <p className="mb-4 flex items-start gap-2 text-sm text-plum/70">
                  <Icon name={r.utiliseLe ? "checkCircle" : "clock"} className="mt-0.5 h-4 w-4 text-green-700" />
                  {r.utiliseLe ? "Le CV a été téléchargé : le lien est désormais inutilisable." : `Le lien est actif jusqu'au ${fmt(r.expireLe)}. Vous pouvez le révoquer à tout moment.`}
                </p>
                {!r.utiliseLe && btn({ action: "revoquer", label: "Révoquer le lien", icon: "xCircle", cls: btnDangerCls, confirm: "Révoquer le lien ? Il cessera immédiatement de fonctionner." })}
              </>
            )}
            {(r.statut === "refusee" || r.statut === "revoquee") && (
              <>
                <p className="mb-4 text-sm text-plum/70">{r.statut === "refusee" ? "Cette demande a été refusée." : "Le lien a été révoqué."} Vous pouvez encore changer d&apos;avis.</p>
                {btn({ action: "autoriser", label: "Autoriser finalement", icon: "refresh", cls: btnGhostCls, confirm: `Envoyer un nouveau lien à ${r.email} ?` })}
              </>
            )}
          </Card>

          <Card id="d-steps" title="Suivi" icon="activity">
            <ol className="relative grid gap-5">
              <span aria-hidden="true" className="absolute bottom-3 left-[17px] top-3 w-px bg-plum/10" />
              {steps.map((st) => (
                <li key={st.label} className="relative flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ring-4 ring-white ${
                      !st.done ? "bg-plum/5 text-plum/30" : st.bad ? "bg-red-100 text-red-700" : "bg-rose-deep text-white"
                    }`}
                  >
                    <Icon name={st.icon} className="h-4 w-4" />
                  </span>
                  <span className="pt-1">
                    <span className={`block font-semibold ${st.done ? "" : "text-plum/45"}`}>{st.label}</span>
                    <span className="block text-sm text-plum/50">{st.date ?? "—"}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
