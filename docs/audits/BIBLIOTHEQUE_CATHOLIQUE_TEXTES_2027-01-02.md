# Textes recopiés des livres de la Bibliothèque catholique (2 janvier 2027)

Décision de l'utilisateur du 2 janvier 2027 : prendre ces livres « tout, doucement, dans cet ordre », et mettre au calendrier les
neuvaines « qui peuvent être pertinemment ajoutées ». Ce document couvre l'étape 1, les prières. Relevé du site :
`BIBLIOTHEQUE_CATHOLIQUE_2027-01-01.md`.

## Ce qui est entré (30 pièces)

| Livre | Pièces | Approbation vue |
|---|---|---|
| *Maximes spirituelles de saint Vincent de Paul*, Paris, veuve Nyon, 1808, p. 159-257 | neuvaine, litanies (latin et français), prière pour l'humilité (`vincent1808:*`, 3) | aucune |
| R. P. Huguet, *Neuvaine à saint Joseph*, Paris, V. Palmé, 1863, p. 5-70 | neuvaine, prières de chaque jour, salutation (`huguet1863:*`, 3) | aucune |
| Chanoine A. Weber, *De Gethsemani au Golgotha*, 7e éd., Paris-Lille, Lefort, s. d., p. 331-371 | trois chemins de la croix : repentir, pénitence, réparation (`weber1898:*`, 3) | imprimatur de Verdun, 24 février 1898 ; lettre de l'évêque, 26 octobre 1882 |
| Mgr de Ségur, *Prie-Dieu pour l'adoration du saint Sacrement*, 6e éd., Paris, Douniol, 1863, p. 5-101 | 21 exercices (`segur1863:*`) | aucune |

Méthode : chaque page lue sur l'image et comparée à deux lectures indépendantes (couche texte du PDF, Tesseract), puis seconde
comparaison mot à mot et écarts revus. Textes et script : `engine/recueils/bibliotheque_catholique/textes/`.

## Au calendrier

- **Saint Vincent de Paul**, `prog:neuvaine-saint-vincent-de-paul`, du 10 au 18 juillet, avant sa fête du 19. Le livre la donne pour
  se préparer à cette fête. Le texte du jour est ouvert, la prière pour l'humilité repliée (choix de l'app : le livre ne la
  fixe à aucun jour). Ses litanies restent dans Prières : le livre ne les prescrit aucun jour, et l'app n'a qu'une litanie par jour.
- **Saint Joseph**, `prog:neuvaine-saint-joseph-janvier`, du 14 au 22 janvier. Le livre nomme trois fêtes : le 23 janvier (Mariage de la
  sainte Vierge avec saint Joseph), le 19 mars et le Patronage. Mars a déjà deux neuvaines en alternance et un triduum, le Patronage a son
  triduum ; janvier n'avait rien ces jours-là. Le Mariage de la sainte Vierge n'est pas au calendrier romain général de 1954 : le
  « pourquoi » renvoie au livre, non au calendrier. Ses litanies de saint Joseph y sont chaque jour, parce que le livre les prescrit après
  la méditation : ces neuf jours, elles s'ajoutent à la litanie du chapelet.

Les deux se règlent dans « Les neuvaines et les fêtes » et restent facultatives.

**Jours communs.** La neuvaine de saint Vincent touche celle de sainte Anne les 17 et 18 juillet, et celle des saints Auxiliaires
(sainte Marguerite, courte) du 11 au 18. Celle de janvier ne touche aucune autre neuvaine.

**Sans médaille propre** : la liste des couronnes est une décision à part (`COURONNES_2027-01.md`).

## Écarté

- Chemins de la croix de Weber : dans Prières seulement. L'app a déjà son chemin de croix.
- Prie-Dieu de Ségur : dans Prières seulement. Les trois prières de la fin du livre ne sont pas de lui (« O Jesu vivens in Maria »,
  *Miserere*, « O bon et très-doux Jésus ») et ne sont pas reprises.
- Indulgences imprimées : non comptées. Huguet, p. 12 : 300 et 100 jours ; seul l'*Enchiridion* de 1952 fait foi.

## À examiner

- **Huguet** rapporte des promesses fortes et des révélations privées : neuvaine « moyen presque infaillible » (p. 6), rien demandé « sans
  l'obtenir infailliblement » (p. 33), privilèges d'après Marie d'Agreda (p. 34), assomption de saint Joseph (p. 27), un récit
  de grâce par jour. Une « Prière efficace » y est dite approuvée par Pie VII le 23 septembre 1802 (p. 70), non vérifié.
- **Litanies** de saint Vincent et de saint Joseph (Huguet) : propres à ces livres, sans approbation indiquée ; prière privée.

## Fautes des livres

Décision de l'utilisateur, 2 janvier 2027, rapportée par la session qui dirige le projet : les fautes évidentes (accents, lettres,
points, guillemets) sont corrigées sans être soumises. 44 le sont, avant toute livraison (pas de `revision`). La forme imprimée et la
page sont dans `engine/recueils/bibliotheque_catholique/textes/coquilles.tsv` (appliquée par `corriger.py`), dans `note_interne` et dans
les fichiers `.md`. Les lettres et points non venus à l'impression, d'abord entre crochets, sont dans la même table.

**Cas douteux, laissés tels quels** (page : ce qui est imprimé, ce qui était peut-être voulu) :

- Huguet, 1863 : 46 « au plus haut degré
  que toutes les autres » ; 58 « du salut des hommes dont Jésus fut dévoré pour le salut des hommes » ; 60 « et si sa demande doit »
  (« et » de trop).
- Weber : 343 « Luc, XXIII, 45 » (référence à vérifier).
- Ségur, 1863 : 42 « La méditation et la récitation … offre » (offrent) ; 48, phrase sans verbe principal (« L'esprit de sagesse… »).

Quatre autres, d'abord douteux, sont corrigés ensuite (`revision` 2), à la demande de la session qui dirige le projet : « quelqu'atteintes » (quelques
atteintes), « d'un chœurs des Anges » (d'un des chœurs), « Etoile du chrétiens » (des chrétiens) et la citation de M. Olier, fermée après
« saint Epoux » comme dans l'*Année miséricordieuse de saint Joseph* du même auteur.

Orthographe du temps, gardée : « parceque », « evangelisandum ».

## Deux listes de tests touchées

- `engine/recueils/relecture/bibliotheque/formes.json` : nouvelle clé `a_soumettre`, formes vues sur l'image et gardées tant que l'utilisateur n'a
  pas tranché ; vide depuis que « honheur » est corrigé.
- Langues (`langues.test.ts`) : cinq pièces de plus dans la liste « français d'abord, latin sous le bouton » (règle générale du 31 décembre).
  Cinq ont du latin que le livre ne met pas en regard d'un français : il reste visible, comme le veut la même règle (Ségur : passion, *Veni
  Creator*, conclusion ; saint Vincent : litanies latines, suivies des françaises, et oraison latine du neuvième jour).

## Rosaire de Mgr Gay (2 janvier 2027)

Un passage court pour chacun des quinze mystères, choisi dans les *Entretiens* (1887, 2 tomes) et recopié sur l'image. Pages dans
`pieces.json`. Seule coupure dans une phrase : l'Agonie, t. I, p. 375, signe « […] ». Titres des mystères : de l'app. Appels de notes non repris.
Aucune faute évidente dans ces passages. Les joyeux servent les lundis de l'Avent, si « Méditer selon le temps et le jour » est allumé :
`docs/conception/CHAPELET_DU_JOUR_2026-12-31.md`.
