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

## Deuxième tranche : Méditations de saint Anselme (Denain, 1848), t. I et t. II, I à XVI

**109 passages corrigés dans 31 pièces**, dont 29 coquilles du livre. Source : PDF de bibliotheque-catholique.com
(t. I et II) ; page imprimée = vue − 59 au t. I, vue − 11 au t. II. Défaut propre à ce recueil, que le dictionnaire ne montre pas : la
phrase coupée en deux alinéas au passage d'une page à l'autre, avec parfois la signature du cahier (« II. ») restée dans le texte.
« ¶ » marque ci-dessous ces faux alinéas.

| Pièce | Vue | Avant | Après | Faute |
| --- | --- | --- | --- | --- |
| `meditation-21-gemissements-absence-de-dieu` | 352 | un ג refuge | un refuge | de lecture |
| `meditation-21-gemissements-absence-de-dieu` | 353 | mon 'esprit s'est | mon esprit s'est | de lecture |
| `meditation-21-gemissements-absence-de-dieu` | 363 | m'ayez rejoui par | m'ayez réjoui par | du livre |
| `meditation-19-actions-de-graces` | 336 | avec uue tendresse | avec une tendresse | du livre |
| `meditation-22-chercher-et-trouver-dieu` | 368 | la faim. I jouissait | la faim. Il jouissait | de lecture |
| `meditation-22-chercher-et-trouver-dieu` | 370 | pas à jeûn | pas à jeun | du livre |
| `meditation-22-chercher-et-trouver-dieu` | 371 | innaccessible | inaccessible | du livre |
| `meditation-23-ame-miroir-de-la-divinite` | 387 | cmomis | commis | du livre |
| `meditation-23-ame-miroir-de-la-divinite` | 388 | l'intellinence | l'intelligence | du livre |
| `meditation-16-bienfaits-passes` | 297 | éténdez | étendez | du livre |
| `meditation-16-bienfaits-passes` | 305 | pro clament | proclament | de lecture |
| `meditation-17-bienfaits-actuels` | 310 | d'unemain | d'une main | du livre |
| `meditation-17-bienfaits-actuels` | 315 | souci dụ lendemain | souci du lendemain | de lecture |
| `meditation-18-bienfaits-futurs` | 322 | se dédéchaînent | se déchaînent | du livre |
| `meditation-12-mystere-de-la-redemption` | 225 | permission. Vons n'avez | permission. Vous n'avez | du livre |
| `meditation-12-mystere-de-la-redemption` | 229 | lui était.propre | lui était propre | de lecture |
| `meditation-12-mystere-de-la-redemption` | 229 | l'bonneur | l'honneur | du livre |
| `meditation-12-mystere-de-la-redemption` | 233 | Ou bien și je | Ou bien si je | de lecture |
| `meditation-13-jesus-christ-dans-son-humanite` | 239 | la sublimite infinie | la sublimité infinie | du livre |
| `meditation-13-jesus-christ-dans-son-humanite` | 242 | du Père vo-. tre âme | du Père votre âme | de lecture |
| `meditation-13-jesus-christ-dans-son-humanite` | 245 | ô mon 'bien-aimé | ô mon bien-aimé | de lecture |
| `meditation-14-triomphe-de-jesus-christ` | 250 | de la terre. et de fleurs | de la terre et de fleurs | du livre |
| `meditation-14-triomphe-de-jesus-christ` | 255 | chasteté in– corruptible | chasteté incorruptible | de lecture |
| `meditation-14-triomphe-de-jesus-christ` | 259 | tous les cours ; c'est | tous les cœurs ; c'est | de lecture |
| `meditation-14-triomphe-de-jesus-christ` | 262 | ses douceurs i les | ses douceurs il les | de lecture |
| `meditation-15-manuel-amour-de-dieu` | 267 | enseignez les U cœurs | enseignez les cœurs | de lecture |
| `meditation-09-motifs-d-aimer-jesus-christ` | 167 | flambeanx | flambeaux | du livre |
| `meditation-09-motifs-d-aimer-jesus-christ` | 167 | le fils de K l'homme | le fils de l'homme | de lecture |
| `meditation-09-motifs-d-aimer-jesus-christ` | 173 | se dé ¶ « chira | se déchira | de lecture |
| `meditation-09-motifs-d-aimer-jesus-christ` | 173 | se fendirent, les ¶ « tombeaux | se fendirent, les tombeaux | de lecture |
| `meditation-09-motifs-d-aimer-jesus-christ` | 173 | revinrent å ¶ « la vie | revinrent à la vie | de lecture |
| `meditation-09-motifs-d-aimer-jesus-christ` | 173 | le 角 J plus difforme | le plus difforme | de lecture |
| `meditation-09-motifs-d-aimer-jesus-christ` | 171 | à sa « bouche une | à sa bouche une | de lecture |
| `meditation-09-motifs-d-aimer-jesus-christ` | 174 | résidéz | résidez | du livre |
| `meditation-09-motifs-d-aimer-jesus-christ` | 175 | Aujour d'hui | Aujourd'hui | de lecture |
| `meditation-05-vie-de-l-ame-et-de-la-chair` | 123 | je ne « puis mourir | je ne puis mourir | de lecture |
| `meditation-02-terreur-du-jugement` | 98 | des'amender | de s'amender | de lecture |
| `meditation-03-ame-coupable-pleure-son-innocence` | 103 | misécordieux | miséricordieux | du livre |
| `meditation-03-ame-coupable-pleure-son-innocence` | 107 | frémis dépouvante | frémis d'épouvante | du livre |
| `meditation-03-ame-coupable-pleure-son-innocence` | 106 | un avantgoût | un avant-goût | de lecture |
| `meditation-03-ame-coupable-pleure-son-innocence` | 110 | Ainsisoit-il | Ainsi soit-il | de lecture |
| `meditation-06-contre-le-desespoir` | 128 | quelquesuns de ceux | quelques-uns de ceux | de lecture |
| `meditation-06-contre-le-desespoir` | 132 | Quelquesuns, en | Quelques-uns, en | de lecture |
| `meditation-06-contre-le-desespoir` | 130 | Il nes'en venge | Il ne s'en venge | de lecture |
| `meditation-07-incertitude-de-la-mort` | 138 | cet éxil | cet exil | du livre |
| `meditation-07-incertitude-de-la-mort` | 142 | vice. G. douleur | vice. O douleur | de lecture |
| `meditation-01-dignite-et-misere` | 64 | àl'aimer | à l'aimer | de lecture |
| `meditation-01-dignite-et-misere` | 65 | le honheur | le bonheur | du livre |
| `meditation-01-dignite-et-misere` | 65 | été créée I pour | été créée pour | de lecture |
| `meditation-01-dignite-et-misere` | 79 | à tra vers | à travers | de lecture |
| `meditation-01-dignite-et-misere` | 80 | tu e contemplasses | tu contemplasses | de lecture |
| `meditation-01-dignite-et-misere` | 82 | en vuc des | en vue des | du livre |
| `meditation-01-dignite-et-misere` | 89 | veuve du soufle | veuve du souffle | du livre |
| `t2-meditation-01-a-la-sainte-trinite` | 19 | misé– ricorde | miséricorde | de lecture |
| `t2-meditation-02-a-dieu-le-pere` | 24 | pardon-. nez-moi | pardonnez-moi | de lecture |
| `t2-meditation-06-ne-jamais-desesperer` | 49 | créa– ture | créature | de lecture |
| `t2-meditation-06-ne-jamais-desesperer` | 49 | entiè rement | entièrement | de lecture |
| `t2-meditation-10-ce-qu-il-faut-demander` | 61 | la vidlence | la violence | du livre |
| `t2-meditation-10-ce-qu-il-faut-demander` | 61 | mest subordonnés | mes subordonnés | de lecture |
| `t2-meditation-10-ce-qu-il-faut-demander` | 62 | misé ¶ e e ricorde | miséricorde | de lecture |
| `t2-meditation-10-ce-qu-il-faut-demander` | 62 | pardonner å ceux | pardonner à ceux | de lecture |
| `t2-meditation-10-ce-qu-il-faut-demander` | 62 | tou-S jours | toujours | de lecture |
| `t2-meditation-10-ce-qu-il-faut-demander` | 60 | Rédemp-teur | Rédempteur | de lecture |
| `t2-meditation-10-ce-qu-il-faut-demander` | 63 | s'éloi– gnera | s'éloignera | de lecture |
| `t2-meditation-10-ce-qu-il-faut-demander` | 64 | ét par qu'elles œuvres | et par quelles œuvres | du livre |
| `t2-meditation-10-ce-qu-il-faut-demander` | 67 | prcjets | projets | du livre |
| `t2-meditation-10-ce-qu-il-faut-demander` | 68 | sa dé– fense | sa défense | de lecture |
| `t2-meditation-12-louanges-et-actions-de-graces` | 80 | premières lueur sdu matin | premières lueurs du matin | du livre |
| `t2-meditation-13-pour-parents-et-amis` | 81 | connus. G mon Dieu | connus. O mon Dieu | du livre |
| `t2-meditation-13-pour-parents-et-amis` | 81 | me fon tdu bien | me font du bien | du livre |
| `t2-meditation-13-pour-parents-et-amis` | 82 | , etc. ¶ monim www | , etc. | de lecture |
| `t2-meditation-14-au-saint-esprit` | 82 | en péné– trant | en pénétrant | de lecture |
| `t2-meditation-15-bienfaits-du-redempteur` | 87 | douloureus ement | douloureusement | de lecture |
| `t2-meditation-15-bienfaits-du-redempteur` | 87 | frivole à pend'insolents | frivole à d'insolents | de lecture |
| `t2-meditation-15-bienfaits-du-redempteur` | 90 | elle parcourre la | elle parcoure la | du livre |
| `t2-meditation-16-grace-des-larmes` | 94 | l'abandonneravec | l'abandonner avec | du livre |
| `t2-meditation-16-grace-des-larmes` | 94 | me ver ront | me verront | de lecture |
| `meditation-20-douceur-de-la-majeste-divine` | 339 | ? Car sans doute ¶ il est toujours | ? Car sans doute il est toujours | de lecture |
| `meditation-20-douceur-de-la-majeste-divine` | 343 | misérable ment | misérablement | de lecture |
| `meditation-21-gemissements-absence-de-dieu` | 363 | autre consolation ; ¶ votre absence sera | autre consolation ; votre absence sera | de lecture |
| `meditation-16-bienfaits-passes` | 286 | On raconte que. ¶ dans son voyage | On raconte que dans son voyage | de lecture |
| `meditation-16-bienfaits-passes` | 303 | dans ses plaies ; ¶ couvrez-les tour à | dans ses plaies ; couvrez-les tour à | de lecture |
| `meditation-14-triomphe-de-jesus-christ` | 252 | juge souverain. ¶ et formidable, vous | juge souverain et formidable, vous | de lecture |
| `meditation-15-manuel-amour-de-dieu` | 271 | et accordez-moi ¶ ce que je | et accordez-moi ce que je | de lecture |
| `meditation-15-manuel-amour-de-dieu` | 275 | au dedans comme \* ¶ au dehors soumettez-moi | au dedans comme au dehors soumettez-moi | de lecture |
| `meditation-09-motifs-d-aimer-jesus-christ` | 163 | adonné au vin ; ¶ c'est l'ami des | adonné au vin ; c'est l'ami des | de lecture |
| `meditation-09-motifs-d-aimer-jesus-christ` | 170 | le crucifier, en ¶ « lui faisant | le crucifier, en lui faisant | de lecture |
| `meditation-09-motifs-d-aimer-jesus-christ` | 174 | virginale, et aimant (( ¶ mieux descendre dans | virginale, et aimant mieux descendre dans | de lecture |
| `meditation-09-motifs-d-aimer-jesus-christ` | 180 | repose au jour I. ¶ où je marcherai | repose au jour où je marcherai | de lecture |
| `meditation-02-terreur-du-jugement` | 101 | non plus que tous ¶ ceux qui descendent | non plus que tous ceux qui descendent | de lecture |
| `meditation-03-ame-coupable-pleure-son-innocence` | 104 | volontairement. ¶ que tu te | volontairement que tu te | de lecture |
| `meditation-03-ame-coupable-pleure-son-innocence` | 108 | Seigneur ! si j'ai I. ¶ commis le crime | Seigneur ! si j'ai commis le crime | de lecture |
| `meditation-01-dignite-et-misere` | 72 | que vous et moi ¶ « nous sommes | que vous et moi nous sommes | de lecture |
| `meditation-01-dignite-et-misere` | 88 | faire le bien ; ¶ lourde chaîne qui | faire le bien ; lourde chaîne qui | de lecture |
| `meditation-01-dignite-et-misere` | 88 | donc si en face de. ¶ ce redoutable péril | donc si en face de ce redoutable péril | de lecture |
| `meditation-01-dignite-et-misere` | 88 | notre premier père : ¶ l'ignorance et la | notre premier père : l'ignorance et la | de lecture |
| `t2-meditation-02-a-dieu-le-pere` | 22 | puisse confesser : ¶ votre nom ; | puisse confesser votre nom ; | de lecture |
| `t2-meditation-03-contre-trois-ennemis` | 36 | elle ne se pré-L. ¶ munit contre ses | elle ne se prémunit contre ses | de lecture |
| `t2-meditation-03-contre-trois-ennemis` | 37 | semble opérer ; ¶ car elle n'aime | semble opérer ; car elle n'aime | de lecture |
| `t2-meditation-05-componction` | 47 | de la colère de ¶ « Dieu qui | de la colère de Dieu qui | de lecture |
| `t2-meditation-06-ne-jamais-desesperer` | 49 | plus que le père ¶ suivant la chair, | plus que le père suivant la chair, | de lecture |
| `t2-meditation-09-abandon-a-dieu` | 58 | Pardonnez-moi mes offenses ; ¶ accordez-moi la grâce | Pardonnez-moi mes offenses ; accordez-moi la grâce | de lecture |
| `t2-meditation-10-ce-qu-il-faut-demander` | 60 | sois plus livré II. ¶ désormais à la | sois plus livré désormais à la | de lecture |
| `t2-meditation-13-pour-parents-et-amis` | 81 | souverain maître de ¶ toutes choses, et | souverain maître de toutes choses, et | de lecture |
| `t2-meditation-15-bienfaits-du-redempteur` | 84 | Seigneur Jésus, par II. ¶ votre jeûne, votre | Seigneur Jésus, par votre jeûne, votre | de lecture |
| `meditation-03-ame-coupable-pleure-son-innocence` | 104 | propos as | proposas | de lecture |
| `meditation-01-dignite-et-misere` | 88 | sainte, Examine | sainte. Examine | de lecture |
| `t2-meditation-05-componction` | 47 | peuple (( qui | peuple qui | de lecture |
| `meditation-03-ame-coupable-pleure-son-innocence` | 105 | plonge as des | plongeas des | de lecture |

Gardés : « topase », « onix », « bérille », « dragme », « trève », « baffoué », « traficant », « apesantissaient », « rélégués »,
« paleur », « rebellion », « reconcilier », « desirs », « piége », « siége », « pélerin », « parceque » (graphies de l'édition).
Laissé : « formée à votre image tre ressemblance » (t. II, III, vue 36), où la fin d'une ligne n'est pas venue à l'impression.

## Troisième tranche : saint Anselme, t. II, XVII à LXXV

**75 passages corrigés dans 33 pièces**, dont 26 coquilles du livre. Vue − 11 = page imprimée ; « ¶ » : faux alinéa.

| Pièce | Vue | Avant | Après | Faute |
| --- | --- | --- | --- | --- |
| `t2-meditation-17-n-aimer-que-jesus` | 100 | qu'il renfermé | qu'il renferme | de lecture |
| `t2-meditation-17-n-aimer-que-jesus` | 98 | fais-je, o mon Dieu | fais-je, ô mon Dieu | de lecture |
| `t2-meditation-18-faim-et-soif-de-jesus` | 109 | bienheurense vision | bienheureuse vision | du livre |
| `t2-meditation-18-faim-et-soif-de-jesus` | 108 | vos bras, ô II. ¶ vous | vos bras, ô vous | de lecture |
| `t2-meditation-20-amour-de-dieu` | 120 | la croix, ar sans | la croix, sans | de lecture |
| `t2-meditation-20-amour-de-dieu` | 120 | descendre monSeigneur | descendre mon Seigneur | de lecture |
| `t2-meditation-20-amour-de-dieu` | 118 | O ' Seigneur | O Seigneur | de lecture |
| `t2-meditation-20-amour-de-dieu` | 120 | unique i garrotté | unique garrotté | de lecture |
| `t2-meditation-21-misere-et-indignite` | 123 | me repose ¶ en vous | me repose en vous | de lecture |
| `t2-meditation-24-pour-nos-ennemis` | 132 | remets à mes IL. ¶ débiteurs | remets à mes débiteurs | de lecture |
| `t2-meditation-25-dignite-du-sacerdoce` | 139 | Suis-je indi ¶ gne | Suis-je indigne | de lecture |
| `t2-meditation-26-pretre-supreme` | 141 | nous a formės | nous a formés | de lecture |
| `t2-meditation-26-pretre-supreme` | 143 | ma cons– cience | ma conscience | de lecture |
| `t2-meditation-27-pretre-et-la-croix` | 149 | Rédemteur | Rédempteur | du livre |
| `t2-meditation-27-pretre-et-la-croix` | 149 | pour que sa E W miséricordieuse | pour que sa miséricordieuse | de lecture |
| `t2-meditation-28-indignite-du-pretre` | 152 | Jésus-Christ reconnait | Jésus-Christ reconnaît | de lecture |
| `t2-meditation-28-indignite-du-pretre` | 153 | votre sang T soit | votre sang soit | de lecture |
| `t2-meditation-28-indignite-du-pretre` | 155 | le mys. ¶ tère | le mystère | de lecture |
| `t2-meditation-29-pretre-souverain` | 160 | ne nous retivez | ne nous retirez | du livre |
| `t2-meditation-29-pretre-souverain` | 156 | qui nous IL. ¶ donnant | qui nous donnant | de lecture |
| `t2-meditation-29-pretre-souverain` | 157 | toute puissante de ¶ votre | toute puissante de votre | de lecture |
| `t2-meditation-29-pretre-souverain` | 157 | Délivrez mon cœur ¶ de toute | Délivrez mon cœur de toute | de lecture |
| `t2-meditation-33-priere-avant-le-sacrifice` | 169 | son orgneil | son orgueil | du livre |
| `t2-meditation-37-reconnaissance-et-amour` | 177 | nouveau par une ¶ confession | nouveau par une confession | de lecture |
| `t2-meditation-38-triomphe-du-sauveur` | 181 | saints apôtres ; ¶ sous | saints apôtres ; sous | de lecture |
| `t2-meditation-40-cantique-de-tous-les-saints` | 190 | mes prieres | mes prières | du livre |
| `t2-meditation-44-elevation-a-la-croix` | 205 | Que I www la croix | Que la croix | de lecture |
| `t2-meditation-46-merites-de-la-vierge` | 212 | mon secours ; ¶ parlez | mon secours ; parlez | de lecture |
| `t2-meditation-47-pour-demander-son-intercession` | 216 | Q douleur | O douleur | de lecture |
| `t2-meditation-50-pecheur-sortir-de-sa-tiedeur` | 226 | vous, o ma | vous, ô ma | de lecture |
| `t2-meditation-51-craintes-du-jugement` | 229 | amoureuse ment | amoureusement | de lecture |
| `t2-meditation-51-craintes-du-jugement` | 231 | Fils debonnaire | Fils débonnaire | du livre |
| `t2-meditation-52-merites-et-grandeurs-de-marie` | 238 | invisible ment | invisiblement | de lecture |
| `t2-meditation-52-merites-et-grandeurs-de-marie` | 233 | chose, o mes | chose, ô mes | de lecture |
| `t2-meditation-52-merites-et-grandeurs-de-marie` | 233 | efforcéz-vous | efforcez-vous | de lecture |
| `t2-meditation-52-merites-et-grandeurs-de-marie` | 234 | laquelle vons | laquelle vous | du livre |
| `t2-meditation-52-merites-et-grandeurs-de-marie` | 239 | bénéditions | bénédictions | du livre |
| `t2-meditation-52-merites-et-grandeurs-de-marie` | 239 | du Créteur | du Créateur | du livre |
| `t2-meditation-52-merites-et-grandeurs-de-marie` | 240 | du pre.nier | du premier | du livre |
| `t2-meditation-63-a-saint-jean-baptiste` | 273 | sɔn âme | son âme | du livre |
| `t2-meditation-63-a-saint-jean-baptiste` | 280 | Eh hien | Eh bien | du livre |
| `t2-meditation-64-a-saint-pierre` | 282 | parcourre | parcoure | du livre |
| `t2-meditation-65-a-saint-paul` | 292 | fèrmer | fermer | du livre |
| `t2-meditation-65-a-saint-paul` | 292 | comdamnez | condamnez | du livre |
| `t2-meditation-65-a-saint-paul` | 303 | identi. ¶ ques | identiques | de lecture |
| `t2-meditation-65-a-saint-paul` | 305 | saluraire | salutaire | du livre |
| `t2-meditation-65-a-saint-paul` | 301 | fécond as | fécondas | de lecture |
| `t2-meditation-65-a-saint-paul` | 304 | enfant as | enfantas | de lecture |
| `t2-meditation-66-a-saint-andre` | 306 | dẹ toutes | de toutes | de lecture |
| `t2-meditation-66-a-saint-andre` | 307 | puis as la | puisas la | de lecture |
| `t2-meditation-67-a-saint-jean-l-evangeliste` | 313 | frèle | frêle | de lecture |
| `t2-meditation-67-a-saint-jean-l-evangeliste` | 311 | corporelle ment | corporellement | de lecture |
| `t2-meditation-67-a-saint-jean-l-evangeliste` | 313 | vois mou âme | vois mon âme | du livre |
| `t2-meditation-68-a-saint-jean-double-amour` | 318 | acccorder | accorder | du livre |
| `t2-meditation-68-a-saint-jean-double-amour` | 320 | lá douceur | la douceur | du livre |
| `t2-meditation-68-a-saint-jean-double-amour` | 320 | réconnaissant | reconnaissant | du livre |
| `t2-meditation-68-a-saint-jean-double-amour` | 318 | pour moi ; ¶ bien | pour moi ; bien | de lecture |
| `t2-meditation-69-a-saint-etienne` | 331 | cé que tu | ce que tu | de lecture |
| `t2-meditation-69-a-saint-etienne` | 332 | abreuver as | abreuveras | de lecture |
| `t2-meditation-69-a-saint-etienne` | 332 | dé si– rent | désirent | de lecture |
| `t2-meditation-69-a-saint-etienne` | 335 | àt'y | à t'y | de lecture |
| `t2-meditation-69-a-saint-etienne` | 336 | délivera | délivrera | du livre |
| `t2-meditation-69-a-saint-etienne` | 332 | suave ment | suavement | de lecture |
| `t2-meditation-69-a-saint-etienne` | 334 | fiche ment | richement | de lecture |
| `t2-meditation-69-a-saint-etienne` | 330 | vous, o mes | vous, ô mes | de lecture |
| `t2-meditation-70-a-saint-laurent` | 338 | Seigeur | Seigneur | du livre |
| `t2-meditation-70-a-saint-laurent` | 339 | spirituellé | spirituelle | du livre |
| `t2-meditation-70-a-saint-laurent` | 340 | conjure, se ¶ conde | conjure, seconde | de lecture |
| `t2-meditation-70-a-saint-laurent` | 340 | vont « te | vont te | de lecture |
| `t2-meditation-71-a-saint-martin` | 342 | en moi, Je réchauffer aimes | en moi. Je réchaufferai mes | de lecture |
| `t2-meditation-72-a-saint-benoit` | 358 | touté l'étendue | toute l'étendue | du livre |
| `t2-meditation-73-a-saint-dunstan` | 359 | lá défend | la défend | du livre |
| `t2-meditation-74-a-sainte-marie-madeleine` | 366 | nel'aperceviez | ne l'aperceviez | de lecture |
| `t2-meditation-74-a-sainte-marie-madeleine` | 369 | Mê voici | Me voici | de lecture |
| `t2-meditation-75-priere-d-un-eveque` | 375 | spiritue ! | spirituel | du livre |

Gardés : « assiduement », « rassassier », « récélait », « j'éleverai », « me rejouirai-je », « protége », « cortége », « avénement ».
Laissés, la ponctuation du livre étant douteuse : « la charité de l'homme. que votre propitiation » (XXIII, vue 129), « gardien de sa
mère. je t'invoque » (LIII, vue 248).

## Quatrième tranche : saint Alphonse, *Exercices de piété* (1841)

**133 passages corrigés dans 53 pièces**, dont 18 coquilles du livre. Images : PDF de bibliotheque-catholique.com, vue = « vues » du champ `source.page`. « ¶ » : faux alinéa.

| Pièce | Vue | Avant | Après | Faute |
| --- | --- | --- | --- | --- |
| `messe-leonard-port-maurice` | 51 | que femporels | que temporels | de lecture |
| `chemin-de-croix` | 694 | épau-les | épaules | de lecture |
| `chemin-de-croix` | 695 | vous vez éprouvée | vous avez éprouvée | du livre |
| `chemin-de-croix` | 695 | vore très-sainte | votre très-sainte | du livre |
| `chemin-de-croix` | 695 | acablée | accablée | du livre |
| `neuvaine-ames-du-purgatoire` | 690 | commment | comment | du livre |
| `neuvaine-ames-du-purgatoire` | 688 | Ah ! ¶ ne m'envoyez | Ah ! ne m'envoyez | de lecture |
| `enfant-jesus-degres` | 336 | les prieres suivantes | les prières suivantes | de lecture |
| `jesus-souffrant-dimanche` | 373 | aimer ; ¶ mais | aimer ; mais | de lecture |
| `jesus-souffrant-dimanche` | 375 | tel E que | tel que | de lecture |
| `jesus-souffrant-dimanche` | 374 | Nous préchons | Nous prêchons | de lecture |
| `jesus-souffrant-lundi` | 378 | ainsi, o hommes | ainsi, ô hommes | de lecture |
| `jesus-souffrant-lundi` | 378 | après 'tant | après tant | de lecture |
| `jesus-souffrant-lundi` | 378 | jusqu'à terre. Oui | jusqu'à terre⁵. Oui | de lecture |
| `jesus-souffrant-lundi` | 378 | les⁵ hommes | les hommes | de lecture |
| `jesus-souffrant-lundi` | 378 | Luc. xxu, 44 | Luc. XXII, 44 | de lecture |
| `jesus-souffrant-lundi` | 377 | dois étre | dois être | de lecture |
| `jesus-souffrant-lundi` | 379 | peux-lu | peux-tu | de lecture |
| `jesus-souffrant-mardi` | 381 | Regarde, o homme | Regarde, ô homme | de lecture |
| `jesus-souffrant-mardi` | 381 | Mais, o Dieu | Mais, ô Dieu | de lecture |
| `jesus-souffrant-mercredi` | 389 | du réste | du reste | de lecture |
| `jesus-souffrant-mercredi` | 386 | Luc. xxıtı | Luc. XXIII | de lecture |
| `jesus-souffrant-mercredi` | 388 | lépreux⁵ 2. | lépreux⁵. | de lecture |
| `jesus-souffrant-mercredi` | 388 | Is. LH, 4 | Is. LIII, 4 | de lecture |
| `jesus-souffrant-mercredi` | 389 | Is. LIÌI | Is. LIII | de lecture |
| `jesus-souffrant-vendredi` | 397 | Rédémpteur | Rédempteur | de lecture |
| `paques-mardi` | 412 | l'é396 EXERCICE DE PIETE, ETC. ternité | l'éternité | de lecture |
| `paques-mardi` | 413 | désaltéré. "# | désaltéré. | de lecture |
| `eucharistie-mardi` | 447 | ố prodige | ô prodige | de lecture |
| `eucharistie-mercredi` | 449 | cœurs ; ¶ et | cœurs ; et | de lecture |
| `eucharistie-mercredi` | 451 | pas➡ sion | passion | de lecture |
| `eucharistie-mercredi` | 450 | non-sculement | non-seulement | de lecture |
| `eucharistie-mercredi` | 450 | «le jour de l'amour. >> | « le jour de l'amour. » | de lecture |
| `eucharistie-jeudi` | 453 | séparons plus.≫ | séparons plus. » | de lecture |
| `eucharistie-jeudi` | 453 | el ego | et ego | de lecture |
| `eucharistie-jeudi` | 453 | (( Voyez | « Voyez | de lecture |
| `eucharistie-vendredi` | 456 | dés :rent | désirent | de lecture |
| `eucharistie-vendredi` | 456 | d'étre | d'être | de lecture |
| `eucharistie-octave` | 461 | princi-- " ¶ pale | principale | de lecture |
| `eucharistie-octave` | 462 | amour. >> | amour. » | de lecture |
| `sacre-coeur-1` | 470 | se→ raient | seraient | de lecture |
| `sacre-coeur-2` | 473 | créa tures | créatures | de lecture |
| `sacre-coeur-2` | 473 | Joan. xur | Joan. XIII | de lecture |
| `sacre-coeur-3` | 477 | Dicu | Dieu | de lecture |
| `sacre-coeur-4` | 481 | Mon áme | Mon âme | de lecture |
| `sacre-coeur-5` | 485 | repen➡ tir | repentir | de lecture |
| `sacre-coeur-6` | 488 | gráce | grâce | de lecture |
| `sacre-coeur-6` | 488 | ⁷ 5. | ⁷. | de lecture |
| `sacre-coeur-6` | 487 | Cor. vur | Cor. VIII | de lecture |
| `sacre-coeur-6` | 488 | Rom. vin | Rom. VIII | de lecture |
| `sacre-coeur-8` | 494 | donner lui. ¶ même | donner lui-même | de lecture |
| `litanies-notre-dame-1` | 502 | deman→ ¶ dez | demandez | de lecture |
| `litanies-notre-dame-1` | 502 | il` ajouta | il ajouta | de lecture |
| `litanies-notre-dame-2` | 505 | ⁸ 6, et | ⁸, et | de lecture |
| `litanies-notre-dame-3` | 507 | ་་ Vierge | « Vierge | de lecture |
| `litanies-notre-dame-4` | 512 | vie. »> O | vie. » O | de lecture |
| `litanies-notre-dame-6` | 517 | <« tour | « tour | de lecture |
| `litanies-notre-dame-6` | 517 | forts⁴. > > | forts⁴. » | de lecture |
| `litanies-notre-dame-7` | 521 | ¡ntrare | intrare | de lecture |
| `litanies-notre-dame-8` | 523 | promesse : ་ Celui | promesse : « Celui | de lecture |
| `litanies-notre-dame-8` | 523 | Prov. vit | Prov. VIII | de lecture |
| `litanies-notre-dame-8` | 524 | sauvez-nous. «< | sauvez-nous. » | du livre |
| `litanies-notre-dame-9` | 526 | 1ỵ, | IV. | de lecture |
| `fete-vierge-purification` | 529 | tout mon ètre | tout mon être | de lecture |
| `fete-vierge-annonciation` | 531 | gráce | grâce | de lecture |
| `fete-vierge-assomption` | 536 | l'elevant | l'élevant | du livre |
| `fete-vierge-nativite` | 539 | m'empèchent | m'empêchent | de lecture |
| `fete-vierge-visitation` | 533 | ⁴ 4 ? | ⁴ ? | de lecture |
| `fete-vierge-immaculee-conception` | 544 | son áme | son âme | de lecture |
| `fete-vierge-immaculee-conception` | 542 | Gen. ш | Gen. III | de lecture |
| `fete-vierge-immaculee-conception` | 542 | ¹ > Primo | ¹ Primo | de lecture |
| `saint-joseph-3-perte-de-jesus` | 562 | Monfils | Mon fils | de lecture |
| `saint-joseph-5-amour-pour-marie` | 568 | éternelle. ¶ qui | éternelle, qui | du livre |
| `saint-joseph-6-mort` | 571 | Ps. ex111 | Ps. CXIII | de lecture |
| `saint-joseph-7-gloire` | 576 | quelque.grâce | quelque grâce | de lecture |
| `therese-1` | 584 | vie. »> | vie. » | de lecture |
| `therese-1` | 588 | <<Faisons | « Faisons | de lecture |
| `therese-2` | 593 | dans sa vie ; ¶ et | dans sa vie ; et | de lecture |
| `therese-2` | 594 | perfection. »> | perfection. » | de lecture |
| `therese-2` | 596 | malade.⁶. | malade⁶. | de lecture |
| `therese-2` | 596 | moi⁴ ”. | moi⁴. | de lecture |
| `therese-2` | 596 | Matth. vint | Matth. VIII | de lecture |
| `therese-3` | 603 | plaire ? ‫כג‬ | plaire ? » | de lecture |
| `therese-3` | 600 | cordes. »> | cordes. » | de lecture |
| `therese-3` | 604 | contraire.>> | contraire. » | de lecture |
| `therese-3` | 605 | l'embrasse. »> | l'embrasse. » | de lecture |
| `therese-4` | 607 | néces saire | nécessaire | de lecture |
| `therese-4` | 608 | lę martyre | le martyre | de lecture |
| `therese-4` | 607 | ² 2. Beati | ² Beati | de lecture |
| `therese-4` | 607 | et siliunt | et sitiunt | de lecture |
| `therese-4` | 612 | ¶ prière. ¶ | ¶ ## Prière. ¶ | de lecture |
| `therese-4` | 613 | mon espérance ; par vous ¶ | mon espérance ; par vous j'espère tous les biens. ¶ | de lecture |
| `therese-4` | 613 | *Matth.* V, 6. j'espère tous les biens. | *Matth.* V, 6. | de lecture |
| `therese-5` | 616 | les→ quels | lesquels | de lecture |
| `therese-5` | 616 | <« Seigneur | « Seigneur | de lecture |
| `therese-5` | 617 | Sei gneur | Seigneur | de lecture |
| `therese-5` | 621 | péchés t que | péchés que | de lecture |
| `therese-5` | 617 | se rerer | se retirer | du livre |
| `therese-5` | 621 | infàme | infâme | de lecture |
| `therese-5` | 616 | pas. »> | pas. » | de lecture |
| `therese-6` | 625 | d'ètre | d'être | de lecture |
| `therese-6` | 626 | l'essayer. »> | l'essayer. » | de lecture |
| `therese-6` | 626 | espérance ; › avec | espérance ; » avec | de lecture |
| `therese-7` | 631 | il etait | il était | de lecture |
| `therese-7` | 633 | moi ? ¶ je | moi ? je | de lecture |
| `therese-7` | 633 | quitte ; ¶ adieu | quitte ; adieu | de lecture |
| `therese-7` | 629 | d'amour¹.Elle | d'amour¹. Elle | de lecture |
| `therese-8` | 639 | mon áme | mon âme | de lecture |
| `therese-8` | 642 | volon→ té | volonté | de lecture |
| `therese-8` | 644 | nons donnera | nous donnera | du livre |
| `therese-9` | 648 | le desir | le désir | du livre |
| `therese-9` | 650 | Cant. Ir | Cant. II | de lecture |
| `therese-9` | 654 | I Misericordias | Misericordias | de lecture |
| `therese-9` | 654 | can'abo | cantabo | de lecture |
| `therese-fete` | 655 | fachée | fâchée | du livre |
| `therese-fete` | 655 | trouverez. »> | trouverez. » | de lecture |
| `aspirations-saint-sacrement` | 101 | me postte | me post te | de lecture |
| `aspirations-saint-sacrement` | 105 | afflueus | affluens | du livre |
| `aspirations-saint-sacrement` | 107 | in me mauet | in me manet | du livre |
| `aspirations-saint-sacrement` | 108 | mea ; ui eum | mea ; tenui eum | du livre |
| `aspirations-saint-sacrement` | 111 | loco pascue | loco pascuæ | du livre |
| `jesus-souffrant-dimanche` | 372 | Christi uget | Christi urget | du livre |
| `jesus-souffrant-vendredi` | 395 | inuocentissime | innocentissime | du livre |
| `jesus-souffrant-vendredi` | 395 | judica reris | judicareris | de lecture |
| `eucharistie-dimanche` | 441 | consummationcm | consummationem | de lecture |
| `eucharistie-samedi` | 458 | 51 el 52 | 51 et 52 | de lecture |
| `eucharistie-samedi` | 460 | æterhun | æternum | de lecture |
| `sacre-coeur-3` | 477 | quid appanis | quid apponis | de lecture |
| `litanies-notre-dame-1` | 502 | Tu nibil, mibi | Tu nihil, mihi | de lecture |
| `litanies-notre-dame-7` | 519 | Doinus Dei | Domus Dei | de lecture |
| `litanies-notre-dame-8` | 522 | Ne ayertas | Ne avertas | de lecture |
| `litanies-notre-dame-8` | 522 | si nou vis | si non vis | du livre |
| `therese-1` | 584 | que Ja Sainte | que la Sainte | de lecture |

## Cinquième tranche : petits recueils

**33 passages corrigés dans 26 pièces**, dont 30 coquilles du livre. Images : archive.org (vue = `page/nNNN`) ; Gautier 1897 et l’ordinaire de sainte Gertrude : page du PDF. « ¶ » : faux alinéa.

| Pièce | Vue | Avant | Après | Faute |
| --- | --- | --- | --- | --- |
| `catherine1892:priere-08-rome-22-fevrier-1379` | 419 | audessus | au-dessus | du livre |
| `catherine1892:priere-18-rome-15-fevrier` | 438 | puissance dn Père | puissance du Père | du livre |
| `catherine1892:priere-18-rome-15-fevrier` | 439 | réprocité | réciprocité | du livre |
| `catherine1892:priere-18-rome-15-fevrier` | 439 | lorqu'elle | lorsqu'elle | du livre |
| `catherine1892:priere-19-chaire-saint-pierre` | 442 | Pontife qni | Pontife qui | du livre |
| `catherine1892:priere-26-apres-accident-septuagesime` | 457 | je vons | je vous | du livre |
| `alacoque1876:a-la-sainte-vierge` | 545 | offriiez | offriez | du livre |
| `alacoque1876:cantique-profondeur-abime` | 584 | grandenr | grandeur | du livre |
| `picard1873:acte-d-offrande-sacre-coeur` | 24 | commes des choses | comme des choses | du livre |
| `lefebvre1870:priere-preserve-mort-subite` | 473 | ingnominieuse | ignominieuse | du livre |
| `saintnom1899:petit-office-saint-nom-de-jesus` | 31 | emflamme | enflamme | du livre |
| `ndchemin1920:amende-honorable-tres-saint-sacrement` | 17 | feferons | ferons | du livre |
| `ndchemin1920:heure-d-adoration-dialoguee` | 21 | recitant | récitant | du livre |
| `perpetuelsecours1878:secours-en-toutes-choses` | 170 | pour ue | pour que | du livre |
| `perpetuelsecours1878:pour-acquerir-une-vertu` | 179 | Pepétuel | Perpétuel | du livre |
| `confreriejoseph:neuvaine-grace-particuliere` | 121 | favorablenent | favorablement | du livre |
| `huguet1869:meditations-pendant-la-messe` | 309 | mes péches | mes péchés | du livre |
| `bonaventure1861:oraison-devote-passion` | 144 | empèche | empêche | de lecture |
| `bonaventure1861:oraison-devote-passion` | 145 | nourissiez | nourrissiez | du livre |
| `bonaventure1861:oraison-devote-passion` | 151 | inébralablement | inébranlablement | du livre |
| `bonaventure1861:demande-amour-bon-jesus` | 229 | reserrez | resserrez | du livre |
| `bonaventure1861:demande-amour-bon-jesus` | 231 | Evéille-toi | Eveille-toi | du livre |
| `bonaventure1861:meditation-ave-maria` | 302 | coupâbles | coupables | du livre |
| `bonaventure1861:meditation-ave-maria` | 305 | vraimant | vraiment | du livre |
| `bonaventure1861:meditation-ave-maria` | 307 | replendissante | resplendissante | du livre |
| `bonaventure1861:meditation-oraison-dominicale` | 314 | Pourqnoi | Pourquoi | du livre |
| `bonaventure1861:meditation-salve-regina` | 342 | Pouquoi | Pourquoi | du livre |
| `gautier1897:mai-15` | 238 | particulièrè | particulière | de lecture |
| `gautier1897:mai-28` | 288 | un monumen de | un monument de | du livre |
| `gertrude:messe-commencement` | 72 | infiiniment | infiniment | du livre |
| `gertrude:messe-offertoire` | 84 | Seignenr | Seigneur | du livre |
| `gertrude:a-saint-michel` | 265 | hiérachies | hiérarchies | du livre |
| `gertrude:a-sainte-gertrude-tentation` | 273 | Geitrude | Gertrude | de lecture |

Gardés, vus sur l'image : « crêche », « ayiez », « créérait », « soufflètent », « pait », « repréhensibles », « clot », « égoûts », « précèderont »,
« règnez », « sureté », « appele » et « audelà » (1813), « suradorable », « embrâsée », « bâse » ; « tant d'années loin loin de vous » (neuvaine des âmes du
purgatoire, vue 690) est imprimé ainsi : redite voulue ou non, elle reste. Les références fautives du livre dans les notes (« Matth. XXXII, 39 ») restent aussi.
Sans image : « refugiions » (garde1886, Google Livres).

## Recueils de lecture et office français : liste seule

`engine/recueils/relecture/bibliotheque/liste_lectures.tsv` : 1 917 formes suspectes, rien de corrigé. Les plus touchés : Guéranger
t. VIII et XI à XV (environ 750), les mois de saint Joseph (237), du Sacré-Cœur (197) et de Marie (179), Chaignon (151), Hamon (97) ; le
psautier de Fillion en a 26, l'*Officium parvum* 12. Le latin de Guéranger, les noms propres et les passages trop abîmés en sont ôtés :
les tomes VIII à XV demandent une relecture entière, page par page.

Tri (30 déc., `trier_lectures.py` → `liste_lectures_triee.tsv`), Chaignon ôté parce que relu à part : 1 766 formes, dont 1 567 fautes probables, 133
formes anciennes ou rares à garder, 32 mots latins, 20 chiffres romains, 14 noms propres. C’est un avis sur la forme, rien n’est corrigé : la
décision se prend sur l’image.

## Saint Alphonse, « Jésus souffrant » : seconde passe (1er janvier 2027)

Dans ces pièces, la machine avait laissé tomber des deux-points. Seconde lecture indépendante (Tesseract) des vues 367 à 402 et 691 à 706, puis
chaque écart sérieux vu sur l'image. Décisions : `decisions_tranche6.tsv`. Toutes sont des fautes de lecture ; le livre, lui, est juste.

| Pièce (`liguori1841:`) | Vue | Avant | Après |
|---|---|---|---|
| jesus-souffrant-priere | 368 | à mourir en croix ayez pitié | à mourir en croix : ayez pitié |
| jesus-souffrant-priere | 368 | —ş. Ayez | — ℟. Ayez |
| jesus-souffrant-priere | 370 | Saint- Esprit | Saint-Esprit |
| jesus-souffrant-priere | 370 | je l'espère ainsi soit-il | je l'espère : ainsi soit-il |
| jesus-souffrant-dimanche | 371 | qu'il nous porte il nous | qu'il nous porte : il nous |
| jesus-souffrant-dimanche | 371 | vous aimer je serais | vous aimer : je serais |
| jesus-souffrant-dimanche | 374 | plaira, Permettez | plaira. Permettez |
| jesus-souffrant-dimanche | 375 | prêt à tout Marie | prêt à tout : Marie |
| jesus-souffrant-lundi | 377 | est, triste | est triste |
| jesus-souffrant-mardi | 381 | le frappe regarde | le frappe : regarde |
| jesus-souffrant-mardi | 381 | fu gerunt | fugerunt |
| jesus-souffrant-mercredi | 385 | faire mourir Jesus | faire mourir Jésus |
| jesus-souffrant-mercredi | 385 | le fut fouetter | le fit fouetter |
| jesus-souffrant-mercredi | 387 | pas. moins | pas moins |
| jesus-souffrant-mercredi | 389 | qui vous aime je vous | qui vous aime : je vous |
| jesus-souffrant-jeudi | 391 | vous aime mais, hélas | vous aime : mais, hélas |
| jesus-souffrant-jeudi | 391 | perde encore je | perde encore : je |
| jesus-souffrant-jeudi | 392 | du sang si j'entre | du sang : si j'entre |
| jesus-souffrant-jeudi | 393 | ce-lui-ci | celui-ci |
| jesus-souffrant-jeudi | 393 | s'écrient | s'écrient : |
| jesus-souffrant-jeudi | 394 | pareillement Voilà | pareillement : Voilà |
| jesus-souffrant-jeudi | 394 | contre vous que son sang | contre vous : que son sang |
| jesus-souffrant-jeudi | 394 | crucifige cum | crucifige eum |
| jesus-souffrant-jeudi | 390 | XXVI, 30 | XXVII, 30 |
| jesus-souffrant-vendredi | 397 | soupir. -O agneau | soupir. — O agneau |
| jesus-souffrant-vendredi | 397 | donc ? - Je vais | donc ? — Je vais |
| jesus-souffrant-vendredi | 398 | Je veux, mourir | Je veux mourir |
| jesus-souffrant-samedi | 402 | pour-moi | pour moi |
| chemin-de-croix | 704 | et nous Vous bénissons | et nous vous bénissons |
| jesus-souffrant-mardi | 384 | Devine maintenant, Christ | Devine maintenant, ô Christ |
| jesus-souffrant-dimanche | 371 | iniquitates nostras attritus | iniquitates nostras : attritus |
| jesus-souffrant-dimanche | 371 | vous offenser et vous | vous offenser, et vous |
| jesus-souffrant-lundi | 379 | in faciem suam, *Matth.* | in faciem suam. *Matth.* |
| jesus-souffrant-vendredi | 397 | ah ? regarde | ah ! regarde |

**Gardé, car imprimé ainsi.** Saint Alphonse : « pour le remplir d'affection », « rendez moi », « Ah je le sais », « cinq *ave* », « coram
tendente », les renvois « Matth. XXXII, 39 », « Matth. XXXVI, 67 », « II Joan. III, 16 », « Joan. XIII, 20 », « Joan. X, 70 », « XXVII, 42, », et le
chiffre 3 absent deux fois. Saint Bonaventure : « éternel immense », « parlez ô Vérité », « demander raison, de votre conduite », « divinité
des Anges ». Saint Jean Eudes : « à quelque prix que se soit », « Faudra t-il », « ma lumière venez mon amour », « Offrez vous », « l'Extrême
Onction », « vraiement », « il vous assistent », « tout ces exercices », « Brûlez déchirez », et la dernière strophe de trois vers.

**Signe douteux sur l'image, gardé** : « de blessures, un » (vue 397), « fait mourir, Ah ! » (vue 402), « vous en charger, » (vue 381),
« V, 14, » (vue 372, note) et « pro ipsis mortuus est, » (vue 373, note). Corrigé, mais probable seulement : « est triste » (vue 377), une tache ronde
se voit sous la ligne. Trois autres lecteurs ont revu la table sur l'image et signalé les cinq dernières lignes, contrôlées ensuite. Le livre
imprime « Christi uget nos » (vue 372, note) ; le texte livré portait déjà « urget ».

## Saint Alphonse, les 79 autres pièces (1er janvier 2027)

Seconde lecture indépendante (Tesseract) des 766 vues, comparée mot à mot aux pièces ; 184 écarts de ponctuation retenus sur leur vraisemblance,
les autres lus sans image, puis les cas sérieux vus sur l'image. 75 fautes de lecture : deux-points perdus surtout, guillemets, tirets, « œ » sans ligature, taches
prises pour des points. Décisions : `decisions_tranche7.tsv`. Un écart que les deux lectures auraient en commun échappe à cette méthode.

| Pièce (`liguori1841:`) | Vue | Avant | Après |
|---|---|---|---|
| enfant-jesus-degres | 336 | des Rites priant selon | des Rites : priant selon |
| paques-jour | 406 | vie présente Elles finiront | vie présente ! Elles finiront |
| paques-jour | 406 | l'aiment² L'œil | l'aiment². L'œil |
| paques-lundi | 409 | en purgatoire elle embrasse | en purgatoire : elle embrasse |
| paques-lundi | 409 | douces, paroles | douces paroles |
| paques-lundi | 410 | divin Père qui l | divin Père, qui l |
| paques-lundi | 410 | baiser" ses | baiser ses |
| paques-mardi | 413 | 0 mon amour | O mon amour |
| eucharistie-dimanche | 440 | étant venue Jésus sachant | étant venue : Jésus sachant |
| eucharistie-dimanche | 442 | l'avenir je veux | l'avenir : je veux |
| eucharistie-lundi | 444 | choeur | chœur |
| eucharistie-lundi | 445 | tout entier puis donc | tout entier : puis donc |
| eucharistie-mardi | 448 | mon âme Venez, car | mon âme : Venez, car |
| eucharistie-mercredi | 450 | Saint -Sacrement | Saint-Sacrement |
| eucharistie-mercredi | 451 | pour vous comme vous | pour vous, comme vous |
| eucharistie-vendredi | 457 | si ignominieuse pour mon | si ignominieuse : pour mon |
| sacre-coeur-1 | 471 | avec larmes L'amour | avec larmes : L'amour |
| sacre-coeur-4 | 482 | Le Coeur | Le Cœur |
| sacre-coeur-5 | 485 | ont offensé où pourrait | ont offensé : où pourrait |
| sacre-coeur-5 | 485 | vôtre ?" | vôtre ? |
| sacre-coeur-6 | 488 | au Coeur | au Cœur |
| sacre-coeur-6 | 488 | combien le Coeur | combien le Cœur |
| sacre-coeur-6 | 489 | David disait Seigneur, vous | David disait : Seigneur, vous |
| sacre-coeur-7 | 491 | notre égard chacune de | notre égard : chacune de |
| sacre-coeur-7 | 491 | un Coeur | un Cœur |
| sacre-coeur-8 | 494 | montrent-ils. reconnaissants | montrent-ils reconnaissants |
| sacre-coeur-9 | 497 | a promis Tout ce | a promis : Tout ce |
| litanies-notre-dame-1 | 504 | exaucée⁷ » Auguste | exaucée⁷ : » Auguste |
| litanies-notre-dame-4 | 510 | dit : " Marie | dit : « Marie |
| litanies-notre-dame-5 | 515 | de Marie « Votre naissance | de Marie : « Votre naissance |
| litanies-notre-dame-5 | 515 | dit-il⁹ » 9 ceux | dit-il⁹ », ceux |
| litanies-notre-dame-8 | 524 | pour nous et sauvez | pour nous, et sauvez |
| litanies-notre-dame-9 | 525 | vous¹ ? --Non | vous¹ ? — Non |
| litanies-notre-dame-9 | 525 | Marie².- Comme | Marie².— Comme |
| litanies-notre-dame-9 | 525 | des affligés.\n\n" Après | des affligés. »\n\n« Après |
| litanies-notre-dame-9 | 525 | invocetur. - | invocetur. |
| fete-vierge-annonciation | 531 | retardez plus. le | retardez plus le |
| fete-vierge-visitation | 534 | pire encore je suis | pire encore : je suis |
| fete-vierge-immaculee-conception | 543 | sans tache or il | sans tache : or il |
| saint-joseph-1-bethleem | 556 | dès maintenant Mon Dieu | dès maintenant : Mon Dieu |
| saint-joseph-3-perte-de-jesus | 562 | cette disparition ce qui | cette disparition : ce qui |
| saint-joseph-6-mort | 573 | votre patronage je ne | votre patronage : je ne |
| saint-joseph-7-gloire | 575 | la terre pour avoir | la terre : pour avoir |
| therese-petite-couronne | 582 | beau coeur | beau cœur |
| therese-1 | 584 | la foi étant plus | la foi : étant plus |
| therese-1 | 584 | donnant. la sainte | donnant la sainte |
| therese-1 | 585 | disait : " Et | disait : « Et |
| therese-1 | 588 | transport : " Voilà | transport : « Voilà |
| therese-2 | 596 | l'Évangile Seigneur, si | l'Évangile : Seigneur, si |
| therese-2 | 597 | seulement miséricordieux vous êtes | seulement miséricordieux, vous êtes |
| therese-2 | 597 | sauvez-moi, Mon | sauvez-moi. Mon |
| therese-3 | 600 | bon cœur Seigneur, je | bon cœur : Seigneur, je |
| therese-3 | 604 | toujours. avec | toujours avec |
| therese-4 | 610 | craindre.- Le | craindre.— Le |
| therese-5 | 614 | qu'elle. ne | qu'elle ne |
| therese-5 | 615 | du monde tous portent | du monde : tous portent |
| therese-5 | 619 | Marie -Madeleine | Marie-Madeleine |
| therese-5 | 620 | le coeur de Dieu | le cœur de Dieu |
| therese-6 | 622 | Marie -Madeleine | Marie-Madeleine |
| therese-6 | 625 | a délivrée. Les autres | a délivrée. — Les autres |
| therese-6 | 625 | demande. - Je | demande. — Je |
| therese-6 | 628 | votre gloire faites-moi | votre gloire : faites-moi |
| therese-6 | 628 | votre amant je mets | votre amant : je mets |
| therese-7 | 630 | concerne " au | concerne, au |
| therese-7 | 631 | cette faveur « Le serviteur | cette faveur : « Le serviteur |
| therese-7 | 635 | s'envole ainsi l | s'envole : ainsi l |
| therese-8 | 642 | paroles : : « | paroles : « |
| therese-8 | 645 | vous aime et punissez | vous aime, et punissez |
| therese-8 | 645 | vous voudrez je veux | vous voudrez : je veux |
| therese-9 | 646 | Sainte, venez votre Epoux | Sainte, venez : votre Epoux |
| therese-9 | 647 | filles, comme je | filles ; comme je |
| therese-9 | 649 | ardemment, » | ardemment. » |
| therese-fete | 654 | elle disait « Mon Dieu | elle disait : « Mon Dieu |
| therese-fete | 654 | point. de dire | point de dire |
| therese-fete | 656 | la vie mon âme | la vie : mon âme |

**Gardé, car imprimé ainsi** : « l'aimer éternellement Très-sainte Vierge » (vue 573), « Notre Père.. » (vue 403).
**Douteux, gardé** : « elle l'appelle Bénie » (vue 533, un point seul à mi-hauteur) et « reçus de Dieu ; comme » (vue 688, signe taché).

## Sans image : Petit bréviaire du Sacré-Cœur

Le PDF n'est plus accessible (`A_FOURNIR.md`). Rien n'est corrigé ; fautes de lecture très probables, à voir sur l'image :
« magrâce », « leurfaire », « HMNNE », « icibas », « oùje », « mẻprise », « queje », « Čette », « serà », « êtrepetit », « têtepar »,
« lesfois », « aimepeutil », « iljouit », « simpliciré », « Caur », « grẻ », « lės », « divină », « Âmi », « apótres », « teconstitue »,
« soitfait », et « Coeur » sans ligature.
