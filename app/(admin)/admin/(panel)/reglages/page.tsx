import ActionForm, { Submit } from "@/components/admin/ActionForm";
import { btnDangerCls, btnGhostCls } from "@/components/admin/styles";
import { auditOf } from "@/components/admin/audit-labels";
import Icon from "@/components/admin/Icon";
import PasswordField from "@/components/admin/PasswordField";
import { pageHref } from "@/components/admin/paginate";
import { Card, IconBadge, PageHeader, Pagination, Pill, cardCls } from "@/components/admin/ui";
import { changePassword, logoutOtherSessions, reconfigure2fa, regenerateBackupCodes } from "@/server/actions/auth";
import { requireAdmin } from "@/server/auth/session";
import { countBackupCodesLeft, describeDevice, listActiveSessions } from "@/server/services/account";
import { listAuditPage } from "@/server/services/audit";

export const metadata = { title: "Réglages" };

const TZ = "Africa/Brazzaville";
const day = (d: Date) => d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: TZ });
const time = (d: Date) => d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
const long = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });

/** « il y a 5 min », « il y a 2 h », sinon la date. */
function ago(d: Date) {
  const min = Math.round((Date.now() - d.getTime()) / 60_000);
  if (min < 2) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  if (min < 24 * 60) return `il y a ${Math.round(min / 60)} h`;
  return `le ${long(d)}`;
}

const PW_HINT = "8 caractères minimum, avec au moins une minuscule, une majuscule et un chiffre.";

