# Développement

Le projet utilise Node.js 24, y compris sur Vercel et dans GitHub Actions.
Avec nvm, lancez `nvm use`, puis `pnpm install`.
Configurez `DATABASE_URL` dans `.env.local` pour votre branche Neon de développement,
puis lancez `pnpm db:migrate` et `pnpm dev`.

## Suggestions de restaurants

La migration crée un annuaire vide, indépendant des restaurants privés. La
saisie manuelle fonctionne même sans import. Pour charger les suggestions après
la migration, exportez `DATABASE_URL` vers la base cible (connexion PostgreSQL
directe) dans le terminal. Le script Python ne lit pas les fichiers `.env`.

```sh
python3 -m venv /tmp/restaurating-import
/tmp/restaurating-import/bin/python -m pip install -r scripts/requirements.txt
/tmp/restaurating-import/bin/python scripts/import-restaurants.py
```

DuckDB lit la dernière version de [Overture Places](https://docs.overturemaps.org/guides/places/)
sur S3. L'import retient les restaurants de France métropolitaine, Corse comprise,
avec nom et ville, ouverts ou de statut inconnu. La couverture est partielle et
des doublons restent possibles. La rue sert à distinguer les suggestions.
La sélection ne copie que le nom et la ville dans le formulaire.

Le workflow **Refresh restaurant directory** s'exécute le 28 de chaque mois
à 04 h 15 UTC depuis `main`. Il réutilise la variable GitHub `NEON_PROJECT_ID`
et le secret `NEON_API_KEY` des tests pour accéder à `restaurating_db` sur la
branche Neon `main`. Après la migration, on peut lancer le premier import
sans attendre depuis **Actions → Refresh restaurant directory → Run workflow**
en choisissant la branche GitHub `main`.

Chaque import remplace l'annuaire en une transaction. Il intègre les nouvelles
adresses, actualise les fiches et retire celles qui ne figurent plus dans
l'extrait. En cas d'échec, l'annuaire précédent reste disponible.

# TODOS

- [] fixer la taille des cartes de restaurants
- [x] page de "sign-in" a modifier lors de la deconnexion
- [] modifier le favicon "T3"
- [] épurer l'UI
- [] version mobile/responsive
