# Fautes d'impression de la *Somme* corrigées d'après l'exemplaire de 1855 (1er janvier 2027)

Décision de l'utilisateur, 1er janvier 2027 : « Coquilles de la Somme : corriger d'après 1855. » Questions 1 à 43 de la
Iª pars. Livre : trad. Lachat, Paris, Vivès, 1880 (archive.org `sommetheologique01thom`, `sommetheologique02thom`). Contrôle :
exemplaire de 1855, même traduction (`sommetheologique0001thom`, `sommetheologique0002thom`).

| | |
| --- | --- |
| Fautes de 1880 corrigées : 1855 porte le bon mot | 272 |
| Fautes de notre transcription, rendues comme 1880 | 6 |
| Fautes que 1855 porte aussi, ou ne tranche pas : laissées | voir la liste à part |

## La règle

- Une faute évidente d'impression seulement, et seulement quand 1855 porte le bon mot, vu sur l'image des deux livres.
- Les écarts de mots entre les deux tirages ne sont pas des fautes : 1880 est gardé.
- La forme de 1880 reste notée dans `engine/somme/coquilles_1855.tsv`. `engine/somme/coquilles.py` l'applique aux questions ;
  `construire.py` l'appelle à la fin. Les pages de `engine/somme/texte/` restent telles que 1880 les imprime.
- L'essai `app/src/lib/somme.test.ts` vérifie chaque ligne (forme de 1880 absente, forme de 1855 une fois, à sa page). Il défait
  ensuite les corrections : les q. 1 à 13 doivent redonner l'empreinte du texte d'avant, les q. 14 à 43 les pages transcrites.

## Questions 1 à 11

Peu de leurs fautes étaient relevées. Leur texte a donc été comparé à quatre lectures de machine (1880 et 1855), et chaque
candidat vu sur l'image. Ce n'est pas une relecture entière à l'œil : une faute qui forme un vrai mot, ou une virgule, peut rester.

## Corrigées

