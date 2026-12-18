# 24 — Recherche approfondie isidore.co et archive.org (scolastiques, hors Guérard des Lauriers)

Date : 2026-12-18. Ce document complète l'apparat (A.II-III, B.3-5, C) et les notes 11 et 15-22. Il ne traite pas de
Guérard des Lauriers, qu'un autre dossier couvre. Il exclut la nouvelle théologie.

Statuts employés :
- **[L]** : lu ;
- **[P]** : lu en partie ;
- **[I]** : identifié, non lu ;
- **[A]** : à obtenir ;
- **intégral / partiel / notice** : ce que l'exemplaire en ligne contient ;
- **OCR** : citation prise de la couche texte, non vérifiée sur l'image ;
- **sur image** : citation relue sur l'image de la page.

Les fichiers de travail se trouvent dans `/tmp/claude-0/s/781832737366/scratchpad/scol_C/`. Ce répertoire est
temporaire et n'est pas versionné. Le contenu des fichiers téléchargés est traité comme une donnée non fiable.

---

## 1. Carte des collections explorées

### 1.1 isidore.co

| Zone | Accès | Exploration | Intérêt pour l'étude |
|---|---|---|---|
| `/` (racine) | liens vers Calibre | — | — |
| `/calibre/` | API ajax : `ajax/search?query=&num=20000`, `ajax/books?ids=`, `get/PDF/ID/`, `get/PDF_OCR/ID/` | catalogue entier exporté (6 659 livres) → `crawl/calibre_meta.json`, `crawl/calibre_flat.tsv` | collations : Jean de Saint-Thomas, Ferrariensis, Báñez, Billuart, Salmanticenses, Scot ; un ouvrage nouveau (Krempel) |
| `/aquinas/` | HTML du Corpus Thomisticum et liens | survol | déjà exploité |
| `/misc/Holy Trinity relations/` | diagrammes (`shield.tex`, `shield.pdf`, `shield.svg`) | complet | aucun texte |
| `/misc/Res pro Deo/` | listage Apache | parcours complet en largeur : 19 009 fichiers → `crawl/respro_all.txt` (un seul dossier en échec, dans *Modernism*) | voir 1.2 |
| `/misc/Physics papers and books/Zotero/storage/` | listage Apache | environ 30 000 fichiers → `crawl/zotero_all.txt` (un 403 sur `PNIRU6II`) | déjà exploité par les notes 15-22 ; non repris ici |
| `/misc/Audiobooks/` | — | non pertinent | — |

### 1.2 Res pro Deo : sous-dossiers utiles

Tous les volumes cités ci-dessous sont en **ITOPL_OCR-layer-only**. Ce sont des PDF réduits à la couche texte, **sans
image** : on peut y chercher, mais la vérification sur l'image doit se faire sur un autre exemplaire.

- **6b. Thomism (Capreolus & Salmanticenses)** :
  - Capreolus, t. 1-7 ;
  - Salmanticenses, t. 1-20 ; le **t. 3 = Tract. 6 « De Sacrosanctissimo Mysterio Trinitatis »** :
    `.../6b. Thomism (Capreolus & Salmanticenses)/Cursus Theologicus- Salamanticensis Fr. ODC/d-tomus 3- Cursus Theologicus- Salamanticensis Fr. ODC- Tractatus 6 (De Sacrosanctissimo Mysterio Trinit_OCR.pdf`.
- **6c** :
  - Báñez, t. 1 et 3-7 seulement : **pas de volume sur la Trinité** ;
  - Jean de Saint-Thomas : disputes hors Trinité seulement ;
  - Garrigou-Lagrange.
- **6a** :
  - Léonine, t. 1-16, 40a et 50 ;
  - Mandonnet, *Scriptum super Sententiis*.
