# Habit propre des grandes fêtes (28 décembre 2026) — MAQUETTE, non fusionnée

Décision de l'utilisateur du 28 décembre 2026 : dix-huit fêtes reçoivent un habit qui leur est propre et qui refait tout
l'habillage : les douze fêtes de 1re classe retenues, plus six fêtes de 2e classe du Seigneur et de la Vierge. **Rien de
ceci n'est en service** : la branche `claude/habits-de-fete` montre trois habits (Noël, Pâques, l'Assomption) derrière un
paramètre d'aperçu, pour que l'utilisateur les voie avant tout changement visible. Ce lot s'appuie sur le socle
`SOLENNITE_2026-12-28.md` (une seule mesure du rang, ornements gradués).

## Les dix-huit fêtes

1re classe : Immaculée Conception, Noël, Épiphanie, saint Joseph (19 mars), Pâques, Ascension, Pentecôte, Fête-Dieu, Sacré-Cœur,
saints Pierre et Paul, Assomption, Toussaint. 2e classe : Circoncision, Très Saint Nom de Jésus, Purification, Transfiguration,
Nativité de la sainte Vierge, Très Saint Rosaire. Seize sur dix-huit sont en blanc : l'habit ne peut pas tenir à la couleur
liturgique, qui reste celle du jour sur l'arche.

## Mécanisme

