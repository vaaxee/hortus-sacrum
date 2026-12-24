# Prière du matin : litanies de l'humilité, une intention et un devoir par jour, invocation manquante (24 déc. 2026)

Demande de l'utilisateur du 24 déc. 2026 : incorporer à la prière du matin les litanies de l'humilité « du cardinal Merry
del Val » ; ne plus dire toutes les intentions et tous les devoirs chaque jour, mais **une intention et un devoir par jour
de la semaine** ; retrouver l'invocation qui manque (« Sainte Marie, Mère de Dieu… saint Joseph… les âmes des
fidèles… tous les saints ») ; proposer d'autres améliorations. La prière du matin était « beaucoup trop longue ».

Précisions du même jour : **une supplique chaque jour**, les litanies de l'humilité en alternance avec celles de la bonne mort ;
l'**offrande pour gagner les indulgences se dit chaque
jour**, en plus de l'intention du jour ; le **Confiteor se dit le soir seulement** (seul allègement retenu parmi ceux du § 5).

Cette décision remplace, pour l'offrande et les devoirs, SPEC § 11 (« les cinq actes de l'offrande restent chaque
jour ») et la demande du 15 nov. (devoirs « tous ensemble »).

## 1. Litanies de l'humilité : source et attribution

**Le cardinal Merry del Val (1865-1930) n'en est pas l'auteur.** Éditions vues sur l'image :

| Date | Livre | Ce qu'il donne |
|---|---|---|
| 1865 | *Catéchisme de l'humilité*, Nîmes, typ. Baldy, p. 124-125 | les « désirs » et les « craintes », invocations finales (même forme que Janvier 1895) |
| 1868-1870 | *Paillettes d'or*, 1re série, Avignon, Aubanel, p. 71-72 | **forme complète**, avec « Que d'autres soient plus aimées que moi… », sans nom d'auteur |
| 1873 | [Adrien Sylvain], *Le petit livre des novices*, Avignon, Aubanel, p. 105-106 | la même, sans nom d'auteur ; **texte retenu** |
| 1895 | Janvier, *Manuel de l'Archiconfrérie de la Sainte-Face*, p. 175-176 | forme courte (`janvier:litanies-de-l-humilite`, déjà dans l'app, laissée telle quelle) |

Né le 10 octobre 1865, le cardinal avait cinq ans au plus quand la forme complète a paru. L'attribution vient de la piété postérieure : on
rapporte qu'il les récitait (source secondaire, non vérifiée sur un imprimé d'époque). Les versions
françaises qui portent son nom (La Porte Latine, par exemple) sont un autre état de la même prière. L'auteur premier
reste inconnu.

Pièce : `sylvain1873:litanies-de-l-humilite`. Le livre s'adresse à des novices ; 25 mots sont mis au masculin
(« estimée » → « estimé », « mise de côté » → « mis de côté », « plus saintes » → « plus saints »…), l'imprimé reste dans
`corps_source`. Le point final, effacé sur l'image à cinq invocations, est rétabli. Aucune indulgence n'a été trouvée.

**Place** : après le devoir du jour, **dimanche, mardi, jeudi et samedi**, en alternance avec les litanies de la bonne mort. Elles
s'ajoutent à la litanie de la roue (exception voulue, `AJOUTEES` dans `unicite.test.ts`).

### Litanies de la bonne mort (lundi, mercredi, vendredi)

Pièce déjà dans l'app, d'une édition ancienne : `beringer:pour-une-bonne-mort` (Beringer 1925, t. I, n° 582, p. 310-312 ; aussi dans
Lefebvre, *La science de bien mourir*, 1870, p. 447-449). Elle remplace ici `petit-sacristain:litanies-bonne-mort`, même prière
d'un blog, à laquelle manquent deux invocations ; celle-ci reste dans la bibliothèque. Aucune des deux n'était dans la journée.

Le texte (622 mots) est dit en entier chaque semaine, dans l'ordre, en trois extraits à peu près égaux ; `journee.test.ts` vérifie que
les trois parties bout à bout redonnent la pièce mot pour mot :

| Jour | Contenu | Mots |
|---|---|---|
| lundi, 1re partie | prière d'ouverture ; les pieds, les mains, les yeux, les lèvres, les joues, les oreilles | 206 |
| mercredi, 2e partie | l'imagination, le cœur, les larmes, les parents et amis, les sens (l'agonie) | 199 |
| vendredi, 3e partie | les derniers soupirs, la mort, le jugement ; prière au Père éternel | 194 |

**Indulgence** : 100 jours une fois par jour, et plénière mensuelle, pour la prière entière (Léon XII, 11 août 1824). La concession est
absente de l'Enchiridion de 1952 et la récitation est partielle : **rien n'est compté**.

