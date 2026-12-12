# Restaurating iOS : plan de réalisation

Date : 5 septembre 2026. Statut : proposition, aucune migration ni modification de l'application engagée.

Objectif : remplacer à terme le produit web par une application iPhone React Native / Expo, avec une navigation et des interactions conçues pour le mobile. Le code actuel a été analysé ; son exécution et les données de production n'ont pas été auditées.

## Choix proposés

| Sujet | Proposition | Motif |
| --- | --- | --- |
| Application | React Native, Expo, TypeScript, Expo Router | Continuité avec React et navigation mobile dédiée |
| Backend | Supabase Postgres + Auth + Data API | Éviter de maintenir un serveur Next.js seulement pour quelques opérations métier |
| Autorisations | Row Level Security et contraintes PostgreSQL | Garantir l'isolation des comptes même quand les requêtes viennent directement du téléphone |
| Code privilégié | Supabase Edge Functions uniquement si nécessaire | Suppression du compte et, plus tard, intégrations avec secrets |
| Accès aux données | supabase-js derrière de petits modules métier | Garder les appels réseau hors des composants d'interface |
| État des données | TanStack Query, types générés depuis Supabase | Chargements, erreurs, rafraîchissements et invalidations explicites |
| Formulaires | React Hook Form + Zod | Réutilisation des règles pertinentes après revue |
| UI | Composants React Native et styles/tokens partagés | Réécrire l'interface sans transporter les dépendances DOM/Radix |
| Migrations | SQL versionné avec Supabase CLI | Une seule source de vérité pour tables, contraintes et politiques |
| Livraison | Development builds Expo, EAS Build/Submit, TestFlight | Tester tôt le vrai environnement iOS et l'authentification |

Supabase ne remplace pas Neon parce que PostgreSQL serait insuffisant. Les deux permettent de conserver un modèle relationnel. L'intérêt ici est de regrouper base, authentification et API alors que le frontend web doit disparaître. En contrepartie, les politiques RLS deviennent du code critique et l'authentification/API créent une dépendance aux services Supabase.

La cible retire Next.js, Auth.js, Drizzle et Radix du produit mobile. Leur suppression du dépôt et l'arrêt des services attendent la fin de la transition. Pas de monorepo web/mobile permanent pour un seul produit à terme. Créer d'abord le projet Expo dans un répertoire indépendant du web ; décider de son emplacement final après la bascule.

Architecture cible : app Expo → Supabase Auth pour l'identité ; app Expo → Data API → PostgreSQL/RLS pour les données ; app Expo → Edge Function authentifiée pour les opérations privilégiées. Aucune clé secrète/service_role dans le téléphone. La clé publique est conçue pour le client ; elle ne remplace jamais les autorisations RLS.

## Périmètre de la première version

- Connexion Google et Apple, session persistante et déconnexion.
- Consultation de tous ses restaurants, recherche par nom/ville, filtres catégorie et note, tri récent/nom/note.
- Création, modification, suppression et fiche complète d'un restaurant.
- Catégories personnelles : création, renommage, modification, suppression et affectation d'un restaurant.
- Note facultative entière de 1 à 5, distincte de l'absence de note.
- Compte, suppression du compte, accès au support et à la politique de confidentialité.
- États de chargement, erreur, liste vide, réseau indisponible et nouvelle tentative.
- Lecture des données déjà mises en cache sans réseau, avec indication de leur ancienneté ; écritures en ligne uniquement.

Propositions à confirmer lors du cadrage : autoriser les restaurants sans catégorie et conserver les restaurants lorsqu'une catégorie est supprimée. Une seule catégorie par restaurant suffit en V1. Ne pas transformer automatiquement une absence de note en statut « à tester ».

Hors V1 : édition hors ligne avec synchronisation, partage entre utilisateurs, notes publiques, réservation, notifications, carte intégrée, photos et recherche Google Places. Ces fonctionnalités peuvent être utiles, mais aucune n'est nécessaire pour remplacer le périmètre actuel. Android reste possible sans devenir un livrable de la première sortie.

## Parcours mobile proposé

- Onglets Restaurants, Catégories et Compte.
- Restaurants comme écran de départ : liste lisible, recherche, filtres et bouton d'ajout accessible.
- Une ligne ouvre une fiche ; la fiche donne accès à la modification et à la suppression.
- Formulaire en écran dédié ou feuille adaptée au clavier, avec sauvegarde explicite et protection contre la perte de saisie.
- Catégories : liste avec compteurs, puis restaurants de la catégorie ; création directement accessible.
- Champs prioritaires nom et ville, description et note facultatives ; erreurs au niveau du champ.
- Tester avec le clavier ouvert, de grandes tailles de texte, VoiceOver, thème sombre et petit écran.

## Checklist ordonnée

### 0. Fixer le périmètre et les décisions de données