- **Table livrée** `data/programme/habits.json` (copiée par `seed.mjs`, à côté d'`illustrations.json`) : pour chaque fête, `id`,
  `nom`, `quand`, et facultativement `octave` et `dessin`.
- **Mêmes conditions que le programme** : `quand` est un `Quand` (`programme/types.ts`), évalué par le `vaut()` existant
  (`programme/quand.ts`). Aucun second moteur de règles. Les conditions portent sur le nom de l'office ou le code du temporal,
  et suivent donc le calendrier du moteur : saint Joseph transféré est habillé le jour où il est célébré.
- **Fonctions pures** (`app/src/lib/habits.ts`) : `feteDuJour(table, jour)` (la première entrée qui vaut) et
  `habitDuJour(table, jour, actif)`. Même jour, même habit. Elles lisent le jour liturgique ; elles ne touchent ni `journee()`,
  ni le contexte, ni la liste, ni un texte. Une fête sans `dessin` garde l'ornement gradué de sa solennité.
- **Application** : `<html data-fete="noel">`. `lib/design/habits.css` ne redéfinit que des jetons `--hs-*` (chaque habit
  déclare ses valeurs de jour et de nuit, trois règles communes les posent selon le thème, comme `tokens.css`) ; `Ornement.svelte`
  dessine le parement et l'emblème de la fête.
- **Désactivable** : `habitDuJour(…, actif = false)` ne rend rien. À la mise en service, un réglage gardé sur l'appareil
  (`hs-habits`, dans `apparence.ts`, comme le mode église) et une ligne dans Réglages › Apparence ; activé par défaut ou non :
  à décider par l'utilisateur. Un choix de thème ou de direction fait par l'utilisateur n'est jamais écrasé : l'habit se pose
  par-dessus, pour le jour de la fête seulement, et s'en va le lendemain.
- **Aperçu (maquette)** : `?habit=noel`, `?habit=paques`, `?habit=assomption` habillent l'app jusqu'à la fermeture de l'onglet ;
  `?habit=jour` applique la table au jour montré (`/?date=2027-03-28&habit=jour`) ; `?habit=aucun` l'ôte. Sans ce paramètre,
  l'app est exactement celle du socle.

## Ce qu'un habit change

L'identité latine est prolongée, non remplacée : mêmes caractères, même arche, mêmes filets d'or, mêmes angles vifs.

| Élément | Ce qui change |
| --- | --- |
| **Parement** (bande du haut de l'écran, zone de l'encoche comprise) | une bande pleine à la teinte de la fête, semée de son motif, comme le devant d'autel change avec la fête ; à la place du rinceau de vigne |
| **Jetons** | fond, surfaces, filets, teinte des liens et des boutons (`--hs-lapis`), or de la nuit ; le jour garde un fond clair, la nuit un fond profond |
| **Emblème** | dans le filet à fleuron de toutes les pages, et au pied de l'arche du jour à la place du laurier |
| **Arche du jour** | la couleur liturgique reste ; sur le blanc, le nom de la fête prend la teinte de l'habit ; un filet de cette teinte cerne l'arche |

Ne changent jamais : le texte des prières et des rubriques, le rouge des rubriques (℣, ℟, titres en rubrique), la couleur
liturgique, les œuvres (celles du jour, déjà choisies par `illustrations.json` : œuvres anciennes du domaine public, créditées),
la composition de la journée.

### Trois caractères

| Fête | Idée | Jour | Nuit | Parement | Emblème |
| --- | --- | --- | --- | --- | --- |
| **Noël** | la nuit de la Nativité | nacre `#faf5ef`, paille `#efe5cd`, bleu de minuit `#1f2b6f` | minuit `#0c1130`, or `#ecd08a` | azur `#151d52` semé d'étoiles d'or | l'étoile à huit rais |
| **Pâques** | Lumen Christi | blanc de lin `#fffcf4`, or pâle `#f6e8c4`, rouge de la bannière `#a3182b` | nuit de la veillée `#191206`, flamme `#f3cc72` | or `#f1dc9f` : Α, la croix aux cinq grains, Ω | la croix du cierge pascal entre Α et Ω |
| **Assomption** | Signum magnum (Apoc. XII, 1) | blanc de lys `#f9f8f4`, azur pâle `#e2e9f6`, azur marial `#25469a` | bleu royal `#0f1f52`, or `#f0d690` | azur `#2a4c9d` : lys blancs et étoiles d'or | cinq étoiles de la couronne, sur un lys |

Les motifs sont dessinés au trait dans le vocabulaire de l'app (`Ornement.svelte`) : ce ne sont pas des images, et rien n'est
présenté comme une œuvre ancienne.

### Contrastes (WCAG, calculés)

| Habit | Encre / fond | Encre douce / fond | Liens / fond | Rubrique / fond | Or de texte / fond | Nom / arche | Motif / parement |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Noël, jour | 13,9 | 6,7 | 11,9 | 7,6 | 4,7 | 12,6 | 9,8 |
| Noël, nuit | 15,6 | 10,0 | 12,3 | 9,3 | 10,9 | 9,1 | 9,3 |
| Pâques, jour | 14,7 | 7,1 | 7,5 | 7,5 | 4,9 | 7,6 | 5,7 |
| Pâques, nuit | 16,2 | 10,0 | 12,1 | 9,3 | 12,0 | 5,5 | 9,1 |
| Assomption, jour | 14,2 | 6,8 | 8,2 | 7,7 | 4,7 | 8,5 | 5,6 |
| Assomption, nuit | 13,9 | 9,6 | 11,0 | 8,8 | 9,6 | 6,1 | 6,0 |

Sur les surfaces (panneaux), l'encre douce reste au-dessus de 5,8 et les liens au-dessus de 6,3. Tout dépasse 4,5.

## Ce qui reste à décider et à faire

1. **L'accord de l'utilisateur sur les trois maquettes** (planche et captures), avant toute fusion.
2. Octaves : la recommandation est de garder l'habit pendant les octaves de Pâques et de la Pentecôte seulement (champ
   `octave`, testé, vide dans la table).
3. Les quinze autres habits, un à la fois ; les deux fêtes en rouge (Pentecôte, saints Pierre et Paul) demandent une arche rouge.
4. La direction grecque : rien n'y est dessiné ; `data-fete` n'y a aucun effet.
5. Le réglage « Habit des grandes fêtes » (Réglages › Apparence), la couleur de l'app installée (`theme-color`), le mode église
   (le parement y est-il masqué comme le bandeau ?), l'écran d'accueil, l'impression, le bureau en livre ouvert.
6. Tests de bout en bout à écrire à la mise en service : chaque fête de la table porte son habit sur l'année, contrastes AA
   par habit, jour et nuit.

## Tests de la maquette

`app/src/lib/habits.test.ts` : dix-huit fêtes, chacune trouvée une fois par année liturgique dans les six années générées ;
douze de 1re classe et six de 2e classe d'après le calendrier ; Noël, Pâques et l'Assomption habillés ; translation de saint
Joseph ; désactivation ; octave.
