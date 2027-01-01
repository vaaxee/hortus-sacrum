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
| 2. Modèles de courriel (`mailer_subjects_*`, `mailer_templates_*_content`) | **à faire** : l'offre gratuite ne les laisse pas modifier sans SMTP personnel |
| 3. Envoi des courriels (SMTP) | **à faire** (offre gratuite) |

Conséquence : créer un compte, se connecter par mot de passe et retrouver ses données, réglages et « Vos réponses »
compris, marchent. « Mot de passe oublié » et la connexion par code attendent le SMTP et les modèles (point 3).

## Détail (26 déc., branche `claude/connexion-mot-de-passe`)

1. **Migration** `migrations/20261226200000_collection_reglages.sql` (appliquée) : la table `documents` accepte la
   collection « reglages ». Avant elle, tout le reste se synchronisait et ces réglages attendaient sur l'appareil.
2. **Réglages d'authentification** (Dashboard › Authentication, ou API de gestion, `config/auth`). Appliqués :
   `mailer_autoconfirm` et `password_min_length` ; les autres lignes du tableau sont à contrôler avec les courriels :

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

3. **Envoi des courriels (SMTP)**, à faire. Le service fourni par Supabase n'écrit qu'aux adresses des membres de l'organisation, deux
   courriels par heure ; et, constaté le 14 nov., l'offre gratuite ne laisse pas modifier les modèles sans SMTP personnel. Sans SMTP :
   créer un compte et se connecter par mot de passe marchent ; « Mot de passe oublié » et la connexion par code ne marchent que si
   le courriel arrive **et** contient le code. Un lien seul ne suffit pas à l'app de l'écran d'accueil : il s'ouvre dans le
   navigateur, qui n'a pas la clé de la demande (PKCE).

   Tant que rien n'est branché, `app/static/secours.json` porte `{ "courriel": false }` : l'app dit que « Mot de passe oublié » n'est
   pas encore disponible et ne propose pas la connexion par code. Étapes, le jour où l'utilisateur ouvre son compte d'envoi
   (documentations lues le 31 déc. 2026) :
   1. ouvrir un compte gratuit chez Brevo (300 courriels par jour). Sans nom de domaine, il écrit depuis une adresse `brevosend.com` ;
      Resend demande un domaine à soi ;
   2. y vérifier l'adresse d'expéditeur, puis créer une clé SMTP (Settings › SMTP & API) ;
   3. dans Supabase, Authentication › Emails › SMTP Settings : hôte `smtp-relay.brevo.com`, port `587`, identifiant et clé SMTP de
      Brevo, expéditeur vérifié. Aucune de ces valeurs secrètes n'entre dans le dépôt ;
   4. poser les modèles de `modeles/` et contrôler le tableau ci-dessus (30 courriels par heure par défaut) ;
   5. essayer « Mot de passe oublié » avec un compte à soi, et **seulement ensuite** passer `secours.json` à `true`.

## Ancienne version de l'app encore installée

Elle continue de marcher : elle se connecte par courriel et code ou lien, ne connaît pas « reglages » et passe ces lignes. La migration
n'ajoute qu'une valeur permise. Limite : si l'ancienne et la nouvelle version servent en même temps, une mise à la corbeille
ou un favori changé dans l'ancienne peut ne pas l'emporter.

## Effacer

« Effacer mes données du serveur » supprime toutes les lignes du compte (règle RLS existante) et ferme les sessions. Le compte
lui-même (l'adresse, dans `auth.users`) ne peut être supprimé par l'app sans une fonction privilégiée : à faire dans le
Dashboard, ou par une fonction à décider.