export default async function Settings({ searchParams }: { searchParams: Promise<{ journal?: string }> }) {
  const s = await requireAdmin();
  const journalPage = Number((await searchParams).journal) || 1;
  const [journal, codesLeft, sessions] = await Promise.all([listAuditPage(journalPage, 25), countBackupCodesLeft(s.admin.id), listActiveSessions(s.admin.id)]);
  const log = journal.rows;
  const others = sessions.filter((x) => x.id !== s.id).length;
  const lowCodes = codesLeft <= 3;

  // Journal regroupé par jour
  const byDay = new Map<string, typeof log>();
  for (const e of log) {
    const k = day(e.l.createdAt);
    byDay.set(k, [...(byDay.get(k) ?? []), e]);
  }

  const checks = [
    { ok: true, label: "Mot de passe défini" },
    { ok: s.admin.totpEnabled, label: "Vérification en deux étapes active" },
    { ok: !lowCodes, label: lowCodes ? `Plus que ${codesLeft} code${codesLeft > 1 ? "s" : ""} de secours` : `${codesLeft} codes de secours disponibles` },
  ];

  return (
    <>
      <PageHeader icon="gear" eyebrow="Compte" title="Réglages" description="Votre compte, sa sécurité, les appareils connectés et l'historique des actions." />

      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
        {/* Colonne profil */}
        <div className="grid content-start gap-6">
          <section aria-labelledby="profile-title" className={`${cardCls} overflow-hidden`}>
            <div className="relative bg-plum px-6 pb-14 pt-6 text-blush">
              <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-rose-deep/45 blur-3xl" />
              <p className="relative text-xs font-bold uppercase tracking-[0.22em] text-gold">Administratrice</p>
            </div>
            <div className="-mt-10 px-6 pb-6">
              <span aria-hidden="true" className="relative grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-rose-deep to-plum font-display text-3xl font-extrabold text-white ring-4 ring-white">
                {s.admin.email[0]?.toUpperCase()}
              </span>
              <h2 id="profile-title" className="mt-4 break-all font-display text-lg font-extrabold normal-case tracking-normal">{s.admin.email}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-plum/55">
                <Icon name="calendar" className="h-4 w-4" /> Compte créé le {long(s.admin.createdAt)}
              </p>
            </div>
          </section>

          <Card title="Niveau de sécurité" icon="shieldCheck">
            <ul className="grid gap-3">
              {checks.map((c) => (
                <li key={c.label} className="flex items-center gap-3 text-sm font-semibold">
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${c.ok ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                    <Icon name={c.ok ? "check" : "alert"} className="h-4 w-4" />
                  </span>
                  <span className={c.ok ? "" : "text-amber-900"}>{c.label}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Colonne principale */}
        <div className="grid content-start gap-6">
          <Card id="password" title="Mot de passe" icon="key" description="Changer le mot de passe ferme la session sur vos autres appareils.">
            <ActionForm action={changePassword} csrf={s.csrf}>
              <PasswordField name="current" label="Mot de passe actuel" autoComplete="current-password" />
              <div className="grid gap-4 sm:grid-cols-2">
                <PasswordField name="password" label="Nouveau mot de passe" autoComplete="new-password" minLength={8} hint={PW_HINT} />
                <PasswordField name="confirm" label="Confirmation" autoComplete="new-password" minLength={8} />
              </div>
              <div>
                <Submit>
                  <Icon name="check" className="h-4 w-4" /> Enregistrer le mot de passe
                </Submit>
              </div>
            </ActionForm>
          </Card>

          <Card
            id="twofa"
            title="Vérification en deux étapes"
            icon="shield"
            description="Un code de votre téléphone est demandé à chaque connexion."
            action={<Pill tone="green" icon="check">Active</Pill>}
          >
            {/* Codes de secours restants */}
            <div className="rounded-2xl bg-blush/60 p-4">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold">Codes de secours restants</span>
                <span className={`font-display text-lg font-extrabold ${lowCodes ? "text-amber-700" : "text-plum"}`}>{codesLeft} / 10</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-plum/10" role="presentation">
                <div className={`h-full rounded-full ${lowCodes ? "bg-amber-500" : "bg-rose-deep"}`} style={{ width: `${(codesLeft / 10) * 100}%` }} />
              </div>
              <p className="mt-2 text-xs text-plum/60">Ils permettent de vous connecter si vous n&apos;avez plus votre téléphone. Chaque code ne sert qu&apos;une fois.</p>
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-2">
              <div>
                <h3 className="flex items-center gap-2 font-semibold">
                  <Icon name="refresh" className="h-4 w-4 text-rose-deep" /> Nouveaux codes de secours
                </h3>
                <p className="mb-3 mt-1 text-sm text-plum/60">Les anciens codes cesseront de fonctionner.</p>
                <ActionForm action={regenerateBackupCodes} csrf={s.csrf}>
                  <PasswordField name="current" label="Votre mot de passe" autoComplete="current-password" />
                  <div>
                    <Submit className={btnGhostCls}>
                      <Icon name="key" className="h-4 w-4" /> Générer 10 nouveaux codes
                    </Submit>
                  </div>
                </ActionForm>
              </div>
              <div className="rounded-2xl p-4 ring-1 ring-red-200">
                <h3 className="flex items-center gap-2 font-semibold text-red-800">
                  <Icon name="phone" className="h-4 w-4" /> Changer de téléphone
                </h3>
                <p className="mb-3 mt-1 text-sm text-plum/60">L&apos;ancien téléphone et tous les codes de secours seront invalidés. Vous scannerez un nouveau QR code.</p>
                <ActionForm action={reconfigure2fa} csrf={s.csrf} confirm="Reconfigurer la 2FA ? L'ancien téléphone et les codes de secours ne fonctionneront plus.">
                  <PasswordField name="current" label="Votre mot de passe" autoComplete="current-password" />
                  <div>
                    <Submit className={btnDangerCls}>
                      <Icon name="refresh" className="h-4 w-4" /> Reconfigurer la 2FA
                    </Submit>
                  </div>
                </ActionForm>
              </div>
            </div>
          </Card>

          <Card
            id="devices"
            title="Appareils connectés"
            icon="monitor"
            description={`${sessions.length} session${sessions.length > 1 ? "s" : ""} active${sessions.length > 1 ? "s" : ""}. Une session expire après 8 h d'inactivité.`}
          >
            <ul className="grid gap-3">
              {sessions.map((x) => {
                const dev = describeDevice(x.userAgent);
                const me = x.id === s.id;
                return (
                  <li key={x.id} className={`flex items-center gap-4 rounded-2xl p-4 ${me ? "bg-rose-deep/5 ring-1 ring-rose-deep/20" : "bg-blush/60"}`}>
                    <IconBadge name={dev.mobile ? "phone" : "monitor"} tone={me ? "rose" : "plum"} />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 font-semibold">
                        {dev.label} {me && <Pill tone="rose">Cet appareil</Pill>}
                      </p>
                      <p className="mt-0.5 text-sm text-plum/55">
                        {x.ip ? `IP ${x.ip} · ` : ""}actif {ago(x.lastSeenAt)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
            {others > 0 && (
              <ActionForm action={logoutOtherSessions} csrf={s.csrf} className="mt-4 grid gap-3" confirm="Déconnecter tous les autres appareils ?">
                <div>
                  <Submit className={btnDangerCls}>
                    <Icon name="logout" className="h-4 w-4" /> Déconnecter les {others} autre{others > 1 ? "s" : ""} appareil{others > 1 ? "s" : ""}
                  </Submit>
                </div>
              </ActionForm>
            )}
          </Card>
        </div>
      </div>

      {/* Journal */}
      <Card id="journal" title="Journal d'activité" icon="activity" description={journal.total ? `Actions récentes sur l'espace admin (connexions, modifications, décisions) · ${journal.from}–${journal.to} sur ${journal.total}. Effacées automatiquement après 72 h (30 jours pour les événements de sécurité).` : "Aucune action récente. Le journal est éphémère : chaque événement est effacé après 72 h (30 jours pour la sécurité)."} className="mt-6">
        {log.length ? (
          <div className="grid gap-6">
            {[...byDay.entries()].map(([d, entries]) => (
              <div key={d}>
                <p className="mb-2 text-xs font-bold uppercase tracking-widest text-plum/45">{d}</p>
                <ul className="grid gap-1">
                  {entries.map(({ l, email }) => {
                    const a = auditOf(l.action);
                    return (
                      <li key={l.id} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-blush/60">
                        <span
                          aria-hidden="true"
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${a.warn ? "bg-red-100 text-red-700" : "bg-rose-deep/10 text-rose-deep"}`}
                        >
                          <Icon name={a.icon} className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`block text-sm font-semibold ${a.warn ? "text-red-800" : ""}`}>{a.label}</span>
                          <span className="block truncate text-xs text-plum/50">
                            {email ?? l.cible ?? "—"}
                            {l.cible && email ? ` · ${l.cible}` : ""}
                            {l.ip ? ` · IP ${l.ip}` : ""}
                          </span>
                        </span>
                        <time dateTime={l.createdAt.toISOString()} className="shrink-0 text-xs font-semibold text-plum/50">
                          {time(l.createdAt)}
                        </time>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-plum/60">Aucune activité enregistrée.</p>
        )}
        {/* Liens de page : on revient directement sur le journal (#journal) */}
        <Pagination page={journal.page} pages={journal.pages} href={(p) => `${pageHref("/admin/reglages", {}, p, "journal")}#journal`} label="Pages du journal" />
      </Card>
    </>
  );
}
