# Première visite : pannes vues en parcours réel (30 déc. 2026)

Branche `claude/premiere-visite`. Des pannes, et une décision de l'utilisateur (point 8). Aucune prière ni
donnée d'utilisateur n'a changé.

## 1. Premier chargement

Mesuré sur Chromium, appareil neuf, serveur local qui compresse comme en production, ligne bridée partagée entre la page et le
service worker. « Texte » : premier mot à l'écran. « Accueil » : le bouton de l'écran de bienvenue répond.

| Ligne | | Texte | Accueil |
|---|---|---|---|
| 1,6 Mbit/s, 150 ms | avant | 3,4 s | 55 s |
| | après | 0,3 s | 24 s |
| 400 kbit/s, 400 ms | avant | 11,8 s | 222 s |
| | après | 0,6 s | 86 s |

- **L'attente** (nom, filet d'or, une phrase) est écrite dans `app/src/app.html` : elle ne dépend d'aucun script.
  `lib/attente.ts` la retire quand le premier écran est prêt. L'app déjà gardée sur l'appareil ne montre la phrase qu'après 1,5 s.
  Si un fichier de l'app n'arrive pas, l'attente le dit et propose de recharger.
- **L'attente double** venait du service worker, qui téléchargeait l'app entière (~34 Mo) en même temps que la page. À la première
  visite, il ne s'installe plus qu'une fois l'app ouverte (`lib/hors-ligne.ts`) ; aux suivantes, tout de suite.
- **Ce qui reste** : 3,7 Mo avant le premier écran, dont `sources.json` (2,1 Mo) et deux années de calendrier (0,8 Mo).
  Pour descendre plus bas, il faudrait ouvrir le parcours avant ces fichiers ; or la synchronisation ne s'installe qu'après eux, et
  les réponses données plus tôt lui échapperaient. À concevoir à part.

## 2 à 4. Première ouverture

- **iPhone** : « Continuer quand même » reste au bas de l'écran (393 × 650, 375 × 560, 320 × 568) ; « J'ai déjà un compte » et
  « Plus tard » suivent en défilant.
- **Consigne d'installation**, écrite une seule fois (`lib/ConsigneIphone.svelte`), d'après le
  [Guide de l'iPhone](https://support.apple.com/fr-fr/guide/iphone/iphea86e5236) lu le 30 déc. 2026 : « Partager » est derrière
  « Plus » (les trois points) dans iOS 26, derrière « Menu de la page » dans iOS 27, sauf si les onglets sont réglés « En bas » ou
  « En haut ». Non essayé sur un vrai iPhone.
- **Compte des prières** : « Votre journée » donne les prières et leur durée, puis les lectures du jour, puis le nombre de lignes à
  cocher, le même que « 0 / 12 » dans la liste (`decompte`).

## 5. Fichier pas encore téléchargé

« Pas de méditation pour ce jour » et « Le Bréviaire romain n'est calculé que pour… » s'affichaient aussi quand le fichier manquait
faute de réseau ; de même à la page du saint et au livre du mois. La page dit maintenant que le fichier n'est pas encore sur
l'appareil, avec « Réessayer », et se remplit seule au retour du réseau (`lib/PasEncoreLa.svelte`). Un échec de réseau n'est plus
gardé en mémoire comme une absence. **Profil › Réglages › « Sans réseau »** dit où en est le téléchargement, puis « Tout est sur cet
appareil ».

## 6. Hors du calendrier livré

Avant le 30 novembre 2025 et après le 29 novembre 2031, « Aujourd'hui » et la fiche imprimée le disent, avec un lien vers
aujourd'hui. Bornes : `CALENDRIER_LIVRE` (`calendrier.ts`), comparées aux fichiers par un essai.

## 7. Fiche du jour imprimée

La seconde feuille ne portait que le fleuron. La note prend maintenant la place qui reste, et s'efface quand il n'en reste pas assez
pour écrire. Contrôle en PDF sur 76 jours de 2026-2027 (direction latine) et 22 (grecque) : aucune seconde feuille vide ; un jour
dans chaque série en garde une seconde, avec du texte. L'icône du Profil ne s'imprime plus.

## 8. L'essentiel d'abord, pour les nouveaux

Décision de l'utilisateur (30 déc. 2026) : qui passe ou quitte l'accueil sans dire son temps commence par « L'essentiel ». Qui
utilisait déjà l'app garde sa liste, et « Tout » choisi reste « Tout », après synchronisation ou sauvegarde. Détail :
`docs/conception/PREMIERE_OUVERTURE.md` › Lot 4.

Essais : `app/tests/e2e/premiere-visite.spec.ts` et `premiere-ouverture.spec.ts` (ordinateur clair et sombre, téléphone) ;
`src/lib/sync.test.ts` pour le compte et la sauvegarde.
