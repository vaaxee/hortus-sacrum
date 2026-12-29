# Coquilles de la bibliothèque (29 déc. 2026)

Demande : des prières publiées gardent des fautes de lecture automatique ; tout relire, corriger sur l'image, empêcher leur retour.

## Méthode

1. `engine/recueils/relecture/bibliotheque/suspects.py` dresse la liste des mots absents du dictionnaire français et du latin de la
   bibliothèque, mots collés, lettres isolées et signes étranges. C'est une liste à trancher, jamais une correction.
2. Seconde lecture des pages par Tesseract, comparée mot à mot au texte livré : elle montre aussi les fautes qui font un vrai mot.
3. Chaque cas est tranché **sur l'image de la page** et consigné dans `decisions_*.tsv` (vue du scan, avant, après, nature), puis
   `corriger.py` l'applique : passage unique exigé, `revision` augmentée (un texte modifié par l'utilisateur n'est jamais écrasé),
   forme imprimée gardée dans `note_interne`.
4. `app/src/lib/coquilles.test.ts` : les passages corrigés ne reviennent pas ; `formes.json` tient les formes impossibles, les
   graphies gardées et les pièces encore à voir.

Exclus : `precieuxsang1890`, `eudes*`, `alcantara1867`, `olier1856`, `bonaventure1846` (relus à part) et les pièces de l'utilisateur.

## Première tranche : prières branchées sur la journée

**85 passages corrigés dans 18 pièces.** Constat : presque toutes ces fautes sont **dans le livre** (éditions populaires du XIXe
siècle), et la transcription les avait gardées exprès. Le français évident est rétabli ; 7 passages seulement
étaient mal lus, dont 4 phrases coupées au passage d'une page à l'autre (« ¶ »).

