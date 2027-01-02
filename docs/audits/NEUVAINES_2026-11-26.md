# Neuvaines et dévotions à jours comptés (26 novembre 2026)

Demande de l'utilisateur (26 nov.) : « Ajoute en priorité chaque neuvaine, douzaine, trentaine ou autre dévotion à
jours comptés que tu trouves dans les différents manuels. Je sais que dans le Bréviaire du Sacré-Cœur il doit y avoir
une neuvaine avant chaque premier vendredi du mois. Pour le reste aussi. »

Branche `claude/neuvaines`. Méthode : inventaire du corpus (`data/prieres/sources.json`, `jardin.json`,
`data/recueils/*`, Petit bréviaire du Sacré-Cœur) et des manuels déjà repérés (Beringer 1925, Janvier 1895, Québec
1867, audits des archiconfréries). Aucun texte de mémoire : les textes intégrés sont ceux du corpus, ou relus sur
l'image du scan (Beringer n° 671).

## 1. Ce qui change dans le moteur

`Quand` reçoit **une** clé typée, `autour` (`app/src/lib/programme/types.ts`, `quand.ts`) : jours comptés à partir d'un
jour d'ancrage, `de` et `a` en jours (compris).

| Ancre | Sens | Exemple |
|---|---|---|
| `"MM-JJ"` | fête fixe, chaque année | `{ ancre: "08-13", de: -35, a: -1 }` + `jours_semaine: [0]` = les cinq dimanches avant le 13 août |
| `{ jour: n }` | le n-ième jour de chaque mois | `{ ancre: { jour: 1 }, de: 0, a: 8 }` = du 1er au 9 |
| `{ rang, jour_semaine }` | le rang-ième jour de semaine de chaque mois | `{ ancre: { rang: 1, jour_semaine: 5 }, de: -9, a: -1 }` = les neuf jours qui finissent la veille du premier vendredi |

Fonction pure, déterministe ; les fêtes mobiles restent en `code_tempora`, les fêtes fixes simples en `dates`. Test :
`journee.test.ts › quand › autour` (passage d'une année civile à l'autre compris).

## 2. Intégrées dans ce lot