- [ ] Confirmer les écrans et fonctionnalités V1 ci-dessus.
- [ ] Confirmer le besoin de reprise des données : tous les comptes, compte personnel seulement, ou départ de zéro. Hypothèse provisoire : conserver les données existantes.
- [ ] Si reprise : inventorier uniquement les données nécessaires, les fournisseurs de connexion, les doublons, les orphelins et les volumes.
- [ ] Valider le comportement de suppression des catégories et les restaurants sans catégorie.
- [ ] Fixer le nom de l'app, son identifiant iOS, les appareils ciblés et les environnements.
- [ ] Vérifier les accès Apple Developer/App Store Connect, Expo, Google OAuth et Supabase.
- [ ] Définir un budget de services et choisir l'offre Supabase selon les sauvegardes et besoins réels, sans supposer que le gratuit suffit à la production.

Terminé quand : périmètre V1, règle de reprise et règles de suppression sont décidés.

### 1. Concevoir et valider l'UX

- [ ] Produire les maquettes des listes, fiche, formulaires, catégories, connexion et compte.
- [ ] Inclure les états vides, erreurs, chargements, mode hors réseau et première utilisation.
- [ ] Définir couleurs, typographie, espacements, boutons, champs et comportement de navigation.
- [ ] Faire parcourir sur iPhone les scénarios ajouter, retrouver, noter et corriger un restaurant.
- [ ] Corriger les points de friction avant de généraliser les composants.

Terminé quand : le parcours principal est compréhensible sur téléphone, y compris avec le clavier ouvert.

### 2. Installer la base technique et prouver une première tranche complète

- [ ] Initialiser Expo/TypeScript/Router avec les versions compatibles au moment de l'implémentation et un lockfile.
- [ ] Séparer développement et production ; configurer les identifiants, liens de retour et variables par environnement.
- [ ] Créer un development build iOS et l'installer sur un vrai appareil.
- [ ] Initialiser Supabase CLI, migrations SQL et données de test locales.
- [ ] Mettre en place formatage, lint, vérification TypeScript et CI minimale.
- [ ] Réaliser une tranche complète : connexion → créer un restaurant → le relire après redémarrage.
- [ ] Vérifier avec deux utilisateurs que le second ne peut pas accéder au restaurant du premier.

Terminé quand : cette tranche fonctionne sur appareil, avant de construire tous les écrans.

### 3. Construire le modèle et ses autorisations

- [ ] Utiliser Supabase Auth comme source d'identité ; créer une table de profil seulement pour les données produit nécessaires.
- [ ] Créer categories et restaurants avec UUID, propriétaire lié à auth.users, dates et contraintes métier.
- [ ] Garantir en base la plage des notes et les champs obligatoires.
- [ ] Définir l'unicité des noms de catégories par utilisateur, et non globalement comme aujourd'hui.
- [ ] Supprimer la dépendance métier aux slugs ; utiliser les UUID pour la navigation mobile.
- [ ] Garantir qu'un restaurant ne peut référencer que la catégorie du même propriétaire, y compris par requête forgée.
- [ ] Implémenter la suppression d'une catégorie de façon atomique selon le comportement retenu ; aucun restaurant orphelin.
- [ ] Activer RLS et définir SELECT/INSERT/UPDATE/DELETE, avec contrôle du propriétaire actuel et futur et interdiction de réattribuer les données à un autre utilisateur.
- [ ] Indexer propriétaire, catégorie et critères de requête utiles ; définir un ordre stable et une pagination pour les listes.
- [ ] Générer les types TypeScript ; exposer des fonctions métier pour les requêtes et mutations.
- [ ] Tester les accès anonymes, intercomptes, changements de propriétaire et catégories étrangères directement via l'API.

Terminé quand : les règles résistent à un client qui ne respecte pas l'interface.

### 4. Finaliser l'identité et le compte

- [ ] Configurer Google pour les bons identifiants iOS et environnements.
- [ ] Ajouter Sign in with Apple et tester les identités utilisant une adresse masquée.
- [ ] Valider les liens de retour à froid et lorsque l'application est déjà ouverte, ainsi que l'annulation de connexion.
- [ ] Configurer la persistance et le renouvellement de session selon les recommandations Expo/Supabase actuelles ; vérifier le stockage retenu sur appareil.
- [ ] Vider/isoler les caches privés lors de la déconnexion ou d'un changement de compte.
- [ ] Définir le comportement de liaison Google/Apple pour éviter les comptes en double ; ne pas fusionner des comptes arbitrairement sur la seule base d'un email fourni par le client.
- [ ] Ajouter une suppression de compte depuis l'app, avec confirmation et fonction serveur vérifiant l'identité ; supprimer les données et traiter les obligations du fournisseur Apple.
- [ ] Tester expiration de session, reconnexion, suppression partielle et nouvelle tentative.

Terminé quand : un utilisateur peut se connecter, revenir plus tard et supprimer son compte sans intervention manuelle.

### 5. Construire le produit mobile

