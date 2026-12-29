# Solennité du jour : une seule mesure, des ornements gradués (28 décembre 2026)

Demande de l'utilisateur du 28 décembre 2026 : que le rang de la fête se voie. Avant ce lot, tout jour en blanc portait le double
filet d'or et les pièces d'angle de Noël, le Vendredi saint portait les ornements d'une fête, et « grande fête » était écrit
quatre fois, avec quatre listes de rangs différentes (Aujourd'hui, mois, semaine, année).

Décisions retenues (recommandations du plan du 28 décembre, questions 13 bis) : **le Triduum sacré a l'arche nue** ; **le blanc
ordinaire perd son double filet**.

La recommandation du plan rangeait aussi les dimanches de 1re classe du Carême sous « arche nue ». Ils sont ici `ordinaire` : aucun
ornement de fête (ni second filet, ni pièces d'angle, ni laurier, nom à l'encre), mais les deux croix pattées restent, pour que le
Triduum soit seul à être dépouillé. Pour les dénuder tout à fait, une condition de plus dans `solennite()` suffit : à l'utilisateur
de le dire.

## La mesure

`solennite(jour)` dans `app/src/lib/calendrier.ts` : fonction pure du jour liturgique, qui lit le rang, la couleur et le code
du temporal **déjà calculés par le moteur**. Elle ne décide rien du calendrier et ne touche ni `journee()` ni le contexte.
C'est une **propriété calendaire** (CLAUDE.md § 7), non une dimension dévotionnelle : `dimensions.json` n'est pas touché.

| Degré       | Jours                                                              | 2026-2027 |
| ----------- | ------------------------------------------------------------------ | --------- |
| `nue`       | Jeudi, Vendredi et Samedi saints (`Quad6-4`, `Quad6-5`, `Quad6-6`) | 3         |
| `premiere`  | fêtes de 1re classe, hors Triduum                                  | 31        |
| `deuxieme`  | fêtes de 2e classe en couleur de fête                              | 32        |
| `ordinaire` | tout le reste                                                      | 298       |

Le violet et le noir ne portent jamais d'ornement de fête, quel que soit le rang : les dimanches de 1re classe de l'Avent et du
Carême, la vigile de Noël, les saints Innocents (2e classe en violet) sont `ordinaire`. Un dimanche ou une vigile « de 1re classe »
l'est pour la préséance, non comme fête : `ordinaire` aussi (Quasimodo, Lætare, vigile de la Pentecôte).

À côté, `classe(rang, dimanches?)` lit seulement le rang (1, 2 ou 0). Les vues du calendrier s'en servent pour ce qui est un
**fait à nommer** et non un ornement : la liste « Dimanches et fêtes » du mois, le nom en rubrique dans la semaine, le cerne
« 1re classe » de l'année (qui compte les dimanches de 1re classe, comme la liste sous le mois). Ces trois vues affichent
exactement ce qu'elles affichaient ; il n'y a plus de liste de rangs écrite en dur.

`teinte(jour)` (pastille, bandeau) donne l'or aux fêtes de 1re classe en blanc **ornées** : le Jeudi saint repasse au blanc.

## Ce que chaque degré porte

`Arche.svelte` reçoit `solennite` et la pose en `data-solennite` ; la page d'Aujourd'hui met le nom en couleur d'accent
(`h1.fete`) pour les deux degrés de fête.

| Degré       | Latine                                                                                     | Grecque                                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `nue`       | le filet seul : ni lys, ni croix pattées, ni laurier ; nom à l'encre                       | tapis de fleurs et palmettes ôtés : un bandeau nu à la couleur du jour, la ligne de base ; nom à l'encre |
| `ordinaire` | filet simple, lys à la clé (œuvre en niche), croix pattées ; nom à l'encre                 | tapis de fleurs, palmettes ; nom à l'encre                                                               |
| `deuxieme`  | **second filet** ; nom en couleur d'accent (rubis sur le blanc, or sur les couleurs)       | nom en cinabre                                                                                           |
| `premiere`  | second filet, **pièces d'angle, rameau de laurier** sous le rang ; nom en couleur d'accent | nom en cinabre, **ligne de base doublée**                                                                |

Ce qui change à l'écran : le blanc ordinaire n'a plus ni second filet ni pièces d'angle ; le rameau de laurier, qui paraissait sous
toute œuvre en niche, est réservé à la 1re classe (et paraît aussi quand l'œuvre remplit l'arche) ; le Triduum n'a plus rien ;
les dimanches de 1re classe en violet n'ont plus le nom en or ni les pièces d'angle ; la 2e classe se distingue enfin.
L'arche du mois (Calendrier) garde son habit complet (`solennite="premiere"`). Aucune couleur nouvelle : les contrastes de
`ARCHE_DU_JOUR_2026-12-24.md` valent toujours.

## Tests

- `app/src/lib/solennite.test.ts` : les degrés sur l'année 2026-2027 (34 et 33 jours de 1re et de 2e classe ; 31, 32 et 3 après
  la mesure), le Triduum de chaque année générée, le violet et le noir, `teinte`.
- `app/tests/e2e/solennite.spec.ts` : Noël, Purification, 12 janvier 2027, 1er dimanche de Carême, Vendredi saint, dans les deux
  directions, jour et nuit : ornements présents ou absents, contraste du nom ≥ 4,5, rien ne déborde.

## Suite : l'habit propre des grandes fêtes (lot 11)

Dix-huit fêtes (les douze de 1re classe retenues, six de 2e classe du Seigneur et de la Vierge) recevront un habit qui leur est
propre, par une table livrée évaluée avec `vaut()`. Maquettes seulement pour l'instant, sur la branche `claude/habits-de-fete`,
non fusionnée : elles sont montrées à l'utilisateur avant tout changement visible.