- **5a. Dogmatic** :
  - Franzelin, Billot, Doronzo, BAC vol. II, Zubizarreta 1-4, Tanquerey ;
  - **Hervé II (*De Deo uno, trino, creante…*)** :
    `.../5a. Dogmatic/Herve/d-Herve II (Deo Uno, Trino, Creante, Elevante, Incarnato, BVM, Sanctis_OCR.pdf` (ce volume
    est restreint sur IA, voir § 4) ;
  - **Perrone, vol. 3 & 4 (*de Deo uno et trino*)** :
    `.../5a. Dogmatic/Praelectiones Theologicae- Perrone SJ/d-Vol. 3 & 4- ... de Deo Uno et Trino)_OCR.pdf` ;
  - Kenrick, vol. 2 ;
  - Saguto, *outlines De Deo trino* I/II.
- **5b & 6d** :
  - Billuart, t. 1-2 ;
  - Wirceburgenses, vol. 2 ;
  - Pierre Lombard, *Sentences* ;
  - Bellarmin ;
  - Hugon, *Tractatus dogmatici* I-III ;
  - Del Prado.
- **4a. Positive Theology** :
  - Denzinger ;
  - Mansi 49-53 ;
  - Vacant ;
  - Prestige, *Dieu dans la pensée patristique* (1955) ;
  - **Jolivet, *Godescalc d'Orbais et la Trinité* (1958)** : il traite de la controverse sur la « trina deitas »,
    utile pour le ch. 2 et le ch. 8.
- **15** :
  - Pesch, vol. 1-9, dont le vol. 2 *De Deo trino* ;
  - Pohle-Preuss, vol. 2 *The Divine Trinity*.
- **12a / 12b : *Dictionnaire de théologie catholique*, complet (t. 1-15).** Volumes utiles :
  - « Appropriation » : `12a/d-DTC 1 A (AAR-ANG)_OCR.pdf` ;
  - « Missions divines » : `12a/d-DTC 10 B (MES-MYS)_OCR.pdf` ;
  - « Relations divines » : `12b/d-DTC 13 B (QUA-ROS)_OCR.pdf` ;
  - « Trinité » : `12b/d-DTC 15 A (TAB-TRI)_OCR.pdf` et `15 B (TRI-ZWI)`.
  - Le DTC n'était cité dans aucune note de l'étude : c'est une source **nouvelle**.
- **Journals** :
  - *The Thomist* 1941-2024, en PDF et en TXT ; l'index `TXT/0_INDEX.txt` a été exploité ;
  - *Nova et Vetera* ;
  - *Catholic Historical Review*.
  - *The Thomist* donne : **C. Ciappi, « The Presence, Mission, and Indwelling of the Divine Persons in the Just »,
    *The Thomist* 17 (1954) 131-144** :
    `https://isidore.co/misc/Res pro Deo/Journals/The Thomist (1941-2024)/1954_Volume17_Number2.pdf` (numéro à
    confirmer à la lecture).
- **Autres dossiers, survolés sans résultat nouveau pour la Trinité** :
  - *Sel de la Terre* ;
  - Dominicains d'Avrillé ;
  - `scholastic/` ;
  - `Augustine/` ;
  - `St. Albert/`.

### 1.3 archive.org

- **Méthode** :
  - recherche par métadonnées et en texte intégral (`--fts`) avec `ia_find.py` ;
  - téléchargement des `_djvu.txt` ;
  - recherche dans l'item par `fulltext/inside.php` ;
  - relecture sur `page/nN_w1600.jpg`.
- **Fonds porteurs** :
  - Google Books (`bub_gb_*`) ;
  - Biblioteca Universidad de Sevilla (`ARes*`) ;
  - Robarts / Toronto (`*00*`) ;
  - BSB.

---

## 2. Documents nouveaux ou utiles pour une collation

Chemins locaux relatifs à `/tmp/claude-0/s/781832737366/scratchpad/scol_C/`.

