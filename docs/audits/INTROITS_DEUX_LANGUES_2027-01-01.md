# Introït : le français est celui du latin (1er janvier 2027)

Suite de `INTROITS_PAPES_2027-01-01.md`. Le latin ne change nulle part ; seul le français de l'Introït change.

## Cause et règle

Dans Divinum Officium, le fichier français d'une fête renvoie parfois à une autre messe que le fichier latin. `office_introit`
(`engine/hebdo/enrich.py`) compare le premier passage cité (livre et chapitre) ; s'il diffère, ou si le français manque, il lit le français
du fichier où le latin est réellement écrit, toujours dans Divinum Officium. S'il n'y en a pas, l'Introït reste en latin seul.

## Français d'un autre Introït : 15 offices, 62 jours

Le latin est juste pour les 15 : vu sur l'image, *Missale Romanum*, Benziger, 1942-1944 (archive.org `missale-romanum-1947`, numéros = vues).

| Fichier | Office | Latin (inchangé) | Français avant | Français après | Vue | Jours |
|---|---|---|---|---|---|---|
| `Sancti/01-08g` | 3e jour dans l’octave de l’Épiphanie | « In excélso throno vidi sedére virum… » | « Voilà que vient le Seigneur Maître… » | « Sur un trône élevé, j’ai vu… » | 113 | 1 |
| `Sancti/03-07` | S. Thomas d’Aquin, Confesseur et Docteur de l’Église | « In médio Ecclésiæ apéruit os ejus… » | « La bouche du juste méditera la… » | « Au milieu de l’assemblée, le Seigneur… » | 592 | 5 |
| `Sancti/04-27` | S. Pierre Canisius, Confesseur et Docteur de l’Église | « In médio Ecclésiæ apéruit os ejus… » | « La bouche du juste méditera la… » | « Au milieu de l’assemblée, le Seigneur… » | 626 | 4 |
| `Sancti/05-27` | S. Bède le Vénérable, Confesseur et Docteur de l’Église | « In médio Ecclésiæ apéruit os ejus… » | « La bouche du juste méditera la… » | « Au milieu de l’assemblée, le Seigneur… » | 661 | 3 |
| `Sancti/06-13` | S. Antoine de Padoue, Confesseur | « In médio Ecclésiæ apéruit os ejus… » | « La bouche du juste méditera la… » | « Au milieu de l’assemblée, le Seigneur… » | 679 (*) | 3 |
| `Sancti/06-18` | S. Éphrem le Syrien, Confesseur et Docteur de l’Église | « In médio Ecclésiæ apéruit os ejus… » | « La bouche du juste méditera la… » | « Au milieu de l’assemblée, le Seigneur… » | 683 | 4 |
| `Sancti/07-21` | Ste Praxède, Vierge | « Loquébar de testimóniis tuis in conspéctu… » | « Vous avez aimé la justice et… » | « Je parlerai de vos prescriptions devant… » | 736 | 4 |
| `Sancti/08-20` | S. Bernard, Abbé et Docteur de l’Église | « In médio Ecclésiæ apéruit os ejus… » | « La bouche du juste méditera la… » | « Au milieu de l’assemblée, le Seigneur… » | 785 | 5 |
| `Sancti/09-30` | S. Jérôme, Confesseur et Docteur de l’Église | « In médio Ecclésiæ apéruit os ejus… » | « La bouche du juste méditera la… » | « Au milieu de l’assemblée, le Seigneur… » | 827 | 5 |
| `Sancti/10-27` | Vigile des Ss. Simon et Jude, Apôtres | « Intret in conspéctu tuo, Dómine, gémitus… » | « Moi, je suis comme un olivier… » | « Que les gémissements des captifs pénètrent… » | 854 | 6 |
| `Sancti/11-24` | S. Jean de la Croix, Confesseur et Docteur de l’Église | « In médio Ecclésiæ apéruit os ejus… » | « La bouche du juste méditera la… » | « Au milieu de l’assemblée, le Seigneur… » | 884 | 5 |
| `Sancti/12-13` | Ste Lucie, Vierge et Martyre | « Dilexísti justítiam, et odísti iniquitátem: proptérea… » | « Je parlerai de vos prescriptions devant… » | « Vous avez aimé la justice et… » | 542 | 5 |
| `Tempora/Nat1-0a` | Dimanche dans l’octave de Noël | « Dum médium siléntium tenérent ómnia, et… » | « Un enfant nous est né, un… » | « Tandis qu'un profond silence enveloppait toutes… » | 96 | 1 |
| `Tempora/Pasc6-5` | Vendredi après l’octave de l’Ascension | « Exáudi, Dómine, vocem meam, qua clamávi… » | « Hommes de Galilée, pourquoi restez-vous à… » | « Écoutez, Seigneur, ma voix quand je… » | 442 | 5 |
| `Tempora/Pasc6-6` | Vigile de la Pentecôte | « Cum sanctificátus fúero in vobis, congregábo… » | « Écoutez, Seigneur, ma voix quand je… » | « Quand j'aurai fait éclater ma sainteté… » | 447 | 6 |