| Pièce | Livre, page | Vue | Avant | Après | Faute |
| --- | --- | --- | --- | --- | --- |
| `beringer:neuvaine-trinite` | p. 340 (scan n355) | n355 | ce pieux exerciée de | ce pieux exercice de | du livre |
| `bureaueuch:neuvaine-saint-sacrement` | p. 5-16 (PDF p. 6-17) | n8 | pour vous, aimer vous servir | pour vous aimer, vous servir | de lecture |
| `bureaueuch:neuvaine-saint-sacrement` | p. 5-16 (PDF p. 6-17) | n8 | face à face, je soit à jamais | face à face, je sois à jamais | du livre |
| `bureaueuch:neuvaine-saint-sacrement` | p. 5-16 (PDF p. 6-17) | n10 | Laude ac gratiæ | Laudes ac gratiæ | du livre |
| `bureaueuch:neuvaine-saint-sacrement` | p. 5-16 (PDF p. 6-17) | n16 | Réalisez maitenant | Réalisez maintenant | du livre |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n99 | Jésus persecuté | Jésus persécuté | du livre |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n101 | saint Joséph | saint Joseph | du livre |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n101 | Bienheurenx | Bienheureux | du livre |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n102 | Mais hèlas | Mais hélas | du livre |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n104 | repos éternel.. Pater | repos éternel. Pater | du livre |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n108 | quels sublimes vertus | quelles sublimes vertus | du livre |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n110 | malhenreux | malheureux | du livre |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n113 | à Jèsus-Christ | à Jésus-Christ | du livre |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n113 | cèlébrer | célébrer | du livre |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n113 | rèclamer | réclamer | du livre |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n98 | une tendre ¶ piété | une tendre piété | de lecture |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n104 | obéissant ¶ et docile | obéissant et docile | de lecture |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n107 | de ce ¶ monde | de ce monde | de lecture |
| `confreriejoseph:mois-saint-joseph` | p. 89-110 (PDF p. 90-114 ; mires du microfilm PDF p. 93-95) | n110 | imperfections, afin ¶ que | imperfections, afin que | de lecture |
| `confreriejoseph:neuvaine-fetes-saint-joseph` | p. 65-68 (PDF p. 66-69) | n68 | espèce qni | espèce qui | du livre |
| `confreriejoseph:neuvaine-fetes-saint-joseph` | p. 65-68 (PDF p. 66-69) | n68 | sauvé Jèsus | sauvé Jésus | du livre |
| `confreriejoseph:prieres-fetes-saint-joseph` | p. 69-76 (PDF p. 70-77) | n70 | son mriage | son mariage | du livre |
| `gertrude:hostie-divine` | p. 147-151 (PDF p. 192-196) | PDF 194 | vousobéissant | vous obéissant | du livre |
| `gertrude:salut-membres-de-jesus` | p. 163-166 (PDF p. 208-211) | PDF 208 | Je voue salue | Je vous salue | du livre |
| `gertrude:salut-membres-de-jesus` | p. 163-166 (PDF p. 208-211) | PDF 211 | votreâme | votre âme | du livre |
| `immaculee1855:octave-actions-de-graces` | p. 120-134 (archive.org, vues n123-n137) | n131 | la vclonté | la volonté | du livre |
| `immaculee1855:octave-actions-de-graces` | p. 120-134 (archive.org, vues n123-n137) | n131 | très-bonne Mere | très-bonne Mère | du livre |
| `immaculee1855:octave-actions-de-graces` | p. 120-134 (archive.org, vues n123-n137) | n132 | tres-précieuse | très-précieuse | du livre |
| `immaculee1855:octave-actions-de-graces` | p. 120-134 (archive.org, vues n123-n137) | n137 | que'lle | qu'elle | du livre |
| `juillet1878:neuvaine-sainte-anne` | p. 183-223 (PDF p. 196-236) | n198 | non seule-seulement | non seulement | du livre |
| `juillet1878:neuvaine-sainte-anne` | p. 183-223 (PDF p. 196-236) | n213 | Marie, à été la plus | Marie, a été la plus | du livre |
| `juillet1878:neuvaine-sainte-anne` | p. 183-223 (PDF p. 196-236) | n215 | d'ailleur que | d'ailleurs que | du livre |
| `juillet1878:neuvaine-sainte-anne` | p. 183-223 (PDF p. 196-236) | n229 | colomnie | calomnie | du livre |
| `juillet1878:neuvaine-sainte-anne` | p. 183-223 (PDF p. 196-236) | n229 | les grâces dons nous | les grâces dont nous | du livre |
| `juillet1878:neuvaine-sainte-anne` | p. 183-223 (PDF p. 196-236) | n230 | main droite à donné | main droite a donné | du livre |
| `liguori:meditations-avent` | p. 1-55 (PDF p. 32-86) | n49 | Filius Dei, est dissolvat | Filius Dei, ut dissolvat | du livre |
| `liguori:meditations-avent` | p. 1-55 (PDF p. 32-86) | n57 | « Il nous aimés | « Il nous a aimés | du livre |
| `liguori:meditations-avent` | p. 1-55 (PDF p. 32-86) | n59 | propre faiblesse, Mais | propre faiblesse. Mais | du livre |
| `liguori:meditations-avent` | p. 1-55 (PDF p. 32-86) | n77 | audierant ex viderant | audierant et viderant | du livre |
| `liguori:meditations-noel-epiphanie` | p. 83-141 (PDF p. 114-172) : du 25 décembre au 13 janvier | n145 | mes satisfations | mes satisfactions | du livre |
| `liguori:meditations-noel-epiphanie` | p. 83-141 (PDF p. 114-172) : du 25 décembre au 13 janvier | n171 | me dogili | me diligo | du livre |
| `liguori:neuvaine-saint-esprit` | p. 293-317 (PDF p. 315-339) | n322 | parce qu'i tempère | parce qu'il tempère | du livre |
| `liguori:neuvaine-saint-esprit` | p. 293-317 (PDF p. 315-339) | n322 | bienfaisante osée | bienfaisante rosée | du livre |
| `liguori:neuvaine-saint-esprit` | p. 293-317 (PDF p. 315-339) | n331 | l'Amour increé | l'Amour incréé | de lecture |
| `liguori:neuvaine-saint-esprit` | p. 293-317 (PDF p. 315-339) | n337 | prendrle a résolution | prendre la résolution | du livre |
| `neuvaines-1886:annonciation` | p. 33-38 (archive.org, vues n32-n37) | n32 | de notre annonciation | de votre annonciation | du livre |
| `neuvaines-1886:annonciation` | p. 33-38 (archive.org, vues n32-n37) | n35 | me repenti rdu | me repentir du | du livre |
| `neuvaines-1886:annonciation` | p. 33-38 (archive.org, vues n32-n37) | n35 | alarmêe | alarmée | du livre |
| `neuvaines-1886:annonciation` | p. 33-38 (archive.org, vues n32-n37) | n35 | saluér | saluer | du livre |
| `neuvaines-1886:annonciation` | p. 33-38 (archive.org, vues n32-n37) | n35 | je vous salut, | je vous salue, | du livre |
| `neuvaines-1886:annonciation` | p. 33-38 (archive.org, vues n32-n37) | n35 | grâtia plena | gratia plena | du livre |
| `neuvaines-1886:nativite` | p. 28-33 | n31 | jubiliation | jubilation | du livre |
| `neuvaines-1886:purification` | p. 38-42 (archive.org, vues n37-n41) | n37 | du Père, et de Fils | du Père, et du Fils | du livre |
| `neuvaines-1886:purification` | p. 38-42 (archive.org, vues n37-n41) | n38 | quarante jour furent | quarante jours furent | du livre |
| `neuvaines-1886:purification` | p. 38-42 (archive.org, vues n37-n41) | n38 | conconservions | conservions | du livre |
| `neuvaines-1886:purification` | p. 38-42 (archive.org, vues n37-n41) | n39 | soyons préservé à | soyons préservés à | du livre |
| `neuvaines-1886:purification` | p. 38-42 (archive.org, vues n37-n41) | n39 | afin qu'ils les remplisse | afin qu'il les remplisse | du livre |
| `neuvaines-1886:purification` | p. 38-42 (archive.org, vues n37-n41) | n39 | cooporé | coopéré | du livre |
| `neuvaines-1886:purification` | p. 38-42 (archive.org, vues n37-n41) | n41 | aussi présentes avec | aussi présentés avec | du livre |
| `tiersordre1867:neuvaine-saint-francois` | p. 37-51 (PDF p. 43-57) | n45 | bienheureureux | bienheureux | de lecture |
| `tiersordre1867:neuvaine-saint-francois` | p. 37-51 (PDF p. 43-57) | n47 | l'annnée | l'année | du livre |
| `tiersordre1867:neuvaine-saint-francois` | p. 37-51 (PDF p. 43-57) | n47 | autérités | austérités | du livre |
| `tiersordre1867:neuvaine-saint-francois` | p. 37-51 (PDF p. 43-57) | n48 | jusquà | jusqu'à | du livre |
| `tiersordre1867:neuvaine-saint-francois` | p. 37-51 (PDF p. 43-57) | n50 | source glorieure | source glorieuse | du livre |
| `tiersordre1867:neuvaine-saint-francois` | p. 37-51 (PDF p. 43-57) | n51 | consolatien | consolation | du livre |
| `tiersordre1867:neuvaine-saint-francois` | p. 37-51 (PDF p. 43-57) | n54 | emflammez | enflammez | du livre |
| `tiersordre1867:neuvaine-saint-francois` | p. 37-51 (PDF p. 43-57) | n55 | les exercises | les exercices | du livre |
| `xavier1880:considerations-neuvaine` | p. 30-98 (PDF p. 32-103 ; PDF p. 94-96 : mire du microfilm, sans texte) | n35 | aptôtre | apôtre | du livre |
| `xavier1880:considerations-neuvaine` | p. 30-98 (PDF p. 32-103 ; PDF p. 94-96 : mire du microfilm, sans texte) | n71 | hommes de tons les | hommes de tous les | du livre |
| `xavier1880:considerations-neuvaine` | p. 30-98 (PDF p. 32-103 ; PDF p. 94-96 : mire du microfilm, sans texte) | n72 | lenr propre pére | leur propre père | du livre |
| `xavier1880:considerations-neuvaine` | p. 30-98 (PDF p. 32-103 ; PDF p. 94-96 : mire du microfilm, sans texte) | n76 | daas | dans | du livre |
| `xavier1880:considerations-neuvaine` | p. 30-98 (PDF p. 32-103 ; PDF p. 94-96 : mire du microfilm, sans texte) | n78 | uous êtes | vous êtes | du livre |
| `xavier1880:considerations-neuvaine` | p. 30-98 (PDF p. 32-103 ; PDF p. 94-96 : mire du microfilm, sans texte) | n82 | ponr les | pour les | du livre |
| `xavier1880:considerations-neuvaine` | p. 30-98 (PDF p. 32-103 ; PDF p. 94-96 : mire du microfilm, sans texte) | n84 | natnrelle | naturelle | du livre |
| `xavier1880:considerations-neuvaine` | p. 30-98 (PDF p. 32-103 ; PDF p. 94-96 : mire du microfilm, sans texte) | n87 | qui ue gouverne | qui me gouverne | du livre |
| `xavier1880:considerations-neuvaine` | p. 30-98 (PDF p. 32-103 ; PDF p. 94-96 : mire du microfilm, sans texte) | n90 | les jonrs | les jours | du livre |
| `xavier1880:considerations-neuvaine` | p. 30-98 (PDF p. 32-103 ; PDF p. 94-96 : mire du microfilm, sans texte) | n91 | snnctissima | sanctissima | du livre |
| `xavier1880:considerations-neuvaine` | p. 30-98 (PDF p. 32-103 ; PDF p. 94-96 : mire du microfilm, sans texte) | n97 | serviteur, saint Francois-Xavier | serviteur, saint François-Xavier | du livre |
| `xavier1880:considerations-neuvaine` | p. 30-98 (PDF p. 32-103 ; PDF p. 94-96 : mire du microfilm, sans texte) | n97 | vie de saint Francois-Xavier | vie de saint François-Xavier | du livre |
| `xavier1880:considerations-neuvaine` | p. 30-98 (PDF p. 32-103 ; PDF p. 94-96 : mire du microfilm, sans texte) | n102 | Seigneur, ie veux | Seigneur, je veux | du livre |
| `xavier1880:litanies-saint-francois-xavier` | p. 48-59 (PDF p. 50-61) | n51 | Saint France-Xavier | Saint François-Xavier | du livre |
| `xavier1880:litanies-saint-francois-xavier` | p. 48-59 (PDF p. 50-61) | n51 | la résurrec- des morts | la résurrection des morts | du livre |
| `xavier1880:litanies-saint-francois-xavier` | p. 48-59 (PDF p. 50-61) | n55 | les pchés | les péchés | du livre |
| `xavier1880:litanies-saint-francois-xavier` | p. 48-59 (PDF p. 50-61) | n57 | écoutez-nons | écoutez-nous | du livre |
| `xavier1880:litanies-saint-francois-xavier` | p. 48-59 (PDF p. 50-61) | n57 | Afiin que | Afin que | du livre |