## 2. Une intention et un devoir par jour

**Chaque jour** : l'offrande pour gagner les indulgences (Desgenettes). « Intention » = les trois autres actes de l'offrande ;
« devoir » = les cinq devoirs de charité du livret. Règle : chaque élément au moins une fois par semaine, les plus courts
reviennent plus souvent, le plus long (communion spirituelle) une fois, jamais la même intention deux jours de suite. Seul
changement : un `quand` (`jours_semaine`) sur les sections existantes ; aucun texte n'est touché.

| Jour | Chaque jour | Intention du jour | Devoir | Supplique (litanies) |
|---|---|---|---|---|
| dimanche | indulgences | Abandon à la volonté de Dieu (*Suscipe*) | l'Église et ses ministres | humilité |
| lundi | indulgences | Recommandation de la journée (saint Edmond) | les pauvres, les persécutés, les affligés | bonne mort, 1re partie |
| mardi | indulgences | Abandon à la volonté de Dieu | moi-même | humilité |
| mercredi | indulgences | Recommandation de la journée | la famille (jour de saint Joseph) | bonne mort, 2e partie |
| jeudi | indulgences | Communion spirituelle perpétuelle (jour du Saint-Sacrement) | moi-même | humilité |
| vendredi | indulgences | Abandon à la volonté de Dieu | les pauvres, les persécutés, les affligés | bonne mort, 3e partie |
| samedi | indulgences | Recommandation de la journée | la patrie | humilité |

**Exception** : en **avril** (mois eucharistique, `cycles.json`) et dans l'**octave de la Fête-Dieu**, l'intention est chaque
jour la communion spirituelle. Sans elle, aucun texte de ces jours-là ne nommait l'Eucharistie (`matrice.test.ts`, test 3) ;
et l'indulgence plénière de cet acte demande un mois entier de récitation. Toujours une seule
intention par jour, après l'offrande des indulgences.

**Ce que la répartition fait perdre** : les indulgences plénières attachées à la récitation **quotidienne** pendant un mois
(*Suscipe*, saint Edmond ; communion spirituelle, sauf en avril). Les partielles restent les jours où l'acte est dit.
L'intention de gagner les indulgences reste formulée chaque jour.

## 3. L'invocation retrouvée

| Où | Pièce | Source |
|---|---|---|
| matin | `tournai1893:sainte-marie-saint-joseph-tous-les-saints` : « Sainte Marie, Mère de Dieu, priez pour moi ; saint Joseph… ; mon bon Ange Gardien, mes saints Patrons… Tous les saints et saintes du paradis, priez pour moi. » | *Catéchisme du diocèse de Tournay*, Casterman, 1893, p. 8 (soir) et p. 1-2 (matin) |
| matin | `ench1952:repandez-vos-benedictions` : « … sur toutes les personnes et sur les âmes du purgatoire… » | Ench. 1952, n° 13 (300 jours, concession en français), déjà dans l'app |
| soir | `mame1895:priere-a-tous-les-saints` : « Ames très heureuses, qui avez eu le bonheur de parvenir à la gloire… » | *Missel romain* dit de Jeanne d'Arc, Tours, Mame, 1895, p. 27 ; La Porte Latine la donne aussi le soir |
| soir | `malines1871:sainte-marie-saint-joseph-ames-trepassees` : « … Sainte Marie… Saint Joseph… Tous les Anges et tous les Saints du Paradis… Que les âmes des fidèles trépassés, par la miséricorde de Dieu, reposent en paix. » | *Le catéchisme de Malines* (cardinal Sterckx), Gand, Poelman, 1871, p. 6 |

La formule de Malines, qui réunit tout ce que l'utilisateur citait de mémoire, est imprimée pour le soir seulement : elle est
donc le soir. Le matin, celle de Tournai (imprimée au matin) nomme les mêmes saints. La prière du matin de Tournai pour les
vivants et les morts n'est pas reprise : elle répète à 40 % celle du soir du Paroissien (`unicite.test.ts`) ; l'Enchiridion
n° 13 tient sa place.

La Porte Latine ajoute aussi le matin « Très saint patriarche saint Joseph, par cette sollicitude pleine d'amour… » :
aucune édition ancienne n'a été trouvée ; non repris.

### Confiteor le soir seulement

Le matin, « La Confession des péchés » du Paroissien (*Confiteor*, *Misereatur*, *Indulgentiam*, 94 mots) est sautée par deux extraits
bornés par des ancres : « Le Symbole des Apôtres », puis « Invoquons la sainte Vierge ». Le texte de la pièce n'est pas touché ; la
bibliothèque la donne entière.