Page : page imprimée de 1880.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| 1 | I, 3 | Ici se présente dix | Ici se présentent dix |
| 1 | I, 19 | cette sience parle | cette science parle |
| 1 | I, 21 | les signes est les chcses, les | les signes et les choses, les |
| 1 | I, 22 | l’évidence. Donc la théologie n’est par argumentative | l’évidence. Donc la théologie n’est pas argumentative |
| 1 | I, 30 | renferme-t-elle pluieurs sens | renferme-t-elle plusieurs sens |
| 1 | I, 32 | rien de néccessaire à | rien de nécessaire à |
| 2 | I, 35 | L’existence de Dieu est-elle connue par elle-même. | L’existence de Dieu est-elle connue par elle-même? |
| 2 | I, 36 | Mais on peut, comme Aristote | Mais on ne peut, comme Aristote |
| 2 | I, 41 | qui n’en saisissent par la démonstration | qui n’en saisissent pas la démonstration |
| 3 | I, 47 | les choses semblabes. | les choses semblables. |
| 3 | I, 49 | Seigneur est débout pour | Seigneur est debout pour |
| 3 | I, 54 | contre son peuple. « Donc | contre son peuple. » Donc |
| 3 | I, 60 | 2. Nous pouvons savoir | 2° Nous pouvons savoir |
| 3 | I, 61 | son essence uneautre. | son essence une autre. |
| 3 | I, 61 | sa nature, ou pour une cause étrangère | sa nature, ou par une cause étrangère |
| 3 | I, 62 | ainsi qu’on attribue pas la raison à tel ou tel animal qui en est | ainsi qu’on n’attribue pas la raison à tel ou tel animal qui en est |
| 4 | I, 80 | indéterminément,..; il est l’être de tout ce qui existe. | indéterminément....; il est l’être de tout ce qui existe. » |
| 4 | I, 82 | notre ressemblance; « et Jean | notre ressemblance; » et Jean |
| 4 | I, 83 | ressemblance est impartaite. | ressemblance est imparfaite. |
| 5 | I, 85 | 5° La nature du bon consiste-elle dans | 5° La nature du bon consiste-t-elle dans |
| 5 | I, 87 | appeler les choses être simplement | appeler les choses êtres simplement |
| 5 | I, 94 | elle n’en apas moins | elle n’en a pas moins |
| 5 | I, 94 | 3° Les mathématiques pures | 4° Les mathématiques pures |
| 5 | I, 95 | renferme, encoreune fois | renferme, encore une fois |
| 5 | I, 95 | Dans sa succession des causes | Dans la succession des causes |
| 5 | I, 96 | n’empêche pasqueces deux | n’empêche pas que ces deux |
| 5 | I, 96 | donc pas celuiqui a | donc pas celui qui a |
| 5 | I, 96 | Dieu nous acréés, parce qu’il est bon, » ces paroles ont trait à la | Dieu nous a créés, parce qu’il est bon, » ces paroles ont trait à la |
| 5 | I, 97 | La nature du bon consiste-elle dans le mode, l’espèce et l’ordre | La nature du bon consiste-t-elle dans le mode, l’espèce et l’ordre? |
| 5 | I, 97 | l’espèce etle poids | l’espèce et le poids |
| 5 | I, 98 | éminemment, il y beaucoup | éminemment, il y a beaucoup |
| 5 | I, 98 | où elles son imparfaitement | où elles sont imparfaitement |
| 5 | I, 100 | ne doit point parler autrement de l’espèce et del’ordre | ne doit point parler autrement de l’espèce et de l’ordre |
| 5 | I, 100 | Cependant on peu dire le mode, mauvais, l’espèce | Cependant on peut dire le mode mauvais, l’espèce |
| 6 | I, 104 | Le bien est ce que toutes | 2° Le bien est ce que toutes |
| 6 | I, 105 | lui attribue-t il la | lui attribue-t-il la |
| 6 | I, 106 | Dieu est il-le souverain | Dieu est-il le souverain |
| 6 | I, 107 | De la Trin., I. 2 : | De la Trin., I, 2 : |
| 6 | I, 108 | Dieu seul est-il-bon par | Dieu seul est-il bon par |
| 6 | I, 109 | qui ne soient essentiellement bonnes | qui ne soient pas essentiellement bonnes |
| 7 | I, 116 | D’un autre coté, la | D’un autre côté, la |
| 7 | I, 118 | arguments : 2° Un être créé | arguments : 1° Un être créé |
| 7 | I, 120 | est contraire a la division | est contraire à la division |
| 7 | I, 123 | Le mouvement et le temps ne sont | 4° Le mouvement et le temps ne sont |
| 9 | I, 142 | ont enseigué que | ont enseigné que |
| 9 | I, 145 | car de même, qu’il pouvoit | car de même qu’il pouvoit |
| 10 | I, 150 | lui atribuer le | lui attribuer le |
| 10 | I, 153 | point successsif, mais | point successif, mais |
| 10 | I, 154 | 5° L’éternité est une mesure | 3° L’éternité est une mesure |
| 10 | I, 156 | de l’éternité, « cela signifie | de l’éternité, » cela signifie |
| 10 | I, 158 | à l’éternié de Dieu | à l’éternité de Dieu |
| 10 | I, 159 | L’éternité diffère-telle du | L’éternité diffère-t-elle du |
| 10 | I, 161 | 3. Comme l’éternité | 3° Comme l’éternité |
| 10 | I, 162 | que » Dieu meut | que « Dieu meut |
| 11 | I, 174 | le un synonyme de l’être est opposé ou multiple par privation, comme l’indivis l’est | le un synonyme de l’être est opposé au multiple par privation, comme l’indivis l’est |
| 11 | I, 178 | non-seulemnt l’infinie | non-seulement l’infinie |
| 11 | I, 179 | la négation n’admet pas ni le plus ni le moins. Donc Dieu n’est plus un | la négation n’admet ni le plus ni le moins. Donc Dieu n’est pas plus un |
| 12 | I, 181 | Dieu par esence voient-ils les | Dieu par essence voient-ils les |
| 12 | I, 188 | l’argument, de la connoisance que nous avons | l’argument, de la connoissance que nous avons |
| 12 | I, 188 | bienheureux veront les | bienheureux verront les |
| 12 | I, 200 | de même afin, que vous | de même, afin que vous |
| 12 | I, 200 | pour cela qui’l dit à | pour cela qu’il dit à |
| 12 | I, 202 | cette lumière. créée | cette lumière, créée |
| 12 | I, 203 | infiniment, de a même manière qu’il | infiniment, de la même manière qu’il |
| 12 | I, 216 | Dieu, parce nous recevons | Dieu, parce que nous recevons |
| 12 | I, 217 | est manisfesté en | est manifesté en |
| 12 | I, 217 | été manisfesté aux | été manifesté aux |
| 12 | I, 218 | Je réponds arguments : 1° La | Je réponds aux arguments : 1° La |
| 13 | I, 224 | noms absraits pour | noms abstraits pour |
| 13 | I, 226 | exprimée par les noms que nous lui donnons. » | exprimée par les noms que nous lui donnons. |
| 13 | I, 229 | le représentent;) mais | le représentent); mais |
| 13 | I, 238 | sous le point vue qui | sous le point de vue qui |
| 13 | I, 242 | créatures réçoivent de | créatures reçoivent de |
| 13 | I, 245 | forment une semblable; car | forment une semblable; » car |
| 13 | I, 246 | de choses Ainsi la | de choses. Ainsi la |
| 13 | I, 250 | la Foi, orth., I, | la Foi orth., I, |
| 13 | I, 255 | on l’emploi pour | on l’emploie pour |
| 13 | I, 260 | envoyé vers vous. | envoyé vers vous. » |
| 13 | I, 268 | le faux. « Autre est | le faux. » Autre est |
| 14 | I, 274 | rapport. « Pourquoi | rapport. » Pourquoi |
| 14 | I, 278 | Trin., VII : » Etre, pour | Trin., VII : « Etre, pour |
| 14 | I, 296 | la privation » Or | la privation. » Or |
| 14 | I, 299 | Prov. XVI, 2; « Toutes | Prov. XVI, 2 : « Toutes |
| 14 | I, 303 | cependant les ètres qui ont | cependant les êtres qui ont |
| 14 | I, 303 | Mais quelques uns disent | Mais quelques-uns disent |
| 14 | I, 304 | des autres Enfin | des autres. Enfin |
| 14 | I, 304 | composé de parties. | composée de parties. |
| 14 | I, 304 | par partie Or il | par partie. Or il |
| 14 | I, 305 | effets nécessaires Or la | effets nécessaires. Or la |
| 14 | I, 308 | les connoit encore | les connoît encore |
| 14 | I, 309 | prochaine. « Cette solution n’en | prochaine. Cette solution n’en |
| 14 | I, 310 | la suivent Malgré cela, | la suivent. Malgré cela, |
| 14 | I, 311 | noir, « est fausse de | noir, » est fausse de |
| 14 | I, 311 | énonciation : » Le corbeau noir | énonciation : « Le corbeau noir |
| 14 | I, 314 | plus naitre. Donc | plus naître. Donc |
| 14 | I, 314 | aux choses crées, comme | aux choses créées, comme |
| 14 | I, 315 | faudroit qu’il vint à connoître | faudroit qu’il vînt à connoître |
| 15 | I, 323 | 4° D une autre part, | 4° D’une autre part, |
| 15 | I, 325 | 46, les types du tout ce qu’il | 46, les types de tout ce qu’il |
| 15 | I, 325 | ne detruit-elle pas | ne détruit-elle pas |
| 16 | I, 331 | cette définition : » Le vrai est ce | cette définition : « Le vrai est ce |
| 16 | I, 337 | toujours ctete dernière | toujours cette dernière |
| 16 | I, 338 | Le non être n’est | Le non-être n’est |
| 16 | I, 340 | et l’intelligenee se | et l’intelligence se |
| 16 | I, 341 | vérité comsidérée comme | vérité considérée comme |
| 16 | I, 342 | arguments : 1 Bien que Dieu | arguments : 1° Bien que Dieu |
| 16 | I, 343 | De Trin, XIV., 8 : | De Trin., XIV, 8 : |
| 16 | I, 345 | même la vérite divine enfante | même la vérité divine enfante |
| 16 | I, 345 | face de l homme produit | face de l’homme produit |
| 16 | I, 346 | créée : dor la vérité | créée : donc la vérité |
| 16 | I, 346 | seroit un jour Or les propositions | seroit un jour. Or les propositions |
| 16 | I, 348 | à l’instan même. Pourquoi | à l’instant même. Pourquoi |
| 16 | I, 348 | rendoit futures Eh bien, | rendoit futures. Eh bien, |
| 16 | I, 348 | vérité fût il n’étoit | vérité fût, il n’étoit |
| 16 | I, 348 | De lib. Arb, II, 12 | De lib. Arb., II, 12 |
| 16 | I, 351 | ensuite une verité de signification, | ensuite une vérité de signification, |
| 17 | I, 352 | apparences Donc | apparences. Donc |
| 17 | I, 352 | ver. Rel., XXXIV; « Tout | ver. Rel., XXXIV : « Tout |
| 17 | I, 354 | ce passage Ps. IV, | ce passage, Ps. IV, |
| 17 | I, 355 | vérité, disje, et | vérité, dis-je, et |
| 17 | I, 355 | II, 6 : » Ces objets-là | II, 6 : « Ces objets-là |
| 17 | I, 358 | donc rompés par | donc trompés par |
| 17 | I, 358 | qui n’exsistent pas, | qui n’existent pas, |
| 17 | I, 359 | peut done errer | peut donc errer |
| 17 | I, 361 | ne perçoit rien | ne perçoit rien. |
| 18 | I, 374 | cas. Vainenent remarqueroit-on | cas. Vainement remarqueroit-on |
| 18 | I, 374 | l’agent moteur Puis donc | l’agent moteur. Puis donc |
| 18 | I, 375 | Augustin dit De ver. Rel., | Augustin dit, De ver. Rel., |
| 18 | I, 376 | comme connoisance est | comme connoissance est |
| 19 | I, 378 | 2° Dieu veut il autre chose | 2° Dieu veut-il autre chose |
| 19 | I, 391 | son essence. il s’ensuit | son essence, il s’ensuit |
| 19 | I, 397 | veut antécédemmeut n’arrive | veut antécédemment n’arrive |
| 19 | I, 400 | qui prévoquoit mes | qui provoquoit mes |
| 19 | I, 401 | aux arguments : La parole | aux arguments : 1° La parole |
| 19 | I, 412 | lorsque nons lui | lorsque nous lui |
| 19 | I, 414 | et promet d’opérer | et permet d’opérer |
| 19 | I, 414 | L’opération et la permission se | 3° L’opération et la permission se |
| 19 | I, 415 | agit directement on indirectement | agit directement ou indirectement |
| 19 | I, 416 | diverses maniéres qu’on | diverses manières qu’on |
| 20 | I, 422 | sa volonté Sous ce | sa volonté. Sous ce |
| 20 | I, 425 | Et nons-mêmes, comment | Et nous-mêmes, comment |
| 20 | I, 425 | 3 On n’a d’amitié | 3° On n’a d’amitié |
| 20 | I, 426 | chose qu’une a son | chose qu’une autre a son |
| 20 | I, 428 | lisons, Hébr, II, | lisons, Hébr., II, |
| 20 | I, 428 | n’a point prit la | n’a point pris la |
| 20 | I, 429 | de pénitenee. » | de pénitence. » |
| 20 | I, 430 | bien; e’est qu’il | bien; c’est qu’il |
| 20 | I, 431 | que Jésus Christ aimoit | que Jésus-Christ aimoit |
| 20 | I, 432 | les esprits, disent | les esprits, » disent |
| 20 | I, 432 | pénitence. Cepcndant il | pénitence. Cependant il |
| 20 | I, 432 | XVI, 2, ct non pas le | XVI, 2, et non pas le |
| 20 | I, 432 | relève ordiuairement de | relève ordinairement de |
| 21 | I, 434 | aime la justice. | aime la justice. » |
| 21 | I, 437 | les créatures Le premier | les créatures. Le premier |
| 21 | I, 438 | le meritent; quand | le méritent; quand |
| 21 | I, 442 | a donné. « On voit | a donné. » On voit |
| 21 | I, 442 | les aecorde pour | les accorde pour |
| 21 | I, 442 | la misércorde, loin | la miséricorde, loin |
| 21 | I, 442 | il les livres gratuitement, | il les livre gratuitement, |
| 21 | I, 443 | attribue la conversation des Juifs | attribue la conversion des Juifs |
| 21 | I, 444 | la misércorde se | la miséricorde se |
| 21 | I, 444 | œuvres. D abord il | œuvres. D’abord il |
| 21 | I, 445 | les unes des autres. | les unes que les autres. |
| 21 | I, 445 | 1° Si l on attribue | 1° Si l’on attribue |
| 21 | I, 445 | doit des mais à | doit des mains à |
| 21 | I, 446 | celles des païens, | celle des païens, |
| 21 | I, 446 | Madeleine, Luc, VII 47 : « | Madeleine, Luc, VII, 47 : « |
| 22 | I, 447 | que l’Étre infiniment | que l’Etre infiniment |
| 22 | I, 447 | qui concernant tout | qui concernent tout |
| 22 | I, 448 | votre providence. | votre providence. » |
| 22 | I, 448 | la Sagesse XIV, 3 | la Sagesse, XIV, 3 |
| 22 | I, 449 | là précisement ce | là précisément ce |
| 22 | I, 452 | dit, Ethic, VI, 9 | dit, Ethic., VI, 9 |
| 22 | I, 452 | cœur. « Donc toutes | cœur. » Donc toutes |
| 22 | I, 452 | 13 : » Je les ai | 13 : « Je les ai |
| 22 | I, 458 | XXIV, 11 « Celui-là | XXIV, 11 : « Celui-là |
| 22 | I, 458 | lui-même, qu’il l’a créé par | lui-même, qui l’a créé par |
| 22 | I, 461 | Donc la providence rend nécessaire les choses qu’elle préordonne. | Donc la providence rend nécessaires les choses qu’elle préordonne. |
| 22 | I, 461 | des hommes. « Donc | des hommes. » Donc |
| 22 | I, 462 | Je répond aux arguments : 1° Non-seulement | Je réponds aux arguments : 1° Non-seulement |
| 23 | I, 464 | De orth. fid, II, 30 | De orth. fid., II, 30 |
| 23 | I, 464 | saints peuvent-elle contribuer | saints peuvent-elles contribuer |
| 23 | I, 466 | la préexistance de | la préexistence de |
| 23 | I, 466 | Je répond aux arguments : 1° Prédéterminer, | Je réponds aux arguments : 1° Prédéterminer, |
| 23 | I, 467 | physique. Le saint docteur dans | physique. Le saint docteur dit dans |
| 23 | I, 470 | prédestinée, mais Dieu qui | prédestinée, mais dans Dieu qui |
| 23 | I, 473 | perte éternelle Mais on | perte éternelle. Mais on |
| 23 | I, 477 | sa fin Et lorsqu’on | sa fin. Et lorsqu’on |
| 23 | I, 479 | 14 : » Y a-t-il en | 14 : « Y a-t-il en |
| 23 | I, 479 | les répouve d’après | les réprouve d’après |
| 23 | I, 482 | le drenier, s’est | le dernier, s’est |
| 23 | I, 483 | la prépestination sous | la prédestination sous |
| 23 | I, 484 | général, la predestination a pour | général, la prédestination a pour |
| 23 | I, 485 | pas celui-la. » | pas celui-là. » |
| 23 | I, 485 | dit, Tract XXVI : | dit, Tract. XXVI : |
| 23 | I, 486 | prédestination etoit certaine, | prédestination étoit certaine, |
| 23 | I, 486 | saint Matthieu. XX, 14 | saint Matthieu, XX, 14 |
| 23 | I, 487 | détruisant la liberte de l’homme. | détruisant la liberté de l’homme. |
| 23 | I, 487 | lesquelles sont | lesquels sont |
| 23 | I, 489 | quand on concidère la chose | quand on considère la chose |
| 23 | I, 489 | le nombre des prédestines n’est pas certain. | le nombre des prédestinés n’est pas certain. |
| 23 | I, 489 | Le nombre des prédestinés est il certain? | Le nombre des prédestinés est-il certain? |
| 23 | I, 490 | conseils éternels, | conseils éternels. |
| 23 | I, 490 | et gratiâ, XIII, : « Le | et gratiâ, XIII : « Le |
| 23 | I, 492 | des reprouvés : | des réprouvés : |
| 23 | I, 493 | en est peut qui aient | en est peu qui aient |
| 23 | I, 500 | est dit, Rom., XI, 34 : » Qui | est dit, Rom., XI, 34 : « Qui |
| 24 | I, 501 | 32 : » Tout cela | 32 : « Tout cela |
| 24 | I, 503 | les répouvés de | les réprouvés de |
| 24 | I, 504 | ne regarde t-il que | ne regarde-t-il que |
| 24 | I, 505 | Je réponds aux auguments : 1° La | Je réponds aux arguments : 1° La |
| 24 | I, 506 | 13 : » Le livre de | 13 : « Le livre de |
| 24 | I, 508 | varier elle même. | varier elle-même. |
| 24 | I, 508 | de nouvau selon | de nouveau selon |
| 25 | I, 509 | La puissauce est | La puissance est |
| 25 | I, 509 | Apres avoir parlé | Après avoir parlé |
| 25 | I, 513 | Aristote approuve que, | Aristote prouve que, |
| 25 | I, 517 | Dieu à convaincu | Dieu a convaincu |
| 25 | I, 517 | Il l’a convaincu de | Il l’a convaincue de |
| 25 | I, 520 | un antécédant et | un antécédent et |
| 25 | I, 522 | par soi, même rendre | par soi, comme rendre |
| 25 | I, 522 | par accident Mais que | par accident. Mais que |
| 25 | I, 523 | 2 De même que Dieu | 2° De même que Dieu |
| 25 | I, 523 | vraies. « Et le | vraies. » Et le |
| 25 | I, 524 | seroit ni bon convenable aux | seroit ni bon ni convenable aux |
| 25 | I, 524 | ce qu’il est bon | ce qui est bon |
| 25 | I, 525 | qu’il ne fait pas | qu’il ne fait pas. |
| 25 | I, 526 | l’une ou l’autre; | l’une de l’autre; |
| 25 | I, 527 | est surbordonnée à | est subordonnée à |
| 25 | I, 527 | proposition est fause; car elle | proposition est fausse; car elle |
| 25 | I, 528 | X : » Les choses sont | X : « Les choses sont |
| 25 | I, 529 | Vierge Marie es exaltée | Vierge Marie est exaltée |
| 25 | I, 531 | susbstantivement, | substantivement, |
| 26 | I, 536 | son iutelligence. Or | son intelligence. Or |
| 26 | I, 537 | tandis qu elle est | tandis qu’elle est |
| 27 | II, 1 | a-t-il processionem Dieu? 2° | a-t-il procession en Dieu? 2° |
| 27 | II, 2 | qu’on puisse appeller génération? 3° | qu’on puisse appeler génération? 3° |
| 27 | II, 3 | VIII, 42 : Je procède | VIII, 42 : « Je procède |
| 27 | II, 9 | dite, i faut que | dite, il faut que |
| 27 | II, 13 | bien-aimé, XVI, 16 : | bien-aimé, XIV, 16 : |
| 27 | II, 17 | personnes divines Voilà comment | personnes divines. Voilà comment |
| 28 | II, 20 | dit, De Trin, IV | dit, De Trin., IV |
| 28 | II, 28 | extrême opposé Il est | extrême opposé. Il est |
| 28 | II, 33 | 4° Légalité, la | 4° L’égalité, la |
| 28 | II, 33 | Les relations réelles sont déterminées | 2° Les relations réelles sont déterminées |
| 28 | II, 34 | l’autre, s’avoir : | l’autre, savoir : |
| 29 | II, 40 | Donc l ne falloit pas | Donc il ne falloit pas |
| 29 | II, 40 | donnée précédement est | donnée précédemment est |
| 29 | II, 43 | La personne est-telle la | La personne est-elle la |
| 29 | II, 45 | substances individuelle; | substance individuelle; |
| 29 | II, 52 | il n’y point de | il n’y a point de |
| 29 | II, 56 | individu. Quest-ce donc | individu. Qu’est-ce donc |
| 29 | II, 57 | ciel? » Trois personnes. | ciel? Trois personnes. » |
| 29 | II, 57 | demande : « Quest-ce que l’homme? | demande : « Qu’est-ce que l’homme? |
| 29 | II, 57 | la question : Quest-ce | la question : Qu’est-ce |
| 30 | II, 60 | sorte qn’elles ne | sorte qu’elles ne |
| 30 | II, 60 | « trois personnes; car | « trois personnes; » car |
| 30 | II, 60 | se distingnent point | se distinguent point |
| 30 | II, 72 | pas suffisament la | pas suffisamment la |
| 30 | II, 72 | la quantité Cette sorte | la quantité. Cette sorte |
| 30 | II, 72 | on l’aplique, la | on l’applique, la |
| 30 | II, 73 | en Dieu. tandis qu’il | en Dieu, tandis qu’il |
| 30 | II, 73 | Saint-Esprit 1° | Saint-Esprit. 1° |
| 31 | II, 79 | pluralité de personne en | pluralité de personnes en |
| 31 | II, 79 | nature divine Donc il | nature divine. Donc il |
| 31 | II, 80 | ordre social Or le | ordre social. Or le |
| 31 | II, 80 | inégale. Il n y a | inégale. Il n’y a |
| 31 | II, 86 | » de mêmr nous pouvons | » de même nous pouvons |
| 31 | II, 86 | sage. » Oe l’évêque d’Hippone | sage. » Or l’évêque d’Hippone |
| 31 | II, 90 | peut ces remplacer par | peut les remplacer par |
| 31 | II, 91 | mettre un aute mot à | mettre un autre mot à |
| 39 | II, 214 | concrets peuvent-ils se dire de la personne | concrets peuvent-ils se dire de la personne? |