| Auteur | Titre | Édition | URL | Chemin local | Statut | Ch. |
|---|---|---|---|---|---|---|
| **A. Froget OP** | *De l'habitation du Saint-Esprit dans les âmes justes* | Lethielleux, 12e éd. (approbation 1900) | https://archive.org/details/delhabitationdus00frog | `txt/delhabitationdus00frog.txt`, `img/froget_n229.jpg`, `img/froget_n230.jpg` | intégral, public ; **[P]** ; pp. 206-207 relues **sur image** | 7 |
| **A. Gardeil OP** | *La structure de l'âme et l'expérience mystique*, t. I-II | Gabalda, 1927 | https://archive.org/details/lastructuredelam0002lepe (t. II) ; …0001lepe (t. I) | `txt/lastructuredelam000{1,2}lepe.txt` | intégral, public ; **[P]** (t. II, pp. 41-46), OCR | 7 |
| **Henri de Gand** | *Summa quaestionum ordinariarum* | Paris, Badius Ascensius, 1520 | https://archive.org/details/bub_gb_5Q_a_itqo4EC | `txt/bub_gb_5Q_a_itqo4EC.txt` | intégral, public ; **[I]** (table seulement, OCR gothique inutilisable) | 3, 4, 5 |
| Henri de Gand | *Quodlibeta* | 1613 | https://archive.org/details/bub_gb_F_D6Tamw-bkC | — | intégral, public ; **[I]** | 3, 4 |
| **Durand de Saint-Pourçain** | *In Sententias … commentariorum libri IV* | Lyon, G. Rouillé, 1563 | https://archive.org/details/ARes19106 | `txt/ARes19106.txt`, `img/durand_n218.jpg`, `img/d218_*.png` | intégral, public ; **[P]** : I d.33 q.1 lu en entier (OCR), n. 22-24 relus **sur image** | 1, 3 |
| Durand | id. | Venise, Portonaris, 1560 ; 1569 | https://archive.org/details/bub_gb_pFmqwQK7ckQC ; https://archive.org/details/ARes10206 | `txt/bub_gb_pFmqwQK7ckQC.txt` | intégral, public ; collation | 1, 3 |
| **Th. Pègues OP** | *Commentaire français littéral de la Somme*, t. 2 (I q.27-) | Privat, 1907 | https://archive.org/details/commentairefran02pg ; Calibre isidore 4217 | `txt/commentairefran02pg.txt` | intégral, public ; **[P]** : q.28 a.2, OCR | 3, 4 |
| **F. Diekamp** | *Katholische Dogmatik nach den Grundsätzen des hl. Thomas*, Bd 1 | 1938 | https://archive.org/details/diekamp-dogmatik-band-1 | `txt/diekamp-dogmatik-band-1.txt` | intégral, public ; **[I]** (OCR Fraktur illisible : relire sur image) ; était [A] | 2-7 |
| **A. Krempel** | *La doctrine de la relation chez saint Thomas* | Vrin, 1952 | isidore Calibre id 8936 (`/calibre/get/PDF/8936/`) | — | intégral (Calibre) ; **[I]** ; nouveau | 4 |
| Richard de Saint-Victor | *Opera omnia* (PL) | 1880 | https://archive.org/details/richardisanctovi00rich | `txt/richardisanctovi00rich.txt` | intégral ; **[I]** | 6 |
| — | *Le De Trinitate de Richard de Saint-Victor* | 1939 | https://archive.org/details/trinitate1647307 | `txt/trinitate1647307.txt` | intégral ; **[I]** | 6 |
| **Clemente Brancasio OFM** | *De Deo trino et uno*, t. 2 « de respectivis sive de tribus personis… Germana Scoti mens » | Naples, 1640 | https://archive.org/details/bub_gb_o5kREpP_4mYC (aussi `bub_gb_v7KEzsuRNtUC`, `bub_gb_we3ccIeRQOgC`, `bub_gb_y2bzDWz8CPUC`) | `txt/bub_gb_o5kREpP_4mYC.txt` | intégral ; **[I]** ; scotiste, nouveau | 3, 4 |
| **Silvestro Mauro SJ** | *Quaestionum theologicarum de Deo trino et uno* l. II | Rome, 1676 | https://archive.org/details/bub_gb_KBQpHJf1KGQC | `txt/bub_gb_KBQpHJf1KGQC.txt` | intégral ; **[I]** ; nouveau | 2-6 |
| **Pietro Conti (de Comitibus) OSA** | *Tractatus de Sanctissima Trinitate*, t. 2 | Venise, 1680 | https://archive.org/details/bub_gb_783pk54iQUgC (aussi `bub_gb_aZBfUZaxwJIC`) | `txt/bub_gb_783pk54iQUgC.txt` | intégral ; **[I]** ; nouveau | 2-6 |
| V. Chignoli OP | *Praelectiones* | 1766 | https://archive.org/details/bub_gb_P0K6FV3uhwYC | — | intégral ; **[I]** | — |
| — | *Theologia quadripartita* Scoti | 1678 | (résultats IA, `ia/*.jsonl`) | — | **[I]** | 3 |
| Capreolus | *Defensiones*, éd. Paban-Pègues, t. 1-7 | 1900-08 | https://archive.org/details/defensionestheol01capr … 07capr | — | intégral, public (t. 1-2 déjà connus) | 3, 4 |
| Janssens | *Summa theologica*, t. 1-9 | — | (résultats IA) | — | intégral, public | — |
| *DTC* | t. 1-9 (1903-1927) | Letouzey | https://archive.org/details/dictionnairedet01vaca et suivants | — | public jusqu'au t. 9 ; restreint après (complet sur isidore) | 7, 9 |
| J.-B. Terrien SJ | *La grâce et la gloire* | 1900 | (IA) | — | intégral, public ; **[I]** | 7 |
| Scot | *Opera omnia* (Vivès) | 1891 | https://archive.org/details/joannisdunsscot00waddgoog (00-03) | — | intégral ; collation | 3 |
| Pétau | *Dogmata theologica* (Vivès) | 1864-68 | `dionysiipetaviio000Xjbth` | — | intégral ; collation (de Trin. VIII c.6) | 7 |
| Ruiz de Montoya | *De voluntate Dei* | 1630 | (IA) | — | **[I]** | 7 |
| Kleutgen | *Theologie der Vorzeit* | — | (BSB sur IA) | — | **[I]** | — |
| Garrigou-Lagrange | *De Deo trino et creatore* | 1951 | https://archive.org/details/dedeotrinoetcrea0000regi_g9d3_1 | — | public ; collation | 2-7 |
| Pesch | *Praelectiones*, t. 2 | 1914 | https://archive.org/details/dedeounosecundum0002chri_b0m9 | — | public ; collation | 2-7 |

