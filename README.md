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
de l'email dans `data/testimonials.json`. Le stockage est isolé dans `lib/reviews/` et prêt pour une base de données :
voir [docs/avis-base-de-donnees.md](docs/avis-base-de-donnees.md) (variable `REVIEWS_DRIVER`).
