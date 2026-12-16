# Liber precum (Paris, Vivès, 1857) : traductions de travail à relire

Décision de l'utilisateur du 10 déc. 2026 (n° 7 de `docs/audits/RECUEILS_DES_SAINTS_2026-12-03.md`) : le *Liber
precum, in quo variae et multae egregiae preces ex operibus SS. Patrum desumptae continentur* (2 vol., latin seul ;
approbation de Pierre, évêque de Saint-Claude, **vue sur l'image**, t. I, vue 11) est versé dans la bibliothèque en
**traductions de travail** françaises.

Règles suivies (voir aussi `docs/REPRISE.md`, « traduction de travail ») :

- le latin est recopié sur l'image de l'édition (champ `latin`) ; méthode et décisions de lecture :
  `engine/recueils/liberprecum1857/decisions.txt` ;
- le français (champ `corps`) est une traduction de travail d'Hortus Sacrum, **non approuvée** : mention « traduction
  de travail, non approuvée, à relire » dans le titre, dans `source.edition`, dans l'usage et dans le champ
  `traduction` ;
- Dieu et les saints sont vouvoyés, comme dans les éditions françaises anciennes du corpus (voix du projet) ;
- aucune indulgence comptée ; bibliothèque seulement (aucune ligne dans `programme.json`, classement deviné) ;
- ce qui existe déjà dans l'app, même dans une autre traduction, est écarté (comparaison par le sens) ;
- une unité de travail (commit) par section du livre.

## À relire par l'utilisateur

| Pièce | Section du livre | Pages (vues) | Remarques pour la relecture |
|---|---|---|---|
| `liberprecum1857:chrysostome` | IIe partie, *Oratio sancti Joannis Chrysostomi* | t. I, 111-118 (119-126) | « tempus putationis » rendu par « le temps de la taille » (image de la vigne) ; « vibicum stigmata », « les marques des fouets » ; « coryphæi apostolorum », « le chef des apôtres » |
| `liberprecum1857:augustin` | IIe partie, *Orationes sancti Augustini* (8 prières) | t. I, 118-132 (126-140) | « parum » de l'édition traduit « pur » ; « potentatuum rapinam », « les rapines des puissants » (sens incertain) |
| `liberprecum1857:libellus-precum` | IIe partie, *Orationes variae ex libro… Libellus precum* (17 prières) | t. I, 132-147 (140-155) | prière d'Eugène en vers latins, traduite vers pour vers sans rime ; « aerum commoditatem », « la bonne disposition de l'air » ; « sanctæ sapientes », « saintes femmes sages » ; « in moratione atque delectatione », rendu par « l'arrêt et la complaisance aux mauvaises pensées » (interprétation) |
| `liberprecum1857:usu-psalmorum` | IIe partie, *Orationes ex libro… de usu psalmorum* (13 offices) | t. I, 150-179 (158-187) | versets des psaumes traduits sur le latin de l'édition, non sur Crampon ; « processum do tibi » rendu « je remets ma cause entre vos mains » ; « Tu anima mea catholica », littéral ; « protoplasto Satana », « Satan, le premier formé » (sens incertain) |
| `liberprecum1857:gualbert` | IIe partie, *Orationes sancti Joannis Gualberti* (2 prières sur 6) | t. I, 180-181 (188-189) | « gradibus », « ordres » (de l'Église) ; « levigamentum pœnarum », « l'allégement de leurs peines » |
| `liberprecum1857:usu-psalmorum-2` | IIe partie, *Orationes per ordinem e libri, de usu psalmorum, secunda parte desumptæ* (I-XII, 23 prières) | t. I, 181-205 (189-213) | prières pour une communauté monastique ; « Abatte » (pour « abbate ») et « contaria » (pour « contraria ») de l'édition ; « peremptione » rendu « la fin » (des tribulations) ; « hujus modi nervis » (X), rendu « de ces liens » (sens incertain ; peut-être coquille pour « nævis », taches) ; « jure dijudicavi » (IX), « jugé à bon droit » chez les autres (littéral) |
| `liberprecum1857:officia-per-ferias` | IIe partie, *Orationes excerptæ ex libro veteri, cui titulus : Officia per ferias* (22 prières sur 25) | t. I, 205-235 (213-243) | « Deus saluter noster » de l'édition, traduit « notre salut » ; « Appropiat » traduit « s'approche » ; Gélase : « hostilis ærumna », « la détresse causée par l'ennemi » ; Grégoire : « qui inhabitas sæculum », « qui habitez l'éternité » ; « supererogas ut debeas », sens repris des Confessions (I, 4) ; Jean de Fécamp : « ad quietem et salutem Francorum » littéral |
| `liberprecum1857:pierre-damien` | IIe partie, *Sancti Petri Damiani preces* (13 prières sur 15) | t. I, 235-255 (243-263) | « protector invitus » de l'édition traduit « protecteur invincible » (pour « invictus ») ; « judex apostolorum senatus », « le sénat des apôtres, juge » ; « candidatus martyrum chorus », « le chœur blanc des martyrs » ; « irriguum inferius et irriguum superius » (Jos. XV, 19), « la terre arrosée en bas et en haut » |
| `liberprecum1857:hugues-saint-victor` | IIe partie, *Orationes ab Hugone a Sancto Victore collectæ* (9 prières sur 9) | t. I, 357-376 (365-384) | « ut cum crescere faciat » (titre de VI) traduit comme « eum » ; « fragrant corpus jejunia », « que les jeûnes brisent le corps » (pour « frangant ») ; « felicitas, ut legitur » (VIII) traduit tel qu'imprimé ; « Regnum cœlorum… Tanti valet, quantum es », tutoiement gardé (adressé à l'homme) ; passages communs avec `liberprecum1857:augustin` (IV, VI) |
| `liberprecum1857:elevations-augustin-1` | IIIe partie, *Orationes S. Augustino adscriptæ*, I-XIII | t. I, 377-403 (385-411) | « Agnoscam te, Domine cognitor meus », « Que je vous connaisse, Seigneur, vous qui me connaissez » ; « invium », « le lieu sans chemin » ; « lunaticam hanc vitam meam », « cette vie changeante comme la lune » ; « Mater pupillorum tuorum » (XII), « Mère de vos petits orphelins », gardé ; sommaires de l'édition traduits comme titres |
| `liberprecum1857:elevations-augustin-2` | IIIe partie, *Orationes S. Augustino adscriptæ*, XIV-XXV | t. I, 403-427 (411-435) | « qui altum voluerit possidere » de l'édition traduit « celui qui voudra posséder l'un perde l'autre » (pour « alterum ») ; « draco… ad illudendum huic mari magno » (Ps. CIII), « pour se jouer dans cette mer » ; « Jubes te diligi, da quod jubes, et jube quod vis », « Vous ordonnez qu'on vous aime : donnez ce que vous ordonnez, et ordonnez ce que vous voulez » ; « pulicem unum », « une seule puce » |
| `liberprecum1857:elevations-augustin-3` | IIIe partie, *Orationes S. Augustino adscriptæ*, XXVI-XXXI | t. I, 427-442 (435-450) | « non securatur homo vivens super terram » de l'édition traduit « l'homme vivant sur la terre n'est point en sûreté » ; « accinctus æque ut discinctus » (III Reg. XX, 11), « celui qui ceint ses armes… comme celui qui les dépose » ; série des « super- » (XXXI) rendue par « au-dessus de tout… » ; « Sero te amavi », « Je vous ai aimée tard » (la beauté) |
| `liberprecum1857:elevations-augustin-4` | IIIe partie, *Orationes S. Augustino adscriptæ*, XXXII-XXXVII | t. I, 442-459 (450-467) | « Sero te cognovi, lumen verum », « Je vous ai connue tard, vraie lumière » ; « irreverberatis obtutibus », « sans que mes regards soient repoussés » ; « inter Scyllam et Charibdim » gardé (Scylla et Charybde) ; « coronator es et corona », « celui qui couronne et la couronne » |
| `liberprecum1857:bede` | IIIe partie, *Orationes Bedæ venerabilis* (3), *Sex formulæ orationis Bedæ venerabilis* (1re-4e, 6e), *De septem verbis Christi in cruce* | t. I, 459-470 (467-478) | « O beata Trinitas », « Ô bienheureuse Trinité » ; « comæ flammæ », « flammes chevelues » (littéral, à revoir) ; « Gloria tibi pater, qui es frater et mater » rendu tel quel ; « acedia », « paresse » ; 1re formule (« Jacobus atro prostratro agmine ») obscure, traduite au plus près |
| `liberprecum1857:dialogue-innocent` | IIIe partie, *Innocentii III papæ. Dialogus inter Deum et peccatorem* | t. I, 470-488 (478-496) | « de congruo », « par mode de convenance » ; « habilitas », « disposition » ; « dolet crimina » rendu comme « delet » (« efface ») ; « quanto clementius potentiam meam exstinguere », passage obscur, à revoir ; phrase lacunaire de l'arbre tombé, traduite telle quelle |
| `liberprecum1857:bernard-pro-anima-1` | IIIe partie, *Orationes sancto Bernardo adscriptæ pro anima de se humiliter sentiente…*, I-IV | t. I, 488-500 (496-508) | « Utinam sola cœnobia fugiat », « Plût à Dieu qu'elle fuie du moins les monastères » (sens à revoir) ; « apellationes virtutum meis vitiis » (verbe manquant dans l'édition), traduit mot à mot ; « Semper eram ei amarus », « toujours amer envers lui » |
| `liberprecum1857:bernard-pro-anima-2` | même section, V-X | t. I, 500-514 (508-522) | « Pater » de V à IX = le père spirituel (« mon père »), non Dieu ; « apponitur albus » (mot manquant), « on sert du blanc » ; « bidelli », « appariteur » ; « gastellum », « gâteau » ; « Ægyptium tuum », « votre Égyptien » |
| `liberprecum1857:bernard-lamentation` | Ire partie (après la messe), *Lamentatio in passionem Christi. Ex sancto Bernardo* | t. I, 98-104 (106-112) | « causa tuæ culpæ », « la cause de votre faute imputée » (à revoir) ; « quod majus esset cum magis esset gaudentium », passage obscur, à revoir ; « hominis Dei conspice pœnam », « la peine de l'Homme-Dieu » |
| `liberprecum1857:ambroise-secunda-precatio` | Ire partie (avant la messe), *Secunda precatio sancti Ambrosii* | t. I, 37-53 (45-61) | « patrator », « auteur » ; « ostium circumstantiæ », « porte de circonspection » ; références bibliques de l'édition gardées (chiffres romains en capitales) ; « Ira viri », « colère de l'homme » |
| `liberprecum1857:quarta-praeparatio` | Ire partie (avant la messe), *Quarta præparatio*, saint Ambroise (deux prières), *Oratio ante Eucharistiæ perceptionem* (seconde partie), salutation de saint Anselme, prière mozarabe | t. I, 64-70 (72-78) | « ut sumus viventes », « de vivre comme nous vivons » ; « in evum » (fautes de l'édition gardées), « à jamais » ; salutation en vers rendue vers à vers |
| `liberprecum1857:quinta-praeparatio` | Ire partie (avant la messe), *Quinta præparatio* : deux confessions, saint Ambroise, saint Pierre Damien, *Oratio excellentissima* (liturgie de saint Jean Chrysostome), saint Jean Gualbert | t. I, 70-75 (78-83) | « hodie meum eris » (faute de l'édition pour « mecum »), « vous serez avec moi » ; « Libet », « il me plaît » ; « debiti nostri chirographum », « la cédule de notre dette » ; « in præsepium animæ meæ rationis expertis », « la crèche de mon âme privée de raison » |
| `liberprecum1857:oratio-augustini-liturgia` | Ire partie (après la messe), saint Augustin « Ante oculos tuos », « Obsecro te », prières d'action de grâces de la liturgie de saint Jean Chrysostome | t. I, 82-88 (90-96) | « si vindicas, non duramus », « si vous punissez, nous ne tenons pas » ; « œconomiam », « économie (du salut) » ; « Recti participes » (faute probable pour « Recte »), « ayant justement participé » ; « dignatus es nos… mysteriis » (verbe manquant), « vous nous avez jugés dignes » |
| `liberprecum1857:anselme-spes-mea` | Ire partie (après la messe), *Aliæ orationes pro gratiarum actione*, « Oratio sancti Anselmi » « Spes mea, Christe Deus » | t. I, 88-97 (96-105) | vers rendus vers à vers, sans mètre ; « idiotam », « ignorant » ; « Vacate », « Vaquez » ; « qui minoratur actu », « celui qui est moins occupé d'action » ; « emundatis dilectis » (faute de l'édition pour « delictis »), « mes fautes étant lavées » |
| `liberprecum1857:gratiarum-actio-innocent` | Ire partie (après la messe), *Gratiarum actio* « Amantissime, benignissime » et *Innocentii III papæ orationes tres* | t. I, 104-110 (112-118) | « vinum quod germinat virgines », « le vin qui fait germer les vierges » ; psaume 102 traduit sur le latin de l'édition ; « Domine Deus de Deo, lumen de lumine », « Seigneur, Dieu né de Dieu, lumière née de la lumière » |
| `liberprecum1857:guillaume-1` | t. II, IVe partie, *Beati Guillelmi abbatis sancti Theodorici meditativæ orationes*, I-III | t. II, 5-22 (11-28) | « plaster » (faute pour « plastes »), « potier » ; « vas contumeliæ », « vase d'opprobre » ; « Sentite de Domino in bonitate », « Ayez du Seigneur des sentiments de bonté » ; « calculus », « caillou » (Apoc. ii, 17) ; « medium quid », « quelque chose d'intermédiaire » |
| `liberprecum1857:guillaume-2` | t. II, IVe partie, Guillaume de Saint-Thierry, *Meditativæ orationes*, IV-VI | t. II, 23-45 (29-51) | « babeo » (faute pour « habeo »), « j'ai ma cause » ; « En autem cœlum cœli es » (pour « Tu »), « c'est vous » ; « per tuos Spiritus Sanctus tuus » (elliptique), « par les vôtres, votre Esprit-Saint » ; « in regione dissimilitudinis », « dans la région de la dissemblance » ; « coessendo », « en étant avec eux » |
| `liberprecum1857:guillaume-3` | t. II, IVe partie, Guillaume de Saint-Thierry, *Meditativæ orationes*, VII-IX | t. II, 45-60 (51-66) | « faciemus » (faute pour « faciebus »), « les faces » ; « ampliorem quam prius salutaris tui » (mot manquant, non suppléé), « ce qui est de votre salut » ; « inter medios cleros », « entre les deux parts » ; « princeps eorum amor » (ABBYY « famor ») |
| `liberprecum1857:guillaume-4` | t. II, IVe partie, Guillaume de Saint-Thierry, *Meditativæ orationes*, X-XI | t. II, 60-74 (66-80) | dialogue final : *Intentiones*, *Compages*, *Medullæ* (Hébr. iv, 12), « Les intentions », « Les jointures », « Les moelles » ; « Cum enim actum exigit necessitas charitatis ; » (sans principale), traduit tel quel ; « sagorum cilicinorum », « des sayons de poil » |
| `liberprecum1857:guillaume-5` | t. II, IVe partie, Guillaume de Saint-Thierry, *Meditativæ orationes*, XII | t. II, 74-86 (80-92) | « in peccatis præteritæ meæ » (mot manquant, non suppléé), « de mon passé » ; « voluntas magna, illuminata, affecta », « une volonté grande, éclairée, touchée » ; « quodammodo tres sunt affectionum personæ », « trois personnes des affections » |
| `liberprecum1857:viri-docti` | t. II, IVe partie, *Viri docti et sancti contemplationes*, I-VI | t. II, 86-96 (92-102) | « ut cas acquirerem » (faute pour « eas »), « à les acquérir » ; « mel felleum », « un miel plein de fiel » ; « Quod diligere Deum est summe leve », « Qu'aimer Dieu est souverainement léger » |
| `liberprecum1857:miserere-1` | t. II, IVe partie, saint Anselme, *Meditatio super Miserere*, § 1-11 | t. II, 96-110 (102-116) | « mundissima lotrix nostra », « notre laveuse très pure » ; « Hæc enim tibi blandiens, sive mihi, audeo dicere », « j'ose dire » (négation attendue, non suppléée) ; mots du psaume en italique comme dans l'édition |
| `liberprecum1857:miserere-2` | t. II, IVe partie, saint Anselme, *Meditatio super Miserere*, § 12-21 | t. II, 110-124 (116-130) | « hæc hyssopus est inflatis omnibus nobis opus », « cette hysope nous est nécessaire à nous tous qui sommes enflés » ; « O vera charitas, et non chara veritas », traduit tel quel |

## Écarté (déjà dans l'app ou hors genre)

| Section | Pages | Raison |
|---|---|---|
| IIe partie, *Prævia monitio de usu psalmorum* | t. I, 147-149 | instruction sur les neuf usages des psaumes, non une prière |
| IIe partie, *Orationes sancti Joannis Gualberti*, 4 premières prières | t. I, 179-180 | reprennent des prières déjà versées (De usu psalmorum I, II, X ; saint Jérôme, forme abrégée) |
| IIe partie, *Officia per ferias* : « Pro defuncto », « Oratio sancti Benedicti », « Gratiarum actio » | t. I, 207-210 | recommandation de l'âme (`lefebvre1870:priere-pour-les-agonisants`) ; prière de saint Ambroise et prière de saint Grégoire déjà versées (`liberprecum1857:libellus-precum`) |
| IIe partie, saint Pierre Damien, prières 13 et 15 | t. I, 253-255 | mêmes prières que les deux prières au Crucifix de `liberprecum1857:usu-psalmorum-2` (XI) |
| IIe partie, *Orationes sancti Anselmi*, 30 prières | t. I, 255-357 | Méditations I-XXVI et XXXVI-XXXIX du t. II de Denain, déjà dans l'app en français ancien approuvé (`anselme1848:t2-*`) |
| IIe partie, De usu psalmorum (seconde partie), XII, prière de Prime « Domine Deus, qui ad principium hujus diei » | t. I, 203 | oraison de Prime du Bréviaire romain (Office de l'app) |
| Ire partie, *Tertia præparatio* (saint Anselme, prières « pro sacerdote ») | t. I, 53-64 | méditations XXVII-XXXV du t. II de Denain, déjà dans l'app en français ancien approuvé (`anselme1848:t2-meditation-27-*` à `-35-*`) |
| Ire partie, *Quarta præparatio* : saint Grégoire « Da mihi, Domine, confessionem », Isidore « Misericordiam tuam, Domine, deprecor » | t. I, 66-67 | déjà versées dans `liberprecum1857:officia-per-ferias` |
| Ire partie, *Oratio ante Eucharistiæ perceptionem*, première partie « Domine Jesu Christe, fili Dei vivi, qui ex voluntate Patris » | t. I, 68 | prière du Missel (et `anselme1848:t2-meditation-35-*`) |
| Ire partie, *Gratiarum actio post missam (ex Missali)* : cantique des trois enfants, psaume 150, versets et oraisons | t. I, 76-79 | action de grâces du Missel |
| Ire partie, après la messe : saint Thomas « Gratias tibi ago » ; saint Bonaventure « Transfige » ; *Adoro te devote* ; *Canticum Simeonis* | t. I, 79-82, 88 | `thomas1921:apres-la-communion` ; action de grâces du Missel ; hymne à prendre en traduction ancienne approuvée (A_FOURNIR) ; cantique de Complies (Office) |
| Ire partie, saint Jean Gualbert « Tibi, Domine, ago laudes » ; *Anima Christi* | t. I, 104, 110 | forme abrégée de la prière de De usu psalmorum VIII (`liberprecum1857:usu-psalmorum`) ; *Anima Christi* déjà dans l'app |
| Ire partie, préparation à la messe : *Præparatio ad missam ex Missali*, prières des ornements, saint Ambroise « Summe sacerdos », saint Thomas « Omnipotens sempiterne Deus, ecce accedo », « Ego volo celebrare missam », « Gaudium cum pace » | t. I, 21-37 | Missel (saint Thomas aussi `thomas1921:avant-la-communion`) ; « Summe sacerdos » absente de l'app, à prendre dans le Missel ou une traduction ancienne |
| IIIe partie, *Sex formulæ orationis Bedæ*, 5e formule « In nomine Patris… Gabriel, esto mihi lorica » | t. I, 467 | invoque, à côté de Gabriel, Michel et Raphaël, des anges nommés Uriel, Rumiel, Paniel, noms que l'Église ne reçoit pas (concile de Rome de 745) : écartée, à trancher par l'utilisateur |

## Reste

Le t. II (`liberprecuminquo02unse`, vue = page + 6), commencé : tri provisoire ci-dessous. Le t. I est entièrement versé ou écarté (tri de la Ire partie ci-dessous).

### Tri de la Ire partie du t. I (p. 21-110, vues 29-118)

Repérage sur le texte ABBYY et comparaison des 5-grammes latins, puis vérification pièce par pièce sur l'image et par le sens (décisions I. 1 à I. 9 de `decisions.txt`).

| Pages | Section | Tri provisoire |
|---|---|---|
| 21-29 | *Præparatio ad missam… ex Missali* ; prières en revêtant les ornements | Missel : **écartée** |
| 29-36 | *Oratio sancti Ambrosii* « Summe sacerdos » (par jours) | préparation à la messe du Missel : **écartée** (absente de l'app ; le « 76 % » du premier repérage concernait la prière de saint Thomas) |
| 36-37 | *Oratio sancti Thomæ* « Omnipotens sempiterne Deus, ecce accedo » ; *Alia oratio* « Ego volo celebrare missam » et « Gaudium cum pace » | **écartées** : saint Thomas = `thomas1921:avant-la-communion` (65 %) ; formule d'intention et « Gaudium cum pace » : Missel |
| 37-53 | *Secunda precatio sancti Ambrosii* « Summa et incomprehensibilis natura » | **versée** (`liberprecum1857:ambroise-secunda-precatio`) |
| 53-64 | *Tertia præparatio* : prières de saint Anselme, prières « pro sacerdote » | **écartée** : méditations XXVII-XXXV du t. II de Denain (`anselme1848:t2-meditation-27-*` à `-35-*`) |
| 64-70 | *Quarta præparatio* : saint Ambroise ; saint Grégoire « Da mihi, Domine, confessionem » ; Isidore « Misericordiam tuam, Domine, deprecor » ; « Ante Eucharistiæ perceptionem » ; salutation de saint Anselme ; saint Ambroise *ante missam* ; prière mozarabe | **versée** (`liberprecum1857:quarta-praeparatio`), sauf Grégoire et Isidore (déjà dans `liberprecum1857:officia-per-ferias`) et la première partie de l'*Oratio ante Eucharistiæ perceptionem* (Missel) : écartés |
| 70-79 | *Quinta præparatio* : confession, saint Ambroise, saint Pierre Damien, « Oratio excellentissima », saint Jean Gualbert ; *Canticum trium puerorum* | **versée** (`liberprecum1857:quinta-praeparatio`, p. 70-75) ; *Gratiarum actio post missam (ex Missali)* (p. 76-79) : Missel, écartée |
| 79-98 | Après la messe : saint Thomas « Gratias tibi ago », saint Bonaventure « Transfige », *Adoro te*, saint Augustin « Ante oculos tuos », « Obsecro te, dulcissime » ; extraits de la liturgie de saint Jean Chrysostome ; *Canticum Simeonis* ; saint Anselme « Spes mea, Christe Deus » | p. 82-88 **versées** (`liberprecum1857:oratio-augustini-liturgia`) ; saint Thomas (`thomas1921`), *Transfige* (Missel), *Adoro te* (traduction ancienne à chercher), *Nunc dimittis* (Office) : écartés ; saint Anselme **versé** (`liberprecum1857:anselme-spes-mea`, p. 88-97 ; 10 % commun avec la prière de Jean de Fécamp de `officia-per-ferias`, recension beaucoup plus longue) |
| 98-104 | *Lamentatio in passionem Christi, ex sancto Bernardo* | **versée** (`liberprecum1857:bernard-lamentation`) |
| 104 | *Oratio sancti Joannis Gualberti* « Tibi, Domine, ago laudes » | **écartée** : forme abrégée de la prière de De usu psalmorum VIII (`liberprecum1857:usu-psalmorum`) |
| 104-110 | *Gratiarum actio* « Amantissime, benignissime » ; *Innocentii III papæ orationes tres* | **versées** (`liberprecum1857:gratiarum-actio-innocent`) ; le « 87 % » du premier repérage était faux (≈ 1 %) |
| 110 | *Anima Christi* | déjà dans l'app : **écartée** |

### Tri provisoire du t. II (p. 5-536, vues 11-542)

D'après l'index de l'édition (t. II, p. 537-540) et les pièces déjà dans l'app ; à vérifier pièce par pièce.

| Pages | Section | Tri provisoire |
|---|---|---|
| 5-86 | IVe partie, Guillaume de Saint-Thierry, *Meditativæ orationes* I-XII | I-III **versées** (`liberprecum1857:guillaume-1`), IV-VI **versées** (`liberprecum1857:guillaume-2`, p. 23-45), VII-IX **versées** (`liberprecum1857:guillaume-3`, p. 45-60), X-XI **versées** (`liberprecum1857:guillaume-4`, p. 60-74), XII **versée** (`liberprecum1857:guillaume-5`, p. 74-86) : **terminé** |
| 86-96 | *Viri docti et sancti contemplationes* (6) | **versées** (`liberprecum1857:viri-docti`) ; rien d'équivalent dans l'app |
| 96-158 | Saint Anselme, *Meditatio super Miserere* | absente de Denain ; § 1-11 et 12-21 **versés** (`liberprecum1857:miserere-1`, `-2`, p. 96-124) ; § 22-45 à verser |
| 158-320 | Saint Anselme, prologue et *Meditationes* 1-21 | Denain, t. I, Méditations I-XXIII (`anselme1848:meditation-*`) : à écarter après vérification |
| 321-332 | Ve partie, saint Anselme, prières à la croix (5) | Denain, t. II, XLI-XLV : à écarter après vérification |
| 332-376 | Saint Anselme, prières à Marie (16) | Denain, t. II, XLVI-LXI : à écarter après vérification |
| 376-387 | Saint Pierre Damien, office de la Vierge et autres prières | à comparer (Gautier, office de l'app), puis à verser |
| 387-461 | *Libellus de corona Virginis*, attribué à saint Ildefonse | à verser |
| 461-468 | Innocent III, hymne du Christ et de la Vierge | à verser |
| 468-471 | *Meditatio in Salve Regina* (opuscules de saint Bonaventure) | à comparer avec `bonaventure1846`, puis à verser |
| 471-473 | Saint Jean Gualbert à la Vierge et à saint Michel ; aux anges gardiens ; saint Augustin aux saints | à verser après vérification |
| 474-536 | Saint Anselme, prières aux saints ; prière d'un prélat au patron de son Église | Denain, t. II, LXII-LXXV : à écarter après vérification |