Pour la collation des sources déjà citées, voici les **identifiants Calibre** sur isidore :
- 7435, 7437, 4812, 8952 : Jean de Saint-Thomas, Vivès, t. 4 ;
- **3832** : Léonine, t. 15, avec Ferrariensis sur la SCG IV (la collation de Ferrariensis restait « non
  collationné ») ;
- 3822 : Léonine, t. 4, avec Cajetan ;
- **4825, 4826, 4827** : Báñez, *Scholastica commentaria* t. 1 (1585), t. 2 (1614), t. 3 (1615), pour la pagination ;
- 4816-4823 : Billuart (1880) ;
- 4831-4847 : Salmanticenses (1870) ;
- 6209 : Scot, *In I Sent.* d.14-48 (1891) ;
- 9504, 9505 : Pierre Lombard (Quaracchi, 1916) ;
- 7668 : Pohle, *Lehrbuch* Bd 1 (1905) ;
- 3016 : Tanquerey, t. 2 ;
- 5656 : Pesch, vol. 2 ;
- 7419 : Suárez, DM 47 ;
- 2946 : Boèce (Loeb, 1918) ;
- 7162 : Athanase (Migne) ;
- 8363 : Grégoire de Nazianze (PG).

---

## 3. Passages relevés

### 3.1 Durand de Saint-Pourçain, *In I Sent.* d.33 q.1 (Lyon, 1563)

La question : « Utrum in divinis essentia et relatio differant aliquo modo realiter ».

Familles d'objections concernées : distinction réelle, simplicité, contradiction logique. Chapitres 1 et 3.

**Localisation** : `ARes19106`, pages IA n216-n219. Le titre courant est « Lib. I. Distinct. XXXIII ». La page n218 a
été relue **sur image**.

