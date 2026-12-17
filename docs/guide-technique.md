# Guide technique de Restaurating

L’application utilise Next.js (App Router), React et TypeScript. Les pages serveur lisent les données dans PostgreSQL via Drizzle et le pilote HTTP de Neon. Les composants React côté client gèrent les formulaires et les filtres.

## Lancer l’application

Depuis la racine du dépôt, avec Node.js 24 (`nvm use` si vous utilisez nvm) et pnpm 9.12.3, installez les dépendances. Copiez le modèle uniquement si vous n’avez pas déjà de fichier local.

```sh
pnpm install --frozen-lockfile
cp -n .env.example .env.local
```

Renseignez ces valeurs dans `.env.local` en gardant les secrets hors du dépôt.

| Variable                               | Valeur attendue                                                                                                                      |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`                         | URL PostgreSQL d’une branche Neon dédiée au développement. Le [pilote HTTP](../src/server/db/index.ts) attend un point d’accès Neon. |
| `AUTH_SECRET`                          | Secret local à générer avec `openssl rand -base64 32`.                                                                               |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Identifiants d’un client OAuth web Google avec `http://localhost:3000/api/auth/callback/google` comme URL de redirection autorisée.  |

**Vérifiez la cible avant toute migration.** Une variable `DATABASE_URL` exportée dans le terminal prime sur les fichiers locaux. Utilisez `unset DATABASE_URL` pour reprendre la valeur de `.env.local`.

```sh
pnpm db:migrate
pnpm dev
```