- [ ] Implémenter navigation et composants partagés validés par les maquettes.
- [ ] Construire liste, recherche, filtres, tris, pagination et rafraîchissement manuel.
- [ ] Construire fiche restaurant et formulaires d'ajout/modification.
- [ ] Construire catégories et changement de catégorie d'un restaurant.
- [ ] Implémenter confirmations de suppression et retour utilisateur après sauvegarde/échec.
- [ ] Prévenir les doublons liés aux doubles appuis ; garder la saisie si une requête échoue.
- [ ] Configurer le cache en lecture, sa séparation par compte et sa purge ; ne pas promettre une synchronisation hors ligne.
- [ ] Tester retour d'arrière-plan, coupure réseau pendant une sauvegarde et rafraîchissement des compteurs.
- [ ] Finaliser clavier, zones sûres de l'écran, accessibilité, tailles de texte et thème sombre.

Terminé quand : les fonctionnalités V1 sont utilisables de bout en bout avec des données réalistes.

### 6. Reprendre les données, si demandé

- [ ] Préparer export/sauvegarde de Neon et un script de transformation relançable.
- [ ] Définir une correspondance entre anciens identifiants utilisateurs et identités Supabase vérifiées.
- [ ] Traiter les comptes Google existants, les éventuels mots de passe et les identités Apple séparément ; les sessions NextAuth ne sont pas transférées telles quelles.
- [ ] Importer catégories/restaurants en conservant notes, dates et associations ; contrôler collisions de noms et données invalides.
- [ ] Répéter la migration dans un environnement de test et comparer comptes, nombres d'entrées et échantillons par propriétaire.
- [ ] Choisir une courte période de gel des écritures web pour l'import final plutôt qu'une double écriture permanente.
- [ ] Préparer retour arrière et communication de reconnexion avant la bascule.

Terminé quand : les utilisateurs concernés retrouvent les bonnes données après reconnexion. Si départ de zéro, omettre l'import ; l'arrêt des anciens services reste une étape distincte.

### 7. Vérifier la version distribuable

- [ ] Ajouter les tests utiles : isolation RLS, contraintes, suppression de catégorie/compte, principales erreurs de sauvegarde.
- [ ] Automatiser quelques parcours critiques de bout en bout ; ne pas multiplier les tests de simple rendu.
- [ ] Tester petits/grands iPhone, VoiceOver, texte agrandi, démarrage à froid, mauvais réseau et session expirée.
- [ ] Configurer le suivi des erreurs avec filtrage des données personnelles et un moyen de contacter le support.
- [ ] Vérifier migrations reproductibles, sauvegarde/restauration et absence de secrets dans le bundle mobile.
- [ ] Distribuer une bêta TestFlight et corriger les retours d'usage réels.

Terminé quand : aucun défaut bloquant connu sur les parcours V1 et la reprise des données.

### 8. Publier et retirer le produit web

- [ ] Préparer icône, captures, description, URL de support et politique de confidentialité.
- [ ] Vérifier les déclarations de données, SDK utilisés, exigences de confidentialité et règles Apple au moment de la soumission.
- [ ] Fournir les accès/instructions nécessaires à la revue de l'app et vérifier la suppression de compte.
- [ ] Produire le build de production, soumettre et traiter les éventuels retours de revue.
- [ ] Effectuer la bascule des données selon le scénario retenu et vérifier les premiers usages.
- [ ] Conserver temporairement la possibilité de retour arrière ; retirer ensuite le serveur web, Neon et les anciennes clés devenues inutiles après vérification de leurs dépendances.
- [ ] Garder uniquement une petite présence web si nécessaire pour support, confidentialité et liens ; aucune obligation de garder l'application Next.js.
- [ ] Documenter le fonctionnement des builds, migrations, sauvegardes et mises à jour. Garder le backend compatible avec les anciennes versions mobiles encore installées.

Terminé quand : app disponible, données vérifiées, exploitation documentée et services anciens retirés après validation de la bascule.

## Ordre de travail et estimation

Ordre critique : cadrage → UX et preuve technique → modèle/RLS/auth → fonctionnalités → reprise éventuelle → TestFlight → publication → retrait du web. La préparation App Store commence tôt ; elle ne doit pas attendre la fin du développement.

Estimation de planification pour une personne expérimentée à temps plein : environ 5 à 8 semaines pour cette V1, avec marge supplémentaire si la reprise des identités est complexe ou si les choix UX évoluent. Ce n'est pas un devis. Les délais de revue et d'accès aux comptes externes sont séparés. Une maquette fonctionnelle sortira plus tôt qu'une application prête à publier.

Google Places, photos et édition hors ligne doivent être estimés séparément. Supabase ne fournit pas à lui seul une synchronisation locale avec résolution des conflits. Le premier jalon utile est la tranche connexion/création/relecture sur iPhone ; elle validera le choix d'architecture avant les autres écrans.

## Sources techniques

- [Supabase avec Expo React Native](https://supabase.com/docs/guides/getting-started/quickstarts/expo-react-native) : client, variables publiques et accès aux données.
- [Migrations Supabase](https://supabase.com/docs/guides/local-development/database-migrations) : schéma versionné et workflow local.
- [Workflow Expo](https://docs.expo.dev/workflow/overview/) : development builds et cycle de développement.
- Voir aussi [les vérifications techniques détaillées](../mobile-research.md) pour l'authentification, RLS et les exigences Apple.

Les choix de périmètre, l'architecture proposée et les estimations sont des recommandations pour ce dépôt, pas des garanties des fournisseurs.
