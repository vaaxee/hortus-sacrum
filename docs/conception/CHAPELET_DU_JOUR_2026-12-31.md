# Chapelet de chaque jour : le temps donne le ton, le jour ajoute une touche

**Plan du 31 décembre 2026, accepté par l'utilisateur ; codé le 1er janvier 2027 (voir « Réalisé », en bas).**

## Demande et décisions

Les mystères du jour ne changent pas. Le fruit et la méditation de chaque dizaine changent selon le temps liturgique, le mois et le jour.
Principe décidé : **le temps donne le ton, le jour ajoute une touche** (un vendredi de l'octave de Noël : l'Enfant Jésus déjà offert pour la Passion).

Réponses de l'utilisateur :

1. L'offrande de Montfort **cède la place** quand le livre du jour a la sienne (1 B : Palatin, 73 jours). Les jours sans livre propre prennent
   ***La Rose mystique effeuillée***, 1862 (2 B : 112 jours). Là où ce document dit « ordinaire », c'est elle.
2. **Un seul livre** pour les cinq dizaines d'un même chapelet.
3. Si aucun livre du Rosaire ne convient : un passage ancien sur le même sujet, mot pour mot, et l'app dit qu'il n'a pas été écrit pour le chapelet.
4. **Une ou deux phrases** visibles par dizaine, le reste replié.

Contrainte trouvée dans Palatin 1884 : « On ne peut pas substituer à la méditation de ces 15 mystères des considérations sur d'autres sujets pieux
(Décision de la S. C. des Ind.) ». Tout passage retenu médite donc **le mystère lui-même**.

## La règle : quel livre, quel jour

Quatre étages, du plus fort au plus faible : temps fort, touche propre du jour (mardi, jeudi), mois, vendredi, sinon la *Rose mystique effeuillée*.

| Temps | Joyeux (lun., jeu.) | Douloureux (mar., ven.) | Glorieux (mer., sam., dim.) |
|---|---|---|---|
| Avent | lun. Mgr Gay (depuis le 2 janv. 2027) ; jeu. Eucharistie | mar. Sainte Face ; ven. comme le reste de l'année | ordinaire |
| 25 déc. – 13 janv. | lun. Guéranger t. 1-3 ; jeu. Eucharistie | S. Alphonse : l'Enfant déjà offert | ordinaire |
| Carême et Passion | lun. Précieux Sang ; jeu. Eucharistie | mar. Sainte Face ; ven. Guéranger t. 6 | Précieux Sang |
| Temps pascal | lun. ordinaire ; jeu. Eucharistie | Guéranger t. 7-9 : les plaies glorieuses | Guéranger t. 7-13 |
| Juin | lun. Sacré-Cœur ; jeu. Eucharistie | mar. Sainte Face ; ven. Sacré-Cœur | Sacré-Cœur |
| Juillet | lun. Précieux Sang ; jeu. Eucharistie | mar. Sainte Face ; ven. Précieux Sang | Précieux Sang |
| Novembre (avant l'Avent) | lun. ordinaire ; jeu. Eucharistie | mar. Sainte Face ; ven. comme le reste de l'année | Jour des Morts |
| Reste de l'année | lun. ordinaire ; jeu. Eucharistie | mar. Sainte Face ; ven. Liguori 1841 (Passion), 1er ven. Sacré-Cœur | ordinaire |

Couverture calculée sur `data/calendar/2026-2027.json` (364 jours) : 256 jours ont un livre propre, 108 prennent la *Rose mystique*.
Eucharistie 52, Précieux Sang 46, Sainte Face 41, Sacré-Cœur 27, Guéranger pascal glorieux 24, Liguori 20, plaies glorieuses 16, Jour des Morts 11,
S. Alphonse 6, Guéranger Passion 6, Mgr Gay 4, Guéranger Noël 3.

## Sources

| Livre | Mystères | Emploi | État |
|---|---|---|---|
| Palatin, *Le Saint Rosaire médité et récité en l'honneur du Précieux-Sang, du Sacré-Cœur et de la S. Face*, Montréal, Beauchemin & Valois, 1884, imprimatur de l'archevêque de Montréal ; archive.org `cihm_04755` | 15, trois séries, et une offrande propre par dizaine | Précieux Sang, Sacré-Cœur | **lu sur l'image**, les 15 ; quelques lettres coupées au bord de l'offrande du 5e douloureux |
| Lalieu, *Mois du Rosaire. Le Rosaire médité*, Desclée, De Brouwer, 1894, approuvé par l'autorité ecclésiastique ; archive.org `lerosairemedited0000lali` ; « Le Rosaire de Léon XIII médité devant l'Eucharistie », p. 382-396 | 15 | jeudi | **lu sur l'image**, les 15 |
| Même livre, « Jour des Morts », p. 346-355 | 5 glorieux | novembre | **lu sur l'image**, les 5 |
| Janvier, *Manuel de la Sainte-Face*, Tours, 1895, p. 239-243 (`janvier:rosaire-sainte-face`) | 15 | mardi | déjà dans l'app |
| Liguori, *Livre de prières*, Gaume, 1841, p. 223-232 (`liguori1841:quinze-mysteres-rosaire`) | 15 | vendredi | déjà dans l'app |
| S. Alphonse, *Le divin Sauveur*, trad. Tournois, 1897, p. 56-82 (`liguori:meditations-neuvaine-noel`) | 5 douloureux | Noël | déjà dans l'app ; non écrit pour le chapelet |
| Guéranger, *L'Année liturgique* | joyeux de Noël ; douloureux de Carême et de Pâques ; glorieux de Pâques | temps forts | vingt passages **lus sur l'image** ; non écrit pour le chapelet |
| *Petit manuel du Rosaire-Vivant*, Montréal, 1841, p. 19-33 | 15 | réglage éteint | déjà dans l'app |
| P. Marie-Augustin, *Rose mystique effeuillée*, 2e éd., Lyon, Bauchu, 1862 ; `bub_gb_QxISzH--5coC`, p. 16-58 | 15, fruit nommé | les jours sans livre propre (choix 2 B) | **lu deux fois sur l'image** |
| *Précieux Sang* 1890 (`precieuxsang1890:…`), Montréal | 15 | réserve de juillet | déjà dans l'app |
| *Méthode facile*, Montréal, Palatin, 1884 (`cihm_60858`) ; *Messe avec le Rosaire*, Montréal, 1891 (`cihm_46422`) | 15 | non retenus : Communion, confession, Messe | à relire |

Pour le 5e douloureux, les fruits diffèrent bien : « l'Amour de Jésus et de Marie » (Rosaire-Vivant) ; « la mort à nous-même et la douceur envers nos
ennemis » (Palatin) ; « en mourant à moi-même », devant le sacrifice de l'autel (Lalieu, p. 391).

Manques : `A_FOURNIR.md`, « Chapelet de chaque jour ».

## Dans l'app

- **Rien n'est ajouté à l'accueil.** Un réglage sur la page du chapelet, « Méditer selon le temps et le jour », **éteint au départ**. Éteint : rien ne change.
- Allumé : le texte du jour se lit **avant** la dizaine (Janvier : « on lit avant la dizaine le texte du mystère ») ; il **remplace** le fruit sous le titre
  et la prière du Rosaire-Vivant. Pas de deuxième texte. Durée : moins d'une minute de plus par chapelet (estimation).
- Version A : l'offrande de Montfort reste. Version B : elle cède quand le livre a la sienne (Palatin seul : 73 jours sur 364).
- Aucun moteur nouveau : des sections d'insertion avec `quand` (temps, mois, jours), des extraits de textes déclarés une fois, une condition
  `reponses` pour le réglage. `journee()` reste déterministe.

## Lots, après l'accord et après les missions 4 et 19

1. Transcrire Palatin et Lalieu (`sources.json`, `SOURCES_UTILISEES.md`), essais mot pour mot.
2. Le réglage et les livres écrits pour le Rosaire (Sainte Face, Eucharistie, Précieux Sang, Sacré-Cœur, Liguori, Jour des Morts).
3. Les temps forts : S. Alphonse et Guéranger, relus sur l'image, avec la mention « non écrit pour le chapelet ».

Essais : un seul livre par chapelet chaque jour de l'année ; unicité (la neuvaine de Noël de S. Alphonse se lit déjà du 16 au 24 décembre, hors de la période
retenue) ; réglage éteint = page identique à celle d'aujourd'hui.