## Fautes de notre transcription

1880 imprime déjà la seconde forme.

| Question | Tome, page | Avant | Après |
| --- | --- | --- | --- |
| 3 | I, 48 | tes regards pour-roient-ils | tes regards pourroient-ils |
| 3 | I, 51 | un corps ne ment point | un corps ne meut point |
| 5 | I, 85 | Le bon différe-t-il de | Le bon diffère-t-il de |
| 5 | I, 96 | enfin paroit le bien | enfin paroît le bien |
| 9 | I, 145 | dont la nonexistence n’entraîne | dont la non-existence n’entraîne |
| 11 | I, 180 | et souveraincment indivisée | et souverainement indivisée |

## Liste à part : fautes laissées

L'exemplaire de 1855 porte la même faute, ou ne permet pas de trancher. Page du scan de 1880, comme dans
`engine/somme/texte/A_REPRENDRE.txt` (page imprimée : moins 3 au tome I, moins 9 au tome II).

- **Tome I** : 51 « I, 3; » ; 76 « preticipé » (participé) ; 181 numéro « 2° » absent (q. 11 a. 3) ; 192 « dependant » ; 209 et 211
  parenthèses mal appariées ; 214 « XXV, 16 » ; 222, 262, 403, 435 (« foible mortel »), 493 (« diminué ») guillemets non appariés ; 244 et 271
  « pour » sans suite claire ; 270 phrase sans verbe ; 377 « Tout est-il vie en Dieu. » ; 394 « liv des » (1855 dit autre chose) ;
  454 « comme nons l'avons vu » (1855 omet le mot).