| Ligne du programme | Texte et source | Jours (année 2026-2027) | Partie du jour | Indulgence |
|---|---|---|---|---|
| `prog:neuvaine-premier-vendredi` (journée, 76) | `breviaire-sc:neuvaine` : *Petit bréviaire du Sacré-Cœur de Jésus*, 13e éd., Nancy, Le Chevallier, imprimatur 21 mars 1883, p. 151-155 (PDF fourni par l'utilisateur, déjà transcrit et relu page à page, commit `11859ca`) ; le 9e jour, amende honorable et consécration au Sacré-Cœur **du même livre** (fin de l'exercice pour la messe, `breviaire-sc:exercice-messe`, p. 119-140), comme le demande la rubrique (« terminer par une Amende honorable et une Consécration au Sacré-Cœur de Jésus ») | les 9 jours qui finissent le jeudi, veille du premier vendredi : 25 nov.-3 déc. 2026 (dans l'année : 29 nov.-3 déc.), 23-31 déc. 2026, 27 janv.-4 févr., 24 févr.-4 mars, 24 mars-1er avr., 28 avr.-6 mai, 26 mai-3 juin, 23 juin-1er juill., 28 juill.-5 août, 25 août-2 sept., 22-30 sept., 27 oct.-4 nov. 2027 (et 24-27 nov. 2027 pour le 3 déc.) | intentions et rubrique en notice repliée ; titre « Premier jour »… par `autour` ; prières de la neuvaine chaque jour ; amende honorable et consécration le 9e jour | Ench. 1952, n° 250 (neuvaine au Sacré-Cœur, prières quelconques, 7 ans une fois le jour) : **non ajoutée** à `indulgences.json` — elle y est déjà sur `liguori:neuvaine-sacre-coeur`, et les deux neuvaines tombent les mêmes jours en 2027 (26 mai-3 juin) : la compter deux fois serait faux. À trancher (§ 5) |
| `prog:neuvaine-reparation-sacre-coeur` (insertion, fin de la prière du matin) | `beringer:neuvaine-reparation-sacre-coeur` (**nouvelle**) : offrande « Divin Cœur de Jésus, je vous offre, par le Cœur compatissant de Marie… », Beringer, *Les Indulgences*, trad. Mazoyer, 4e éd., Paris, Lethielleux, 1925, t. I, n° 671, p. 353, relue sur l'image (archive.org `lesindulgences0001beri`, n368) | du 1er au 9 de chaque mois (108 jours dans l'année) | l'offrande du jour, « On offre chacun de ces jours en récitant cette prière » | Pie X, 1907 (Beringer) ; non retrouvée dans les fiches de 1952 : dans le champ `indulgence`, **non comptée** |
| `prog:neuvaine-sainte-face` (journée, 76) | `janvier:neuvaine-meditations-sainte-face` (déjà transcrite) : abbé Janvier, *Manuel de l'Archiconfrérie de la Sainte-Face*, 3e éd., Tours, 1895, p. 112-142 | 20-28 juin 2027. Le livre ne date pas la neuvaine ; **arbitrage** : avant la fête principale de l'Archiconfrérie, saint Pierre (29 juin ; art. V de l'érection, p. 65-66) | la méditation du jour (`extrait.section`) ; les jours 2 à 8, l'ouverture et les prières du premier jour, auxquelles le livre renvoie (« Voir le Ier jour ») : extraits du 1er jour, renvois retirés à l'affichage (`retirer`) | aucune propre |
| `prog:cinq-dimanches-berchmans` (journée, 75) | `jardin:cinq-dimanches-de-saint-jean-berchmans` (*Jardin de l'âme*, p. 63 ; Beringer 1905, n° 294) | 11 juill.-8 août 2027 (les cinq dimanches avant le 13 août) | titre « Premier dimanche »… ; la pratique et l'invocation | celle du livret (Ench. 1952, n° 526, dans la fiche du livret) |
| `prog:dix-dimanches-stanislas` (journée, 75) | `jardin:dix-dimanches-de-saint-stanislas-kostka` (*Jardin de l'âme*, p. 66 ; Beringer 1905, n° 179) | 5 sept.-7 nov. 2027 (les dix dimanches avant le 13 novembre) | titre « Premier dimanche »… ; les trois prières | celle du livret (Ench. 1952, n° 502) |

Berchmans et Stanislas étaient au catalogue du planificateur (`engine/hebdo/devotions.py`), mais écartés parce qu'ils
recouvrent d'autres dimanches (Ignace ; Stigmates, Immaculée Conception) : l'utilisateur veut garder les recouvrements,
ils deviennent des lignes du programme, indépendantes du plan.

Classements devinés ajoutés (`data/prieres/dimensions-textes.json`, `devinee`, à relire, D2) :
`breviaire-sc:neuvaine`, `breviaire-sc:exercice-messe`, `beringer:neuvaine-reparation-sacre-coeur`,
`janvier:neuvaine-meditations-sainte-face`, `jardin:cinq-dimanches-de-saint-jean-berchmans`,
`jardin:dix-dimanches-de-saint-stanislas-kostka`.

## 3. Déjà intégrées avant ce lot (rappel)

| Dévotion | Comment | Jours 2026-2027 |
|---|---|---|
| Neuvaine à l'Immaculée Conception (Weber 1899) | plan, `rang_du_jour` | 29 nov.-7 déc. 2026 |
| Premier mercredi (S. Joseph) | plan, annote le mercredi | 1er mercredi |
| Heure sainte, veille du premier vendredi | plan, annote le jeudi | 1er jeudi… veille |
| Neuf premiers vendredis (acte de réparation, promesse) | plan, ligne propre | 1er vendredi |
| Cinq premiers samedis | plan, annote le chapelet | 1er samedi |
| Neuvaine de Noël (S. Alphonse, 1897) | plan, `rang_du_jour` | 16-24 déc. 2026 |
| Six dimanches de S. Thomas d'Aquin | plan | 20 déc. 2026-24 janv. 2027 |
| Treize vendredis de S. François de Paule | plan, annote le vendredi | 8 janv.-2 avr. |
| Sept dimanches de S. Joseph | plan | 31 janv.-14 mars |
| Préparation de Montfort (33 jours) et consécration | plan, `rangs` | 3 mars-5 avr. |
| Neuvaine à S. Joseph ; à S. Gabriel | plan (Douleurs et Allégresses ; prière à S. Gabriel) | 10-18 mars ; 15-23 mars |
| Treize mardis de S. Antoine | plan (répons *Si quæris*) | 16 mars-8 juin |
| Six dimanches de S. Louis de Gonzague | plan | 11 avr.-16 mai |
| Quinze samedis du Rosaire | plan, annote le chapelet | 17 avr.-24 juill. |
| Neuvaine à S. Louis-Marie Grignion de Montfort | plan, annote la prière du matin : **prière à fournir** | 19-27 avr. |
| Neuvaine au Saint-Esprit ; Veni Creator | plan | 7-15 mai ; 16 mai |
| Neuvaine à la très sainte Trinité (Beringer, Marmion) | `prog:neuvaine-trinite`, `code_tempora` | 15-23 mai |
| Dix dimanches de S. Ignace | plan | 23 mai-25 juill. |
| Neuvaine au Sacré-Cœur (S. Alphonse, 1884) | plan, `rang_du_jour` | 26 mai-3 juin |
| Quinze mardis de S. Dominique | plan | 15 juin-21 sept. |
| Sept vendredis des Douleurs ; Sept samedis de N.-D. de la Merci | plan | 30 juill.-10 sept. ; 31 juill.-11 sept. |
| Neuvaines de l'Assomption et de la Nativité (Lévis 1886) | plan | 6-14 août ; 30 août-7 sept. |
| Cinq dimanches des Stigmates | plan | 15 août-12 sept. |
| Douze samedis avant l'Immaculée Conception | plan, annote le chapelet | 18 sept.-27 nov. |
| Neuvaines à S. Michel, du Rosaire, de la Toussaint | plan (chapelet de S. Michel ; chapelet et litanies ; litanies des saints) | 20-28 sept. ; 28 sept.-6 oct. ; 23-31 oct. |
| Sept dimanches de l'Immaculée Conception | plan | 10 oct.-21 nov. |
| Mois (Marie, Sacré-Cœur, Précieux Sang, âmes…) | méditation du mois (`meditations.ts`) | chaque mois |

## 4. Recouvrements (gardés, comme l'utilisateur le veut)

- **29 nov.-3 déc. 2026** : neuvaine du premier vendredi, neuvaine de l'Immaculée Conception, neuvaine de réparation
  (1er-9 déc.) ; **23-24 déc.** : avec la neuvaine de Noël ; **25 déc.** : la neuvaine du premier vendredi (1er janv.
  2027) court sur Noël et son octave.
- **24 mars-1er avr. 2027** : la neuvaine du premier vendredi (2 avril) traverse la Semaine sainte et Pâques (28 mars) ;
  elle recouvre aussi la préparation de Montfort.
- **26 mai-3 juin 2027** : deux neuvaines au Sacré-Cœur les mêmes jours (Petit bréviaire, pour le premier vendredi
  4 juin, qui est aussi la fête du Sacré-Cœur ; S. Alphonse, pour la fête). Pas de doublon de texte ; indulgence
  n° 250 comptée une seule fois (sur S. Alphonse).
- **20-28 juin** : neuvaine de la sainte Face ; **23 juin-1er juill.** : neuvaine du premier vendredi.
- **Dimanches** : Berchmans (11 juill.-8 août) avec S. Ignace (jusqu'au 25 juill.) ; Stanislas (5 sept.-7 nov.) avec
  les Stigmates (jusqu'au 12 sept.) et les Sept dimanches de l'Immaculée Conception (10 oct.-21 nov.).
- **22-30 sept.** : neuvaine du premier vendredi avec S. Michel (20-28) et le Rosaire (28 sept.-6 oct.).
- **Du 1er au 9 de chaque mois** : neuvaine de réparation avec le premier vendredi, le premier samedi, le premier
  mercredi, et souvent la neuvaine du premier vendredi.

Unicité vérifiée sur toute l'année 2026-2027 (`unicite.test.ts`) : aucun texte deux fois le même jour.

## 5. À trancher par l'utilisateur

1. **Indulgence de la neuvaine du premier vendredi** : Ench. 1952, n° 250 vaut pour toute neuvaine au Sacré-Cœur
   (prières quelconques). L'ajouter à `indulgences.json` la compterait aussi du 26 mai au 3 juin, en double avec celle
   de S. Alphonse. Proposition : l'ajouter et retirer ces jours-là celle de S. Alphonse, ou laisser ainsi.
2. **Date de la neuvaine de la sainte Face** : avant saint Pierre (choisi), ou avant la fête de la sainte Face du mardi
   de la Quinquagésime (jour des consécrations de l'app, `Quadp3-2`).
3. **Sept dimanches de S. Camille de Lellis** (`jardin:sept-dimanches-de-saint-camille-de-lellis`) : « sept dim.
   consécutifs », sans fête d'attache dans le livret ni dans Beringer : non datés, non intégrés. Une date à choisir
   (avant sa fête, 18 juillet ?).

## 6. À transcrire (scan déjà repéré)

| Dévotion | Source | Jours | Note |
|---|---|---|---|
| Neuvaine en l'honneur de S. François d'Assise (hymne, méditation et prière de chaque jour, répons des stigmates) | *Notice sur le Tiers-Ordre de la pénitence de Saint-François d'Assise, suivie de neuvaines, litanies, etc.*, Québec, 1867, p. 37-51 | 25 sept.-3 oct. (fête le 4 oct.) | archive.org `cihm_29653` (PDF p. 43-57) ; OCR médiocre (encre du verso) : relire chaque page sur l'image |
| Neuvaine en l'honneur de sainte Élisabeth de Hongrie | même notice, p. 52-60 | 10-18 nov. (fête le 19 nov.) | `cihm_29653` (PDF p. 58-71) |
| Neuvaine préparatoire aux fêtes de S. Joseph ; neuvaine pour des grâces particulières ; prières des premiers dimanches et des mercredis ; mois de S. Joseph | *Manuel de la Confrérie de Saint-Joseph*, Montréal, s. d. (`docs/audits/ARCHICONFRERIES_LOT_B_2026-11-25.md`) | 10-18 mars ; mars | archive.org `cihm_61528`, p. 37, 45, 65, 89, 117 |
| Litanies, prière et neuvaine de S. François (Cordon, 1878) | anglais ; le français est la notice de Québec 1867 ci-dessus | — | voir lot B |

## 7. Sans texte propre (prières au choix) ou introuvables

Beringer 1925, t. I (archive.org `lesindulgences0001beri`) donne pour ces neuvaines la seule concession, « en récitant
n'importe quelles prières approuvées » : pas de texte à transcrire ; une ligne ne s'ajoute que si l'utilisateur choisit
les prières.

| Dévotion | Beringer | Jours | État |
|---|---|---|---|
| Neuvaine au Saint-Esprit ; neuvaine et octave de la Pentecôte | n° 642-643 | vendredi après l'Ascension → vigile | au plan (Veni Creator) ; la neuvaine de S. Alphonse (dix méditations sur l'amour divin, sans prière par jour) : voir `A_FOURNIR.md` |
| Neuvaine avant la Fête-Dieu ; triduum dans l'octave | n° 649, 652 | 9 jours avant la Fête-Dieu | non intégrée (prières au choix) |
| Onze neuvaines des fêtes de la sainte Vierge (Présentation, Annonciation, Visitation, Purification, Sept Douleurs, Cœur de Marie…) | n° 757 | 9 jours avant chaque fête | Immaculée, Nativité, Assomption, Rosaire au plan ; les autres sans texte propre |
| Douze samedis ou dimanches (premier du mois) en l'honneur de Marie Immaculée | n° 760 | 1er samedi ou dimanche de 12 mois | recouvre les premiers samedis (plan) |
| Neuvaines à S. Raphaël et à l'Ange gardien | n° 775 | à tout moment ; Ange gardien avant le 2 oct. | Ange gardien : fait le 2 janv. 2027 (point 24) ; S. Raphaël : sans texte |
| Mois de mars à S. Joseph | n° 777 | mars | mars : Douleurs et Allégresses le mercredi (programme) ; mois de S. Joseph de Montréal à transcrire (§ 6) |
| Neuf mardis et neuvaine à sainte Anne | n° 778 | 9 mardis avant le 26 juillet ; 17-25 juill. | aucun texte au corpus : à chercher (manuel de Sainte-Anne-de-Beaupré) |
| Neuvaine ou mois de S. François d'Assise | n° 781 | 25 sept.-3 oct. | texte de Québec 1867 à transcrire (§ 6) |
| Neuvaine « de la grâce » de S. François Xavier | n° 786 | 4-12 mars | aucun texte au corpus : à chercher (formule de la neuvaine de la grâce dans un manuel jésuite ancien) |
| Triduum ou neuvaine à S. Jean-Baptiste, à S. Étienne | n° 491, 492 | avant le 24 juin ; avant le 26 déc. | non intégrés |
| Neuvaine pour les âmes du purgatoire | *Purgatorian Consoler* (anglais) | — | chercher d'abord le *Livre d'or des âmes du purgatoire* (lot B) |
| Prière ancienne au B. Louis-Marie Grignion de Montfort | — | 19-27 avr. | `A_FOURNIR.md` (deux candidats sans intégration) |
| Triduum à N.-D. du Perpétuel Secours (`weber:trois-prieres-perpetuel-secours`) | Beringer n° 459 ; Ench. 1952, n° 427 | sans date propre dans la source | non daté ; la fête (27 juin) n'est pas au calendrier universel de 1954 |

## 8. Bréviaire du Sacré-Cœur

Le PDF fourni par l'utilisateur (*Petit bréviaire du Sacré-Cœur de Jésus*, Nancy, 1883) **n'est pas dans le
conteneur** (`vendor/sources/` ne le contient pas). La neuvaine du premier vendredi en avait été transcrite et relue
page à page (`engine/recueils/breviaire_sc_suite/neuvaine.md`, commit `11859ca`) : rien n'a été réécrit ici.
Les mêmes prières servent les neuf jours ; la rubrique fixe la fin au jeudi, veille du premier vendredi.

## 9. Tests

`journee.test.ts` : `quand › autour` ; neuvaine du premier vendredi (les dates des douze premiers vendredis de
2026-2027, le titre de chaque jour, l'amende honorable et la consécration le 9e jour seulement, toujours un jeudi) ;
neuvaine de réparation (12 × 9 jours, offrande à la fin de la prière du matin) ; sainte Face (20-28 juin, méditation du
jour, ouverture et prières du premier jour, plus aucun renvoi) ; Berchmans et Stanislas (dimanches et rang).
`unicite.test.ts` et `matrice.test.ts` inchangés et verts sur toute l'année.

## 10. Suite (branche `claude/neuvaines-2`)

Décisions de l'utilisateur : la neuvaine de la sainte Face reste du 20 au 28 juin ; l'indulgence n° 250 est comptée.

1. **Ench. 1952, n° 250**, vu sur l'image (p. 156-157, archive.org `enchiridion_indulgentiarum_1952` n171-n172) :
   fiche ajoutée sur `breviaire-sc:neuvaine` (7 ans une fois le jour, prières quelconques). `bilan.ts` compte désormais
   une concession « une fois le jour » **une seule fois par numéro** de l'Enchiridion, même portée par deux textes :
   le 28 mai 2027, les deux neuvaines au Sacré-Cœur ne donnent que 7 ans (test `bilan.test.ts`).
   **Lecture stricte (décision de l'utilisateur, 26 nov.)** : la concession vaut pour deux neuvaines par an, « tum
   immediate ante festum … tum alio infra annum tempore ». Celle qui précède la fête est comptée sur la neuvaine de
   S. Alphonse (`liguori:neuvaine-sacre-coeur`, déjà porteuse du n° 250) ; **l'autre est la première neuvaine du
   premier vendredi de l'année liturgique, celle du premier vendredi de décembre** (choix de l'utilisateur ; elle
   commence quelques jours avant le 1er dimanche de l'Avent et finit entre le 22 novembre et le 6 décembre). La fiche
   de `breviaire-sc:neuvaine` ne vaut donc que du 22 novembre au 6 décembre (`partielles[].quand.dates`) ; les onze
   autres neuvaines du mois restent au programme sans indulgence comptée. En 2026-2027 : 29 nov.-3 déc. 2026 (le début,
   25-28 nov., est dans l'année précédente) et 24-27 nov. 2027 (neuvaine du 3 déc. 2027).
4. **Sainte Élisabeth** : non retenue par l'utilisateur (26 nov.) ; la neuvaine de Québec 1867 n'est pas ajoutée.
2. **Neuvaine à saint François d'Assise** (`tiersordre1867:neuvaine-saint-francois`, nouvelle) : *Notice sur le
   Tiers-Ordre de la pénitence…*, Québec, 1867, p. 37-51, recopiée page à page sur l'image (taches d'encre relues à
   300 dpi ; orthographe et fautes de l'édition gardées : « bienheureureux », « autérités », « consolatien »…).
   `prog:neuvaine-saint-francois`, 25 sept.-3 oct. : chaque jour l'hymne, la vertu et sa prière, le répons, verset,
   oraison et *Tantum ergo* de la fin (imprimés une fois après le 1er jour, rangés à la fin de la pièce) ; les renvois
   « page 37 », « page 39 » retirés à l'affichage.
3. **Neuvaine pour se préparer aux fêtes de saint Joseph** (`confreriejoseph:neuvaine-fetes-saint-joseph`, nouvelle) :
   *Manuel de la Confrérie de Saint Joseph*, Montréal, s. d., p. 65-68 (aucune approbation imprimée dans le scan,
   comme les autres pièces de ce manuel déjà livrées). `prog:neuvaine-saint-joseph-montreal`, 10-18 mars : prière
   préparatoire et prière du jour (foi, espérance, charité, humilité, obéissance, recueillement, fuite du péché, salut,
   consécration). Recouvre la neuvaine du plan (Douleurs et Allégresses), gardée.

5. **Neuvaine à saint François-Xavier** (`xavier1880:prieres-neuvaine`, nouvelle) : *Neuvaine en l'honneur de saint
   François-Xavier*, nouvelle édition, Québec, A. F. E. Darveau, 1880, **approbation de l'archevêque de Québec (E. A.
   [Taschereau]), 15 déc. 1879, vue sur l'image** (PDF p. 5) ; « prières pour tous les jours de la neuvaine »,
   p. 41-47, recopiées sur l'image (prière à Dieu, oraison à S. François-Xavier, antiennes et oraisons de la Passion et
   de l'Immaculée Conception). `prog:neuvaine-saint-francois-xavier` : **jours de l'édition** (« commence, à la
   Basilique de Notre-Dame, le premier samedi du carême et finit le second dimanche ») : `Quadp3-6` … `Quad2-0`,
   13-21 févr. 2027 ; titre de chaque jour, prières communes. La date de Beringer (4-12 mars, Strasbourg) n'est pas
   prise : à changer si l'utilisateur la préfère. **Reste à transcrire** : la considération et les réflexions de chaque
   jour (p. 29-129 environ, avec la veille) et les litanies de S. François-Xavier (latin et français, p. 48 s.).

6. **Triduums des trois fêtes de saint Joseph** (27 nov., branche `claude/neuvaines-3` ;
   `confreriejoseph:prieres-fetes-saint-joseph`, nouvelle) : *Manuel de la Confrérie de Saint Joseph*, Montréal,
   p. 69-76, recopié sur l'image (faute « mriage » gardée). Pour chaque fête, des prières à dire « les trois jours qui
   précèdent » et une prière « pour le jour de la fête ». `prog:triduums-saint-joseph` : Fiançailles (3 janvier :
   31 déc.-3 janv.), saint Joseph (19 mars : 16-19 mars, recouvre la fin de la neuvaine de Montréal) et Patronage. Le
   livre met le Patronage au 3e dimanche après Pâques ; la ligne suit le calendrier de 1954 (mercredi `Pasc2-3`,
   14 avril 2027 ; triduum 11-13 avril). La date des Fiançailles (3 janvier) est celle du livre, fête propre à la
   Confrérie, absente du calendrier universel.

7. **Recherche du 27 nov.** (archive.org, titres français ; Gallica refusé à l'outil, HTTP 403) : sainte Anne
   (`cihm_11597` 1879, `cihm_49455` 1859, `cihm_46404` 1873, `cihm_38318` 1878), Fête-Dieu (`cihm_77294`, *Neuvaine
   au Très Saint Sacrement*, 1900), Ange gardien (`cihm_34852`, *Dévotion aux saints-anges gardiens*, 1832) ; rien
   d'ancien pour saint Raphaël ni pour les âmes du purgatoire. Rien transcrit : approbation à voir d'abord.

8. **Neuvaine à saint François-Xavier, fin** (27 nov., branche `claude/neuvaines-4`) : `xavier1880:considerations-neuvaine`
   (nouvelle, p. 30-98 : la considération « pour la veille », motifs de confiance, puis une considération par jour sur la
   vie et les vertus du saint, chacune avec trois réflexions et une prière) et `xavier1880:litanies-saint-francois-xavier`
   (nouvelle, p. 48-59 : français et latin en regard, oraison, puis l'oraison que le saint « composa lui-même » pour la
   conversion des infidèles). Le livre s'arrête aux considérations p. 98 ; la suite (p. 99 s.) est un exercice pour la
   messe, hors de la neuvaine (les « p. 29-129 » notés le 26 nov. étaient une estimation). Recopié page à page sur
   l'image, avec la lecture Tesseract à côté ; lettres cassées relues à 300 dpi (« 800 miracles », « 2 de Décembre
   1552 », « prêcha ») ; fautes de l'impression gardées (« aptôtre », « tons », « lenr », « daas », « uous », « ue »,
   « jonrs », « snnctissima », « ie », « France-Xavier », « résurrec- des morts », « pchés », « écoutez-nons », « Afiin »,
   « triomphátor »). PDF p. 94-96 : flèche et mire du microfilm, sans texte manquant (p. 91 puis p. 92).
   `prog:neuvaine-saint-francois-xavier` (revision 2) : **la veille** (`Quadp3-5`, vendredi après les Cendres, 12 févr.
   2027 : « Lisez dès ce jour, et méditez la considération préparatoire », p. 25) la seule considération de la veille ;
   puis chaque jour sa considération (section du jour), les prières pour tous les jours et les litanies. Le renvoi « Les
   prières pour tous les jours de la Neuvaine, page 41 » (2e jour) est retiré à l'affichage.
   **Litanies** : décision de l'utilisateur (27 nov.) : les litanies du saint **s'ajoutent**, dans la neuvaine, à la
   litanie de la dévotion du jour, qui reste. Exception déclarée à la règle « une seule litanie » dans `unicite.test.ts`
   (`AJOUTEES`), avec un test qui vérifie, chacun des neuf jours, la litanie du jour et celle du saint.

9. **Neuvaine à saint Joseph pour une grâce particulière** (27 nov., `claude/neuvaines-4` ;
   `confreriejoseph:neuvaine-grace-particuliere`, nouvelle) : *Manuel de la Confrérie de Saint Joseph*, Montréal,
   p. 117-126 (PDF p. 121-130), recopiée sur l'image : avis, prière préparatoire, neuf prières (saint Joseph père
   nourricier, époux de Marie, modèle de foi, d'espérance, de charité, de chasteté, de toutes les vertus, de la vie
   intérieure, d'une bonne mort). Sans date dans le livre : **recueil de circonstance**, dans la bibliothèque des textes
   seulement, hors de `programme.json` (un test vérifie qu'elle n'entre dans aucune journée). La note de vente
   (« se vend $5 le 100 ») est omise ; fautes gardées (« particuliers » au titre, « favorablenent », « misericorde »).

10. **Neuvaine au Saint-Esprit de saint Alphonse** (27 nov., `claude/neuvaines-4` ; `liguori:neuvaine-saint-esprit`,
   nouvelle). Le t. XIV des *Œuvres* (Vivès, page de titre datée 1879, non 1876) n'imprime aucune approbation (faux-titre,
   titre, texte et table vus sur l'image). **Décision de l'utilisateur** : la version du P. Tournois, *Le divin Sauveur*,
   t. II, appendice, p. 293-317 (Paris, 1897 ; imprimatur de Paris, 6 juill. 1897, t. I), traduction **abrégée ou
   adaptée** (noté dans la pièce). Dix méditations sur l'amour divin, chacune avec ses affections et prières ; notes de bas
   de page gardées en fin de partie. Fautes gardées : « parce qu'i tempère », « bienfaisante osée », « prendrle a
   résolution ». Chiffre douteux tranché : « Is., 52, 2 » (le 5 est mal venu, la citation est Is 52, 2).
   `prog:neuvaine-saint-esprit` : **de l'Ascension (`Pasc5-4`) au samedi vigile (`Pasc6-6`)**, dix jours, une méditation
   par jour (6-15 mai 2027), d'après le titre des *Œuvres* (« en commençant au jour de l'Ascension »). Recouvrements
   gardés : le Veni Creator du plan (neuvaine du plan, 7-15 mai) et, le 15 mai, le premier jour de la neuvaine à la
   Trinité. Indulgence de la neuvaine de la Pentecôte (Ench. 1952) : non vérifiée ici, à voir.

11. **Candidats vérifiés sur l'image** (27 nov.) : sainte Anne `cihm_38318`, **imprimatur de Montréal (Édouard-Charles
   [Fabre], 25 juin 1878)**, neuvaine p. 183 s. ; Fête-Dieu `cihm_77294`, **imprimatur de Paul [Bruchési], archevêque de
   Montréal** (p. 16), neuf jours de prières sans date fixe ; Ange gardien `cihm_34852` (1832) : ni approbation ni
   neuvaine, écarté. Les deux premiers restent à transcrire.

12. **Neuvaine à saint François-Xavier : dates de Beringer** (décision de l'utilisateur, 27 nov., branche
   `claude/neuvaines-5`) : `prog:neuvaine-saint-francois-xavier` (revision 3) passe des jours de la Basilique de Québec
   (premier samedi du Carême au 2e dimanche, `code_tempora`) aux **dates fixes de Beringer, du 4 au 12 mars, la veille le
   3 mars** (`dates`, dans la ligne et dans chaque section du jour). Ce qui est dit des jours aux points 5 et 8 ne vaut
   plus. **Recouvrement gardé** : les 10, 11 et 12 mars, elle est dite avec les trois premiers jours de la neuvaine de
   saint Joseph de Montréal (10-18 mars). Tests : `journee.test.ts` (3-12 mars 2027), `unicite.test.ts` (litanies du
   saint, 4-12 mars, en plus de la litanie du jour).

13. **Neuvaine à sainte Anne** (27 nov., `claude/neuvaines-5` ; `juillet1878:neuvaine-sainte-anne`, nouvelle) : *Le mois
   de juillet consacré à sainte Anne*, Montréal, 1878 (imprimatur de Montréal, 25 juin 1878), p. 183-223, recopiée sur
   l'image : neuf considérations (sainte Anne épouse, mère, éducatrice, maîtresse de maison…), chacune avec réflexions et
   prière, puis les prières de tous les jours (« Nous vous saluons », « Autre prière », Ave à la sainte Vierge). La
   « Prière d'une mère chrétienne », séparée par un filet, n'en fait pas partie. Le livre la fait commencer le 17 juillet
   (pratique du XVIIe jour du mois, p. 85-86) : `prog:neuvaine-sainte-anne`, **17-25 juillet** (`autour` du 26 juillet) ;
   les renvois « Prières pour la Neuvaine, voir à la fin » sont retirés à l'affichage. Écrite pour les épouses et mères.
   Fautes gardées : « seule-seulement », « à été », « dons nous avons besoin », « colomnie », « d'ailleur ».
   Recouvrements gardés : Quinze samedis du Rosaire (17 et 24 juill. 2027), dix dimanches de S. Ignace (18 et 25 juill.),
   quinze mardis de S. Dominique (20 juill.).

14. **Neuvaine au Très Saint Sacrement avant la Fête-Dieu** (27 nov., `claude/neuvaines-5` ;
   `bureaueuch:neuvaine-saint-sacrement`, nouvelle) : *Neuvaine au Très Saint Sacrement pour obtenir toutes sortes de
   grâces*, Montréal, Bureau des Œuvres eucharistiques, s. d. (imprimatur de Paul [Bruchési], archevêque de Montréal),
   p. 5-16, recopiée sur l'image. Le livret ne donne pas de date ; **décision de l'utilisateur** : les neuf jours qui
   finissent la veille de la Fête-Dieu (jeudi après la Trinité en 1954, `Pent01-4`) : `prog:neuvaine-fete-dieu`, du mardi
   de la Pentecôte au mercredi après la Trinité (`Pasc7-2` … `Pent01-3`, 18-26 mai 2027). Le premier jour en entier ;
   les jours suivants, le livret ne donne que la prière spéciale du jour et renvoie au premier jour : l'affichage reprend
   le début du premier jour (Laudes ac gratiæ, *Adoro te*, verset) et sa fin (Pater, Ave, Gloria, verset, oraison) autour
   de la prière du jour, les renvois retirés ; le dernier jour, la prière de clôture. Les conseils pratiques en notice
   (le 6e donne l'adresse de la Communauté du Saint-Sacrement à Montréal, gardé tel quel). Recouvrement gardé : la
   neuvaine à la Trinité (15-23 mai 2027) ; l'*Adoro te* français est dit en plus de toute autre forme de l'hymne.

15. **Hammer 1909 : saints Auxiliaires** (2 déc., branche `claude/neuvaines-6` ; demande du 28 nov., « en français
   seulement », neuvaines nouvelles et approuvées). Bonaventure Hammer, *Mary, Help of Christians, and the Fourteen
   Saints Invoked as Holy Helpers*, New York, Benziger, 1909 ; imprimatur de John M. Farley, 4 mars 1909, vu sur l'image.
   PDF fourni par l'utilisateur (`vendor/sources/hammer1909/`, non versionné) ; **les planches hors texte décalent la
   pagination** : page du livre = page du PDF − 12 jusqu'à la p. 226, − 13 ensuite (p. 237 = PDF 250).
   - **Recherche du français ancien** (2 déc.) : archive.org (titres « neuvaine », « saints auxiliaires »,
     « auxiliateurs ») et recherche web : aucune édition française des neuvaines aux saints Auxiliaires ; seules des
     neuvaines françaises à un saint isolé (S. Blaise, `cihm_33200`, 1895 ; S. Gilles, `NeuvaineStGilles`, 1866), qui
     ne sont pas « les mêmes neuvaines ». D'où des **traductions de travail** (REPRISE, règle des manuels), acceptées par
     l'utilisateur le 2 déc. : l'anglais recopié sur l'image est gardé dans le champ `anglais` ; aucune indulgence.
   - `hammer1909:neuvaine-chacun-des-auxiliaires` (p. 219-236) et `prog:neuvaine-saints-auxiliaires` : **une ligne
     commune** (décision du 2 déc.) qui affiche le saint du moment, les neuf jours qui finissent la veille de sa fête au
     calendrier de 1954 : Barbe 25 nov.-3 déc., Blaise 25 janv.-2 févr., Georges 14-22 avr., **Acace 29 avr.-7 mai**
     (Martyrologe du 8 mai, saint Acathe centurion ; absent de l'office ; décision du 2 déc.), Érasme 24 mai-1er juin,
     Guy 6-14 juin, Marguerite 11-19 juill., Christophe 16-24 juill., Pantaléon 18-26 juill., Cyriaque 30 juill.-7 août,
     Gilles 23-31 août, Eustache 11-19 sept., Denis 30 sept.-8 oct., Catherine 16-24 nov.
   - `hammer1909:neuvaine-quatorze-auxiliaires` (p. 237-258) et `prog:neuvaine-quatorze-auxiliaires` : le livre ne donne
     aucune date ; **décision de l'utilisateur (2 déc.) : « les 9 jours d'avant mon baptême, pour m'aider à avoir plus de
     grâces »**. Nouvelle ancre `{ profil: 'bapteme' }` de `Quand.autour` (date du profil spirituel, fournie par le
     contexte ; voir REFONTE). Sans date de baptême au profil, la neuvaine reste dans la bibliothèque. Chaque jour : prière
     préparatoire, méditation, pratique et prière du jour, litanie, oraisons et invocation (les renvois « page 240 »
     retirés) ; le 9e jour, la prière de conclusion. La litanie est « for private devotion » dans le livre ; elle s'ajoute,
     ces jours-là, à la litanie du jour (comme celle de S. François-Xavier ; la pièce n'est pas comptée par le test « une
     seule litanie », qui ne voit que les identifiants « litanies »).
   - **Recouvrements gardés** (2026-2027) : Barbe avec l'Immaculée Conception, la neuvaine du premier vendredi et la
     neuvaine de réparation (29 nov.-3 déc.) ; Blaise avec la neuvaine du premier vendredi (27 janv.-2 févr.) ; Georges
     avec la neuvaine de Montfort du plan (19-22 avr.) ; Acace avec la neuvaine du premier vendredi (29 avr.-6 mai) ;
     Érasme avec la Fête-Dieu (24-26 mai), le premier vendredi et le Sacré-Cœur (26 mai-1er juin) ; Marguerite,
     Christophe et Pantaléon les 18 et 19 juill. (trois saints le même jour), Christophe et Pantaléon jusqu'au 24,
     Pantaléon avec sainte Anne (18-25 juill.) ; Cyriaque avec le premier vendredi (30 juill.-5 août) et l'Assomption
     (6-7 août) ; Gilles avec la Nativité (30-31 août) ; Denis avec saint François et le Rosaire (30 sept.-6 oct.) ;
     Catherine et Barbe le 25 nov. ne se touchent pas (16-24 nov., puis 25 nov.-3 déc.).
   - **Traductions à relire par l'utilisateur** : les deux pièces ci-dessus (titre marqué « traduction de travail »,
     champ `traduction`). Points à voir : « Holy Helpers » rendu par « saints Auxiliaires » ; la strophe de sainte Barbe,
     en vers dans l'original, rendue en prose ; « Assist one in that direst need » (sic) rendu « Assistez-moi ».
   - Tests : `journee.test.ts` (les quatorze fêtes, le saint du moment ; neuvaine du baptême absente sans profil, du 3 au
     11 janvier avec un baptême au 12 ; ancre du profil ; `datesDuProfil`) ; `unicite.test.ts` et `matrice.test.ts` avec un
     baptême fictif au 8 décembre.

16. **Annonciation et Purification** (2 déc., `claude/neuvaines-6`). Hammer 1909 (p. 95-114) donne pour l'Annonciation
   une méditation et une pratique par jour, et, comme prière du jour, les neuf prières de la neuvaine approuvée par
   Pie VII (rescrits de 1808-1809) : **le français ancien de ces prières existe**. Le *Recueil de neuvaines
   préparatoires* de Lévis, 1886 (`cihm_29753`, déjà la source des neuvaines de la Nativité et de l'Assomption), contient
   aussi l'Annonciation (p. 33-38) et la Purification (p. 38-42), bien que la page de titre ne nomme pas l'Annonciation :
   **elles sont prises là** (décision du coordinateur : français ancien d'abord ; les méditations et pratiques de Hammer
   ne sont pas traduites). L'édition de Montréal, 1882 (`cihm_04901`, imprimatur L. A. D. Maréchal, V. G., 10 oct. 1882,
   vu sur l'image) a le même texte, mais la reliure du microfilm coupe la fin des lignes des pages paires : écartée.
   - `neuvaines-1886:annonciation` et `prog:neuvaine-annonciation` : du 16 au 24 mars (« Elle commence le 16 mars »),
     jours du livre ; **elle suit la fête quand elle est transférée** (décision du 25 déc. 2026) : 27 mars - 4 avril 2027,
     31 mars - 8 avril 2029 (ancre `{ fete }`, `docs/cahier/DECISIONS_ET_LIMITES.md`).
   - `neuvaines-1886:purification` et `prog:neuvaine-purification` : du 24 janvier au 1er février.
   - Indulgence : Ench. 1952, n° 326 (p. 208 : « Nativitatis, Praesentationis, Annuntiationis, Visitationis, Partus
     Exspectationis, Purificationis, Assumptionis », 5 ans une fois le jour ; prières quelconques), fiche ajoutée comme pour
     la Nativité et l'Assomption.
   - Renvois aux pages du recueil remplacés par le nom des prières (comme pour l'Assomption) ; les litanies de la sainte
     Vierge restent une rubrique (la litanie du jour n'est pas doublée).
   - Recouvrements gardés : Annonciation avec la neuvaine de saint Joseph (Montréal, 16-18 mars), le triduum de saint
     Joseph (16-18 mars), la préparation de Montfort et la neuvaine du premier vendredi (24 mars) ; Purification avec saint
     Blaise (24 janv.-1er févr., sauf le 24 janv.) et la neuvaine du premier vendredi (27 janv.-1er févr.).
   - **Sept Douleurs** : Hammer p. 115-132 ; voir le point suivant.

17. **Octaves de prières après une fête** (demande du 2 déc. : « octave après »). Règle : une dévotion privée dite
   pendant une octave n'est pas l'octave liturgique ; le calendrier de 1954 (`data/calendar`) n'est pas touché, la ligne
   du programme ne fait que suivre les dates.
   - **Octave d'actions de grâces de l'Immaculée Conception** (`immaculee1855:octave-actions-de-graces`, nouvelle ;
     `prog:octave-immaculee-conception`) : *Manuel de l'Immaculée Conception*, Québec, Augustin Côté, 1855, « approuvé par
     NN. SS. les administrateurs des diocèses de Québec et de Montréal » (page de titre vue sur l'image), p. 120-134
     (`cihm_36925`, vues n123-n137), recopié sur l'image. Prières communes (prière de S. Alphonse « O ma reine
     immaculée », litanies de l'Immaculée Conception publiées à Châlons en 1839, deux oraisons jaculatoires), huit prières
     du jour (de S. Éphrem), hymne d'actions de grâces imitée du *Te Deum*. **Jours** : la fête et les sept jours de
     l'octave liturgique, **8-15 décembre** (huit prières, donc `autour` de 0 à 7 et non de 1 à 7) ; l'hymne le dernier
     jour (le livre l'imprime à la suite, sans rubrique). Indulgences imprimées (Pie VI, 100 jours) non comptées.
     Recouvrement gardé : la neuvaine de réparation (1er-9 du mois) les 8 et 9 décembre ; l'octave finit la veille
     de la neuvaine de Noël (16 déc.).
     La neuvaine préparatoire du même manuel (p. 92-104 : pensées des Pères) n'est pas prise : l'Immaculée Conception a déjà
     la sienne (Weber 1899).
   - Recherche (2 déc., archive.org, titres « octave », « âmes du purgatoire », « trentaine ») : pistes non encore
     transcrites, notées dans `A_FOURNIR.md` : Duquesne, *Les grandeurs de Marie, ou méditations pour chaque octave des
     fêtes de la sainte Vierge*, Paris, Méquignon, 1833 (`lesgrandeursdem02duqugoog`, t. II ; approbation à voir) ;
     *Recueil d'exercices pieux en faveur des âmes du purgatoire*, 1877 (`cihm_04756`) ; *Octave du S. Sacrement prêchée
     par le P. Nicolas de Dijon*, 1694 (sermons, pas des prières). Rien de daté pour l'octave des Morts (2-9 nov.).

18. **Sept Douleurs** (2 déc., `claude/neuvaines-6` ; Hammer p. 115-132). Les prières des 2e-8e jours de Hammer sont
   l'exercice du Cœur affligé de Marie (Pie VII), déjà en français ancien (Beringer 1925, n° 450 ; *Jardin de l'âme*) ;
   seuls la prière préparatoire (strophe *Sancta Mater, istud agas* en anglais), les méditations, les pratiques, les
   prières des 1er et 9e jours et l'oraison jaculatoire sont nouveaux : **traduction de travail** à relire
   (`hammer1909:neuvaine-sept-douleurs`, anglais gardé ; aucune indulgence comptée). Les jours 2-8 et l'oraison de
   l'Église renvoient par une rubrique au texte déjà dit (pas de doublon). **Décision de l'utilisateur (2 déc.) : les deux
   placements, la même méditation :**
   - `prog:neuvaine-sept-douleurs-septembre` : 6-14 septembre (veille de la fête du 15) ; la prière du jour est celle de
     l'exercice des sept Douleurs dit chaque jour de septembre (`prog:sept-douleurs-septembre`), non répétée.
   - `prog:neuvaine-sept-douleurs-careme` : les neuf jours qui finissent le jeudi de la Passion (`Quad4-3` … `Quad5-4`,
     10-18 mars 2027), avec Beringer n° 450 chaque jour **sauf le samedi** (`Quad4-6`), où la dévotion du samedi le dit
     déjà. En 2027, la fête du vendredi de la Passion (19 mars) cède à saint Joseph (commémoraison) : la neuvaine garde
     ses jours. **Changement d'une ligne livrée** : `prog:don-du-jour` (revision 2) n'est plus dit ces jours-là (il est une
     partie du même exercice, qui serait sinon dit deux fois, comme déjà le samedi et en septembre).
   - Recouvrements gardés (Carême 2027) : saint François-Xavier (10-12 mars), saint Joseph de Montréal (10-18 mars),
     triduum de saint Joseph (16-18 mars), Annonciation (16-18 mars), préparation de Montfort ; (septembre) neuvaine de
     la Nativité (6-7 sept.), saint Eustache (11-14 sept.).
   - Tests : `journee.test.ts` (deux placements, samedi, pas de don du jour en double).

19. **Mois de saint Joseph** (2 déc., `claude/neuvaines-6` ; `confreriejoseph:mois-saint-joseph`, nouvelle) : *Manuel de
   la Confrérie de Saint Joseph*, Montréal, p. 89-110 (PDF p. 90-114), recopié sur l'image : prière préparatoire et
   31 prières, une par jour de mars. `prog:mois-saint-joseph` : chaque jour de mars, la préparatoire et la prière du jour
   (`dates` « 03-JJ »). **17e jour** : une tache blanche du microfilm cache quatre fins de ligne (« disparut […] vos
   regards », « vo[…] cherchâtes », « de concert […] », « […]dant en larmes », « c'est à […] ») : laissées en […],
   autre exemplaire à trouver (`A_FOURNIR.md`). Recouvrements gardés : tout le mois de mars (saint François-Xavier,
   saint Joseph de Montréal, triduum, Annonciation, sept Douleurs du Carême, Douleurs et Allégresses du mercredi).

20. **Trentaines et vendredis** (3 déc., branche `claude/neuvaines-7`).
   - **Prière de trente jours** (`precieuxsang1890:priere-trente-jours`, nouvelle) : *Nouveau manuel du Très-Précieux
     Sang*, Saint-Hyacinthe, 1890 (approbation Moreau, 18 déc. 1889), p. 605-609, vues n633-n637 de `cihm_92923`,
     **lisibles** (la note « fin de microfiche abîmée » du lot A ne vaut pas pour ces pages). « Pourrait être récitée avec
     grand profit chacun des jours du mois de Marie » : `prog:trentaine-sainte-vierge`, chaque jour de mai. Aucun autre
     exemplaire de ce manuel sur archive.org (titres « Précieux Sang », « Livre des élus »).
   - **Sept vendredis du Carême, six vendredis avant le Sacré-Cœur** : le même manuel (tableau des fêtes mobiles,
     p. 10-11, vues n12-n13) ne donne que le calendrier des indulgences : 1er vendredi, sainte Couronne d'épines ;
     2e, sainte Lance et saints Clous ; 3e, saint Suaire ; 4e, cinq Plaies ; 5e, fête du Précieux Sang ; 6e, Notre-Dame de
     Pitié ; plénière chaque vendredi (Pie IX, 4 juin 1850) ; le texte renvoie au « Vendredi de la troisième partie »,
     une manière d'entendre la messe en union avec la Passion. Les six vendredis avant le Sacré-Cœur : plénière chaque
     vendredi, sans prière propre. Pas de prière propre à transcrire ; non intégrés (à proposer à l'utilisateur : la messe
     du vendredi comme lecture de ces vendredis ?).
   - **Trentaine pour les âmes** : le *Recueil d'exercices pieux en faveur des âmes du purgatoire* de J. Palatin, p.s.s.,
     Montréal, 1877 (`cihm_04756`, imprimatur d'Édouard-Charles [Fabre], 29 sept. 1877, vu dans le texte) a des
     « Exercices pour le mois des morts », trente lectures (p. 77-262), sans date dans le livre autre que « le mois des
     morts ». Novembre a déjà son mois de méditations (Berlioux 1888, `mois-purgatoire.json`) : non transcrit, à
     proposer (environ 185 pages de microfiche).

21. **Octaves de Duquesne** (3 déc.) : *Les grandeurs de Marie, ou méditations pour chaque octave des fêtes de la
   sainte Vierge*, par l'abbé Duquesne (mort en 1791), Paris, Méquignon-Junior, 1833, 2 vol. (archive.org
   `lesgrandeursdem00duqugoog` t. I, `lesgrandeursdem01duqugoog` et `lesgrandeursdem02duqugoog` t. II) : huit méditations
   pour l'octave de l'Immaculée Conception, de la Nativité, de la Présentation, de l'Annonciation (t. I), de la
   Visitation, de la Purification, de l'Assomption, et sur la dévotion à la sainte Vierge (t. II). **Aucune approbation
   imprimée** dans les trois exemplaires (pages de titre, offrande à la Vierge, note de l'éditeur ; texte entier cherché :
   « approbation », « approuvé », « imprimatur », « censeur »). Condition posée (« si l'approbation est vue ») non remplie :
   **non transcrit**, noté dans `A_FOURNIR.md` (à soumettre à l'utilisateur).

22. **Palatin 1877, mois des morts** (3 déc., branche `claude/palatin-novembre` ; décision de l'utilisateur : à
   transcrire sur l'image, **en alternance d'une année à l'autre avec Berlioux** dans Lecture › Spirituel, règle
   déterministe et testée ; une unité tous les 10 jours). J. Palatin, p.s.s., *Recueil d'exercices pieux en faveur des
   âmes du purgatoire*, Montréal, 1877, imprimatur d'Édouard-Charles [Fabre], 29 sept. 1877 ; « Exercices pour le mois
   des morts », trente jours (considérations, pratique, prière, exemple), p. 77-262 (`cihm_04756`, vue = page + 6).
   Méthode (`engine/recueils/relecture/palatin/`, README) : double lecture (couche texte d'archive.org, Tesseract),
   `aligner.py` ; désaccords tranchés sur l'image (`decisions.tsv`) ; mots inconnus et fautes de sens relus sur l'image
   (`voir.py`, `corrections.tsv`) ; vues 118 et 119 (encre pâle) recopiées à la main (`over/`) ; `assembler.py`,
   `construire.py` → `data/recueils/mois-purgatoire-palatin.json`. Lecture OCR : « à mon Dieu » pour « ô mon Dieu »
   (vocatif) corrigé là où l'image l'a montré. Coquilles de l'édition gardées (« peires », « sièles », « commetire »,
   « dechirants », « condammée », « lss », « lumiere », « l'Évèque », « créminels »).
   - **Lot 3 (jours 21-30, p. 203-264) fait** (3 déc.) ; vues 212 et 213 (encre pâle) recopiées à la main (`over/`).
     Le 30e jour n'a pas d'en-tête « Considérations » dans le livre (vu sur l'image) ; le 29e donne, au lieu de la prière,
     la formule du vœu héroïque (« Formule pour la délivrance des âmes du purgatoire »). Coquille gardée : « au non de
     toutes les autres » (21e jour).
   - **Alternance avec Berlioux, branchée** : `recueilDuMois(date)` (`app/src/lib/meditations.ts`) donne en novembre
     Berlioux les années civiles paires, Palatin les impaires (2027 : Palatin), pour tout le mois (année civile et non
     liturgique, l'Avent pouvant commencer avant le 30 novembre) ; utilisé par la méditation du jour (Lecture ›
     Spirituel › Méditation) et la page du mois. Test : `meditations.test.ts`. Un recueil personnel affecté à novembre
     reste prioritaire, comme avant.
   - **Lot 2 (jours 11-20, p. 137-202) fait** (3 déc.) ; les jours 1-10 reconstruits avec les mêmes règles (titres
     courants « 144 - MOIS DES MORTS », guillemets répétés en tête de ligne dans les citations).
   - **Lot 1 (jours 1-10, p. 77-136) fait.** Dans la bibliothèque (Méditations › bibliothèque) ; l'alternance avec
     Berlioux sera branchée quand les trente jours seront transcrits.

23. **Saint Vincent de Paul et saint Joseph en janvier** (2 janv. 2027, branche `claude/bibliotheque-catholique`) : neuvaine de saint
   Vincent (Paris, 1808), du 10 au 18 juillet ; neuvaine à saint Joseph de Huguet (Paris, 1863), du 14 au 22 janvier, avant le
   23 janvier que le livre nomme. Détail et fautes des livres : `BIBLIOTHEQUE_CATHOLIQUE_TEXTES_2027-01-02.md`.

24. **Neuvaines qui manquaient** (2 janv. 2027, étape 2, même branche ; l'utilisateur a autorisé à ajouter celles qui conviennent). Cherché : les
   135 livres pris sur bibliotheque-catholique.com, puis `sources.json`.
   - **Notre-Dame de Bon Conseil** (`bonconseil1887:*`, 3 pièces nouvelles) : *La Vierge Mère de Bon Conseil*, Liège, Dessain, imprimatur du
     6 avril 1887, p. 245-272. `prog:neuvaine-notre-dame-bon-conseil`, du 17 au 25 avril (fête du 26 avril, p. 325 ; elle n'est pas au
     calendrier romain général). Petite couronne repliée, litanie dans Prières.
   - **Âmes du purgatoire** (`liguori1841:neuvaine-ames-du-purgatoire`, déjà livrée) : `prog:neuvaine-ames-du-purgatoire`, du 2 au 10 novembre. Le
     livre dit « la semaine qui précède le jour des trépassés, ou toute autre semaine » : celle qui précède a déjà la Toussaint. Elle tient
     aussi lieu de prière pour l'octave des Morts.
   - **Sainte Thérèse d'Avila** (`liguori1841:therese-*`, déjà livrées) : `prog:neuvaine-sainte-therese`, du 6 au 14 octobre. Textes longs (2 700 mots
     par jour) : le fruit et la prière sont ouverts, la considération et la petite couronne repliées. La méditation du jour de la fête
     (`therese-fete`) reste dans Prières.
   - **Sainte Philomène** (`philomene1880:neuvaine`, nouvelle) : Jean Darche, *Vie très-complète de sainte Philomène*, 5e éd., Perisse, p. 245-253.
     `prog:neuvaine-sainte-philomene`, du 1er au 9 août (« ordinairement du 1er au 10 août », p. 248). Aucune approbation vue dans le livre ; la
     fête n'est pas au calendrier romain général. La prière de chaque jour (p. 254-255) est coupée au bord du scan : non livrée.
   - **Saints Anges, avant l'Ange gardien** (`moissaintmichel1893:neuvaine-saints-anges`, nouvelle) : *Nouveau mois de saint Michel*,
     Saint-Hyacinthe, approbation de Mgr Moreau du 29 sept. 1893, p. 95-97 (archive.org `cihm_52301`). `prog:neuvaine-saints-anges`, du
     23 septembre au 1er octobre, jour donné par le livre. Une courte prière.
   - **Jours communs** (2026-2027) : Bon Conseil avec saint Georges (17-22 avr., courte) et la neuvaine de Montfort, qui n'a pas de texte
     (19-25) ; sainte Thérèse avec saint Denis (6-8 oct., courte) ; purgatoire avec la neuvaine du premier vendredi (2-4 nov.) ; sainte
     Philomène avec la réparation au Sacré-Cœur (1er-9 août) et l'Assomption (6-9 août) ; saints Anges avec saint
     François d'Assise (25 sept.-1er oct.), toutes courtes.
   - **Fait ensuite** : octave du Patronage de saint Joseph (Huguet, *Pouvoir de saint Joseph*, 6e éd., 1859, approuvé par le cardinal de
     Bonald), par extraits, `prog:octave-patronage-saint-joseph` : `BIBLIOTHEQUE_CATHOLIQUE_TEXTES_2027-01-02.md`.
   - **Écarté** : petite neuvaine à Notre-Dame du Sacré-Cœur (Weber, *Notre Mère*, p. 421-434 : pas de date dans le livre) ; *Mater admirabilis*
     (Monnin : neuf longs récits, mêmes jours que sainte Thérèse) ; neuvaines au Sacré-Cœur (Borgo, Bonnardel, Gautrelet) et au Saint-Esprit (Maréchaux), à saint Joseph (Weber, *Notre Bon Père*) :
     l'app en a déjà une à ces dates. *Triduum d'adoration* (Monteuuis) : pas de date propre.
   - **Toujours sans texte** : Rosaire, saint Raphaël, sainte Trinité jour par jour, Montfort.

**Restent** (27 nov.) : S. Raphaël,
âmes du purgatoire, Ange gardien : rien d'approuvé trouvé.

Outils : `engine/recueils/neuvaines/` (textes relus en `.md`, `pieces.json`, `inserer.py`).

**Recherche des autres neuvaines datées** : Immaculée Conception (Weber), Noël (S. Alphonse), Sacré-Cœur (S.
Alphonse), Assomption et Nativité (Lévis 1886) sont déjà au plan avec leur texte. Sainte Élisabeth : non retenue (ci-dessus).
Restent à transcrire : les triduums des trois fêtes de saint Joseph et la neuvaine pour une grâce particulière (`cihm_61528`) ; la neuvaine de
saint François Xavier (archive.org : une vingtaine d'éditions de Québec, 1772-1887, dont `cihm_62891`, 1880, avec
instruction sur les indulgences, et `cihm_04687`, 1869) ; la neuvaine du Saint-Esprit de S. Alphonse (dix méditations).
