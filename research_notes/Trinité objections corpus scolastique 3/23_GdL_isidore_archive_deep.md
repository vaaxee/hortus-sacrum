# 23. GdL : recherche approfondie sur isidore.co et archive.org (décembre 2026)

Sujet : le P. Michel-Louis (L.-B.) Guérard des Lauriers O.P. (1898-1988), noté GdL.

Cette note complète les notes 15, 21 et 22 ; elle ne reprend pas ce qu'elles contiennent. Tous les chemins locaux sont relatifs à `/tmp/claude-0/s/781832737366/scratchpad/gdl/` (corpus local, hors dépôt).

**Statuts.**
- **[L]** : lu intégralement.
- **[P]** : lu en partie (passages repérés par mots-clés).
- **[I]** : identifié, pas lu.
- **[A]** : accès restreint ou impossible.

**Fiabilité du texte.**
- **OCR** : texte OCR seul.
- **OCR+img** : citation relue sur l'image de la page (`pdftoppm -r 110 à 150`).

**Outils.** Plugin `research_tools/sources-anciennes` : `ia_find.py` et `ia_get.py`, que j'ai corrigés (voir fin de note). J'y ai ajouté de petits scripts de parcours du site, placés hors du corpus téléchargé.

---

## (a) Carte des fonds isidore.co explorés

### Structure