- **Tome II** : 86 « Il paroît… ? » ; 109 « I Cor., 7 et 8 » ; 117 « propriétes » ; 119 guillemet non fermé ; 125 « direc eci » ; 137 « grcae » ;
  142 « circonstanccs » ; 151 « n'entraìne » ; 161 « attributif » ; 166 « notionelles » ; 192 « nom propre du Saint-Esprit? » ; 198 guillemet non
  fermé, « qu'il sortit », « bien qu'il ne la soit pas » ; 223 « l'emploi-t-il » ; 227 « s'unit le mot Dieu » ; 233 « un adjectifs » ; 242 « vivent le
  l'âme » ; 244 « s'aproprier » ; 245 « pronon », « hyposthases », « notionels » ; 247 « naitre » ; 248 « proprietés » ; 251 « denote » ;
  256 « précédent-ils » ; 259 « De Trin., : », guillemet inversé, « attibuer » ; 262 guillemet non ouvert, « Augustion » ; 269 « XV, 131 » ;
  272 « puissanee » ; 276 guillemet non fermé, « le père engendre » ; 281-282 « 3° » imprimé deux fois ; 288 « plus on moins » ; 295 « II. 6 » ;
  310 « IV. 20 » ; 312 « mais nous ne le possédons, mais il n'habite » (un mot manque) ; 320 « se fait â l'égard ».