### Gardés

- Graphies anciennes vues sur l'image : « priviléges », « protége », « réglément », « payens », « blasphême », « suprème », « avoit »,
  « jetter », « exale », « récidifs », « Seigneri », « connaitre », « Benoit », « crêche ».
- « *Convivificavit* » (Liguori, 2e dimanche de l'Avent) : forme de la Vulgate, juste.
- « l'accomblât » : mot du livre, sens incertain ; laissé.
- « commis par nul homme » (Liguori, 1er samedi de l'Avent) : phrase du livre, sans correction sûre ; laissée. De même le guillemet
  non fermé du 29 décembre.
- 17e jour du mois de saint Joseph (p. 100) : la page est rongée ; les lacunes « […] » restent (`A_FOURNIR.md`).

### Sans image : Petit bréviaire du Sacré-Cœur

Le PDF n'est plus accessible (`A_FOURNIR.md`). Rien n'est corrigé ; fautes de lecture très probables, à voir sur l'image :
« magrâce », « leurfaire », « HMNNE », « icibas », « oùje », « mẻprise », « queje », « Čette », « serà », « êtrepetit », « têtepar »,
« lesfois », « aimepeutil », « iljouit », « simpliciré », « Caur », « grẻ », « lės », « divină », « Âmi », « apótres », « teconstitue »,
« soitfait », et « Coeur » sans ligature.