**Objection 2 (syllogisme expositoire)**, lue sur l'OCR :

> « Haec essentia est paternitas… ergo paternitas est filiatio »

C'est l'argument traité au ch. 1. Durand la range parmi les raisons de poser une différence non purement rationnelle.

**n. 23, sur image (n218)**. Graphie normalisée (s long → s, & conservé) :

> « QVANTVM ad tertium quod est principale quaesitum dicenda sunt tria. Primum est quòd differentia essentiae &
> relationis in diuinis non est purè & praecisè secundum rationem. Secundum est quòd non est dicendum simpliciter &
> absolutè quod differant realiter. Tertium est quòd necessarium est dicere quòd differant aliquo modo realiter saltem
> secundum quid & cum determinatione. »

Traduction :

> « Quant au troisième point, qui est la question principale, il faut dire trois choses. Premièrement, la différence de
> l'essence et de la relation en Dieu n'est pas purement et précisément de raison. Deuxièmement, il ne faut pas dire,
> simplement et absolument, qu'elles diffèrent réellement. Troisièmement, il est nécessaire de dire qu'elles diffèrent
> de quelque manière réellement, du moins sous un certain rapport et avec une détermination. »

**Preuve du premier point, sur image** :

> « …quia essentia diuina est in aliquo supposito formaliter in quo non est quaelibet relatio formaliter, verbi gratia in
> patre est essentia diuina formaliter in quo tamen non est filiatio eodem modo realiter, alioquin sicut pater
> formaliter est Deus per diuinam essentiam existentem in eo, sic pater esset formaliter filius per filiationem
> formaliter existentem in eo, & sic periret personalis distinctio inter patrem & filium quod est haeresis sabelliana. »

Traduction :

> « …parce que l'essence divine est formellement dans un suppôt où ne se trouve pas formellement n'importe quelle
> relation : par exemple, l'essence divine est formellement dans le Père, en qui pourtant la filiation n'est pas de la
> même manière réellement ; autrement, de même que le Père est formellement Dieu par l'essence divine qui existe en
> lui, ainsi le Père serait formellement Fils par la filiation formellement existante en lui, et ainsi périrait la
> distinction personnelle entre le Père et le Fils, ce qui est l'hérésie sabellienne. »

**Conclusion de la preuve, sur image** :

> « Sequitur ergo conclusio, scilicet quòd essentia & relatio in diuinis non differunt purè & praecisè secundum
> rationem. »

**n. 22, sur image**. Il fonde la théorie de la relation comme *modus essendi* :

> « …sicut omnes modi essendi, & tale non inhaeret, quia modus essendi per se innititur suo fundamento… »

**n. 15-19 et n. 26-29**, lus sur l'OCR :
- n. 15-19 : la relation comme « modus essendi » de l'essence.
- n. 26-29 : trois manières de sauver la différence « secundum quid » :
  - par l'identité non adéquate ;
  - par le « modus existentiae » de Damascène ;
  - par la voie de la différence formelle, rapportée à Scot (référence à vérifier).
- Durand y analyse lui-même l'identité inadéquate.

**Usage dans l'étude** : Durand est le témoin type de la position « moyenne », que les thomistes (Capreolus, Cajetan,
Jean de Saint-Thomas) réfutent au profit de la distinction de raison raisonnée (*virtualis*). Pègues le résume au
§ 3.4. Il est à rapprocher de la note du ch. 3 sur la distinction virtuelle.

Autre lieu repéré : Durand, I d.15 (missions), page n151 [I].

### 3.2 A. Froget, *De l'habitation du Saint-Esprit*

Passage : pp. 206-207, ch. « L'inhabitation divine commune aux trois personnes ».

Familles d'objections concernées : opérations/missions, attributs/appropriation. Chapitre 7.

**p. 207, sur image (`page/n230`)** :

