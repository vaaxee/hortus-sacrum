# Petit bréviaire du Sacré-Cœur au masculin (2 déc. 2026)

## Demande

Décision de l'utilisateur du 2 déc. 2026 : les pièces `breviaire-sc:*` (*Petit bréviaire du Sacré-Cœur de Jésus*,
13e éd., Nancy, 1883) sont écrites au féminin, parce qu'elles reprennent les paroles de sainte Marguerite-Marie et
s'adressaient aux religieuses de la Visitation. **Tout ce qui désigne la personne qui prie passe au masculin**
(« pécheresse » → « pécheur », « servante » → « serviteur », accords des participes et des adjectifs).

Ne sont **jamais** changés : ce qui désigne Marie, une sainte, l'âme, ou un nom féminin. Les cas douteux sont listés
ci-dessous (§ 4) **sans être changés**.

## Mécanisme

- Aucun mécanisme du projet ne gardait jusqu'ici un texte imprimé à côté d'une forme adaptée ; le plus proche est le
  champ `anglais` (original d'une traduction de travail), gardé dans la pièce et non affiché. Sur ce modèle, le texte
  imprimé est gardé **mot pour mot** dans un champ `corps_source`, et `corps` reçoit la forme masculine.
- `revision` incrémentée (offices : 1 → 2 ; exercice pendant la messe et Souvenez-vous : 0 → 1) : `seed.ts › reviser()`
  remplace le texte sur les appareils **seulement s'il n'a pas été modifié par l'utilisateur**.
- `source.edition` : « … ; adapté au masculin à la demande de l'utilisateur (2 déc. 2026) ».
- Script rejouable, qui repart toujours de `corps_source` et vérifie que chaque passage existe :
  `python3 engine/recueils/breviaire_sc/masculin.py [--ecrire]`. Pour revenir au texte imprimé : recopier
  `corps_source` dans `corps` (et incrémenter `revision`).
- Pièces touchées (9) : les sept offices (`office-dimanche` … `office-samedi`), `exercice-messe`, `souvenez-vous`.
  Sans changement : `donation-voeu` (déjà au masculin : « pauvres et indignes pécheurs »), `litanies`, `neuvaine`
  (« votre servante la Bienheureuse Marguerite-Marie » désigne la sainte).

## Méthode de relecture

1. Repérage de chaque mot de forme féminine (participes en *-ée*, *-ie*, *-ue*, *-ise*, adjectifs en *-euse*, *-ive*,
   *-ette*, *-enne*, *-esse*, *-ante*, *-te*, *-de*…) dans les paragraphes qui contiennent une marque de la personne
   (*je, me, moi, mon, ma, nous, suis*…), et de chaque mot dont la forme masculine existe dans le corpus des textes.
2. Lecture de chaque occurrence dans son paragraphe, avec la ligne qui précède (antienne, ℣ ou ℟) pour savoir qui parle.
3. Second passage sur le texte adapté : il ne reste que les formes féminines voulues (§ 3) ou douteuses (§ 4).

Les « Prions » et répons repris à chaque heure sont changés à chaque reprise (colonne « × »).

## 1. Changements (avant → après)

| # | Pièce | × | Avant (texte imprimé) | Après (forme masculine) |
|---|---|---|---|---|
| 1 | office-dimanche | 8 | Ayez pitié de cette pauvre criminelle qui attend son salut de vous. | Ayez pitié de ce pauvre criminel qui attend son salut de vous. |
| 2 | office-dimanche | 1 | son esclave, sa servante et sa créature | son esclave, son serviteur et sa créature |
| 3 | office-dimanche | 1 | je languis du désir d'être unie à vous | je languis du désir d'être uni à vous |
| 4 | office-dimanche | 1 | je suis pourvue de tous les biens | je suis pourvu de tous les biens |
| 5 | office-dimanche | 1 | comme une malade désespérée à tout autre | comme un malade désespéré à tout autre |
| 6 | office-dimanche | 1 | celle que vous aimez est malade | celui que vous aimez est malade |
| 7 | office-lundi | 1 | demeurer en silence, anéantie devant vous | demeurer en silence, anéanti devant vous |
| 8 | office-lundi | 1 | Recevez-moi comme votre esclave, votre sujette, | Recevez-moi comme votre esclave, votre sujet, |
| 9 | office-lundi | 1 | après m'avoir délivrée du misérable amour de moi-même qui me tient enchaînée. | après m'avoir délivré du misérable amour de moi-même qui me tient enchaîné. |
| 10 | office-lundi | 1 | Entrons dans ce Coeur sacré comme invitées | Entrons dans ce Coeur sacré comme invités |
| 11 | office-lundi | 1 | me voir oubliée et méprisée | me voir oublié et méprisé |
| 12 | office-lundi | 1 | nous rendre humbles et obéissantes | nous rendre humbles et obéissants |
| 13 | office-lundi | 1 | Je ne suis pas venue pour faire ma volonté mais la volonté de celui qui m'a appelée. | Je ne suis pas venu pour faire ma volonté mais la volonté de celui qui m'a appelé. |
| 14 | office-mardi | 8 | je suis prête à tout souffrir, pourvu que je vous aime et que je sois sauvée. | je suis prêt à tout souffrir, pourvu que je vous aime et que je sois sauvé. |
| 15 | office-mardi | 1 | Mon Seigneur, je suis toute à vous, | Mon Seigneur, je suis tout à vous, |
| 16 | office-mardi | 1 | et je ne suis qu'une criminelle. | et je ne suis qu'un criminel. |
| 17 | office-mardi | 1 | bien doux à celle qui a mérité mille fois l'enfer. | bien doux à celui qui a mérité mille fois l'enfer. |
| 18 | office-mercredi | 1 | qui dois vivre pauvre, abjecte, inconnue et méprisée, ne désirant paraître que pour être humiliée. | qui dois vivre pauvre, abject, inconnu et méprisé, ne désirant paraître que pour être humilié. |
| 19 | office-mercredi | 1 | je me tiendrai, pour vous plaire, cachée sous la cendre | je me tiendrai, pour vous plaire, caché sous la cendre |
| 20 | office-mercredi | 1 | moi, qui ne suis qu'une indigne et misérable pécheresse ! | moi, qui ne suis qu'un indigne et misérable pécheur ! |
| 21 | office-jeudi | 1 | puisque je suis toute à vous, ô mon Dieu | puisque je suis tout à vous, ô mon Dieu |
| 22 | office-jeudi | 1 | faites que je sois toujours disposée à tout faire | faites que je sois toujours disposé à tout faire |
| 23 | office-jeudi | 1 | faites-moi la grâce d'être sourde à toutes les suggestions | faites-moi la grâce d'être sourd à toutes les suggestions |
| 24 | office-jeudi | 1 | comme un enfant et muette pour me louer | comme un enfant et muet pour me louer |
| 25 | office-vendredi | 1 | qui m'avez créée pour être l'objet de vos amours | qui m'avez créé pour être l'objet de vos amours |
| 26 | office-vendredi | 1 | espérant qu'étant toute à vous, puisque vous m'avez enfantée sur la croix | espérant qu'étant tout à vous, puisque vous m'avez enfanté sur la croix |
| 27 | office-vendredi | 1 | que cet amour me rende pour jamais toute à vous. | que cet amour me rende pour jamais tout à vous. |
| 28 | office-samedi | 1 | à une chétive pécheresse dont l'indignité | à un chétif pécheur dont l'indignité |
| 29 | office-samedi | 8 | que nous serions heureuses si nous pouvions | que nous serions heureux si nous pouvions |
| 30 | exercice-messe | 1 | J'aimerais mieux en être privée que de vous avoir offensé | J'aimerais mieux en être privé que de vous avoir offensé |
| 31 | exercice-messe | 1 | Voici cette prodigue, ô Père pitoyable, qui a péché contre vous en dissipant les biens dont vous l'aviez enrichie. | Voici ce prodigue, ô Père pitoyable, qui a péché contre vous en dissipant les biens dont vous l'aviez enrichi. |
| 32 | exercice-messe | 1 | me voici humblement prosternée devant vous | me voici humblement prosterné devant vous |
| 33 | exercice-messe | 1 | qui m'ont rendue indigne de vos miséricordes | qui m'ont rendu indigne de vos miséricordes |
| 34 | exercice-messe | 1 | à cette pauvre criminelle que voici devant vous, anéantie dans l'abîme | à ce pauvre criminel que voici devant vous, anéanti dans l'abîme |
| 35 | exercice-messe | 1 | je ne suis qu'une misérable pécheresse, indigne de regarder le ciel | je ne suis qu'un misérable pécheur, indigne de regarder le ciel |
| 36 | exercice-messe | 1 | et suis tellement marrie, | et suis tellement marri, |
| 37 | exercice-messe | 1 | ne suis-je pas assez punie | ne suis-je pas assez puni |
| 38 | exercice-messe | 1 | un seul moment, privée de vous aimer | un seul moment, privé de vous aimer |
| 39 | exercice-messe | 1 | ayez donc pitié de cette pauvre criminelle qui attend son salut de vous ! | ayez donc pitié de ce pauvre criminel qui attend son salut de vous ! |
| 40 | exercice-messe | 1 | où ils m'ont déjà précipitée. | où ils m'ont déjà précipité. |
| 41 | exercice-messe | 1 | de sauver une si misérable pécheresse. | de sauver un si misérable pécheur. |
| 42 | exercice-messe | 1 | me rendre prompte à l'obéissance | me rendre prompt à l'obéissance |
| 43 | exercice-messe | 1 | « mon mien », c'est d'être sienne... | « mon mien », c'est d'être sien... |
| 44 | exercice-messe | 1 | et ainsi unie, je me présente | et ainsi uni, je me présente |
| 45 | exercice-messe | 1 | Ne me regardez plus que comme cachée dans ses plaies, couverte de son sang et chargée de ses mérites. | Ne me regardez plus que comme caché dans ses plaies, couvert de son sang et chargé de ses mérites. |
| 46 | exercice-messe | 1 | que je sois séparée de vous éternellement | que je sois séparé de vous éternellement |
| 47 | exercice-messe | 1 | Je suis plongée dans | Je suis plongé dans |
| 48 | exercice-messe | 1 | je suis retombée misérablement | je suis retombé misérablement |
| 49 | exercice-messe | 1 | m'avoir rendue dans le baptême et plus saine et plus sainte que je ne méritais, je me suis, par ma faute, engagée | m'avoir rendu dans le baptême et plus sain et plus saint que je ne méritais, je me suis, par ma faute, engagé |
| 50 | exercice-messe | 1 | à mon malheur et imprudente dans le danger | à mon malheur et imprudent dans le danger |
| 51 | exercice-messe | 1 | et me transformez toute en vous | et me transformez tout en vous |
| 52 | exercice-messe | 1 | Je me donne aussi toute à vous | Je me donne aussi tout à vous |
| 53 | exercice-messe | 1 | m'avait cherchée et aimée le premier | m'avait cherché et aimé le premier |
| 54 | exercice-messe | 1 | ni être séparée de vous | ni être séparé de vous |
| 55 | exercice-messe | 1 | d'être toute à lui | d'être tout à lui |
| 56 | souvenez-vous | 1 | Remplies de confiance et d'amour, nous venons | Remplis de confiance et d'amour, nous venons |

Soit 56 passages, 77 occurrences. Les lignes 53 à 55 tombent dans l'amende honorable et la consécration de l'exercice
pendant la messe, que le programme cite la veille du premier vendredi (`prog:neuvaine-premier-vendredi`, extraits par
intertitre : aucune ancre n'est touchée).

## 2. Laissés au féminin, à bon droit

| Passage | Raison |
|---|---|
| « votre fidèle servante » (Recommandation, chaque office) ; « votre servante la Bienheureuse Marguerite-Marie » (neuvaine) | désigne la sainte |
| « notre maîtresse et avocate », « cette très pieuse Mère » | désigne Marie |
| « ma pauvre âme, quoiqu'elle en soit indigne … votre Cœur l'a enfantée » ; « une âme parfaitement abandonnée » ; « l'heure de la mort … notre âme étonnée » | l'âme |
| « Comme cette victime est criminelle en toutes ses parties … de la vouloir purifier » ; « les victimes doivent être innocentes » | accord avec le nom féminin *victime* |
| « une chair criminelle et maudite » ; « la croix … aimée et chérie », « fuie et rejetée », « faite », « présentée » ; « vie toute cachée et anéantie » ; « ces humiliations … les a préparées » | noms féminins |
| « nos amies souffrantes, les pauvres prisonnières du purgatoire » ; « Cinq âmes consacrées » ; « les âmes qui lui sont dévouées » | les âmes du purgatoire, les âmes |

## 3. Paroles du Christ à sainte Marguerite-Marie (non changées)

Les antiennes et une partie des versets rapportent ce que Notre-Seigneur a dit à sainte Marguerite-Marie : elles la
désignent, elle. Elles sont laissées telles quelles :

- « ma fille » (dimanche, lundi, mardi ×4, jeudi, exercice pendant la messe) ; « ma bien-aimée », « la disciple
  bien-aimée de mon Cœur » (dimanche, jeudi) ;
- « Je t'ai choisie pour épouse » (dimanche), « Je t'ai choisie pour offrir à mon Père » (lundi), « Je t'ai choisie
  comme un abîme d'indignité » (samedi) ;
- « c'est être crucifiée en toutes choses » (mardi) ; « si pauvre, si vile et abjecte à tes yeux » (mercredi) ;
- « que tu sois abandonnée à ma puissance », « tu dois être tout abandonnée », « sourde, aveugle et muette, n'en
  dois-tu pas être contente ? », « que tu sois sourde, muette, aveugle et insensible » (jeudi) ;
- « Je te constitue héritière de mon cœur » (samedi) ; « je le ferais maintenant pour toi seule » (exercice).

**Question à l'utilisateur** : faut-il aussi les mettre au masculin, puisque dans un bréviaire de dévotion le fidèle les
entend comme adressées à lui ? (« mon fils », « je t'ai choisi », « disciple bien-aimé »…). Par défaut : non, elles
désignent la sainte.

## 4. Cas douteux, non changés (à trancher par l'utilisateur)

| # | Pièce | Passage | Pourquoi c'est douteux | Proposition |
|---|---|---|---|---|
| D1 | office-dimanche (℟) | « … puisqu'il est tout à moi, et que je suis son **indigne épouse**. » | l'âme épouse du Christ (sens mystique) ; « époux » n'a pas ce sens au masculin | garder « épouse », ou « son indigne serviteur » (mais « serviteur » vient déjà juste avant) |
| D2 | office-mardi (℟) | « Oh ! comment **une épouse** de Jésus crucifié peut-elle ne pas aimer la croix et la fuir, puisqu'en même temps **elle** méprise celui qui l'a portée… » | énoncé général sur les épouses du Christ (religieuses, ou l'âme) | garder, ou « une âme épouse de Jésus crucifié » (ajout de mot : déconseillé) |
| D3 | office-mardi (℣) et office-mercredi (antienne) | « La croix est le lit de **mes épouses** » ; « ces épines … enfoncées dans ma tête par **une épouse infidèle** » | paroles du Christ (§ 3) | garder |
| D4 | office-mercredi (hymne de Matines) | « **Celle** qui sera **la plus humble** et **la plus méprisée**, sera le plus avant dans ce Coeur adorable ; La plus dépouillée et dénuée de tout le possédera davantage ; La plus mortifiée en sera la plus caressée ; La plus obéissante le fera triompher ; La plus charitable en sera la plus aimée ; La plus silencieuse en serà la mieux enseignée. » | maximes générales de la sainte à ses novices, à la 3e personne ; elles ne désignent pas directement celui qui prie | garder, ou tout au masculin (« Celui qui sera le plus humble et le plus méprisé… ») |
| D5 | office-mercredi (℟, à chaque heure, ×8) | « **La plus humble** et **la plus méprisée** sera le plus avant dans ce Coeur adorable. » | même maxime, mais dite en répons par celui qui prie | comme D4 |
| D6 | exercice-messe (« ∗ A l'Épître ») | « Souvenez-vous que vous avez un Epoux jaloux … soyez-leur **plus cordiale et plus condescendante** qu'aux autres … C'est ainsi que vous deviendrez **une parfaite disciple** du Sacré-Cœur » | lettre de la sainte à une religieuse, lue en guise d'épître : le « vous » est la destinataire, mais aussi le lecteur | garder, ou « plus cordial et plus condescendant », « un parfait disciple » |

## Vérifications

- Pages composées mot pour mot (`references/pages-composees.json`) : aucune ne contient de pièce `breviaire-sc`.
- Extraits du programme sur ces pièces (`prog:neuvaine-premier-vendredi` : sections « ## Intentions générales »,
  « ## Prières de la neuvaine », « ## ∗ Amende honorable au Sacré-Cœur », « ## ∗ Consécration au Sacré-Cœur de Jésus ») :
  intertitres inchangés ; découpage des heures (`heures.test.ts`) inchangé.
- Unicité, journée, bilan : chaîne `hortus-qa` verte (voir le commit).