Après la p. 105 du tome II environ, les deux exemplaires sont du même tirage : ils ont donc les mêmes fautes. Il faudrait une
troisième édition pour les trancher.

Les fautes des « (Conclusion. — …) » ne comptent pas : ces résumés ne sont pas repris dans l'app.

## Questions 44 à 49

Livrées le 1er janvier 2027, avec la même règle dès le départ.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| 44 | II, 331 | soit dans son esprit Or, tout | soit dans son esprit. Or, tout |
| 45 | II, 346 | les choses composees | les choses composées |
| 46 | II, 364 | la durée des choses créées (sans point) | la durée des choses créées. |
| 46 | II, 365 | avant qu'il fût Or ce | avant qu'il fût. Or ce |
| 46 | II, 370 | pas que le corps incorruptibles | pas que les corps incorruptibles |
| 46 | II, 370 | qu'ils n'on pas commencé | qu'ils n'ont pas commencé |
| 49 | II, 416 | Nous devonsdonc | Nous devons donc |
| 49 | II, 421 | cause de tous les maux (sans point) | cause de tous les maux. |

Laissées, 1855 les porte aussi (page du scan) : 341 « tautôt » ; 344 « Il paraît » ; 376 « pour mesure, Donc » ; 387 « les uns le autres » ;
398 « suprème » ; 403 et 404 « une essence? » ; 407 « être on non-être » ; 412 « 2. » pour « 2° » ; 416 et 423 point au lieu de « ? » ; 427 « Amos., » ;
429 « 4° » après « 2° » ; 430 « 5° » pour « 4° ».

### Français et latin ne disent pas la même chose (q. 44 à 49)

Vu sur l'image : 1880 et 1855 portent le même texte. Gardé tel quel.

| Endroit | Lachat | Latin |
| --- | --- | --- |
| q. 44 a. 2, corps | formes accidentelles pour « cette chose-ci », substantielles pour « telle » | l'inverse |
| q. 45 a. 3, obj. 3 | « elle en seroit le sujet » | *accidens eius* |
| q. 45 a. 6, rép. 2 | « la sagesse qui gouverne » (au Saint-Esprit) | *bonitas* |
| q. 46 a. 1, rép. 8 | « avant le temps » | *prior mundo duratione* |
| q. 46 a. 3, obj. 1 | « principalement dans le monde corporel, la durée successive pour mesure » | *non mensurat… praecipue incorporalium* |
| q. 47 a. 3, corps | « l'ordre universel manifeste l'ordre du monde » | *unitatem mundi* |
| q. 49 a. 2, rép. 3 | « la perte du navire » | *nautae* |

