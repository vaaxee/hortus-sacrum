# Brief commun de rédaction

Tu rédiges un ou plusieurs chapitres de l'étude « La morale des relations conjugales devant ses objections ». Dossier : `reports/Étude Morale conjugale/`.

## À lire avant d'écrire, dans cet ordre

1. `CHARTE.md` (décisions de l'utilisateur, plan, probité, verdicts, forme, vocabulaire).
2. `PEDAGOGIE.md` (leçon en cinq temps), `COMMENTAIRE.md` (glose de chaque texte cité), `STYLE_BOSSUET.md` (prose).
3. `LEXIQUE_REF.md` (définitions et fiches d'auteurs : les reprendre telles quelles, en une ou deux phrases à la première apparition dans le chapitre).
4. Le modèle concret : `reports/Étude Trinité/parties/ch1.md` (au moins les 120 premières lignes et la section « Jugement »), pour le ton, la densité, la forme des citations, des notes et du bloc BIBLIO final.
5. Les notes de recherche `research_notes/Morale conjugale corpus scolastique 1/` utiles à tes chapitres (liste ci-dessous) : tu n'utilises QUE ce qu'elles attestent.

## Décisions de l'orchestrateur (20 décembre 2026)

- **Guérard des Lauriers.** Avant 1958, un seul texte touche le sujet : *Dimensions de la foi* (1952), t. I, pp. 568-580, sur la virginité (note 13). On l'emploie aux ch. 10 et 12. Les deux textes postérieurs (1970, 1986) relevés par la note 13 ne sont pas cités : la règle « rien après 1958 » les exclut ; le ch. 12 signale seulement leur existence et leur exclusion.
- **Merkelbach.** On cite les *Quaestiones de castitate et luxuria* (1936) et *de embryologia et de sterilisatione* (1937) ; la *Summa* posthume de 1962 est hors bornes (on peut dire en note que ses éditeurs ont modifié la position sur l'*amplexus reservatus*, sans la citer comme Merkelbach).
- **Noldin.** L'édition lue est Noldin-Schmitt-Heinzel, 1958 (approbations 1955-1956) : on la cite « Noldin-Heinzel », en signalant l'édition.
- **Coquilles signalées par les notes** (« 16 iun. 1889 » chez Merkelbach pour 1880 ; « 20 octobre 1951 » dans l'AAS 50) : on cite tel quel et on signale en note.
- **Le *Supplementum*** n'a pas été lu en latin : on cite saint Thomas d'après le *Scriptum super Sententiis* IV (lu), en donnant en note la correspondance avec le *Supplementum* comme « correspondance à vérifier ».
- **Le texte d'Augustin sur Onan** est *De adulterinis coniugiis* II, 12, 12 (note 03), non *Contra Faustum* XXII, 30.
- **moralsofthechurch.com** : voir la CHARTE (l'anglais du site n'est jamais présenté comme l'original).
- Les notes de recherche disent « non collationné », « OCR » : ces mentions passent dans le statut des références.

## Forme exigée (rappel)

- `# Chapitre N — Titre` ; sections `## N.1 …` ; sous-sections `### N.1.1 …`.
- Chaque objection : une section ou sous-section, en cinq temps marqués en gras en tête de paragraphe : **L'objection en clair.** **Les notions.** **Le contexte.** **Les réponses.** **Le bilan.** Le bilan finit par un verdict en italique (*résout*, *résout au sens probable*, *contourne*, *déplace*, *difficulté résiduelle*) et sa raison ; quand le critère qui sépare *résout* de *contourne* est appliqué, le dire « (application de l'étude) ».
- Une section finale « ## N.x Confrontation et jugement » qui reprend les verdicts du chapitre dans un petit tableau Markdown (objection | adversaires | réponse décisive | verdict).
- Citations : original d'abord, traduction ensuite, **à chaque fois**. Bloc :
  `> *Texte latin…*` / `>` / `> « Traduction… » — Auteur, *Œuvre*, lieu, éd., p. [statut] (Annexe, T-N.k).`
  En ligne : « original » (« traduction »).
- Notes `[^cN-k]` ; à la fin du chapitre, les définitions de notes, puis un bloc `<!-- BIBLIO: … -->` listant une ligne par ouvrage cité : Auteur, *Titre*, lieu, éd. — URL — [statut], remarques.
- **Pièces de l'annexe.** Pour chaque texte décisif cité en abrégé dans le corps et dont le texte intégral (plus long) est dans les notes, réserve un numéro T-N.k (N = ton chapitre, k = 1, 2, 3…) et écris, dans un fichier à part `parties/_pieces_chN.md`, une ligne par pièce : `T-N.k | Auteur, Œuvre, lieu exact | note de recherche et section où se trouve le texte | longueur à reproduire (du … au …)`. L'agent de l'annexe s'en servira ; ne rédige pas l'annexe toi-même.
- Schémas disponibles (balise seule sur sa ligne, à l'endroit voulu) : `[[SCHEMA:fins]]`, `[[SCHEMA:sources_moralite]]`, `[[SCHEMA:cooperation]]`, `[[SCHEMA:continence]]`, `[[SCHEMA:pratique]]`, `[[SCHEMA:objections]]`, `[[SCHEMA:ecoles]]`. Chaque balise une seule fois dans toute l'étude, au chapitre qui lui convient (fins : ch. 1 ; sources_moralite : ch. 0 ; cooperation : ch. 5 ; continence : ch. 7 ; pratique : ch. 9 ; objections et ecoles : ch. 13 et ch. 0).
- Longueur : 15 000 à 25 000 mots par chapitre d'objections (ch. 9 et 12 : sans plafond, ch. 0 : 12 000 à 20 000). Pas de délayage : chaque phrase apprend quelque chose.
- Registre : sobre, technique, chaste (CHARTE, décision 7 ; STYLE_BOSSUET § 6).

## Interdits

- Aucune citation qui ne soit dans les notes ; aucune thèse prêtée à un auteur que les notes ne montrent pas dans son texte.
- Rien d'après 1958. Pas de nouvelle théologie. Pas d'histoire pour elle-même, pas d'œcuménisme.
- Ne modifie aucun fichier hors de tes chapitres et de ton `_pieces_chN.md`. Pas de git.

## Ta réponse finale

Un résumé court : fichiers écrits, nombre de mots, nombre de sections d'objections et leurs verdicts, pièces T réservées, et ce qui reste à vérifier (références incertaines, faits biographiques non sourcés).
