# Supabase : compte et synchronisation

L'app marche sans compte et hors ligne. Le compte (courriel et mot de passe) garde ce que l'utilisateur a écrit, coché ou
réglé, et le rend après une réinstallation ou sur un autre appareil. Code : `app/src/lib/compte.ts` (connexion),
`sync.ts` (échanges), `sync-fusion.ts` (qui l'emporte), `sync-reglages.ts` (inventaire de ce qui est gardé),
`MonCompte.svelte` (haut du Profil).

## À appliquer au projet (26 déc., branche `claude/connexion-mot-de-passe`)

Rien de ceci n'a été fait depuis le dépôt.

1. **Migration** `migrations/20261226200000_collection_reglages.sql` : la table `documents` accepte la collection
   « reglages ». Avant elle, tout le reste se synchronise et ces réglages attendent sur l'appareil.
2. **Réglages d'authentification** (Dashboard › Authentication, ou API de gestion, `config/auth`) :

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

3. **Envoi des courriels (SMTP)**. Le service fourni par Supabase n'écrit qu'aux adresses des membres de l'organisation, deux
   courriels par heure ; et, constaté le 14 nov., l'offre gratuite ne laisse pas modifier les modèles sans SMTP personnel. Sans SMTP :
   créer un compte et se connecter par mot de passe marchent ; « Mot de passe oublié » et la connexion par code ne marchent que si
   le courriel arrive **et** contient le code. Un lien seul ne suffit pas à l'app de l'écran d'accueil : il s'ouvre dans le
   navigateur, qui n'a pas la clé de la demande (PKCE).

## Ancienne version de l'app encore installée

Elle continue de marcher : elle se connecte par courriel et code ou lien, ne connaît pas « reglages » et passe ces lignes. La migration
n'ajoute qu'une valeur permise. Limite : si l'ancienne et la nouvelle version servent en même temps, une mise à la corbeille
ou un favori changé dans l'ancienne peut ne pas l'emporter.

## Effacer

« Effacer mes données du serveur » supprime toutes les lignes du compte (règle RLS existante) et ferme les sessions. Le compte
lui-même (l'adresse, dans `auth.users`) ne peut être supprimé par l'app sans une fonction privilégiée : à faire dans le
Dashboard, ou par une fonction à décider.
