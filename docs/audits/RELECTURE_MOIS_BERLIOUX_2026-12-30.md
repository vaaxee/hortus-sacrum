# Mois des âmes du Purgatoire (Berlioux, 1888) : relu en entier sur l'image (30 décembre 2026)

Demande : relire un échantillon de 10 %, et tout le recueil si des fautes apparaissent.
Portée : `data/recueils/mois-purgatoire.json`, trente jours ; livre : abbé Berlioux, *Mois des âmes du Purgatoire, ou Méditations pratiques pour chaque jour*, 1888,
archive.org `moisdesamesdupur00berl`, p. 15 à 298 (PDF 19 à 302 : page du PDF = page du livre + 4).

## Échantillon

Une page sur dix (29 pages) : 14 fautes sur 9 pages, dont une fin de phrase et un titre « PRIÈRE » perdus, surtout aux changements de page. Tout le mois a donc été relu.

## Méthode

Un premier lecteur met chaque page au net sur l'image ; un second, sans ses notes, compare chaque page en entier. Montage par
`engine/recueils/relecture/berlioux/monter.py`, depuis `texte/Bnn.txt` (repère `[[PPP]]` = page du PDF), qui vérifie que pas une lettre ne change.
Les scripts de novembre (`align.py` à `fixes.py`) restent pour mémoire : ne plus les lancer sur le recueil.

## Résultat

- **284 pages, toutes lues deux fois.** 183 mots changent sur 30 000, sans compter la ponctuation.
- **Second regard : aucune faute de lecture** ; six coquilles du livre encore reproduites, corrigées.
- Texte perdu rétabli : « si nous devions t'oublier un jour ! » (J6), « le Seigneur le délivrera au jour » (J21), « pardon ! » et « Requiescant in pace ! » (J22), « eux. » (J27),
  « il » dans « où il n'y a plus de Rédemption » (J2), titres « PRIÈRE » des jours 1 et 30.
- Une vingtaine de faux alinéas aux changements de page retirés ; huit alinéas rétablis.
- La note de la p. 258 coupait une phrase : elle est à la fin du jour 26.
- Même présentation pour tous les jours : sujet, les deux points l'un sous l'autre comme dans le livre, « PREMIER POINT », « DEUXIÈME POINT », « EXEMPLE », « PRIÈRE ». Apostrophes et espaces
  rendues partout de la même façon.
- Pages du livre portées dans `page` (elles étaient à 0). Rangs et clés inchangés ; aucun texte ne passe d'un jour à l'autre.

## Fautes de l'imprimé

73 coquilles évidentes corrigées, forme imprimée dans `note_interne` et dans `engine/recueils/relecture/berlioux/coquilles.tsv`. P. 56 (J5), « punitur » : le « r » ne se voit pas ; il
est rétabli d'après le blanc avant le point.

## Douteux, laissé tel quel

Pages du livre.

- **P. 200 (J20)** : « qui brûlent dans profondeurs de l'abîme » ; il manque sans doute « les ». **P. 256 (J26)** : « s'y envole radieuse », sans sujet.
- Signe tombé ou de trop : p. 81 (« les transperce O Jésus »), 89 (« souffrir !. »), 143, 150, 151, 152, 200, 234.
- Accords : « brûlantes abîmes » (p. 124), « Quelques coupables que soient » (p. 230), « ni par jour » (p. 89).
- Sens surprenant, mais bien imprimé : « dans ce séjour éternel » (p. 53), « vos enfants et vos frères » (p. 35 ; ailleurs « nos frères »).
- P. 125 : « En 1874, un juif, artiste distingué » (le P. Hermann) ; l'année paraît fausse, non vérifiée.
- Guillemets dépareillés dans le livre : p. 79-81, 257, 258, 273-274.
- Signes usés : point supposé p. 269, virgule supposée p. 296.
- Les « Conseils pratiques » qui suivent le mois (p. 299 et suivantes) ne sont pas dans l'app.
