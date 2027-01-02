# Notes de bas de page de Hamon — 26 décembre 2026

Suite de `RELECTURE_HAMON_2026-12-25.md`, qui laissait deux restes : les notes latines livrées gardaient des fautes, et beaucoup
de notes du livre n'étaient jamais entrées dans le recueil.

## Résultat

| | Avant | Après |
|---|---|---|
| Méditations qui ont des notes | 381 | 443 (toutes) |
| Notes | 1 544 lignes, dont plusieurs en contenaient deux ou trois | 2 944, une par ligne |

- **Ajoutées** : 1 031 notes que le recueil n'avait pas. **Corrigées ou séparées** : 1 337. **Déjà justes** : 576. (Rapprochement
  automatique de l'ancien et du nouveau texte : ces trois nombres sont approchés, le total est exact.)
- **Corps des méditations** : identiques, 443 sur 443, ainsi que titres, clés, sommaires et rangs (`bati.py` le vérifie et
  s'arrête sinon).
- **Aucune note perdue** : chaque ancienne note est retrouvée dans les nouvelles. Une seule ligne ôtée, t. 1, p. 197 : ce n'était pas
  une note, mais un morceau d'évangile déjà entier dans le corps. 73 notes étaient sous la mauvaise méditation : déplacées.
- **Doublons** : sept notes se répètent sur une même page parce que le livre les imprime deux fois (ou trois), avec des appels
  distincts : t. 1, p. 55, 79, 113, 176, 477 ; t. 2, p. 303 ; t. 3, p. 439. Gardées.

## Méthode

Chaque note a été lue sur l'image du scan, 1 149 pages, et les 256 pages sans note ont été revues en vignettes. Règles :

- mot pour mot, **coquilles imprimées gardées** (« poerantur », « opportebat », « requiscam », « gloriabiter », « sam dignus ») ; un
  renvoi faux dans le livre reste faux (« I Cor., XXIII, 4 ») ;
- lettre ou point effacés par le scan : rétablis quand leur trace ou leur place les donne ; chiffre illisible : « … » ;
- typographie du recueil : espace devant « ? ! ; : », chapitres en capitales, italiques non rendues ;
- une note va à la méditation qui porte son appel, numérotée de suite dans l'ordre du livre. Sur les pages partagées entre deux
  méditations : 268 départagées par le compte exact des appels, 130 vues une à une ;
- **les appels ne sont pas remis dans le corps** : le recueil n'en a pas la forme, et ce serait toucher au texte.

La Vulgate du dépôt a servi à repérer les doutes, jamais à corriger : 1 922 renvois comparés au verset (`refs.py`), 34 en désaccord,
tous revus sur l'image ; 5 étaient des fautes de lecture, les autres sont dans le livre. Même contrôle mot à mot (`mots.py`).

## Taux d'erreur mesuré

Pages tirées au hasard, comparées à l'image après la relecture :

| Tirage | Pages | Notes | Fautes trouvées |
|---|---|---|---|
| 1 | 60 | 158 | 5, soit 3,2 % (ordre de deux notes, une lettre, une ligature, une espace, un point) |
| 2, après chasse des mêmes cas | 80 | 212 | 6, soit 2,8 % (deux renvois, une lettre, trois signes de ponctuation) |
| 3, après contrôle de tous les renvois | 50 | 136 | 1, soit 0,7 % (un point ajouté devant un renvoi) |

Toutes corrigées, sauf la dernière, sans effet sur le sens. Il faut donc s'attendre à une vingtaine de fautes légères sur
2 944 notes ; l'échantillon est petit, et le vrai nombre peut aller jusqu'à une centaine. Le même œil a relu et contrôlé.

## Illisibles sur ce scan

Marqués « … » dans l'app, et portés dans `A_FOURNIR.md` (tome, page de l'image, note) :

- t. 1, p. 197, n. 2 : « (Joan., …, 33.) » ; p. 377, n. 2 : « (III Imit., …, 1.) » ;
- t. 2, p. 28, n. 1 : « Nihilum rebelle in Deum ar… » ; p. 215, n. 3 : « (Ps. CXVIII, ….) » ; p. 350, n. 2 : « (Matth., XXIII, ….) » ;
  p. 398, n. 2 : « (Matth., XXIV, 4….) » ;
- t. 3, p. 35, n. 2 : « (Psal. ….) » ; p. 436, n. 3 : « Apoc., IV, …. ».

**Quatre lues le 2 janvier 2027**, sur l'image d'une autre édition (Paris, V. Lecoffre, 1883, 15e éd., bibliotheque-catholique.com), et mises dans l'app
avec l'accord de l'utilisateur ; la ponctuation de l'édition livrée est gardée (`engine/recueils/relecture/hamon/notes_2janv_1883.txt`) :

| Note | Lu en 1883 | Page de 1883 |
|---|---|---|
| t. 1, p. 197, n. 2 | « (Joan., I, 33.) » | t. I, p. 267 (PDF p. 341) |
| t. 1, p. 377, n. 2 | « (III Imit. I, 1.) » | t. II, p. 46 (PDF p. 118) |
| t. 2, p. 28, n. 1 | « Nihilum rebelle in Deum armatum. » | t. II, p. 133 (PDF p. 205) |
| t. 2, p. 215, n. 3 | « (Ps. CXVIII, 85.) » | t. II, p. 405 (PDF p. 477) |

Restent « … » : t. 2, p. 350 et 398 ; t. 3, p. 35 et 436.

Lus, mais peu nets : t. 1, p. 112, n. 3 « (Tit., IV, 4.) » ; t. 2, p. 401, n. 7 « dijudicar nonemus » ; t. 3, p. 193, n. 2 « 39 » ;
p. 229, n. 1 « 69 » ; p. 319, n. 2 « (II Cor. ».

## À l'écran

Les notes restent sous le titre « Notes », à la fin, comme avant, mais en petit corps, serrées, au fer à gauche, la suite de la ligne en retrait
(`p.note`, posé au rendu par `rendreLecture` ; vaut aussi pour Chaignon). Saint Paul, le 30 juin, en a 26 : la page a raccourci d'un
dixième environ. EB Garamond montre un « v » pour chaque « u » dans un paragraphe marqué latin : supprimé pour les notes seulement ; les
autres textes latins de l'app ne sont pas changés ici.

## Rejouer

`engine/recueils/relecture/hamon/notes_26dec/` (`LISEZMOI.md`).

## Tests

`check`, `lint`, `build` bons ; vitest 532/532 (nouveau test : chaque note numérotée à son rang et marquée, texte inchangé au rendu).
Playwright : 426 réussis, 18 sautés, 27 attentes dépassées sur une machine très chargée ; les 27 relancés seuls ont tous réussi.