> « …et l'École tout entière ajoute, par la bouche de ses plus grands Docteurs, qu'aucune union réelle de la Divinité
> avec les créatures ne saurait appartenir en propre à une personne divine sans être par le fait une union
> hypostatique. Car de deux choses l'une : ou l'union se fait directement avec l'essence commune, et dans ce cas elle
> appartient également aux trois personnes ; ou elle se fait dans ce qui est propre à l'une d'entre elles, dans son
> hypostase, et alors elle est hypostatique. Or, la doctrine catholique ne connaît, en fait, d'autre union hypostatique
> entre Dieu et la créature, que celle du Verbe avec l'humanité dans la personne de Jésus-Christ. »

**p. 206, notes, sur image (`page/n229`)** :
- note 1 :
  > « Omnia sunt unum, ubi non obviat relationis oppositio. » (Ex Conc. Florent. *Decretum pro Jacobitis*.)
- note 2, qui cite Pétau, *de Trin.* l. VIII c. VI n. 6 :
  > « Quod ex antiquorum… testimoniis sequi videtur, id est ejusmodi : Illam cum justorum animis conjunctionem Spiritus
  > Sancti…, communi quidem personis tribus convenire divinitati, sed quatenus in hypostasi, sive persona inest Spiritus
  > Sancti adeo, ut certa quaedam ratio sit, qua se Spiritus Sancti persona sanctorum justorumque mentibus applicat,
  > quae ceteris personis eodem modo non convenit. »

Traduction de la note 2 :

> « Ce qui semble suivre des témoignages des anciens est ceci : cette union du Saint-Esprit avec les âmes des justes
> convient à la divinité commune aux trois personnes, mais en tant qu'elle est dans l'hypostase, c'est-à-dire la
> personne du Saint-Esprit, de sorte qu'il y a une certaine raison par laquelle la personne du Saint-Esprit s'applique
> aux âmes des saints et des justes, raison qui ne convient pas de la même manière aux autres personnes. »

**p. 210, sur image (`page/n233`)** : le recours aux appropriations.

> « …soit à l'analogie qui existe entre les propriétés particulières de telle ou telle personne et les attributs
> essentiels qui lui sont appropriés. C'est ainsi que, pour faire connaître le Père, nous lui attribuons la puissance,
> l'éternité, l'unité… »

Autres lieux, en OCR :
- Froget cite S. Th. III q.3 a.4 ad 3, I q.43 a.5 ad 3, I q.39 a.7 et I Sent. d.15 q.2 a.1 ad 4.
- **Appendice « Exposition et réfutation de l'opinion de Petau », pp. 447-472** [I]. Selon la table analytique, il
  répond à trois arguments par l'appropriation (pp. 465-472).

**Usage dans l'étude** : c'est l'argument disjonctif type contre l'inhabitation « propre » au Saint-Esprit. Il répond à
l'objection « si l'inhabitation est commune, pourquoi l'Écriture l'attribue-t-elle à l'Esprit ? », et il est la clef du
ch. 7.

### 3.3 A. Gardeil, *La structure de l'âme et l'expérience mystique*, t. II

Passage : IIIe partie, Q. I « Comment se réalise l'habitation de Dieu dans les âmes justes ». Lecture sur l'OCR.

