# Compteur d'indulgences : fiches écartées à tort (24 décembre 2026)

Suite de `PRIERE_DU_MATIN_2026-12-24.md`, § 3. `bilan.ts` écartait toute fiche dont la concession est en latin ou en italien
sans traduction approuvée, même quand le texte livré est la formule de la concession.

## Méthode

Toutes les fiches de `data/prieres/indulgences.json` dont un texte est dit au moins une fois dans la journée calculée, du
29 nov. 2026 au 27 nov. 2027 (364 jours, pratiques du plan comprises). Neuf y étaient écartées. Pour chacune : le texte réellement
affiché sur la page, puis l'*Enchiridion* de 1952. Les trois concessions ajoutées ont été vues sur l'image.

| Fiche écartée | Ench. 1952 | Texte livré | Décision |
|---|---|---|---|
| Prière du matin | n° 43 (Credo), n° 36 (trois actes) | Credo en latin ; actes en français | **comptée** : 5 + 3 + 3 + 3 = 14 ans |
| Oraison à saint Gabriel | n° 449 | latin, puis français | **comptée** : 3 ans |
| Prière du soir | n° 43 | Credo en français | non : aucune traduction approuvée |
| Litanies du Sacré-Cœur | n° 245 | français | non : idem |
| Litanies de saint Joseph | n° 462 | français | non : idem |
| Litanies des Saints | n° 687 | français | non : idem |
| *Veni Creator* | n° 283 | français en vers | non : idem |
| *Te, Joseph, celebrent* | n° 463 | français (seul le verset est en latin) | non : idem |
| *Te Deum* | n° 684 | français | non : idem |

Cinq autres fiches sans traduction ne paraissent jamais dans la journée (*Ave maris stella*, petite couronne de Montfort, *Alma
Redemptoris*, *Ave Regina cælorum*, *Stabat Mater*) : inchangées.

## Les trois actes, en français

Texte du n° 36 (p. 12) : « Fidelibus, qui actus virtutum theologalium, necnon actum contritionis elicuerint, **quavis adhibita
formula, dummodo haec proposita sit in aliquo ex catechismis a legitima ecclesiastica Auctoritate approbatis**, conceditur :
Indulgentia trium annorum pro quolibet ex praefatis actibus ».

La langue est donc libre, mais non la formule : il faut celle d'un catéchisme approuvé, et le *Paroissien* n'en est pas un. Les trois
formules livrées sont, mot pour mot, celles du *Catéchisme théologique complet, illustré* (Lille, Société de Saint-Charles
Borromée, 1888), p. 11, qui porte p. 3 : « Permis d'imprimer, Cambrai, 19 déc. 1887, C.-J. Destombes, vic. gén. ». La condition est tenue
pour remplie par ce permis d'imprimer ; ce n'est pas un catéchisme diocésain officiel.

Non comptés, faute de cette preuve : les actes abrégés du début de la prière du soir (« Je crois en vous, parce que… ») et l'acte de
contrition du soir (« Me voici, Seigneur… »).

## Limites et conditions

- N° 36, 43 et 449 : aucune limite d'une fois par jour. Les fiches portaient « une fois le jour » pour le Credo et les actes : corrigé. Le
  matin ne les fait dire qu'une fois, le total n'en change pas.
- N° 449 : le livret abrège la conclusion (« Qui vivis et regnas. ») ; elle se dit en entier.
- N° 449, suite (30 déc. 2026) : comptée le 24 mars seulement. Hors de la fête, le latin dit « commemorationem » (décision de l'utilisateur) et
  l'indulgence, attachée à la formule avec « festum », est incertaine : non comptée. Les mardis et les jours de la neuvaine valent donc 3 ans
  de moins que dans le tableau ci-dessous (`docs/REPRISE.md`, « Oraison à saint Gabriel »).
- Plénières (au bout d'un mois, conditions ordinaires) : toujours hors du compte.

## Total possible du jour, avant et après

Programme entier du jour, semaine du 17 oct. 2027 :

| | dim. 17 | lun. 18 | mar. 19 | mer. 20 | jeu. 21 | ven. 22 | sam. 23 |
|---|---|---|---|---|---|---|---|
| avant (ans) | 65 | 61 | 58 | 65 | 58 | 75 | 70 |
| après (ans) | 79 | 75 | 75 | 79 | 72 | 89 | 84 |
| ajouté | 14 | 14 | 17 | 14 | 14 | 14 | 14 |

S'y ajoutent chaque jour 32 200 jours, inchangés. Sur les 364 jours : 14 ans de plus pendant 304 jours, 17 ans pendant 60 (oraison à saint
Gabriel : les mardis et ses pratiques du plan). `bilan.test.ts` refait cet inventaire et compare les formules mot pour mot.