Ouvrez [localhost:3000](http://localhost:3000), connectez-vous et ajoutez une fiche depuis « Mes adresses » sans choisir de catégorie. Vérifiez qu’elle apparaît dans « Sans catégorie » et dans « Mes adresses », puis créez une catégorie et déplacez-y la fiche. Si le schéma est incomplet, `pnpm dev` peut s’arrêter au contrôle `db:check` sans appliquer les migrations.

## Suivre une modification dans le code

### Connexion et accès

[Le proxy](../src/proxy.ts) utilise les [règles de routage](../src/routes.ts) pour rediriger le visiteur vers `/auth/signin` et conserver l’URL demandée. Par défaut, la connexion mène à `/categories`. [Auth.js](../src/auth.ts) utilise des sessions JWT et l’adaptateur Drizzle. [L’écran de connexion](../src/components/auth/social.tsx) affiche Google, même si d’autres fournisseurs existent dans le code.

### Lecture et affichage

- [Mes adresses](<../src/app/(users)/categories/page.tsx>) charge en parallèle les catégories et les restaurants. Les [requêtes de lecture](../src/server/queries/restaurants.ts) limitent les résultats à l’utilisateur connecté via la catégorie.
- [La page d’une catégorie](<../src/app/(users)/categories/[categorySlug]/page.tsx>) résout le slug pour cet utilisateur. Un ancien slug redirige définitivement vers le slug actuel. Un slug inconnu ou inaccessible donne une 404.
- [La liste](../src/components/restaurants/restaurants-list.tsx) applique les [filtres et tris](../src/components/collection/restaurant-view.ts) avant de limiter les cartes affichées. L’export et le tirage au sort portent sur tous les résultats filtrés. Pour les statistiques, une note de zéro compte dans la moyenne, une note absente en est exclue.

### Historique des visites

La migration [0005](../drizzle/0005_restaurant_visits.sql) reprend chaque note existante dans une visite sans date. La description reste sur la fiche. Une visite contient une note, un commentaire ou les deux. Le module de catégorie vérifie le propriétaire du restaurant et limite les modifications à ses propres visites.

PostgreSQL met à jour `restaurant.rating` après chaque écriture dans `visit`. La moyenne arrondie au dixième sert aux cartes, filtres, tris et exports. Les statistiques donnent le même poids à chaque restaurant noté. Pendant la transition, le déclencheur `import_restaurant_rating` reprend les notes écrites par l’ancienne version tant que la fiche ne contient pas de visites saisies dans le nouveau carnet.

### Écriture et règles métier

Pour ajouter un champ à une fiche, suivez le [formulaire](../src/components/restaurants/restaurant-form.tsx), les [schémas Zod](../src/schemas/index.ts), puis [l’action serveur](../src/actions/restaurant-actions.ts). Celle-ci prend l’identité dans la session, valide les données et appelle [categoryModule](../src/server/category/category.ts). Elle traduit ensuite le résultat en message, invalide le cache et indique la destination au client.

Le même module reçoit les [actions sur les catégories](../src/actions/category-actions.ts). Gardez ensemble les règles suivantes, détaillées dans le [glossaire](../CONTEXT.md) et l’[ADR 0001](adr/0001-deepen-category-lifecycle-module.md).

- Un restaurant appartient à une seule catégorie. Sans choix explicite à la création, le module utilise « Sans catégorie » et la crée au besoin dans la même transaction. Le module autorise les déplacements uniquement entre catégories du même utilisateur.
- Pour un utilisateur donné, les noms de catégorie sont uniques après normalisation des accents, de la casse et des espaces. Deux restaurants peuvent porter le même nom.
- La suppression d’une catégorie non vide déplace ses restaurants dans « Sans catégorie » dans la même transaction. Le module crée cette catégorie protégée au besoin.
- Le registre `category_slug` réserve les slugs actuels et historiques jusqu’à la suppression. Les colonnes `category.slug` et `restaurant.userId` sont encore écrites pour compatibilité. Utilisez le registre pour les URL et la catégorie pour déterminer le propriétaire.

Pour modifier le [schéma Drizzle](../src/server/db/schema.ts), lancez `pnpm db:generate`, relisez la migration dans [drizzle/](../drizzle/) et appliquez-la sur une branche isolée. Consultez le [guide des migrations](database-migrations.md) avant un déploiement. Vercel migre la base avant de construire l’application, donc l’ancienne version doit rester fonctionnelle.

## Vérifier une modification

Sans base de données, vérifiez le code et les comportements de la collection (recherche, notes, statistiques et CSV).

```sh
pnpm lint
pnpm typecheck
pnpm exec vitest run src/components/collection/restaurant-view.test.ts
```

La suite complète écrit des données. Dans un terminal dédié, exportez `TEST_DATABASE_URL` avec l’URL d’une **branche Neon jetable**. Utilisez la même cible pour les migrations et les tests.

```sh
export DATABASE_URL="${TEST_DATABASE_URL:?Définissez une branche Neon de test}"
pnpm db:migrate
pnpm test:run
pnpm build
```

Supprimez la branche de test après vérification. Pour chaque PR, [Category integration](../.github/workflows/category-integration.yml) automatise ce cycle, y compris le lint et le contrôle des types.

## Suggestions de restaurants

La [route authentifiée](../src/app/api/restaurants/suggestions/route.ts) reçoit `GET /api/restaurants/suggestions?name=...`. La [recherche](../src/server/restaurant-directory.ts) renvoie jusqu’à cinq suggestions en privilégiant les préfixes. La rue aide à distinguer les homonymes. La sélection copie le nom, la ville et la rue dans la fiche. Le champ Adresse reste modifiable et facultatif. Les cartes affichent uniquement la ville.

### Charger l’annuaire en développement

La migration crée un annuaire vide, indépendant des restaurants privés. La
saisie manuelle fonctionne même sans import. Pour charger les suggestions après
la migration, exportez `DATABASE_URL` vers la branche de développement (connexion PostgreSQL
directe) dans le terminal. Le script Python ne lit pas les fichiers `.env`.

```sh
python3 -m venv /tmp/restaurating-import
/tmp/restaurating-import/bin/python -m pip install -r scripts/requirements.txt
/tmp/restaurating-import/bin/python scripts/import-restaurants.py
```

DuckDB lit la dernière version de [Overture Places](https://docs.overturemaps.org/guides/places/)
sur S3. L'import retient les restaurants de France métropolitaine, Corse comprise,
avec nom et ville, ouverts ou de statut inconnu. La couverture est partielle et
des doublons restent possibles.

### Actualiser l’annuaire sur la branche principale

Le workflow [Refresh restaurant directory](../.github/workflows/restaurant-directory.yml) s'exécute le 28 de chaque mois
à 04 h 15 UTC depuis `main`. Il réutilise la variable GitHub `NEON_PROJECT_ID`
et le secret `NEON_API_KEY` des tests pour accéder à `restaurating_db` sur la
branche Neon `main`. Après la migration, on peut lancer le premier import
sans attendre depuis **Actions → Refresh restaurant directory → Run workflow**
en choisissant la branche GitHub `main`.

Chaque import remplace l'annuaire en une transaction. Il intègre les nouvelles
adresses, actualise les fiches et retire celles qui ne figurent plus dans
l'extrait. En cas d'échec, l'annuaire précédent reste disponible.
