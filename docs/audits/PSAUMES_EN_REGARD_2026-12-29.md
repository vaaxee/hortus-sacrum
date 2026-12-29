# Psaumes du Bréviaire : le français en face du bon verset latin (29 décembre 2026)

Demande : à Laudes de Noël, psaume 92, le français glissait d'un verset sous le latin. Trouver la cause, mesurer tous les
psaumes, corriger sans changer un mot.

## Cause

Le latin livré vient de Divinum Officium, qui coupe les psaumes pour le chant et numérote chaque **ligne**. Quand un verset
commence au milieu d'une ligne, cette ligne garde le numéro du verset précédent. Le français de Fillion était rangé d'après ces
numéros : le verset se retrouvait en face de la ligne suivante, une ligne trop bas. Exemple, Ps 97, 9 : « à la présence du
Seigneur » = *a conspéctu Dómini*, fin de la ligne 8, et non *quóniam venit judicáre terram*, ligne 9.

Au Ps 92, Fillion coupe en plus autrement que Divinum Officium : les versets 2 et 3 étaient chacun une ligne trop bas.

## Mesure

Le début de chaque verset est lu dans la Vulgate clémentine livrée (`data/ecriture/ps.json`), comparée mot à mot au latin de
l'office : 149 psaumes (le Ps 94, invitatoire, est donné en un bloc), 2 445 débuts trouvés sur 2 447 ; les deux autres (15, 11
et 132, 4) sont vus à la main, avec le Ps 92, que Fillion ne coupe pas comme cette Vulgate.

Contrôle indépendant : un lexique latin-français appris sur les psaumes eux-mêmes, sans dictionnaire, puis le meilleur
alignement de chaque psaume. Il s'accorde avec la Vulgate partout, sauf au Ps 92 (coupure propre à Fillion, retenue) et au
Ps 68, 21, où il place le début une demi-ligne plus loin, dans la même ligne : sans effet.

**Résultat : 92 versets déplacés, dans 47 psaumes.** Aucun mot latin ni français changé (textes comparés avant et après).

## Règle d'affichage

- Un verset français est en face de la ligne latine **où il commence**. Si deux versets commencent dans la même ligne, ils sont
  ensemble en face d'elle.
- `rang_la: 2` : le verset commence dans la seconde de deux lignes qui portent le même numéro.
- Une partie de psaume (« Psalmus N(a-b) ») qui s'ouvre au milieu d'un verset redonne ce verset en tête : sans cela, sa première
  ligne latine n'aurait plus de français en face.

## Versets déplacés (ligne de Divinum Officium, avant → après)

| Psaume | Versets |
|---|---|
| 21 | v. 11 : 11 → 10 ; v. 12 : 12 → 11 ; v. 18 : 18 → 17 (2e) |
| 22 | v. 2 : 2 → 1 ; v. 3 : 3 → 2 |
| 30 | v. 8 : 8 → 7 (2e) ; v. 13 : 13 → 12 (2e) ; v. 14 : 14 → 13 ; v. 16 : 16 → 15 ; v. 18 : 18 → 17 ; v. 19 : 19 → 18 |
| 35 | v. 8 : 8 → 7 (2e) |
| 36 | v. 7 : 7 → 6 ; v. 20 : 20 → 19 |
| 39 | v. 8 : 8 → 7 (2e) |
| 40 | v. 8 : 8 → 7 (2e) |
| 41 | v. 7 : 7 → 6 (2e) ; v. 10 : 10 → 9 (2e) ; v. 12 : 12 → 11 (2e) |
| 45 | v. 10 : 10 → 9 |
| 47 | v. 7 : 7 → 6 |
| 48 | v. 12 : 12 → 11 (2e) |
| 49 | v. 2 : 1 → 1 (2e) ; v. 21 : 21 → 20 |
| 51 | v. 9 : 9 → 8 |
| 54 | v. 3 : 3 → 2 ; v. 4 : 4 → 3 ; v. 12 : 12 → 11 ; v. 21 : 21 → 20 (2e) ; v. 22 : 22 → 21 |
| 55 | v. 10 : 10 → 9 (2e) |
| 56 | v. 5 : 5 → 4 (2e) |
| 58 | v. 14 : 14 → 13 (2e) |
| 59 | v. 10 : 10 → 9 (2e) |
| 63 | v. 8 : 8 → 7 (2e) ; v. 9 : 9 → 8 ; v. 10 : 10 → 9 |
| 64 | v. 6 : 6 → 5 (2e) ; v. 8 : 8 → 7 |
| 65 | v. 12 : 12 → 11 ; v. 14 : 14 → 13 |
| 68 | v. 14 : 14 → 13 (2e) |
| 70 | v. 2 : 2 → 1 |
| 74 | v. 8 : 8 → 7 ; v. 9 : 9 → 8 |
| 75 | v. 6 : 6 → 5 |
| 76 | v. 15 : 15 → 14 ; v. 19 : 19 → 18 (2e) |
| 77 | v. 6 : 6 → 5 (2e) ; v. 30 : 30 → 29 ; v. 31 : 31 → 30 |
| 78 | v. 11 : 11 → 10 (2e) |
| 79 | v. 3 : 3 → 2 (2e) |
| 83 | v. 3 : 3 → 2 |
| 87 | v. 6 : 6 → 5 ; v. 10 : 10 → 9 (2e) |
| 88 | v. 5 : 5 → 4 ; v. 13 : 13 → 12 ; v. 14 : 14 → 13 ; v. 15 : 15 → 14 ; v. 16 : 16 → 15 ; v. 37 : 37 → 36 |
| 89 | v. 10 : 10 → 9 (2e) ; v. 12 : 12 → 11 |
| 91 | v. 16 : 16 → 15 |
| 92 | v. 2 : 2 → 1b ; v. 3 : 3a → 2 |
| 95 | v. 8 : 8 → 7 ; v. 9 : 9 → 8 ; v. 10 : 10 → 9 ; v. 12 : 12 → 11 ; v. 13 : 13 → 12 |
| 96 | v. 8 : 8 → 7 (2e) |
| 97 | v. 6 : 6 → 5 ; v. 9 : 9 → 8 |
| 98 | v. 4 : 4 → 3 ; v. 7 : 7 → 6 (2e) |
| 102 | v. 14 : 14 → 13 ; v. 18 : 18 → 17 (2e) |
| 103 | v. 2 : 2 → 1 (2e) ; v. 3 : 3 → 2 ; v. 15 : 15 → 14 (2e) ; v. 17 : 17 → 16 |
| 104 | v. 19 : 19 → 18 |
| 105 | v. 33 : 33 → 32 ; v. 43 : 43 → 42 |
| 107 | v. 7 : 7 → 6 ; v. 8 : 8 → 7 |
| 139 | v. 6 : 6 → 5 (2e) |
| 143 | v. 11 : 11 → 10 ; v. 14 : 14 → 13 (2e) |
| 148 | v. 5 : 5 → 4 |

## Contrôles

`python3 engine/recueils/relecture/fillion/aligner.py --verifier` (0 attendu), `python3 engine/office/test_psautier_fr.py`
(partie 4) et `app/src/lib/office/psautier-fr.test.ts`.
