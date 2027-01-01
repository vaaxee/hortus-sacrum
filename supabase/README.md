# Supabase : compte et synchronisation

L'app marche sans compte et hors ligne. Le compte (courriel et mot de passe) garde ce que l'utilisateur a écrit, coché ou
réglé, et le rend après une réinstallation ou sur un autre appareil. Code : `app/src/lib/compte.ts` (connexion),
`sync.ts` (échanges), `sync-fusion.ts` (qui l'emporte), `sync-reglages.ts` (inventaire de ce qui est gardé),
`MonCompte.svelte` (haut du Profil).

## État du projet en production (27 déc. 2026)

| | État |
|---|---|
| 1. Migration `collection_reglages` | **appliquée le 27 déc. 2026** |
| 2. Réglages d'authentification : compte ouvert sans attendre de courriel (`mailer_autoconfirm`), mot de passe de 8 caractères (`password_min_length`) | **appliqués le 27 déc. 2026** |
| 2. Modèles de courriel (`mailer_subjects_*`, `mailer_templates_*_content`) | **abandonnés** (décision de l'utilisateur, 1er janv. 2027) |
| 3. Envoi des courriels (SMTP) | **abandonné** (décision de l'utilisateur, 1er janv. 2027) |
| 4. Migration `20270101100000_fautes_signalees` (« Signaler une faute » : table en ajout seul, 100 lignes par jour) | **appliquée le 1er janv. 2027**, accord écrit de l'utilisateur ; lecture anonyme refusée (vérifié) ; numéro de version du serveur à relever |

Conséquence : créer un compte, se connecter par mot de passe et retrouver ses données, réglages et « Vos réponses »
compris, marchent. « Mot de passe oublié » et la connexion par code restent fermés (point 3).

## Détail (26 déc., branche `claude/connexion-mot-de-passe`)

1. **Migration** `migrations/20261226200000_collection_reglages.sql` (appliquée) : la table `documents` accepte la
   collection « reglages ». Avant elle, tout le reste se synchronisait et ces réglages attendaient sur l'appareil.
2. **Réglages d'authentification** (Dashboard › Authentication, ou API de gestion, `config/auth`). Appliqués :
   `mailer_autoconfirm` et `password_min_length` ; les lignes sur les courriels ne servent pas aujourd'hui :

| Réglage | Valeur | Pourquoi |
|---|---|---|
| `external_email_enabled` | `true` | connexion par courriel |
| `disable_signup` | `false` | création de comptes ouverte |
| `mailer_autoconfirm` | `true` | on entre aussitôt, sans attendre de courriel. L'adresse n'est donc pas vérifiée |
| `password_min_length` | `8` | comme dans l'app |
| `mailer_otp_length` | `8` | longueur du code (l'app accepte de 6 à 12 chiffres) |
| `mailer_otp_exp` | `3600` | les courriels et l'app disent « une heure » |
| `uri_allow_list` | contient `https://hortus-sacrum.vercel.app/reglages` | retour des liens des courriels |
| `mailer_subjects_*`, `mailer_templates_*_content` | `modeles/lien-magique.html`, `confirmation.html`, `mot-de-passe.html` (sujet en tête de chaque fichier) | le code `{{ .Token }}` doit y être |

3. **Envoi des courriels (SMTP) : abandonné** (décision de l'utilisateur, 1er janv. 2027 : « on abandonne de brancher les courriels »).
   Aucun service d'envoi, aucun réglage de courriel dans Supabase. `app/static/secours.json` porte `{ "courriel": false }` : l'app dit
   qu'elle ne peut pas remplacer un mot de passe oublié et ne propose pas la connexion par code. Le code de l'app et les modèles de
   `modeles/` sont gardés, sans servir. Pour mémoire : le service fourni par Supabase n'écrit qu'aux membres de l'organisation.

## Ancienne version de l'app encore installée

Elle continue de marcher : elle se connecte par courriel et code ou lien, ne connaît pas « reglages » et passe ces lignes. La migration
n'ajoute qu'une valeur permise. Limite : si l'ancienne et la nouvelle version servent en même temps, une mise à la corbeille
ou un favori changé dans l'ancienne peut ne pas l'emporter.

## Effacer

« Effacer mes données du serveur » supprime toutes les lignes du compte (règle RLS existante) et ferme les sessions. Le compte
lui-même (l'adresse, dans `auth.users`) ne peut être supprimé par l'app sans une fonction privilégiée : à faire dans le
Dashboard, ou par une fonction à décider.
