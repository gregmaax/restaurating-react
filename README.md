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

Pour automatiser l'import, configurez le secret GitHub Actions
`RESTAURANT_DIRECTORY_DATABASE_URL` avec l'URL directe de la base migrée.
Lancez **Refresh restaurant directory** une première fois depuis Actions.
Le workflow s'exécute ensuite le 28 de chaque mois. Chaque import remplace
l'annuaire en une transaction et conserve la version précédente en cas d'échec.

# TODOS

- [] fixer la taille des cartes de restaurants
- [x] page de "sign-in" a modifier lors de la deconnexion
- [] modifier le favicon "T3"
- [] épurer l'UI
- [] version mobile/responsive