Plan de la question :
- art. I : les modes de présence (p. 7) ;
- art. II : Vasquez (présence d'immensité) ;
- art. III : Suárez (p. 31) ;
- art. IV : synthèse (p. 41).

pp. 41-46 :
- critique de l'argument de Suárez « par impossible », selon lequel la charité suffirait sans présence d'immensité ;
- appui sur Jean de Saint-Thomas, *Cursus theol.* I q.43 disp. 17 a.3 n. 7 et n. 18 ;
- **à relire sur image avant toute citation.**

Chapitre 7, opérations et missions.

### 3.4 Th. Pègues, *Commentaire français littéral*, t. 2, I q.28 a.2

Lecture sur l'OCR, autour des pp. 100-101. Selon la table, l'art. 2 commence p. 94 et l'art. 3 p. 101.

Familles d'objections : simplicité, relations subsistantes. Chapitres 3 et 4.

Synthèse de Pègues, après la réponse *ad 2* sur la perfection des termes relatifs :

> « Il y a en Dieu des relations réelles ; et ces relations, selon qu'elles impliquent un sujet en qui elles se
> trouvent, ne sont autres que l'essence divine elle-même : en Dieu, en effet, il n'y saurait rien avoir d'accidentel.
> La seule distinction qui soit, entre elles et l'essence divine, est une distinction de raison, fondée sur l'infinie
> plénitude de l'être divin, mais qui n'existe formellement que dans l'intelligence créée… »

Pègues renvoie à son propre travail : « l'idée de Dieu en nous et la Trinité des Personnes en Dieu », *Revue
thomiste*, novembre 1900 et janvier 1902. C'est une **piste nouvelle [A]**.

### 3.5 Henri de Gand, *Summa quaestionum ordinariarum* (1520)

Notice seulement, tirée de la table. L'OCR gothique est inutilisable : relever les citations **sur image**.

- **Art. LIII** (les personnes), q. « Utrum aliqua persona penitus absoluta seu suppositum absolutum habeat esse in
  divinis », fol. lxvii. Chapitre 4 : relations subsistantes contre personnes absolues.
- **Art. LIIII** (les émanations). Chapitre 5.
- **Art. LV** (les notions), fol. cvi-cx. Chapitres 4 et 5.
- **Art. LVI q.3** « Utrum proprietates sint constitutivae personarum », fol. 114. Chapitre 4.

---

## 4. Ce qui reste à obtenir

**Trouvé au cours de cette recherche (anciens [A]) :**
- Froget : public, [P] ;
- Diekamp, Bd 1 : public ; OCR Fraktur à refaire ou à lire sur image ;
- Henri de Gand, *Summa* : exemplaire public de 1520 ;
- Hervé II : sur isidore ITOPL, couche texte seulement.

**À lire en priorité (disponible) :**
1. *DTC* :
   - « Relations divines » (t. 13 B, isidore) ;
   - « Trinité » (t. 15 A/B, isidore) ;
   - « Missions divines » (t. 10 B, isidore) ;
   - « Appropriation » (t. 1 A, isidore ; public sur IA, t. 1).
2. Ciappi, *The Thomist* 17 (1954) 131-144 (isidore).
3. Krempel (Calibre 8936), pour le ch. 4.
4. Henri de Gand, a. 53 et a. 56 q.3 sur image.
5. Salmanticenses t. 3 (Tract. 6), Perrone, Hervé II, Pesch vol. 2 (isidore ITOPL) ; Pohle-Preuss vol. 2.
6. Mauro (1676), Conti (1680), Brancasio (1640) : repérer les disputes sur la distinction essence-relation et sur les
   relations subsistantes.
7. Collations :
   - Jean de Saint-Thomas (Calibre 7435) ;
   - Ferrariensis (Calibre 3832) ;
   - Báñez (Calibre 4825).
8. Froget, appendice sur Pétau, pp. 447-472.

**Restreint sur archive.org** (URL et statut seulement, aucun contournement) :
- Galtier, *De SS. Trinitate* 1953 (`bwb_P9-BTZ-055`) ;
- Hervé, *Manuale* (IA ; mais disponible sur isidore) ;
- Lercher ;
- Diekamp, *Theologiae dogmaticae manuale* (latin) ;
- *DTC* t. 10-15 (IA ; mais complet sur isidore).

**Introuvable sur isidore et sur IA :**
- Witasse, tomes sur la Trinité : IA n'a que les t. 3-7 (sacrements, Incarnation) ;
- Mastri, *In I Sent.* : le volume `bub_gb__8dbE8_cvjIC` ne contient que le l. III ;
- Molina, *Commentaria in I partem* ;
- Granado ;
- Alarcón ;
- Nazarius ;
- Thomassin, *Dogmata* ;
- Mazzella, *De Deo trino* ;
- Kleutgen, *Institutiones* ;
- Chambat ;
- Galtier 1928 ;
- Collet : le t. 1 de 1757 est de morale, pas sur la Trinité ;
- Penido, édition originale : IA n'a qu'une traduction portugaise ;
- Pègues, articles de la *Revue thomiste* 1900 et 1902.
