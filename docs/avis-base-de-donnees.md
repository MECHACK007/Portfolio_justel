# Avis des visiteurs : brancher une base de données

## État actuel
Un visiteur remplit le formulaire de `/avis`. L'avis est **envoyé par email** à `MAIL_TO` pour modération (rien n'est publié
automatiquement). Pour le publier, copier le bloc JSON reçu dans `data/testimonials.json` (liste `items`).

## Le terrain est prêt
Tout le stockage passe par une seule interface : `server/services/reviews/store.ts`.

| Élément | Rôle |
|---|---|
| `shared/schemas/review.ts` | Validation (zod) partagée client + serveur |
| `app/api/reviews/route.ts` | Reçoit le formulaire (honeypot, limitation par IP, validation) puis appelle `getReviewStore().create()` |
| `server/services/reviews/store.ts` | Interface `ReviewStore` (`create`, `listApproved`) + pilote `email` par défaut |
| `server/services/reviews/db-store.ts` | **Pilote base de données : à implémenter** |
| `app/avis/page.tsx` | Affiche `listApproved()` ; régénérée toutes les 60 s (`revalidate = 60`) |

## Passer à la base de données (quand la cliente aura choisi)
1. Choisir un fournisseur (ex. Supabase ou Neon/Postgres : offres gratuites).
2. Créer la table :
   ```sql
   create table reviews (
     id          uuid primary key default gen_random_uuid(),
     name        text not null,
     role        text,
     rating      int  not null check (rating between 1 and 5),
     message     text not null,
     status      text not null default 'pending' check (status in ('pending','approved','rejected')),
     created_at  timestamptz not null default now(),
     approved_at timestamptz
   );
   ```
3. Implémenter les deux méthodes de `server/services/reviews/db-store.ts` :
   - `create(review)` : insérer avec `status = 'pending'`
   - `listApproved()` : sélectionner `status = 'approved'`, du plus récent au plus ancien
4. Ajouter les variables (`DATABASE_URL`, `DATABASE_KEY`…) dans `.env.local` et chez l'hébergeur, puis `REVIEWS_DRIVER=database`.
5. **Modération** : la cliente passe `status` de `pending` à `approved` depuis le tableau de bord du fournisseur
   (ou on ajoute plus tard une petite page d'administration protégée).

Garder la clé d'écriture côté serveur uniquement (jamais de variable `NEXT_PUBLIC_`).
Conserver l'envoi d'un email de notification à chaque nouvel avis est possible : appeler `sendReviewForModeration` dans `create()`.
