# Décisions prises et limites connues

## Calendrier 2026-2027 (calcul)

- **Précédence** : par les rangs numériques de Divinum Officium (champ `[Rank]` des fichiers latins, variante « divino » quand il y en a une). Le plus élevé l’emporte ; le perdant est commémoré, sauf les féries ordinaires.
  - Pas de commémoraison pendant la Semaine sainte ni pendant les octaves de Pâques et de Pentecôte, sauf le dimanche.
- **Translations 2027** :
  - Annonciation → lundi 5 avril (le 25 mars est le jeudi saint) ;
  - Reine de la Vierge (31 mai) → 5 juin ;
  - 3e dimanche après l’Épiphanie anticipé au samedi 23 janvier ;
  - vigile de la Toussaint anticipée au samedi 30 octobre ;
  - dimanche dans l’octave de Noël 2026 → mercredi 30 décembre.
- **Couleurs** : règles en Python (`build.py`, fonction `color`). Exemples : les Saints Innocents en violet (sauf le dimanche) ; la vigile de Noël en violet ; la vigile de la Pentecôte en rouge.
- **Samedis libres** : « Office de la Sainte Vierge le samedi ».
- **Limite** : le calcul n’a pas été comparé à un ordo imprimé de 1954. Les rangs et les couleurs de quelques jours peuvent être discutables. **À valider avec un ordo**, ou avec l’utilisateur pour les cas douteux.

## Jeûne et abstinence

- Le 1er janvier 2027 est un vendredi : la Circoncision est de précepte dans le droit commun (can. 1247), mais pas en France. On indique donc « abstinence, sauf là où la fête est de précepte ».
- Le 25 décembre 2026, Noël, est un vendredi : pas d’abstinence.
- La vigile de la Toussaint 2027 tombe un dimanche : pas de jeûne (can. 1252 §4, les vigiles ne sont pas anticipées).

## Dévotions 2026-2027 (plan accepté)

- **Dimanches** :
  - S. Thomas d’Aquin : 20 décembre – 24 janvier ;
  - S. Joseph : 31 janvier – 14 mars ;
  - S. Louis de Gonzague : 11 avril – 16 mai ;
  - S. Ignace : 23 mai – 25 juillet ;
  - Stigmates de S. François : 15 août – 12 septembre ;
  - Immaculée Conception : 10 octobre – 21 novembre.
- **Non placés**, faute de dimanches libres : S. Jean Berchmans, S. Camille, S. Stanislas.
- **Mardis** : S. Antoine du 16 mars au 8 juin ; S. Dominique du 15 juin au 21 septembre.
- **Vendredis** : François de Paule du 8 janvier au 2 avril ; Sept Douleurs du 30 juillet au 10 septembre ; neuf premiers vendredis de décembre à août.
- **Samedis** :
  - cinq premiers samedis de décembre à avril ;
  - Rosaire du 17 avril au 24 juillet ;
  - N.-D. de la Merci du 31 juillet au 11 septembre ;
  - Douze samedis avant l’Immaculée du 18 septembre au 4 décembre (le 12e tombe après la fin du calendrier).
- **Montfort** : préparation du 3 mars au 4 avril, consécration le 5 avril.
- **Neuvaine à S. Louis-Marie de Montfort** (19-27 avril) : sa fête du 28 avril n’est pas au calendrier universel de 1954. Elle est mentionnée sans être inscrite comme office du jour.

## Introït du jour

- **Vendredi saint et Samedi saint n’ont pas d’Introït** : la fonction du Missel d’avant 1955 commence sans lui. DO donne ces deux jours d’un seul tenant (« Full text »). Le moteur leur prêtait par défaut l’Introït du dimanche des Rameaux, comme à une férie ordinaire ; `sans_introit` (`engine/hebdo/enrich.py`) l’empêche. L’app montre alors la station seule.
- Une **férie sans messe propre** garde l’Introït de son dimanche : c’est la règle, et non un défaut. Les six années (2025-2031) ont été relues : aucun autre jour n’était atteint.

## Notices et stations du calendrier papier

- **Notices** : extraites du *Martyrologe romain* (traduction française de DO), parfois abrégées à la phrase (« […] »). Elles ne sont données que pour les fêtes de 1re et 2e classe et les doubles majeurs, quand la correspondance est sûre. On n’en a pas trouvé pour certaines fêtes de mystère : Christ-Roi, octaves, Reine.
- **Stations** : lues dans l’OCR du *Missale Romanum* de 1920. On a normalisé « Cælio » et « Panisperna ». La vigile de Noël n’a pas été relevée.

## Livret

- 84 pages, figé. Les textes y sont vérifiés.
- Les promesses des saintes Plaies sont absentes faute de source française.
- La Raccolta de 1943 et l’Enchiridion de 1952 ont servi aux indulgences.
- Le « petit chapelet de l’Immaculée » n’est pas dans l’Enchiridion de 1952 : on a gardé la concession de Pie IX (1855).
