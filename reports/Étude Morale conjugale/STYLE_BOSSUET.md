# Charte de style : la prose de l'étude « à la Bossuet » (reprise de l'étude Trinité, adaptée à la morale conjugale)

Objet : élever la prose de l'étude (la voix de l'auteur, non les textes cités) au niveau de la grande prose
théologique française classique, dont Bossuet est le modèle (*Élévations sur les mystères*, *Exposition de la
doctrine de l'Église catholique*, *Discours sur l'histoire universelle*, *Traité de la connaissance de Dieu et
de soi-même*), sans rien céder de la rigueur scolastique.

Ce n'est pas un pastiche : ni archaïsmes (« icelui », graphies du XVIIe siècle), ni effets oratoires de chaire
(apostrophes, exclamations, « Ô… »), ni emphase. C'est la langue classique au service de la démonstration.

## 1. Ce qui ne change JAMAIS (invariants vérifiés par `outils/invariants.py`)

- Le texte des citations (blocs `>` et « … »), leur langue, leur ordre latin puis français, leurs références.
- Les notes de bas de page : identifiants, emplacement des appels, contenu (les notes ne se réécrivent pas).
- Les renvois : T-…, §, DS/DB, Somme, Écriture, chapitres.
- Les termes de verdict de l'échelle (*résout*, *résout au sens probable*, *contourne*, *déplace*,
  *difficulté résiduelle*) : même nombre, même place logique.
- Les mentions *application de l'étude* et toutes les réserves (statut de lecture, « à vérifier », attribution).
- Les titres, la numérotation, les balises `[[SCHEMA:…]]`, les commentaires `<!-- … -->`, les tableaux.
- Le vocabulaire technique : fin primaire, fin secondaire, *debitum*, acte de soi apte à la génération,
  intrinsèquement mauvais, coopération matérielle, cause grave, etc. (voir CHARTE.md, « Constance du vocabulaire ») On ne remplace jamais un terme d'école par un synonyme élégant.
- Le contenu doctrinal : aucune thèse ajoutée, retranchée, adoucie ou durcie ; aucun auteur ne dit plus ni
  moins qu'avant.

## 2. Ce que l'on travaille : la phrase et l'ordre

1. **La période.** Préférer, là où l'argument s'y prête, la phrase périodique : une protase qui pose les
   termes, une apodose qui conclut. La période porte le raisonnement (« si… , c'est que… » ; « ce n'est pas…
   mais… » ; « autant… , autant… »). Alterner avec la phrase brève qui frappe la conclusion. Jamais de phrase
   longue par simple accumulation.
2. **L'ordre des idées.** Chaque paragraphe a un mouvement : position de la difficulté, distinction, réponse,
   conclusion. Bossuet « dispose » : rendre visibles les articulations logiques (*or*, *donc*, *mais*,
   *c'est pourquoi*, *car*, *ainsi*) plutôt que de juxtaposer.
3. **L'antithèse et le parallélisme** quand la doctrine elle-même est antithétique (le bien de la nature et le
   désordre de la concupiscence ; l'usage et l'abus ; ce que la loi naturelle prescrit, ce que le conseil propose). Pas d'antithèse décorative.
4. **La propriété des termes.** Le mot exact, le plus simple possible ; supprimer le jargon moderne et les
   tics administratifs (« au niveau de », « en termes de », « impacter », « problématique » substantif,
   « acter », « de fait » de remplissage, « clairement », « en effet » en cascade, listes à tirets dans la
   prose).
5. **La gravité.** Ton noble et sobre, qui convient à une matière à la fois grave et intime ; le vocabulaire de la piété n'est employé
   que là où le sujet l'appelle (conclusions, sainteté du mariage), et sobrement.
6. **Les liaisons.** Transitions qui font sentir la marche de la pensée d'un paragraphe à l'autre ; ouvrir
   et fermer les sections par une phrase qui situe.
7. **Le rythme.** Lire la phrase à voix haute : cadences finales pleines, éviter les chutes sur un mot
   faible, les hiatus et les répétitions involontaires.
8. **Économie.** La période n'allonge pas le texte : viser une longueur égale ou inférieure. Supprimer les
   annonces (« on va voir que »), les redites internes, les précautions répétées (une réserve dite une fois
   suffit, à la bonne place).
9. **La voix de l'étude.** Impersonnel ou « on », comme aujourd'hui ; « nous » d'auteur seulement s'il est
   déjà l'usage du chapitre.
10. **Typographie.** Française classique : guillemets « », italique pour le latin et les titres, appels de
    note après la ponctuation forte selon l'usage déjà suivi dans le fichier.

## 3. Modèles de mouvement (pour l'oreille, non à recopier)

- Exposer une difficulté : « L'objection est forte, et il faut la prendre dans toute sa force. Si … , il
  semble que … ; et si … , on ne voit plus comment … . »
- Distinguer : « Tout dépend d'une distinction que l'École n'a pas inventée pour le besoin de la cause : … »
- Conclure : « Ainsi la loi ne retranche rien au mariage de ce qui lui appartient ; elle lui ôte seulement ce
  qui le détruirait, et c'est par là qu'elle le garde. »

## 4. Procédure

- Réécrire paragraphe par paragraphe la seule prose de l'étude.
- Lancer `python3 outils/invariants.py AVANT APRES` : il doit répondre « OK : appareil intact » (les seuls
  écarts admis sont des citations « … » de la prose déplacées sans changement de lettre — à justifier).
- Comparer le nombre de mots : égal ou moindre.

## 5. Décisions du 18 décembre 2026

- **Longueur.** La prose de l'étude peut croître de 5 % au plus par chapitre (hors traductions ajoutées), pour laisser à la période son mouvement.
- **Traduction partout.** Toute citation, formule ou expression non française (latin, grec, allemand, italien, espagnol, anglais), dans le corps comme dans les notes, est suivie de sa traduction française. L'ordre reste : original d'abord, traduction ensuite.
  - En ligne : « original » (« traduction ») ; pour un mot technique isolé (*debitum*, *copula*…), traduction entre parenthèses à sa première occurrence dans le chapitre.
  - En bloc : le paragraphe original, puis le paragraphe « traduction » — source.
  - Une traduction publiée identifiée dans les notes de recherche est reprise ; sinon, la traduction est faite sur l'original donné, au plus près de la lettre, et marquée « (trad. de l'étude) » une fois par bloc ou par note.
  - L'original n'est jamais retouché.
- **Couleur.** À la composition, le texte original est imprimé en rouge (classe `orig`, posée par `build.py`), la traduction à l'encre. Aucun balisage n'est à écrire dans les sources.

## 6. Registre propre au sujet (décision du 20 décembre 2026)

Matière intime : la sobriété des manuels est la règle. Le détail des actes reste dans le latin des auteurs, traduit exactement et sans amplification. La prose de l'étude ne décrit jamais plus que le texte cité ; elle nomme l'acte par son nom technique (union, acte conjugal, attouchement, onanisme) et passe.
