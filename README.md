# Portfolio de Do-Justel PIANDA

Next.js (App Router, TypeScript) · Tailwind CSS v4 · Framer Motion · Lenis · Nodemailer · Zod.
Pages générées statiquement ; seule route dynamique : `POST /api/contact` (runtime Node.js, SMTP).
Aucune dépendance propre à Vercel : le même code tourne sur Vercel et sur un serveur Node.js (Hostinger).

## Lancer le projet

```bash
npm install
cp .env.example .env.local     # puis renseigner le SMTP (voir plus bas)
npm run dev                    # http://localhost:3000
npm run build && npm start     # test de production
npm run lint
```

## Modifier le contenu

Tout est dans [data/](data/) (aucun code à toucher) : `profile.json` (identité, titres, citation, à propos, navigation),
`links.json` (téléphone, WhatsApp, email, LinkedIn, Facebook), `stats.json`, `universes.json` (URLs des 3 sites dédiés),
`techmakers.json`, `conferences.json` (chiffres, pays, événements, thèmes, bandeau, kit média), `impact.json`,
`testimonials.json`, `gallery.json`. Les données actuelles sont **des exemples à remplacer** (clé `_note`).

- **Pays illuminés sur la carte** : codes ISO alpha-2 dans `conferences.json` → `countries` (ex. `"CG"`, `"FR"`).
- **Photos** : déposer les fichiers dans `public/images/` et mettre à jour les chemins (et `w`/`h` pour la galerie).
- **Kit média** : remplacer `public/kit-media.pdf`.
- **Couleurs / polices** : bloc `@theme` de [app/globals.css](app/globals.css) (Tailwind v4 se configure en CSS).
- **URL du site** (SEO, sitemap, Open Graph) : variable `NEXT_PUBLIC_SITE_URL`.

## Remplacer le logo

Le composant `<Logo />` (preloader, navbar, footer, favicon, image Open Graph) affiche « DJP » tant qu'aucun fichier n'existe.
Déposez simplement **`public/logo.svg`** (ou `logo.png`) et relancez le build : rien d'autre à modifier.
Optionnel : `public/logo-light.svg|png` pour les fonds foncés (footer) ; sans lui, le logo est automatiquement passé en blanc.

## Configurer le SMTP (gratuit puis payant)

Le formulaire envoie via SMTP ; le fournisseur ne dépend **que** de variables d'environnement :
`SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, MAIL_FROM, MAIL_TO` (+ `SEND_AUTOREPLY=true|false`).