Petites singularités, les mêmes dans les deux éditions : q. 45 a. 7 « le verbe conçu et l'amour procédants » ; q. 46 a. 2, obj. 7 « le Père… du Fils »
(majuscules) ; q. 46 a. 3 « Ps. CIII, 14 » (pour 24) ; q. 47 a. 1 « l'ont attribué » ; q. 48 a. 1 « l'être et la perfection constitue » ; q. 48 a. 2
« degrés de bontés ».

## Questions 50 à 64

Livrées le 1er janvier 2027 (traité des anges, fin du tome II), avec la même règle dès le départ.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| 52 | II, 465 | à la fois dans le même lieu. (titre) | à la fois dans le même lieu? |
| 53 | II, 476 | hors de toute proportiou | hors de toute proportion |
| 54 | II, 481 | De la connoissance des anges (sans point) | De la connoissance des anges. |
| 54 | II, 493 | similitude de l'objet et non | similitude de l'objet, et non |
| 56 | II, 512 | a présidé à la format on | a présidé à la formation |
| 57 | II, 530 | Dieu seul les connoît, Or, que | Dieu seul les connoît. Or, que |
| 58 | II, 538 | 3 Le Livre des Causes | 3° Le Livre des Causes |
| 58 | II, 542 | qu'un seul objet (sans point) | qu'un seul objet. |
| 58 | II, 544 | qu'elle connoissoient | qu'elles connoissoient |
| 58 | II, 545 | quaud je connois | quand je connois |
| 61 | II, 590 | existant en elle-meme | existant en elle-même |

Laissées, 1855 les porte aussi (page du scan) : 444 « paroit » ; 448 « convainquant » ; 449 « la dernière différence qui les constituent » ;
463 « refléchir » ; 482 « ils ne peuvent », « atoujours » ; 485 « 'unité » ; 487 « précèdent » ; 490 « de ce qui concernent » ; 491 « creature » ;
495 « Je reponds », « 3° » après « 1° » ; 499 « perçoi » ; 501 « l'avous » ; 503 « superieurs », « inferieurs » ; 504 « intelligenc » ;
506 « un connoissance » ; 508 « naturedes » ; 510 titre fini par un point ; 517 « pupile » ; 542 « revéler », « genéral » ; 544 « Davit » ;
550 « séparement » ; 557 « verités » ; 558 « attribue au démons » ; 564 « verpertinale » ; 568 « l'appetit » ; 574 « delibération » ; 582 « ce quit suit » ;
591 « qu'eux-mêmes? » ; 607 « beatification » ; 608 « créés bienheureux? » ; 616 et 691 guillemets ; 627 « connoisance » ; 637 « doiture » ;
639 « La mal » ; 642 « conçoît » ; 686 « épouve » ; 690 « episcopal ».

Mots qui semblent pris l'un pour l'autre, les mêmes dans les deux éditions, gardés : 521 « une intelligence infinie ne peut être franchie » (pour
« distance ») ; 582 « connoissance naturelle » (pour « dilection ») ; 584 « l'intelligence veut les principes » (pour « connoît ») ; 652 « dès le premier
instant de sa volonté » (pour « création »).

Écarts de mots entre 1880 et 1855, 1880 gardé : 526 « matérielles » / « immatérielles » ; 553 « reçu » / « perçu » ; 564 « est du soir » / « est du matin ».

## Questions 65 à 74

