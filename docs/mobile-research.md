# Notes techniques pour la migration iOS

Sources officielles consultées le 5 septembre 2026. Ces notes justifient les choix du plan mobile. Elles ne constituent pas une migration exécutée.

## Expo et Supabase

Supabase fournit PostgreSQL, Auth et un client JavaScript utilisable depuis Expo. Expo documente cette combinaison. Pour ce carnet privé de restaurants, je recommande de remplacer Neon et Auth.js par Supabase et d'utiliser son API pour les opérations courantes. Le bénéfice attendu vient du regroupement de l'authentification et des accès aux données, pas d'une différence fondamentale entre les bases PostgreSQL. C'est une recommandation d'architecture pour ce projet. [Guide Expo](https://docs.expo.dev/guides/using-supabase/)

Un client mobile peut accéder aux tables via l'API Supabase avec une clé publiable et la session utilisateur. Il faut activer RLS sur les tables exposées, accorder les seuls privilèges nécessaires et écrire les politiques de lecture, insertion, modification et suppression. `auth.uid()` permet de filtrer par propriétaire. Les clés privilégiées restent sur le serveur. Tester explicitement les accès autorisés et refusés pour deux utilisateurs et un client déconnecté. [RLS Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security)

Pour Restaurating, les contraintes SQL doivent aussi empêcher qu'un restaurant soit rattaché à une catégorie d'un autre utilisateur. Les validations React servent l'UX et ne remplacent pas les contraintes de la base. C'est une conséquence du choix d'un accès API direct.

## Authentification mobile

Le quickstart React Native configure le stockage persistant de session, le renouvellement automatique et son démarrage ou arrêt suivant l'état actif de l'app. La documentation consultée utilise AsyncStorage. La persistance ne garantit pas à elle seule un stockage chiffré. Le choix précis de l'adaptateur de stockage doit être validé pendant le premier prototype d'authentification, avec des tests après fermeture de l'app et expiration de session. [Quickstart React Native](https://supabase.com/docs/guides/auth/quickstarts/react-native)

Supabase prend en charge Google sur iOS et fournit des instructions Expo. Il reste nécessaire de configurer les identifiants OAuth et les paramètres du fournisseur. [Google avec Supabase](https://supabase.com/docs/guides/auth/social-login/auth-google)

Supabase recommande la connexion Apple native sur iOS. Le nom complet n'est fourni qu'à la première autorisation et doit être capturé à ce moment si l'app en a besoin. L'obligation de renouveler le secret Apple tous les six mois concerne le flux OAuth web, pas une intégration exclusivement native. [Apple avec Supabase](https://supabase.com/docs/guides/auth/social-login/auth-apple)

Si un parcours utilise une redirection OAuth ou un lien de connexion, configurer le schéma de l'app, les URL de retour autorisées et tester le retour dans une app fermée ou déjà ouverte. [Deep linking Supabase](https://supabase.com/docs/guides/auth/native-mobile-deep-linking)

La liaison d'identités existe dans Supabase, mais elle concerne les identités de ses comptes. Elle ne démontre pas une migration automatique des comptes Auth.js. [Liaison d'identités](https://supabase.com/docs/guides/auth/auth-identity-linking)

## Reprise des utilisateurs existants

Le [schéma actuel](../src/server/db/schema.ts) stocke les utilisateurs Auth.js dans `user`, les identités OAuth dans `account` et les propriétaires métier dans des colonnes texte `userId`. Supabase possède son propre schéma d'authentification. Les relations métier peuvent référencer la clé primaire de `auth.users`. [Gestion des données utilisateur](https://supabase.com/docs/guides/auth/managing-user-data)

Il faut donc inventorier les comptes réellement présents avant de choisir le chemin de reprise. Recommandation pour un petit nombre de comptes Google : tester en préproduction une première connexion Supabase, vérifier l'identité Google côté serveur puis appliquer une correspondance explicite entre ancien identifiant et nouvel identifiant. Conserver les identifiants des catégories et restaurants si possible. Ne pas importer à l'aveugle les sessions ou les jetons Auth.js, ni rattacher des données sur la seule base d'une adresse email déclarée par le client. Prévoir une procédure distincte si des comptes avec mot de passe sont réellement utilisés. Cette procédure est une proposition à valider pour Auth.js. Elle suit le principe documenté par Supabase pour une migration OAuth depuis Auth0, connexion chez le nouveau fournisseur puis correspondance avec l'identifiant social existant, sans présumer que les deux migrations sont identiques. [Migration OAuth documentée](https://supabase.com/docs/guides/platform/migrating-to-supabase/auth0)

## Distribution iOS et comptes

La règle App Store 4.8 demande, lorsqu'une connexion sociale sert au compte principal, une alternative équivalente limitant la collecte et permettant de masquer l'email, sous réserve des exceptions indiquées par Apple. Pour cette app avec Google, je recommande d'ajouter Sign in with Apple. Le texte ne dit pas que toute application doit systématiquement proposer Apple. [Règles App Store](https://developer.apple.com/app-store/review/guidelines/#login-services)

Si l'application permet la création d'un compte, elle doit permettre d'en demander la suppression depuis l'application. Prévoir la suppression des données associées et, pour Apple, la révocation des jetons concernés. [Suppression de compte chez Apple](https://developer.apple.com/support/offering-account-deletion-in-your-app/)

L'API administrative Supabase de suppression d'utilisateur demande une clé privilégiée et doit être appelée côté serveur. Une fonction serveur authentifiée peut vérifier le demandeur puis exécuter cette suppression. [API deleteUser](https://supabase.com/docs/reference/javascript/auth-admin-deleteuser)

## Builds et mises à jour

Prévoir un development build dès le début pour tester les bibliothèques et configurations natives propres à l'app. Expo Go fournit un environnement natif prédéfini et ne représente pas à lui seul la future application distribuée. Les bibliothèques Google natives documentées par Expo nécessitent un development build. [Google côté Expo](https://docs.expo.dev/guides/google-authentication/) [Development builds Expo](https://docs.expo.dev/develop/development-builds/introduction/)

EAS Update nécessite une compatibilité entre la mise à jour et le runtime natif installé. Une modification du code ou des dépendances natives peut nécessiter un nouveau binaire. Ne pas présenter les mises à jour à distance comme un remplacement universel des builds et de la distribution iOS. [Runtime versions Expo](https://docs.expo.dev/eas-update/runtime-versions/)