**Le soir, en latin** (décision de l'utilisateur, même jour). Sous le titre du soir, les trois prières latines du matin remplacent la
version française, elle aussi sautée par des ancres. Le français reste lisible dans la pièce entière du soir, à la bibliothèque.
Elles forment une pièce à part, `paroissien:confiteor`, copie mot pour mot du passage du matin (`composees.test.ts` le vérifie) :
réemployer la pièce du matin aurait répété un même texte matin et soir et compté les indulgences du *Credo* et des trois actes le soir.

**Indulgence** : **300 jours**, Ench. 1952, n° 691, vu sur l'image (p. 528-529). Conditions : se reconnaître sincèrement pécheur devant
Dieu, d'un cœur vraiment contrit, et se recommander à la sainte Vierge et à toute la cour céleste. Aucune limite d'une fois par jour.
500 jours avant la sainte communion : non comptés. *Misereatur* et *Indulgentiam* n'y sont pas compris. La concession omet « (et
tibi, Pater) » et « (et te, Pater) », entre parenthèses dans le Paroissien.

L'app compte maintenant ces 300 jours le soir. Elle ne les comptait pas le matin : `bilan.ts` écartait toute fiche latine sans
traduction approuvée, même quand le texte est en latin. Le champ `formule_originale` d'une fiche dit que le texte livré est la formule
même de la concession ; seule la fiche du Confiteor le porte.

**Reste à voir** : pour la même raison, la fiche de la prière du matin (*Credo* latin, 5 ans ; actes de foi, d'espérance et de charité,
3 ans chacun) n'est pas comptée dans le total du jour. Défaut antérieur, laissé tel quel.

## 4. Durée, avant et après

Estimation de l'app (120 mots par minute, une demi-minute au moins par morceau), semaine du 17 oct. 2027 :

| | dim. | lun. | mar. | mer. | jeu. | ven. | sam. |
|---|---|---|---|---|---|---|---|
| matin, avant | 18,6 | 18,6 | 18,6 | 18,6 | 18,6 | 18,6 | 18,6 |
| matin, après | 13,2 | 12,9 | 12,7 | 13,0 | 14,6 | 12,4 | 13,9 |
| soir, avant | 10,9 | 10,4 | 10,9 | 10,9 | 11,2 | 11,1 | 10,5 |
| soir, après | 11,7 | 11,2 | 11,7 | 11,7 | 11,9 | 11,8 | 11,3 |

Par partie, le matin (mots comptés) : Prière du matin 786 → 812 ; actes de foi, d'espérance et de charité 106 ; offrande 582
→ 168 à 391 ; devoirs 637 → 90 à 194 ; supplique 0 → 194 à 220 ; intentions et recommandations 121.
**Au-delà de 15 min** : aucun jour de la semaine ordinaire ; 30 jours sur 364, presque tous à 15 ou 15,5 min : des jeudis du début du
mois (neuvaine de réparation), des samedis et dimanches d'avril et l'octave de la Fête-Dieu (communion spirituelle), quelques jours où
une autre prière s'insère. Le plus long est le 1er juillet, 17,7 min.
Avant, les devoirs étaient repliés à l'ouverture : sans eux, la page faisait déjà 13,3 min. Le devoir du jour est maintenant
ouvert.

## 5. Suggestions

Réponse de l'utilisateur (24 déc.) : **seul le n° 2 est retenu, et fait** (§ 3) ; les autres ne le sont pas.

1. **Crux ave et prière pour les agonisants le soir seulement** : 1 min de moins le matin. Perdu : une récitation sur trois
   de la prière pour les agonisants (rappel voulu matin, midi et soir), avec ses
   300 jours, et les 5 × 500 jours de l'*O Crux ave* du matin.
2. **Confiteor le soir seulement** : 0,8 min. **Retenu.** Dit en latin le soir,
   il garde ses 300 jours (n° 691). Perdu : une des deux récitations du Paroissien.
3. **Une seule prière à la sainte Vierge** : retirer « Sainte Vierge, Mère de Dieu, ma mère et ma patronne » et garder le
   Salve Regina et les trois Ave : 0,5 min. Perdu : un paragraphe sans indulgence du Paroissien.
4. **« Mon Dieu, vous connaissez ma faiblesse »** : l'oraison de Prime demande déjà la grâce de la journée : 0,5 min. Perdu : un
   paragraphe sans indulgence.
5. **Prière au Saint-Ange plus courte** : « Ange de Dieu » (Ench. n° 452, 300 jours) à la place de celle du Paroissien :
   quelques secondes, mais une indulgence en plus.
6. **Communion spirituelle du jeudi** : la dire sur la carte de communion spirituelle plutôt que le matin : 2,4 min le jeudi et en
   avril. Perdu : l'indulgence de cet acte (3 ans ; plénière en avril).