Lues le 1er et le 2 janvier 2027 (l'œuvre des six jours, début du tome III), avec la même règle.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| 65 | III, 11 | par degrès uccessifs | par degrès successifs |
| 67 | III, 38 | des Noms divins (sans point) | des Noms divins. |
| 69 | III, 69 | dû être rappele | dû être rappelé |
| 70 | III, 76 | rapport dessens | rapport des sens |

Laissées, 1855 les porte aussi (page du scan) : 20 « degrès » ; 22 « De Trin, » ; 25 « eté » ; 26 question finie par un point ; 35 « non pas rapport » ;
37 « un partie diaphane » ; 38 « le terre » ; 40 « a du être », « permiers » ; 41 « a t-il », « 12,dit » ; 46 « fai » ; 65 « pissance » ; 75 « autres,il » ;
79 « aparition », « parusent » ; 86 « utilitédes », « et aisse pas » ; 88 « l'homme Et », « parfaitprécède », « cependan », « naturesur » ; 89 « ile ne sont » ;
94 « résultede » ; 98 et 119 guillemet fermant seul ; 103 « Gal., IV, 84 » ; 104 « siégeait » ; 107 « ui-même » ; 121 « puis qu'il » ; 122 « S. Jean., ».

Mots qui semblent pris l'un pour l'autre, les mêmes dans les deux éditions, gardés : 11 « des eaux qui étoient au-dessus » (pour « au-dessous ») ;
32 « que le feu ait été représenté par le feu ».

Aucun écart de mots entre 1880 et 1855 dans ces pages.

## Questions 75 à 78

Lues le 2 janvier 2027 (l'ame, son union avec le corps, ses puissances), avec la même règle.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| 77 | III, 204 | De Dogm eccl. | De Dogm. eccl. |
| 78 | III, 215 | du froid et du chaud de l'humide | du froid et du chaud, de l'humide |

Laissées, 1855 les porte aussi (page du scan) : 130 « on exclut la l'idée » ; 137 « dans Arioste » (pour « Aristote ») ; 139 « comme est un l'acte
premier », « ily a » ; 140 « De div. Nom, » ; 169 « cemme » ; 173 « ormes des éléments » ; 176 « De anima., » ; 178 « Volà » ; 181 « imposslble » ; 182 « regit » ;
183 « resulte » ; 184 « amimaux » ; 189 « la partie du corps qui est prédisposé » ; 190 « De Trin., IX, 42 » ; 192 « aucucune » ; 195 « subtantielles » ;
197 « au-dessous l'homme » ; 211 « leparfait » ; 214 « retracte-t-il » ; 215 « les seules qui se lient la vertu » ; 220 « doitpas » ; 229 « admetttre » ;
230 « XII, 6. établit » ; 233 « spontané et subit des choses passées ».

Écarts de mots entre les deux éditions, 1880 gardé :

| Page du scan | 1880 | 1855 |
| --- | --- | --- |
| 126 | dit au contraire De Trin., VI : | dit au contraire : |
| 127 | le Philosophe Physic., VIII, | le Philosophe (Physic., VIII), |
| 132 | tribuoient l'une et l'autre | tribuoient l'une à l'autre |
| 133 | Dans un être quelconque, en effet, l'être et l'action sont toujours de même nature. | Tous les individus de la même espèce ont, encore une fois, le même être et la même action. |

## Questions 79 à 83

Lues le 2 janvier 2027 (l'intelligence, l'appétit, la volonté, le libre arbitre), avec la même règle.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| 79 | III, 259 | aux choses jugées (sans point) | aux choses jugées. |
| 79 | III, 267 | egalement | également |
| 80 | III, 270 | comme en deux diverses puissances (sans signe) | puissances? |
| 83 | III, 302 | du libre arbitre (sans point) | du libre arbitre. |

Laissées, 1855 les porte aussi (page du scan) : 242 « en ce que il obéit » ; 243 « Si l'en objecte » ; 244, 270 « en actes » ; 264 « II, 22., dit » ; 265 « la voix de déduction » ;
271 « le même acteur » ; 273 numéro « 2° » omis ; 274 « semblant former », « était » ; 279 « genéral » ; 283 « quel es êtres » ; 284 « réthorique » ; 290 « conservation inhérente » ;
302 « qne », « connnoissance » ; 308 « raisonnnable » ; 310 « QUESTION LXXIII » (pour LXXXIII) ; 316 « facultédé signe » ; 318 guillemet jamais fermé ; 320 « il ait une autre », « sauroît ».

Aucun écart de mots entre 1880 et 1855 dans ces pages.

## Questions 84 à 86

Lues le 2 janvier 2027 (comment l'ame connoît les choses matérielles), avec la même règle.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| 86 | III, 383 | elle n'est plus inaccessibie | elle n'est plus inaccessible |

Laissées, 1855 les porte aussi (page du scan) : 322 « an-dessous » ; 337 « en ce que Avicenne » ; 345 « impresssion » ; 353 « De sumno » ; 357 « des êtres individuels, lesquelles » ;
360 « les propriétés… être considérés » ; 364 « le chose connue » ; 370 « ont les premières » (pour sont) ; 372 « tous les homme père » ; 375 « à celle de effets » ;
376 « comme un homme une maison » ; 386 « des for es » (formes, lettre tombée) ; 388 « sensés savoir » ; 389 « definit » ; 393 « materielles » ; 398 « Quand il s'agit, toutefois ».

Écart de ponctuation, 1880 gardé : 360 « réellement abstraites, » (1855 : point-virgule). Aucun écart de mots entre 1880 et 1855 dans ces pages.

## Questions 87 à 89

Lues le 2 janvier 2027 (l'ame se connoît, ce qui est au-dessus d'elle, l'ame séparée du corps), avec la même règle.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| 87 | III, 399 | aussi bien que les puissances (sans point) | les puissances. |
| 89 | III, 435 | il s'ensuit bue l'ame séparée | il s'ensuit que l'ame séparée |

Laissées, 1855 les porte aussi (page du scan) : 405 « Un chose » ; 407, 414 « connoit » (titres) ; 408 « un habitude » ; 409 « l'odre des objets » ; 422 « Il paroît qne » ;
434, 444 « acquièrt » ; 439 « particuler » ; 446 « separée », « agît » ; 451 « l'autoritédu livre ».

Aucun écart de mots entre 1880 et 1855 dans ces pages.

## Questions 90 à 95

Lues le 2 janvier 2027 (la création de l'homme et de la femme, l'image de Dieu, l'état du premier homme), avec la même règle.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| 90 | III, 442 | de la première production de l'homme Et ici | de la première production de l'homme. Et ici |
| 95 | III, 521 | a le Saint Esprit. | a le Saint-Esprit. |
| 95 | III, 522 | Donc l'homme, lui aussi. fut créé | Donc l'homme, lui aussi, fut créé |

Blancs tombés en 1880, remis d'après 1855 : scan 479 « lesexe », 492 « C'estdans ».

Laissées, 1855 les porte aussi (page du scan) : 460 « été,selon » ; 473 « n'étant pas pas affaissé » ; 475 « saint Angustin » ; 476 « IV Corinth. », « il souffia », « ce souffie divin » ;
496 « le troisième » (pour « la ») ; 526 « developpée » ; 528 « dicernement ». Guillemets jamais fermés : 498, 508, 526, 527, 528.

Gardé comme en 1880 : 528 « l'amour de sa propre excellence et une pensée d'orgueil » (1855 : « excellence, »).

Aucun écart de mots entre 1880 et 1855 dans ces pages.

## Questions 96 à 102

Lues le 2 janvier 2027 (l'état d'innocence, les enfants dans cet état, le paradis), avec la même règle.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| 98 | III, 564 | de la génération, c est la corruption | de la génération, c'est la corruption |

Blanc mal placé en 1880, remis d'après 1855 : scan 573 « en revenirà dire ».

Laissées, 1855 les porte aussi (page du scan) : 550 « pas empire » ; 558 « possèdera » ; 567 « leur perfection, Par conséquent » et « les avoit fait » ; 578 « a été créé consiste », sans virgule ;
583 « les concours » ; 589 « quelqnes obstacles » ; 592 « cemme un séjour ».

Aucun écart de mots entre 1880 et 1855 dans ces pages.

## Questions 103 à 110

Lues le 2 janvier 2027 (le gouvernement du monde, la parole, les hiérarchies et l'action des anges), avec la même règle. Les q. 106 et suivantes sont au tome IV
(`sommetheologique04thom`, 1880 ; `sommetheologique0004thom`, 1855).

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| 105 | III, 634 | toute son entité puisqu'elle | toute son entité, puisqu'elle |
| 108 | IV, 45 | des ordres spéciaux | des ordres spéciaux. |
| 108 | IV, 55 | le bien d'un individu De là | le bien d'un individu. De là |
| 108 | IV, 57 | après le jour du jugement | après le jour du jugement? |
| 108 | IV, 60 | au contraire, des saints « Ils | au contraire, des saints : « Ils |

Blanc mal placé en 1880, remis d'après 1855 : t. IV, scan 22 « ang eàun ».

Laissées, 1855 les porte aussi (page du scan). Tome III : 602 « l'uuivers » ; 609 « sagesse du Dieu ». Tome IV : 16 « nepeut » ; 17 « réprésente » ; 48 « autres;» » ;
53 « Metaph., 52 » ; 54 « recoit » ; 56 « etcelle-ci », « est plus excellent que leur connoissance » ; 69 « I. Cor. » ; 71 « dit in IV Dialog. » ; 73 « Lorsque l'ânesse eût vu » ; 77 « Nom.,VII ».

Gardé comme en 1880 : t. IV, 21 « également, » (1855 : « ; »).

Aucun écart de mots entre 1880 et 1855 dans ces pages.

## Questions 111 à 119

Lues le 2 janvier 2027 (l'action des anges et des démons sur les hommes, les anges gardiens, les corps célestes, le destin, l'homme), tome IV, avec la même règle.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| 112 | IV, 93 | L'occupation extérieure empèche | L'occupation extérieure empêche |
| 113 | IV, 107 | préposé a sa garde | préposé à sa garde |
| 113 | IV, 110 | préposés a la garde | préposés à la garde |
| 117 | IV, 176 | dans la realité | dans la réalité |
| 119 | IV, 202 | à l'é at passif | à l'état passif |

Le point manque en 1880 après « QUESTION CXIII » (104) ; l'intitulé n'est pas repris dans l'app.

Laissées, 1855 les porte aussi (page du scan) : 87 « « 1° L'imagination », guillemet avant le numéro ; 90 « ἀορασια » sans accent ; 96 « envové » ; 98 « elle consistent » ; 116 « reçevoit » ; 120 « ne sont causés » ;
122 « il n'y pas de lutte » ; 135 « Quæst. LXXXIII. « Quand », guillemet jamais fermé ; 138 « la contraire » ; 140 « le nature » ; 152 « Or l'agent, est » ; 172 « dejà » ; 194 « ne fut compris » ;
200 « n'ajouteroit rien à ces corps, seroit » ; 202 « sensé ».

Aucun écart de mots entre 1880 et 1855 dans ces pages.

## Iª-IIæ, questions 1 à 5

Lues le 2 janvier 2027 (le prologue de la partie, la fin dernière, la béatitude), tome IV, avec la même règle.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| Iª-IIæ 1 | IV, 212 | doué de cette faculté (sans point) | doué de cette faculté. |

Laissées, 1855 les porte aussi (page du scan) : 209 « êtres faites » ; 211 « naurelle » ; 218 « progession » ; 230 « derniers » pour « deniers » (une note le dit) ; 245 « la matière, : d'où » ; 247 « l'appetit » ;
259 « etles » ; 264 « préable » ; 279 « delà » ; 291 « qu'ils n'en est pas ainsi » ; 297 « 5° » pour « 3° » (une note le dit) ; 301 « facon » ; 305 « d'un côte » ; 315 « parfaiet ».

Aucun écart de mots entre 1880 et 1855 dans ces pages.

## Prologue de la Somme ; Iª-IIæ, questions 6 à 10

Lus le 2 janvier 2027, tome I (prologue général) et tome IV (le volontaire, les circonstances, la volonté et ce qui la meut), avec la même règle.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| Iª 1 (prologue) | I, 4 | III, 1-2, : « | III, 1-2 : « |
| Iª-IIæ 6 | IV, 341 | selon cette notion. ou | selon cette notion, ou |

Laissées, 1855 les porte aussi (page du scan) : 341 « non-seument » et « ou peut » pour « on peut » ; 345 « La premiere » ; 357 « eu second lieu » ; 371 « àla vérité » ;
388 « III. Ethic. » ; 389 « je haïs », « Quoique il y ait », « aux arguments. ». Page 378, un « e » est imprimé à l'envers dans les deux (« de même ») : lu « e ».

Aucun écart de mots entre 1880 et 1855 dans ces pages.

## Iª-IIæ, questions 11 à 17

Lues le 2 janvier 2027 (la jouissance, l'intention, l'élection, le conseil, le consentement, l'usage, les actes commandés), tome IV, avec la même règle.

| Question | Tome, page | 1880 | Corrigé (1855) |
| --- | --- | --- | --- |
| Iª-IIæ 13 | IV, 412 | qui menent à la fin (intitulé) | qui mènent à la fin |
| Iª-IIæ 13 | IV, 415 | à la fin Mais la prudence (sans point) | à la fin. Mais la prudence |
| Iª-IIæ 13 | IV, 415 | in princip Metaph. | in princip. Metaph. |
| Iª-IIæ 17 | IV, 470 | la matiere | la matière |

Laissées, 1855 les porte aussi (page du scan) : 395 « Quœstion. : » ; 397 « Le fruits » ; 402 et 448 question finie par un point ; 412 « sucessivement » ; 416 « dépouvus » ; 417 « sentitif » ;
418 « ella a » ; 419 « demonstration » ; 421 « intervient est, » ; 434 « les choses qui, sont » ; 436 « conoissance » ; 438 « du côte », « un eautre » ; 439 « apppartient », « unacte » ;
440 « est tendre » ; 441 « consenment » ; 448 « A-il » ; 449 « à été fait » ; 452 « il » pour « ils » ; 456 « dépandent » ; 464 « multiciplité » ; 467 « 2° » pour « 3° » (une note le dit) ;
470 « qu'il sont » ; 472 « larguments », « si 'homme » ; 474 « appétif » ; 476 « il sensuit ». Page 455, le « l » de « volonté » manque en 1855, non en 1880.

Aucun écart de mots entre 1880 et 1855 dans ces pages.

## Écarts de mots : 1880 gardé

Déjà relevés pour les q. 14 à 43 dans `A_REPRENDRE.txt`. Vus en plus aux q. 1 à 11 (page du scan ; 1880 / 1855) : 48 « s'explique » / « s'exprime » ;
59 « il est formé de la même manière » / « il est forme » ; 74 « Des paroles du Seigneur » / « Du Verbe » ; 89 « l'Ethique » / « la Métaphysique » ;
97 « aptitude à le recevoir » / « de le recevoir » ; 98 « par la forme » / « par sa forme » ; 104 « pareillement » / « partiellement » ;
112 « ce qu'on appète » / « ce que tout appète » ; 132 « tout est à Dieu en soi » / « tout a Dieu en soi » ; 134 « qualité dimensive » /
« quantité dimensive » ; 147 « parvenus » / « parvenues » ; 152 « et une éternité » / « et qu'une éternité » ; 164 « et l'éternité » / « et par
l'éternité ». Deux de ces écarts touchent le sens (132, 134) : 1855 y semble meilleur, mais la règle garde 1880.
