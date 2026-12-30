# Mois des morts (Palatin, 1877) : relu en entier sur l'image (30 décembre 2026)

Demande : l'échantillon du 30 décembre avait montré 7 fautes sur 2 pages ; relire tout le recueil.
Portée : `data/recueils/mois-purgatoire-palatin.json`, trente jours ; livre : J. Palatin, p.s.s., *Recueil d'exercices pieux en faveur des âmes du purgatoire*,
Montréal, 1877, archive.org `cihm_04756`, p. 77 à 264 (PDF 84 à 271 : page du PDF = page du livre + 7).

## Méthode

Un premier lecteur met chaque page au net sur l'image ; un second, sans ses notes, compare chaque page en entier. Montage par
`engine/recueils/relecture/palatin/monter.py`, depuis `texte/Pnn.txt` (repère `[[PPP]]` = page du PDF), qui vérifie que pas une lettre ne change.
`assembler.py` et `construire.py` restent pour mémoire de la première extraction : ne plus les lancer, ils réécriraient l'ancien texte.

## Résultat

- **188 pages, toutes lues deux fois.** 347 mots changent sur 35 000, sans compter la ponctuation.
- **Second regard : aucune faute de lecture dans les mots, les chiffres et les alinéas** ; deux passages en petites capitales restés en capitales (p. 88 et 96) et
  treize coquilles du livre encore reproduites. Tout est corrigé.
- Texte perdu rétabli : « ne mettrait pas au nombre des maux une… » (J20, p. 198-199), et quelques mots seuls (« se », « Il », « tellement », « il »).
- Références corrigées : 1859 (on lisait 1559, J2), Matth., XXII, 39 (J3), Prov. XI (J15-20), Prov. X, 12, I Petr. IV, 8 et Tob. IV, 11 (J21-25).
- Titre du 9 : « De la durée des peines » (on lisait « peires », coquille du livre).
- Numéros imprimés « I. », « II. » rétablis aux jours 18, 20, 21, 25 et 28. Apostrophes, espaces et guillemets rendus partout de la même façon.
- Rangs, clés et pages inchangés ; aucun texte ne passe d'un jour à l'autre.

## Fautes de l'imprimé

83 coquilles évidentes corrigées, forme imprimée dans `note_interne` et dans `engine/recueils/relecture/palatin/coquilles.tsv`. Celles qui touchent un mot : « considérations
servantes » → « suivantes » (J6), « couple » → « coulpe » (J20), « au non de » → « au nom de » (J21), « ne le leur donnent » → « ne leur donnent » (J19),
« de ces bonnes œuvres » → « de ses » (J30), « un de ces anciens compagnons » → « ses » (J25), « Quand à moi » → « Quant à moi » (J18).

## Jour 16, p. 171-172 : un alinéa composé deux fois

L'imprimeur a composé deux fois de suite le même alinéa de la prière. **Décision du propriétaire (30 décembre 2026) : n'en garder qu'un.** Revus sur l'image :

- **gardé**, le premier (p. 171), complet et sans faute : « … à si juste titre ma commisération ? rien que je ne sois capable… la sainte Église. » ;
- **retiré**, le second (p. 171-172), où « ma » manque, avec « qus » pour « que » et « Eglise » sans accent : « Oh ! mon cœur serait-il assez froid pour n'être pas
  ému de peines si profondes ! et que me demandent-elles, ces âmes qui implorent à si juste titre commisération ? rien qus je ne sois capable de faire en leur
  faveur. Soyez béni, ô mon Dieu, puisque vous avez permis que des obligations étroites me fussent rappelées ! Et quels moyens emploierai-je pour les
  secourir ? Les voici, Seigneur, votre amour pour ces âmes me les suggère par ma tendre mère, la sainte Eglise. »

Rien n'est mélangé de l'un à l'autre. Le second est aussi, en entier, dans `coquilles.tsv` et dans `note_interne`.

## Douteux, laissé tel quel

- Phrases bancales du livre : « et lui vient dans l'esprit » (p. 133), « l'expérience que j'en avais fait » (p. 193), « en déclarant toutefois. » (p. 258).
- Orthographe et accords gardés : « fut », « eut » pour « fût », « eût » (p. 97, 101, 102, 109, 169, 243) ; « d'avantage » (p. 104, 246) ; « votre » pour « vôtre » (p. 148) ; « agé »
  (p. 237) ; « sonnée » (p. 213) ; « Aussi n'est ce pas » (p. 89), « lui dit elle » (p. 93).
- Guillemets ouverts et jamais fermés dans le livre : p. 105, 109, 183 ; jamais ouvert : p. 88.
- Virgule peut-être tombée : « vos justices mais » (p. 128), « O mon Jésus qui » (p. 143).
- Pages 112 et 113 du livre : encre usée ; des accents, des traits d'union et un point final sont rétablis, non lus.
- « (Jac. II, 13) » (p. 240) : le chiffre peut se lire « 11 ».
- Les italiques du livre ne sont pas tous marqués.