(*) Saint Antoine : ce missel imprime encore « Os justi ». Il est Docteur depuis 1946 (note du fichier de DO), donc « In médio » en 1954.
Vu sur l'image : *Carmelite Daily Missal*, 1953, p. 1089, « S. Anthony of Padua, Conf. and Doct. […] Mass In médio, from the Common of
Doctors » (archive.org `carmelite-daily-missal-1953`, n1133).

Vendredi après l'octave de l'Ascension : « dicitur Missa Dominicæ præcedentis ». Vigile de la Pentecôte : l'Introït est celui des messes
privées ; la fonction solennelle n'en a pas.

## Français qui manquait : 11 offices, 47 jours

La même règle le trouve, au fichier où le latin est écrit.

| Fichier | Office | Latin | Français | Jours |
|---|---|---|---|---|
| `Sancti/02-04` | S. André Corsini, Évêque et Confesseur | « Státuit ei Dóminus testaméntum pacis, et… » | « Le Seigneur a fait avec lui… » | 5 |
| `Sancti/03-06` | Stes Perpétue et Félicité, Martyres | « Me exspectavérunt peccatóres, ut pérderent me… » | « Les méchants me guettent pour me… » | 5 |
| `Sancti/03-17` | S. Patrick, Évêque et Confesseur | « Státuit ei Dóminus testaméntum pacis, et… » | « Le Seigneur a fait avec lui… » | 5 |
| `Sancti/05-10` | S. Antonin, Évêque et Confesseur | « Státuit ei Dóminus testaméntum pacis, et… » | « Le Seigneur a fait avec lui… » | 3 |
| `Sancti/05-16` | S. Ubald, Évêque et Confesseur | « Státuit ei Dóminus testaméntum pacis, et… » | « Le Seigneur a fait avec lui… » | 5 |
| `Sancti/06-11` | S. Barnabé, Apôtre | « Mihi autem nimis honoráti sunt amíci… » | « Selon moi, vos amis ont été… » | 2 |
| `Sancti/06-30` | En la Commémoraison de l’Apôtre S. Paul | « Scio, cui crédidi, et certus sum… » | « Je sais en qui j’ai cru… » | 4 |
| `Sancti/09-22` | S. Thomas de Villeneuve, Évêque et Confesseur | « Státuit ei Dóminus testaméntum pacis, et… » | « Le Seigneur a fait avec lui… » | 5 |
| `Sancti/09-sab-oct` | Samedi dans l’octave de la Nativité de la Sainte Vierge | « Salve, sancta parens, eníxa puérpera Regem… » | « Nous vous saluons, ô Mère sainte… » | 3 |
| `Sancti/10-01` | S. Remi, Évêque et Confesseur | « Státuit ei Dóminus testaméntum pacis, et… » | « Le Seigneur a fait avec lui… » | 5 |
| `Sancti/11-17` | S. Grégoire le Thaumaturge, Évêque et Confesseur | « Státuit ei Dóminus testaméntum pacis, et… » | « Le Seigneur a fait avec lui… » | 5 |

Saint Damase (11 décembre) reprend le français de son propre fichier (« conduis mes agneaux, conduis mes brebis »), même passage.

## Titre de saint Antoine de Padoue

Le titre latin de DO porte « Confessoris et Ecclesiæ Doctoris » en 1954, le titre français « Confesseur » seul. Il est maintenant « S. Antoine
de Padoue, Confesseur et Docteur de l’Église » (`engine/hebdo/names.py` ; 5 jours). Les titres de tous les offices des six années ont été
comparés au latin : aucun autre Docteur ne manquait de son titre. Un essai le garde (`test_docteurs_de_1954`).

## Coquilles de DO corrigées (`COQUILLES_INTROIT`)

- « ô Très-Haut.. » → « ô Très-Haut. » : vingt fichiers français de DO (`missa/Francais/Sancti/01-27`, `05-02`, `12-07`…) donnent ce verset avec
  un seul point ; seul `horas/Francais/Commune/C4a` en a deux.
- « Quand j'aura fait éclater » → « Quand j'aurai fait éclater » (`missa/Francais/Tempora/Pasc6-6r`) : faute de conjugaison évidente, la phrase
  est à la première personne (« je vous rassemblerai… ») et rend « Cum sanctificátus fúero ». Aucune édition imprimée de cette traduction n'a
  été vue.

À l'affichage, « V. » en tête est ôté comme « v. », et une référence vide n'est plus montrée (`introitVersCorps`).

## Toléré

Quinze offices ont le même texte dans les deux langues, mais une référence écrite autrement ou mal chez DO (« Ps 4:43 » pour « Ps 104:43 »).
Ils sont déclarés un à un dans `calendrier-introit.test.ts` ; tout autre écart fait échouer l'essai.
