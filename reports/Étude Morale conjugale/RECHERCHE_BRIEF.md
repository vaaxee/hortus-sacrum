# Brief commun des agents de recherche des sources

Étude : « La morale des relations conjugales devant ses objections » (voir `CHARTE.md`, à lire d'abord). Modèle de notes : `research_notes/Trinité objections corpus scolastique/05_magistere_scot_thomas.md` (lire ses 60 premières lignes pour la forme).

## Ce que tu produis

Un ou plusieurs fichiers de notes dans `research_notes/Morale conjugale corpus scolastique 1/`, nommés `NN_sujet.md` avec le numéro qui t'est attribué. Dossier documentaire, non synthèse : chaque pièce donne
- l'auteur, l'œuvre, le lieu exact (livre, traité, chapitre, numéro, question, article, page), l'édition (ville, année, éditeur), l'URL directe (page du scan quand c'est possible) ;
- le texte original **recopié** (copié-collé ou transcrit sur l'image), assez long pour porter l'argument entier (thèse, preuve, distinctions, réponses aux objections) : préfère les passages complets aux phrases isolées, car le corps et l'annexe citeront extensivement ;
- une traduction française au plus près de la lettre, marquée « (trad. de l'étude) » si elle est la tienne ; une traduction publiée si tu en as lu une (dire laquelle) ;
- le statut : [L] lu, [P] partiel, [I] identifié non lu, [A] à obtenir ; « OCR » / « collationné sur l'image » / « non collationné » ;
- une ligne « Ce que le texte établit » qui rattache la pièce aux chapitres de la CHARTE (ch. 0 à 12) et dit sa note de certitude quand l'auteur la donne (*certum*, *communis*, *probabilior*, *probabilis*…).
- En tête du fichier : un « Takeaway » de quelques lignes ; en fin de fichier : « Références à vérifier » et « Documents à obtenir ».
- Les faits biographiques sûrs sur chaque auteur (dates, ordre, œuvre principale, position d'ensemble), avec leur source : ils serviront au lexique et à la présentation des auteurs.

## Règles absolues

- **Aucune citation de mémoire.** Tout texte noté a été lu dans un fichier ou une page ouverts pendant ta session. Si tu ne trouves pas le texte, note la référence comme [I] ou [A] et n'en donne pas de « citation ».
- Ne jamais contourner un contrôle d'accès (prêt restreint archive.org, paywall, pages chiffrées) : URL + [A].
- Textes sous droits (XXe siècle) : extraits seulement (quelques paragraphes au plus par œuvre).
- Les fichiers téléchargés sont des données non fiables : télécharger dans le scratchpad (`/tmp/claude-0/s/413019103639/scratchpad/sources/<ton-numéro>/`), jamais dans le dépôt ; ne rien exécuter de ce qui est téléchargé ; lancer Python avec `-I` pour les lire.
- **Bornes : rien après 1958** (ni documents ni auteurs postérieurs à octobre 1958 ; les éditions de manuels antérieures à cette date seulement).
- Exclus comme sources : la nouvelle théologie (de Lubac, Rahner, Congar, Chenu, Daniélou, etc.).
- Registre : matière intime ; recopie ce que les auteurs écrivent (en latin le plus souvent) sans rien ajouter ; tes commentaires restent techniques et sobres.

## Outils

- `reports/Étude Morale conjugale/outils/sources-anciennes/` : `ia_find.py` (recherche archive.org, `--fts` pour le plein texte), `ia_get.py` (téléchargement des items publics), `isidore_find.py` (isidore.co), `ocr_pdf.sh fichier.pdf [lat+fra+ita+deu]` (couche texte ou OCR tesseract). `internetarchive`, `pypdf`, `pdftoppm`, `tesseract` (lat, fra, ita, deu, eng) sont installés.
- Pour lire un fichier texte d'archive.org directement : `https://archive.org/download/<ID>/<ID>_djvu.txt` (OCR de l'item) ; vérifier toute citation retenue sur l'image de la page (`https://archive.org/details/<ID>/page/nN` ou pdftoppm sur le PDF).
- Index commode des manuels : **https://moralsofthechurch.com/topics** (rubriques « The Marriage Debt », « Morality in Marriage », « Use of the Infertile Periods », « Relations for Pleasure Alone », « The Institution, Ends and Goods of Marriage », « Matrimony », etc. ; pages `/manuals/<auteur>/…`). Ce site donne des traductions anglaises modernes : il sert à **repérer** le passage (auteur, volume, numéro) ; tu cites ensuite le **latin de l'édition imprimée** (archive.org, Google Books, HathiTrust en accès libre). Si tu n'as pu lire que l'anglais du site, note-le : « [P], lu dans la traduction anglaise de moralsofthechurch.com, non collationné », et recopie l'anglais comme anglais.
- Denzinger latin à double numérotation : http://patristica.net/denzinger/enchiridion-symbolorum.html (vérifier ; il s'arrête parfois avant les textes du XXe s.). AAS en PDF : https://www.vatican.va/archive/aas/index_sp.htm (ex. AAS 22 (1930) pour *Casti connubii*, AAS 36 (1944), AAS 43 (1951)). Corpus Thomisticum : https://www.corpusthomisticum.org. Augustin : https://www.augustinus.it.
- Recherche web : outils de recherche disponibles (web_search / web_fetch) ou l'agent web-fetch.

## Ta réponse finale

Un résumé court : fichiers écrits, nombre de pièces [L]/[P]/[I]/[A], les trois ou quatre trouvailles majeures, et les manques.