1. Au départ : créer un compte **Brevo** gratuit (≈ 300 emails/jour), générer une clé SMTP, valider l'expéditeur.
2. Copier `.env.example` vers `.env.local` (local) ou saisir ces variables chez l'hébergeur.
3. Plus tard (offre payante ou autre fournisseur) : changer uniquement les valeurs. `.env.example` donne les équivalents
   pour Gmail (mot de passe d'application), Resend et le SMTP d'une adresse pro Hostinger.

Anti-spam : champ honeypot + 5 envois max. par IP / 10 min (en mémoire, suffisant pour une instance unique).
Ne commitez jamais `.env*` (déjà ignoré, sauf `.env.example`).

## Déployer sur Vercel

1. Pousser le projet sur GitHub.
2. vercel.com → « Add New… → Project » → importer le dépôt (Next.js détecté, réglages par défaut).
3. Settings → Environment Variables : ajouter `NEXT_PUBLIC_SITE_URL` et toutes les variables SMTP de `.env.example`.
4. Deploy. Après chaque modification des variables, redéployer.

## Migrer vers Hostinger (Node.js)

Le projet utilise `output: "standalone"` : le build produit un serveur autonome dans `.next/standalone`.

1. hPanel → Sites web → Ajouter un site → **Application web Node.js** (Node 20+), importer le dépôt GitHub (ou un ZIP).
2. Dans les réglages de l'application : commande de build `npm run build`, commande de démarrage `npm start`
   (fichier d'entrée alternatif : `.next/standalone/server.js`).
3. Ajouter les **variables d'environnement** (celles de `.env.example`) dans le panneau Hostinger, puis relancer le build.
4. Si vous démarrez directement `.next/standalone/server.js`, copier d'abord les ressources statiques :
   ```bash
   cp -r .next/static .next/standalone/.next/static
   cp -r public .next/standalone/public
   PORT=3000 HOSTNAME=0.0.0.0 node .next/standalone/server.js
   ```
5. Pointer le domaine vers l'application et activer le SSL. Pour l'email pro, utiliser le SMTP Hostinger (voir `.env.example`).

## Avis des visiteurs

Page `/avis` : formulaire (note en étoiles + texte), reçu par email pour modération. Pour publier un avis, copier le bloc JSON
de l'email dans `data/testimonials.json`. Le stockage est isolé dans `server/services/reviews/` et prêt pour une base de données :
voir [docs/avis-base-de-donnees.md](docs/avis-base-de-donnees.md) (variable `REVIEWS_DRIVER`).

## Espace admin (`/admin`)

Accès par le symbole © du pied de page (ou directement /admin/login). Mot de passe + 2FA (TOTP) obligatoires.

**Mise en route**
1. Renseigner `DATABASE_URL`, `SESSION_SECRET`, `ENCRYPTION_KEY`, `SITE_URL` (voir `.env.example`).
2. `npm run db:migrate` : crée les tables.
3. `npm run create-admin` : crée le compte (aucune inscription publique).
4. Première connexion sur `/admin/login` : scanner le QR code 2FA et noter les codes de secours.

**Sécurité** : mots de passe bcrypt (coût 12), sessions serveur à jeton haché (cookie `__Host-`, HttpOnly, Secure, SameSite), anti force brute en base, CSRF + contrôle d'origine, secrets 2FA chiffrés AES-256-GCM, CSP et en-têtes de sécurité, images retraitées (EXIF/GPS supprimés), journal d'audit.

**CV** : `private/cv.pdf` n'est plus public. Les visiteurs le demandent sur `/demande-cv`; après validation dans l'admin, un lien personnel à usage unique est envoyé par email.

**Maintenance** : `npm run backup` (mysqldump compressé, rotation de 14), `npm run audit` (dépendances).

## Architecture du code (frontend / backend)

Un seul projet Next.js, avec des responsabilités séparées :

```
app/                  FRONTEND : pages et layouts (affichage uniquement)
  (site)/             pages publiques
  (admin)/admin/      pages de l'espace admin (aucun accès direct à la base)
  api/                routes API FINES : valident l'entrée puis appellent un service
  media/[name]/       route contrôlée qui sert les photos téléversées
components/           FRONTEND : composants UI, animations, formulaires
  admin/              formulaires de l'admin (clients, branchés sur les server actions)
shared/               code partagé frontend + backend, sans secret ni accès serveur
  schemas/            schémas zod (contact, avis, demande de CV)
  types.ts            types communs (ex. résultat d'une action)
  profile.ts, geo.ts, video.ts
server/               BACKEND : chaque fichier commence par import "server-only"
  db/                 connexion MySQL (Drizzle) et schéma des tables
  auth/               mots de passe, sessions, 2FA (TOTP), anti force brute
  security/           chiffrement, CSRF, limitation de débit, origine des requêtes
  mail/               envoi d'emails (SMTP)
  storage/            stockage des photos (local ou S3/R2) et retraitement d'image
  validators/         schémas zod réservés au serveur (mots de passe, contenus admin)
  services/           logique métier : CV, galerie, conférences, témoignages, avis, audit…
  actions/            server actions ("use server") appelées par les formulaires admin
scripts/              outils en ligne de commande (migrate, create-admin, backup)
drizzle/              migrations SQL générées
private/              fichiers non publics (cv.pdf)
uploads/              photos téléversées (stockage local)
```

Règles :
- `app/` et `components/` n'importent ni la base, ni les secrets, ni `fs`/`sharp`/`bcrypt` : ils appellent un service (`server/services`), une server action (`server/actions`) ou une route `app/api`.
- Les routes `app/api` restent minces : contrôle d'origine, débit, validation (schéma zod), puis appel du service.
- `import "server-only"` fait échouer le build si un fichier du dossier `server/` est importé côté navigateur. Seule exception : `server/db/schema.ts`, aussi lu par les scripts CLI.
- Les schémas utilisés des deux côtés (formulaire + API) vivent dans `shared/schemas` : une seule définition, validation côté client (confort) et côté serveur (sécurité).

## Statistiques de visites

Le tableau de bord de l'admin affiche l'audience du site (visiteurs, pages vues, pages les plus vues, provenance, appareils, visiteurs actifs) sur 7, 30 ou 90 jours.
Mesure interne (table `page_views`, route `/api/track`) : aucun cookie, aucune adresse IP stockée, empreinte anonyme renouvelée chaque jour, robots ignorés, données conservées 13 mois.

## Import du contenu du site dans la base

`npm run import-content` copie dans la base le contenu d'origine (galerie, témoignages, conférences, et les 8 rubriques : expertises, réalisations, distinctions, partenaires, formations, programmes, parcours, univers) :
les photos sont retraitées comme un envoi depuis l'admin (WebP, métadonnées supprimées, aperçu flou). Le script est rejouable sans doublon.
Ensuite, la base est la source unique : tout se gère depuis l'admin (menu « Rubriques du site » pour les 8 rubriques).
Les champs de chaque rubrique sont décrits dans `shared/sections.ts` : ajouter un champ là suffit pour qu'il apparaisse dans le formulaire.
Les fichiers JSON ne servent plus que de secours si la base est injoignable.

Mise en ligne : `npm run db:migrate`, puis `npm run import-content`, puis `npm run build`.

## Poids des images

Chaque image envoyée depuis l'admin (tous formats, 20 Mo max) est retraitée : 1920 px max pour les photos, 800 px pour les logos,
WebP compressé de façon adaptative (la qualité baisse par paliers jusqu'à ~350 Ko pour une photo, ~80 Ko pour un logo).
Le site public sert ensuite des versions redimensionnées (AVIF/WebP) selon l'écran ; l'admin affiche des vignettes optimisées.
`npm run optimize-images` recompresse les images déjà envoyées avec les réglages actuels (même nom de fichier).

## Données de villes (liste déroulante des lieux)

Les listes « Pays » et « Ville » de l'admin (Rubriques → Lieux d'intervention et Localités au Congo) s'appuient sur le fichier `server/data/places.json`, tiré de **GeoNames** (villes de plus de 5 000 habitants), sous licence [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Source : <https://www.geonames.org> (fichier `cities5000`). Les coordonnées GPS des lieux sont renseignées automatiquement depuis ce fichier.
