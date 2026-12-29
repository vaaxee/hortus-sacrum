# Cartes de communion et de communion spirituelle (24 déc. 2026)

Demande de l'utilisateur : une carte animée qui rappelle, avant la communion, les intentions à avoir (exemple : un samedi
de tel temps, pendant une neuvaine et l'octave d'une fête) ; puis une seconde carte, pour les communions spirituelles,
avec une formule qui tourne, liée aux intentions du tout.

## Décisions de l'utilisateur

- Contenu : motifs du jour, fins de la communion, intentions personnelles, indulgences du jour.
- Forme : une carte recto verso, avec des boutons sur chaque face pour ouvrir deux autres faces cachées (triptyque).
- Animation : une image ancienne qui s'ouvre, puis les intentions paraissent l'une après l'autre.
- Place : tous les jours, deux boutons sur Aujourd'hui (depuis le 24 déc., juste sous l'arche, côte à côte, avec une vignette), pour la date affichée. Prière différente chaque jour.

## Structure

| Face | Centre | Volet gauche | Volet droit |
|---|---|---|---|
| Recto | motifs du jour et intentions personnelles | fins de la communion | mes intentions |
| Verso | prière du jour, « aux intentions du jour » | indulgences | conditions |

Téléphone : le volet se rabat sur le centre. Écran d'au moins 1240 px : il s'ouvre à côté. `prefers-reduced-motion` : aucun
mouvement. Échap replie le volet, puis ferme la carte.

## Règles

- **Aucun moteur de plus.** La carte lit `journee()`, le calendrier, le plan et `cycles.json` ; elle ne change rien à la
  journée, n'ajoute aucune ligne et ne se coche pas. L'unicité de la journée n'est donc pas concernée.
- **Aucune prière composée.** « Composé par toi » cède à la règle des sources (CLAUDE.md § 13) : toutes les formules sont
  des extraits, par ancres exactes, de textes déjà livrés (`data/programme/communion.json`). Le lien avec les intentions se
  fait en les affichant sous la prière, hors du texte.
- **Rotation** : prières propres au jour d'abord (`quand` : samedi, vendredi, lundi, Toussaint, jour des Morts), sinon
  `pas(date, 'jour')` modulo le nombre de prières. Déterministe.
- **Motifs**, dans l'ordre : fête ou octave, mémoires, neuvaines et séries en cours, anniversaires, temps, semaine, mois.
  Une férie simple n'est pas un motif. Le jour d'une neuvaine du programme n'est dit que si sa règle couvre exactement neuf
  jours ; sinon il est omis. Un même objet porté par le programme et par le plan n'apparaît qu'une fois.
- **Fins** : chacune a son motif du jour, avec une citation et le passage d'où elle vient
  (`MOTIFS_DE_COMMUNION_2026-12-24.md`) ; celles que demande le jour (`Journee.contexte`) sont marquées d'une croix, avec leur raison.
- **Indulgences** : seulement les plénières de l'Enchiridion de 1952 attachées aux prières du jour ; pour la communion
  spirituelle, le n° 164.
- **Conditions** : « Avis sur les indulgences » du livret, mot pour mot, sauf le renvoi entre parenthèses à l'*Intention
  d'indulgences* du matin.
- **Vendredi et Samedi saints** (29 déc. 2026, `cartesDuJour()`) : le Vendredi saint, pas de carte de communion, la communion
  spirituelle reste, et une ligne dit pourquoi. Code de 1917, can. 867, § 2 : « Feria tamen VI maioris hebdomadae solum licet sacrum
  Viaticum ad infirmos deferre » ; Missel typique de 1920, p. 206 (Jeudi saint, « reservat etiam aliquas particulas consecratas, si
  opus fuerit, pro infirmis ») et p. 228 (le célébrant seul communie). Le Samedi saint, § 3 : « nequit fidelibus ministrari nisi inter
  Missarum sollemnia vel continuo ac statim ab iis expletis » : les deux cartes restent, avec la règle en une ligne.
- **Mes intentions** : liste sur l'appareil (`db.meta`, clé `communion-intentions`), comprise dans l'export, non synchronisée.

## Fichiers

`app/src/lib/communion.ts` (calcul), `communion.test.ts`, `app/src/lib/design/CarteCommunion.svelte`,
`app/tests/e2e/carte-communion.spec.ts`, `data/programme/communion.json`, `app/static/communion/` (images :
SOURCES_UTILISEES.md).