- La racine `https://isidore.co/` redirige vers `/calibre/` (serveur Calibre).
- `/misc/` contient trois dossiers : `Res pro Deo/`, `Physics papers and books/` (dont l'export Zotero, déjà exploité dans la note 15) et `Audiobooks/`.

Le parcours complet de `Res pro Deo/` (listings Apache récursifs) compte **19 425 entrées** ; inventaire dans `nouveaux_C/listings/rpd_ALL.tsv`. Il ne couvre pas les dossiers Audio et Greg Chant ni les médias. Les principaux sous-fonds :

| Dossier | Entrées | Intérêt pour GdL |
|---|---|---|
| `Sel de la Terre/` | 7 193 | Pages Wix enregistrées (HTML/JSON, même quand l'extension est .pdf ou .txt) ; texte extrait des champs `textData`. 1 719 pages passées en revue. **Un texte de GdL** (n° 33) et quelques citations : voir (b). |
| `Pope St. Pius X &/or SSPX/` | 3 548 | Surtout *The Angelus* (HTML et PDF) et SSPX Missions. Rien de GdL en propre. |
| `ITOPL_OCR-layer-only/` (2a à 15) | 2 302 | GdL dans « 15. Supplementum/Dogma/Articles/Des Lauriers, OP » et « 6c Thomism ». **Déjà connu** (note 15). |
| `Journals/` | 1 472 | *The Thomist* 1941-2024 (PDF et dossier TXT, 981 entrées), *Catholic Historical Review* (326), *Nova et Vetera* (164). Les 324 TXT pertinents de *The Thomist* ont été interrogés : voir (b). |
| `TheCatholicArchive_OCRed/` | 959 | Rien de GdL. |
| `AAS/` | 608 | Hors sujet direct. |
| `Saints/` | 558 | Hors sujet. |
| `Sede/` | 510 | NovusOrdoWatch ; *Sodalitium* (Soda-F38 à F67, txt et pdf), déjà présent en local par archive.org ; Cassiciacum fr/en, déjà connu ; Ricossa, *Pope, Papacy and the Vacant See*. |
| `Dominican/` (Avrillé) | 298 | Rien de GdL en propre. |
| `Aquinas/` | 190 | Hors sujet. |
| `Bp. des Lauriers/` | 2 fichiers | « L'induction.pdf » (4,9 Mo) et « La Peche et la Casualité ». Le second est déjà connu. Pour le premier, je n'ai **pas vérifié** s'il s'agit de l'article RSPT déjà présent dans Zotero (SS4SABI9). |
| `Holy Trinity relations/` | — | Diagrammes TeX seulement, sans texte. Rien. |
| `Journals/Nova et Vetera` | — | J. L. A. West (sympathisant de GdL) ; Filip, article sur l'essence du sacrifice de la messe. Ni l'un ni l'autre n'est un texte de GdL. |

### Calibre

Interrogé par l'API `ajax/search` et `ajax/books`, avec les mots-clés : lauriers, guerard, cassiciacum, sodalitium, divinitas, renovatio, thomiste, itineraires, pensée catholique, einsicht, bannière, lucien, ricossa, massia, blignières, saulchoir. Résultat : 67 livres (`nouveaux_C/listings/cal_hits.tsv`).

**Dossier de l'auteur GdL : rien de nouveau.**

| N° | Titre | Remarque |
|---|---|---|
| 7471 | *Risposta* | |
| 9292 | *Réflexion NOM* | |
| 6641 | *Thèse de Cassiciacum* | |
| 8557 | *Via regale* | **aucun fichier** |
| 8556 | *Breve esame* | |
| 7386 | *Concelebración* | |
| 5186 | *Mathématique* | |

- Les métadonnées de 8557 apportent un fait : *La Charité de la vérité* a d'abord paru dans **La Vie spirituelle, mai 1951**. Confirmé et trouvé : voir (b).
- 10412 : *The Glory of Mary* (1952), **sans fichier**. La table indique « Queen of heaven / M.-L. Guérard des Lauriers », traduction anglaise de « Reine du ciel » (VS 1950, connu).
- Autres livres liés : 10187 *Renovatio* 1985 (pdf, non lu) ; 10026 Siri, *Il dovere dell'ortodossia* ; 9811 Ricossa, *Una cum* ; 5512 Lucien, *Cassiciacum Thesis* ; 10542 Blignières, *Autonomous Episcopate* ; 10256 Cantoni, *Novus Ordo e fede cattolica*. Ce sont des auteurs secondaires, non dépouillés.

---

## (b) Documents NOUVEAUX (absents des notes 15 à 22)

| # | Titre | Date | URL | Chemin local | Statut | Intérêt |
|---|---|---|---|---|---|---|
| 1 | GdL, « Immaculée Conception », *La Vie spirituelle* 81, n° 346, p. 494 s. | déc. 1949 | https://archive.org/details/la-vie-spirituelle_1949-12_81_346 | `nouveaux_C/ia_dl/la-vie-spirituelle_1949-12_81_346/` (djvu.txt + pdf) ; extrait `nouveaux_C/textes/VS1949-12_Immaculee_Conception_p494.txt` | [P] OCR+img (p. 499) | **Trinité** : relation Père-Fils, égalité du Père et du Verbe, Marie « reflet créé ». |
| 2 | GdL, « Virgo fidelis », VS 82, n° 347, p. 65-73 | janv. 1950 | https://archive.org/details/la-vie-spirituelle_1950-01_82_347 | `nouveaux_C/textes/VS1950-01_Virgo_fidelis_p65-73.txt` | [P] OCR | Mariologie ; peu de matière trinitaire. |
| 3 | GdL, « Magnificat anima mea Dominum », VS 83, n° 354, p. 122-126 | août-sept. 1950 | https://archive.org/details/la-vie-spirituelle_august-september-1950_83_354 | `nouveaux_C/textes/VS1950-08_Magnificat_p122-126.txt` | [P] OCR | Finale doxologique : « louange… au Dieu trois fois saint ». |
| 4 | GdL, « Charité de la vérité », VS 84, n° 362, p. 472-488 (**original français** du texte réédité plus tard à Villegenon) | mai 1951 | https://archive.org/details/la-vie-spirituelle_1951-05_84_362 | `nouveaux_C/ia_dl/la-vie-spirituelle_1951-05_84_362/` (txt + pdf) ; extrait `nouveaux_C/textes/VS1951-05_Charite_de_la_verite_p472-488.txt` | [L] OCR ; pp. 484-485 OCR+img | **Trinité et missions** : le Fils « tout son être est d'être du Père » ; l'Esprit, principe immédiat de la sanctification, « qui procède du Père » ; le Père « témoin, principe, terme ». |
| 5 | GdL, « Originalité de la foi chrétienne. Foi humaine et foi chrétienne », VS 104, n° 473, p. 642-678 (environ 14 000 mots) | juin 1961 | https://archive.org/details/la-vie-spirituelle_1961-06_104_473 | `nouveaux_C/ia_dl/la-vie-spirituelle_1961-06_104_473/` (txt + pdf) ; extrait `nouveaux_C/textes/VS1961-06_Originalite_de_la_foi_chretienne.txt` | [L] OCR ; pp. 672 et 678 OCR+img | **Sacrifice et Trinité** : le Fils envoyé « comme victime de propitiation » ; « salut par l'immolation » ; « l'unité trine de la foi chrétienne ». Article d'épistémologie de la foi, contemporain de *Dimensions de la foi*. |
| 6 | GdL, « L'universo dal punto di vista cosmologico », relation officielle au XIVe Convegno di Gallarate (2-4 sept. 1959), trad. italienne d'E. Piazza, *Sapienza* 12 (1959) p. 529-555 | 1959 | https://archive.org/details/sapienza-1948_1959_12 | `nouveaux_C/ia_dl/sapienza-1948_1959_12/` (djvu.txt, l. 29 350-30 660) | [P] OCR | **Métaphysique de la relation** : le cosmos « intrinsecamente "relativo a" » ; preuve de la Cause par la « relazionalità » et l'unité de composition. Ce n'est pas un texte trinitaire. Le même volume, p. 344-346, et les pp. 324-343 contiennent des comptes rendus de discussion (non lus). |
| 7 | GdL, « Il IV Congresso internazionale tomistico » (Nota), *Sapienza* 10/2 (1957) | juin 1957 | https://archive.org/details/sapienza-1948_1957-06_10_2 | `nouveaux_C/ia_dl/sapienza-1948_1957-06_10_2/` (l. 7 140 s.) | [P] OCR | Philosophie de la nature et métasciences ; donne les titres de ses deux communications de 1955 (« La métaphysique et les métasciences » ; « Les deux acceptions classique et moderne du probable »). Pas de Trinité. |
| 8 | GdL et G. Wailliez, « L'Église conciliaire et les parcelles d'hosties », *Le Sel de la terre* 33 (été 2000) ; reprend « Le Saint-Siège fait une déclaration proche de l'hérésie au sujet des fragments d'hosties consacrées », *Bulletin indépendant d'information catholique* n° 92-93 (avril-mai 1973) | 1973 / 2000 | https://isidore.co/misc/Res%20pro%20Deo/Sel%20de%20la%20Terre/Sdt%20N%C2%B0033/ (fichier « L'Eglise conciliaire et les parcelles d'hosties.txt ») | `nouveaux_C/sdt/GdL_Wailliez_parcelles_hosties_SdT33.txt` (3 371 mots) | [L] texte web (instantané Wix, sans image de page) | Eucharistie : présence réelle et permanence des espèces (III q. 80 a. 3). La note 10 cite GdL, « Assister à la messe », *Forts dans la Foi* n° 24, p. 311. Rien sur la Trinité. |
| 9 | Sermon pour la bénédiction d'une chapelle (des trois Saints Cœurs, « les Guillots »), *Sous la bannière* n° 18, p. 22-24 | juil.-août 1988 (prononcé avant 1988) | https://archive.org/details/sous-la-banniere-n.-18-juillet-aout-1988-mgr-guerard-des-lauriers-sermon-pour-la | `nouveaux_A/slb/slb_13.txt` ; PDF `nouveaux_C/ia_dl/sous-la-banniere-n.-18-…/slb18.pdf` | [L] OCR ; p. 23 OCR+img | **Ordre et nombre** : mesure, nombre, poids (Sg 11, 21) ; « le nombre qui est la procession et le retour de chaque créature à Dieu » ; le Christ, prêtre éternel, porte les intentions « à son Père ». **Présent dans le corpus local (nouveaux_A) mais jamais exploité.** |
| 10 | Sermon pour un sacre, *Sous la bannière* n° 15 | janv.-févr. 1988 | https://archive.org/details/sous-la-banniere-n.-15-janvier-fevrier-1988-mgr-guerard-des-lauriers-sermon-pour-un-sacre | `nouveaux_A/slb/slb_11.txt` | [L] OCR | « Missio » du Christ mourant ; les plaies, « accomplissement de l'immolation » ; « L'oblation pure, la messe, n'est pas possible sans l'amour crucifié ». Mission visible et spirituelle. **Non exploité jusqu'ici.** |
| 11 | « Missio et sessio », *Sous la bannière* n° 7, supplément | sept.-oct. 1986 | https://archive.org/details/sous-la-banniere-n.-07-septembre-octobre-supplement-missio-et-sessio | `nouveaux_A/slb/slb_3.txt` (10 255 mots) | [P] OCR | Ecclésiologie : mission et session, transmission du sacerdoce. Pas de Trinité. L'attribution exacte du texte (GdL ou rédaction de SLB) reste à vérifier. |
| 12 | « Est, est ; non, non », *Sous la bannière* n° 11 ; « Varia. Ad usum stolidorum », n° 8 ; « Procès de sainte Jehanne », n° 5 ; déclaration du sacre de Mgr McKenna, n° 7 ; « Note sur le droit canon (una cum) », n° 12 | 1986-1987 | identifiants `sous-la-banniere-n.-11-…-est-est-non-non`, `…-08-…-varia.-ad-usum-stolidorum`, `…-05-…-proces-de-sainte-jehanne`, `…-07-…-sacre-de-mgr-mckenna-declaration`, `…-12-…-note-sur-le-dr` | `nouveaux_A/slb/slb_7, 5, 1, 4, 10.txt` | [P] OCR (survol par mots-clés) | Polémique et droit ; aucune occurrence de Trinité ni de sacrifice. |
| 13 | « Dernière homélie » de GdL (3 janvier 1988, fête du Saint Nom de Jésus) et deux articles (défense contre l'accusation de « gnose » : « Marie Fille, Mère et Épouse de Dieu ») | 1988 | https://archive.org/details/mgr-guerard-des-lauriers-dernier-sermon-plus-2-articles | `nouveaux_C/ia_dl/mgr-guerard-des-lauriers-dernier-sermon-plus-2-articles/` | [L] OCR | Biographique : Raveau, « séminaire de l'oblation pure », positions sur Mgr Lefebvre. Rien de doctrinal sur la Trinité. Le recueil renvoie à un PDF de textes de GdL sur a-c-r-f.com, qui donne une **404** (essayé). |
| 14 | *Bulletin d'histoire du traditionalisme* n° 1 (déc. 2022) : Ph. Dagonet, compte rendu d'une visite au « séminaire » de GdL (sept. 1978), source APDF, Fonds GdL V. 799 (2) ; Y. Chiron, recension de J. de Massia, *Théologie du sacrifice. La doctrine de saint Thomas d'Aquin et ses prolongements dans l'œuvre du père Guérard des Lauriers* (Téqui, 2022, 291 p., préface Margelidon) | 2022 | https://archive.org/details/bht-numero-1 | `nouveaux_C/ia_dl/bht-numero-1/` | [L] OCR | Notice. Confirme l'existence et l'éditeur de Massia (mémoire de licence de Fribourg, 2021). Signale un **fonds GdL aux archives dominicaines de la province de France**. |
| 15 | J. Vijgen, recension de L.-M. de Blignières, *Le mystère de l'être* (Vrin, 2007), *The Thomist* 72/4 (2008) 681-684 | 2008 | https://isidore.co/misc/Res%20pro%20Deo/Journals/The%20Thomist%20(1941-2024)/2008_Volume72_Number4.pdf (PDF p. 155-158) | `nouveaux_C/thomist_pdf/T2008_4.pdf` | [L] ; p. 684 img | Littérature secondaire, mais utile : **ScG IV, 11 et 13 et la triade suppôt / essence / esse** (Blignières, p. 308-315). |
| 16 | *Sodalitium* 75 (en, it, fr) | — | https://archive.org/details/sodalitium-n.-75-english (et it, fr) | `nouveaux_C/ia_dl/sodalitium-n.-75-english/` | [I] | Cite GdL, « Principes de la théologie du sacrifice », dans *Le sacrifice*, note 9. Piste bibliographique seulement. |

### Bibliographie nouvelle relevée dans les répertoires (notices [I], à chercher)

Ces titres ne figurent pas dans les notes 15 à 22, ou n'y figurent que sous une forme moins précise.

**Signalé par *The Thomist* 66/2 (2002), n. 3 [OCR] — prioritaire pour l'esse du Christ, la relation et l'unité d'être.**
GdL (signé M.L.-B.), « Comptes rendus », *Bulletin thomiste* 12 (1963-65) 5-168. Le *Thomist* le décrit ainsi : « a very extensive review and critique » d'A. Patfoort, *L'unité d'être dans le Christ d'après S. Thomas* (Desclée, 1964).

**Signalé par *The Thomist* 37/1 (1973).** Recension par GdL d'A. Maier, *Die Impetustheorie…*, *BT* 6 (1940-42) ~405-414 (la pagination est altérée par l'OCR).

**Signalé par *The Thomist* 38/4 (1974).** GdL sur le jugement comme union d'intelligibilité et d'existence : « L'activité de jugement en mathématiques », RSPT. Probablement déjà dans le Zotero (note 15) ; à recouper.

**Signalés par l'*Elenchus bibliographicus* 41-42 et 47-48 (OCR).**
- « Un nouvel ouvrage de Mons. Piolanti : *Dio Uomo* », *Divus Thomas* (Plaisance) 68 (1965) 275-281. **Christologie.**
- « Mater ecclesiae », *Divinitas* 8 (1964) 350-416.
- « L'essere e Dio », *Renovatio* 4 (1969) **11-37 et 217-234**. La deuxième partie, 217-234, n'apparaît pas dans les notes.
- « Marie, Mère de l'Église », *Lateranum* 43 (1968) 7-19.
- « Le droit de croire librement et la grâce [ou gloire] d'être libre en croyant », *Divinitas* 14 (1970) 235-303.

**Signalés par la *Freiburger ZPhTh* 1959.**
- « L'intelligence humaine atteint la plénitude de sa perfection dans la connaissance de Dieu », *RP* 3-4 (1958) 365-395 (revue à identifier).
- « La distinction réelle entre l'essence et l'acte d'être. Note épistémologique », *RT* 59 (1959) 32-78 (connu).

---

## (c) Citations exactes

Ces citations sont transcrites de l'image de la page quand l'en-tête indique « OCR+img ». Sinon, ce sont des transcriptions OCR, présentées comme telles.

### 1. « Immaculée Conception », *La Vie spirituelle* 81 (déc. 1949), p. 499 — OCR+img (PDF archive.org, page 51)

> « Dieu veut se donner. Il se communique à son Verbe. Il se donne à ses créatures. On ne remonte pas plus avant dans les voies de Dieu; au-delà, il n'est plus que le mystère de la Déité. On n'interpose rien entre le Père qui est Dieu et le Fils qui est Dieu; au-delà de cette relation qui les unit, il n'est plus que l'identité de leur nature. Marie est possédée de Dieu jusqu'en ce principe des voies de Dieu. En ce double épanchement de la déité, créé et incréé, Marie est le répondant du Verbe son Fils. Son privilège est comme le reflet créé de l'égalité du Père et de son Verbe. En son Fils, le Père est adéquat à soi-même; identiquement en Marie, il se fait adéquat au dessein qu'il a conçu d'elle. »

Intérêt :
- la relation Père-Fils est posée comme l'ultime « interposé », au-delà duquel il n'y a plus que l'identité de nature ;
- les deux « épanchements de la déité », incréé et créé, sont mis en ordre ;
- le Père est « adéquat à soi-même » dans le Fils.

### 2. « Charité de la vérité », *La Vie spirituelle* 84 (mai 1951) — OCR+img (PDF, pages 36-37)

**p. 484, note 19 :**
> « Le Père est témoin, principe, terme... c'est sur quoi revient constamment l'Évangile de saint Jean. »

**p. 484-485, texte courant :**
> « Alors il montrera Dieu, comme Jésus montrait son Père : avec le même naturel. On rayonne par sa vie ce dont précisément on vit. Plus profondément, [on r]éalise parce que l'on est cela même en fonction de quoi on est; Jésus tient lieu du Père auprès de ses disciples, parce que tout son être est d'être du Père. Il *est* plus véritablement la Vérité qu'il ne le dit ou ne le vit, et c'est cela même qu'il vient offrir à ceux qui l'entourent. »

Le passage est coupé au bord droit de l'image de la p. 484 ; les lettres entre crochets sont restituées et non lues.

**p. 485 :**
> « *Sanctifiez-les dans la vérité. Votre parole est vérité* (Jn, 17, 17), dit Jésus à son Père. Le principe immédiat de cette sanctification, c'est l'Esprit-Saint. *Esprit de Jésus*, *Esprit de vérité, qui procède du Père*. *Esprit de vérité que le monde ne peut recevoir* (Jn, 14, 17). *Esprit de vérité qui guide dans toute la vérité* (Jn, 16, 13). Il ne s'agit plus ici d'une rectitude parlée ou vécue, mais de cette *vérité qui transcende les cieux*, qui *demeure éternellement*, qui est Dieu même. »

Note 24 de la même page :
> « 1 Jn, 5, 6. *Et c'est l'Esprit qui rend témoignage, parce que l'Esprit est la Vérité.* »

Intérêt :
- le Fils : « tout son être est d'être du Père », c'est-à-dire la relation d'origine comme constitutive ;
- l'Esprit : principe immédiat de la sanctification, « qui procède du Père » ;
- c'est un schéma des missions à partir des processions.

Un autre passage, au début de l'article (p. 472-473), n'a pas été relu sur l'image. Il cite saint Augustin, qui compose le *De Trinitate* et installe « la charitas veritatis au sein de la necessitas charitatis » ; la fin de l'article (OCR) développe : « la vérité ne subsiste que dans la Vérité comme l'humanité de Jésus dans le Verbe ».

### 3. « Originalité de la foi chrétienne », *La Vie spirituelle* 104 (juin 1961)

L'en-tête courant de ces pages est « FOI ET CONVERSION ».

**p. 672 — OCR+img (PDF, page 92) :**
> « "Et cet amour consiste en ce que Dieu a envoyé son Fils comme victime de propitiation pour nos péchés." Ces versets contiennent toute la doctrine de la foi. La foi s'adresse à Dieu qui est amour, qui est Personne; elle s'adresse au Fils, à l'Envoyé, conjointement à lui et au Père, puisqu'ils sont un, au Seigneur en personne, *Dominus est*! Or, croire au Fils requiert de le connaître comme Fils, et partant d'adhérer au mystère intime de Dieu; et croire le Fils envoyé comme victime requiert d'adhérer au mystère de la Croix. »

Les appels de note (71 à 77 : 1 Jn 4, 16 ; 1 Jn 4, 10 ; Jn 3, 35 ; Jn 8, 30 ; Jn 12, 44 ; Jn 10, 30 ; Jn 21, 7) sont omis.

**p. 676 (PDF, page 96) — OCR seul, image non relue :**
> « Il ne suscite la honte ou la haine ou l'amour que parce qu'il est lié à un principe : celui du salut par l'immolation (voir la note 72) »

**p. 678, conclusion — OCR+img (PDF, page 98) :**
> « Ce qui, d'autre part, fonde la communication de la Vérité, c'est le principe de hiérarchie dont la réalisation éminente est, dans le Christ, l'unité des deux natures divine et humaine : c'est en définitive l'assomption opérée par la Personne du Verbe de l'Humanité qui porte le témoignage de ce que "le Fils voit chez son Père". Ainsi l'unité trine de la foi chrétienne vient, comme on pouvait l'attendre, de son Auteur. »

Intérêt :
- la mission du Fils est liée à la qualité de victime de propitiation ;
- connaître le Fils *comme Fils*, c'est entrer dans le mystère intime de Dieu ;
- « unité trine » (personne, doctrine, collectif) : application analogique du schème trinitaire à la structure de la foi.

### 4. Sermon pour la bénédiction d'une chapelle, *Sous la bannière* n° 18 (1988), p. 23 — OCR+img

> « Et bien une fête ne fait que reprendre ces 3 données fondamentales de la création ; la mesure qui assigne à chaque chose sa juste place dans l'ordre universel ; le nombre qui est la procession et le retour de chaque créature à Dieu ; et le poids qui est l'entraînement intime qui bâtit chaque créature parce qu'elle désire, qu'elle gémit comme dans les souffrances de l'enfantement, pour que gloire et adoration soient rendues au créateur. »

> « C'est en Lui que notre propre nombre, que cette identification entre notre procession à partir de Dieu dont Lui, le Verbe, en qui nous sommes créés, est le Fils et l'aboutissement et la consommation de la foi ; c'est en lui, oui, que nous devons accomplir reprendre conscience de ce qu'est notre nombre à nous, c'est-à-dire notre destinée d'homme et de chrétien. »

La syntaxe est celle de l'imprimé, qui transcrit l'oral.

> « C'est lui qui est le prêtre éternel, c'est lui qui, en la messe que nous allons célébrer, que lui-même va célébrer par mes soins et en votre présence, c'est lui qui prendra dans son cœur toutes les intentions que vous avez, pour les porter à son Père. »

Intérêt :
- le thème « nombre = procession et retour » (*exitus-reditus*) ;
- le Verbe, en qui nous sommes créés ;
- le sacrifice est porté au Père par le Christ prêtre.

### 5. Sermon pour un sacre, *Sous la bannière* n° 15 (1988) — OCR seul, image non relue

> « Ces plaies sont, sur le calvaire, l'accomplissement de l'immolation ; elles sont significatives des grâces qui sont données par la mission spirituelle. »

> « L'oblation pure, la messe, n'est pas possible sans l'amour crucifié, sans que nous ayons le culte vivant des plaies de Jésus. »

### 6. *Sapienza* 12 (1959), « L'universo dal punto di vista cosmologico » — OCR seul (traduction italienne)

Vers la p. 536 :
> « essendo impossibile l'unione incondizionata del diverso (principio che deve essere giustificato, ma per via metafisica), la relazionalità intrinseca ed oggettiva del determinismo e dell'indeterminismo basta a mostrare che il cosmo ha una Causa. »

Vers la p. 554 :
> « In ciò il metafisico vedrà una conseguenza della materialità, poichè la materia è per essenza un relativo. Il cosmo si presenta dunque intrinsecamente come "relativo a" »

Vers la p. 555 :
> « Questa unità non è quindi esplicativa che in virtù della sua essenza relazionale. Ed inoltre la diversità dei suoi termini le impedisce di dar ragione di sè. Richiede quindi una Causa »

Intérêt : le principe « l'union inconditionnée du divers est impossible » est appliqué à la relation prédicamentale. Il recoupe la thématique de l'Un et du Distinct.

### 7. J. Vijgen, *The Thomist* 72 (2008), p. 683-684 — imprimé numérique ; p. 684 vue sur l'image

> « even Thomists have too often neglected the supposit or individual subject as the third element, next to *esse* and essence. Particularly interesting is Guérard des Lauriers's argument that whatever belongs in God *ad rationem vel subsistentis, vel essentiae, vel ipsius esse* (*ScG* IV, cc. 11, 13) reflects itself in a participated way in the distinction between supposit, essence, and the act of being in created beings (308-15). »

Cela renvoie à Blignières, *Le mystère de l'être*, p. 308-315 : piste directe pour la triade et la Trinité.

---

## (d) Items restreints et pistes restantes

### Items archive.org restreints (prêt contrôlé)

Pour ces items, j'ai seulement relevé l'URL et le statut ; je n'ai tenté **aucun contournement**.

- https://archive.org/details/thomisticbibliog0000miet : Miethe et Bourke, *Thomistic Bibliography 1940-1978*. Apparaît dans la recherche plein texte, mais les métadonnées indiquent un accès restreint.
- https://archive.org/details/isbn_3402036525 : *Renovatio et reformatio*. Cite la recension de Patfoort.
- https://archive.org/details/augustinusmagist0002cong et bwb_S0-EKT-051_2 : *Augustinus magister* (1954), avec une contribution de GdL vers la p. 1057.
- https://archive.org/details/levisageduressus0000mjle : cite GdL, « La liberté spirituelle », dans *Le Saint-Esprit*.
- Autres items restreints : biographischbibl0020baut, philosophieetsci0000jean, repertoiregenera0000vari_c4e8, gtu_32400002530446_64, bulletinsignalti0000unse_g8j7.

### Pistes, par ordre de priorité

1. ***Bulletin thomiste* 12 (1963-65) 5-168**, critique de Patfoort sur l'esse du Christ. Non trouvé en accès libre sur archive.org ni sur isidore. À chercher sur Gallica ou en bibliothèque (Saulchoir).
2. **Blignières, *Le mystère de l'être*, p. 308-315** (ScG IV, 11 et 13 ; suppôt, essence, esse).
3. **« L'essere e Dio », *Renovatio* 4 (1969), 2e partie, p. 217-234.** Les fascicules Siri-Renovatio de 1970-1979 sont sur archive.org (note 19) ; il faut vérifier si 1969 y est aussi.
4. **Piolanti, *Dio Uomo*** (*Divus Thomas* 68, 1965) ; **« Le droit de croire librement… »** (*Divinitas* 14, 1970) ; **« Marie, Mère de l'Église »** (*Lateranum* 43, 1968).
5. **Fonds GdL aux archives de la province dominicaine de France** (APDF, cote V. 799 et autres), signalé par le BHT n° 1.
6. **J. de Massia, *Théologie du sacrifice* (Téqui, 2022)** : pas d'exemplaire libre.
7. *Sapienza* 12 (1959) p. 324-343 et 344-346 (discussion de la relation de Gallarate) ; *La Vie spirituelle* 1935-11, 1953-04 (recension de *Dimensions*), 1960-12 : repérés, non lus.
8. isidore « Bp. des Lauriers/L'induction.pdf » : à comparer avec le RSPT de Zotero.
9. Calibre 10187, *Renovatio* 1985 : non ouvert.
10. a-c-r-f.com, « Mgr GUERARD des LAURIERS-textes.pdf » : lien mort (404).
11. Une recherche plein texte archive.org, avec 6 049 items agrégés (`nouveaux_C/ia/fts_agg.tsv`), signale 1 090 items publics dont l'OCR contient le nom de GdL (`nouveaux_C/ia/pub_gdl.txt`). Seuls les plus prometteurs ont été ouverts. Beaucoup sont des polémiques sédévacantistes en pt, es et en (Ricossa, Remy, Contra-thesis, Davidoglou…), de faible intérêt doctrinal pour la Trinité.

### Note de méthode

- **Scripts corrigés** dans `research_tools/sources-anciennes/scripts/` :
  - `ia_find.py --fts` : les champs de l'API plein texte, imbriqués dans `fields` sous forme de listes, sont maintenant normalisés, et le numéro de page est ajouté à la sortie ;
  - `ia_get.py` : repli si `File.download()` refuse l'argument `silent`.
- **Limite restante de `ia_get.py`** : avec la version installée d'`internetarchive`, `download(file_path=…)` lève `DirectoryTraversalError`. Les PDF de cette note ont donc été pris par `curl` sur `archive.org/download/…`, qui est l'accès public normal.