## Réalisé (1er janvier 2027)

- **Réglage** : réponse `chapelet-selon-le-temps` = `oui` (`reponses.ts`), case « Méditer selon le temps et le jour » sur la page du chapelet,
  éteinte au départ, valable du jour où on l'allume, effacée quand on l'éteint. La case ne se montre pas sur un jour passé.
- **Programme** : `prog:meditations-du-chapelet`, 17 insertions au point `fin-dizaine` (`repartir`), une seule vraie chaque jour ; `prog:fruits-des-mysteres`
  cède quand la réponse est `oui`. Aucun moteur nouveau.
- **Un champ déclaratif nouveau**, `meditation` sur une section (`types.ts`) : le livre à montrer, `offrande` (le premier paragraphe remplace l'offrande de
  Montfort), `hors_chapelet` (mention « Texte ancien non écrit pour le chapelet. »). `journee()` le transmet, la page le lit.
- **Page et grain à grain** : `meditationDe` et `debutDe` (`chapelet.ts`) coupent le texte sans le réécrire ; `MeditationDuMystere.svelte` montre une ou deux
  phrases, le reste sous « Lire tout le texte ». Un livre qui nomme le fruit (Rose mystique) ouvre par lui et sa prière.
- **« Voir » d'autres mystères** : la page d'un autre jour prend les réponses du jour prié, non celles du jour montré (`vivant.svelte.ts`).
- **Essais** : `meditations.test.ts` (un seul livre chaque jour de toutes les années calculées, compte de 2026-2027 égal au plan, mot pour mot, 73 offrandes,
  réglage éteint = journée identique), et les gardes existantes avec ce réglage allumé (unicité, « Pourquoi », matrice, réponses).
- *Rose mystique*, 4e joyeux, 2e considération (p. 25) : d'abord laissée dehors, puis **remise mot pour mot** par décision de
  l'utilisateur (1er janvier 2027, « B, la remettre »), relue sur l'image ; `revision` 2.
- Les mystères douloureux de la *Rose mystique* sont dans la bibliothèque ; la règle ne les appelle jamais (mardi et vendredi ont toujours un livre).

## Ajout du 2 janvier 2027 : Mgr Gay, les lundis de l'Avent

- Mgr Gay, *Entretiens sur les mystères du Saint Rosaire*, Paris, H. Oudin, 1887, 2 tomes : livre du Rosaire, quinze entretiens longs. Un court
  passage par mystère est dans Prières (`gay1887:quinze-mysteres`), lu sur l'image. Ordre accepté par l'utilisateur : « les prières, le Rosaire de Mgr
  Gay par extraits, les livres entiers ».
- Les cinq joyeux remplacent la *Rose mystique* les lundis de l'Avent (4 jours en 2026), où le plan notait un manque (Présentation, Recouvrement).
  Ils méditent le mystère et ne parlent pas de l'Avent. Rien d'autre ne change.
- *Rose mystique* : 108 jours au lieu de 112. Programme : 18 insertions, toujours une seule vraie chaque jour.
