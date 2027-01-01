# Le latin sous un bouton (31 déc. 2026)

Demande de l'utilisateur : partout où le français et le latin se suivent, le français seul est visible et un bouton « Latin »
déplie l'autre ; le latin reste d'abord pour les prières dites de préférence en latin. Ses réponses du même jour : le Salve
Regina et le Regina cæli s'ouvrent en latin, l'Angélus et les litanies de la sainte Vierge en français ; quand le latin vient
d'abord, le français est lui aussi sous un bouton (« Français ») ; l'appareil retient le choix, prière par prière.

Au rendu seulement : aucun texte n'a changé. Code : `app/src/lib/langues.ts` et `BoutonLangue.svelte`. Un latin que l'app n'a
pas en français reste visible.

Les listes ci-dessous sont celles que `app/src/lib/langues.test.ts` tient (instantané) : une prière nouvelle qui montre du
latin fait échouer le test, et demande donc une décision.

## Le latin d'abord (35)

### Son indulgence demande le latin (can. 934 § 2 ; 9)

- Alma Redemptoris Mater
- Ave Maris Stella
- Ave, Regina cælorum
- Litanies de saint Joseph
- Litanies du Sacré-Cœur de Jésus
- Stabat Mater (prose en l’honneur de la sainte Vierge au pied de la croix)
- Te Deum (cantique d’action de grâces)
- Te, Joseph, celebrent
- Veni Creator Spiritus

### Hymnes, proses, antiennes, psaumes, cantiques et petits offices (26)

- Flos Carmeli (prière de saint Simon Stock à Notre-Dame du Mont-Carmel)
- Hymne au Saint Sacrement (Adoro te supplex), attribuée à saint Thomas d’Aquin
- Hymne du pape Innocent III sur le Christ et la Vierge Marie (Ave mundi spes Maria)
- Hymne et oraison de la procession mensuelle en l’honneur du saint Nom de Jésus (Jesu, nostra redemptio)
- Inviolata (prose à la sainte Vierge)
- Languentibus, prose pour les défunts
- Lauda Sion, séquence de la Fête-Dieu (saint Thomas d'Aquin, trad. Sertillanges)
- Laudate Dominum, omnes gentes (psaume CXVI)
- Les quinze mardis de saint Dominique
- Les treize mardis de saint Antoine
- Magnificat
- O gloriosa Virginum (hymne de la neuvaine de l’Assomption)
- O quot undis (hymne à Notre-Dame des Douleurs)
- Office de saint Pierre Damien en l'honneur de la sainte Vierge, pour les jours ordinaires
- Office du Saint-Sacrement : antiennes, versets et oraisons (saint Thomas d'Aquin, trad. Sertillanges)
- Pange lingua, hymne de l'Office du Saint-Sacrement (saint Thomas d'Aquin, trad. Sertillanges)
- Petit office du très saint Nom de Dieu
- Petit office ou Salutation du très saint Nom de Jésus (bienheureux Jourdain de Saxe)
- Prière pour les défunts (De profundis)
- Regina Cæli
- Sacris solemniis, hymne de l'Office du Saint-Sacrement (saint Thomas d'Aquin, trad. Sertillanges)
- Salve Regina, avec ses versets
- Sub tuum, avec ses versets
- Verbum supernum, hymne de l'Office du Saint-Sacrement (saint Thomas d'Aquin, trad. Sertillanges)
- À saint Gabriel Archange
- À saint Gabriel Archange

Le Bréviaire romain et l'Officium parvum restent en latin, le français sous le bouton au Bréviaire romain (replié au départ depuis le
1er janvier 2027, quand le français d'Hugueny s'est ajouté aux psaumes de Fillion) ;
l'Introït du jour s'ouvre en latin.

## Le français d'abord, le latin sous le bouton (98)

- A saint Joseph pour obtenir la vertu de pureté
- Acte d’offrande et de consécration au Sacré-Cœur de Jésus (avec « O Cor Jesu, amoris victima »)
- Action de grâces pour tous les bienfaits de Dieu
- Ange de Dieu, qui êtes mon gardien
- Angélus
- Autre prière après la communion (saint Thomas d'Aquin, trad. Sertillanges)
- Chapelet du Précieux-Sang, avec les considérations et prières de chaque mystère
- Chaque vendredi, devant le Crucifix
- Comment il faut s'endormir (sainte Mechtilde)
- Consécration de soi-même à Jésus-Christ, la Sagesse incarnée, par les mains de Marie
- Cordon de saint Joseph : les sept Gloria Patri, avec les invocations
- Cordon de saint Joseph : sept Gloria Patri
- Créateur, Esprit-Saint, daignez venir en aide à l’Église catholique
- Dix dimanches de saint Ignace
- Exercice pour le matin (saint Jean Eudes, Exercice de piété)
- Invocations très-efficaces dans toutes sortes de tribulations et de calamités (Jesus-Christus, Rex gloriæ, venit in pace)
- Jésus, Marie, et vous, ô bon Joseph, bénissez-nous
- La petite couronne de la sainte Vierge, avec ses douze louanges
- La petite Couronne de la très sainte Vierge
- La Triple Couronne d’or du Sacré-Cœur de Jésus
- Litanies de la sainte Face tirées de l'Écriture sainte
- Litanies de la sainte Vierge
- Litanies de Notre-Dame des Sept Douleurs
- Litanies de saint François-Xavier
- Litanies du saint Nom de Jésus
- Ma Mère, préservez-moi du péché mortel (trois Ave Maria)
- Mon Dieu, je vous rends grâces de tout ce que vous m’avez donné
- Neuvaine au Très Saint Sacrement pour obtenir toutes sortes de grâces
- Petit chapelet du précieux Sang
- Prière après la communion (saint Thomas d'Aquin, trad. Sertillanges)
- Prière au saint Patron
- Prière avant de dicter, d'écrire ou de prêcher (saint Thomas d'Aquin, trad. Sertillanges)
- Prière avant la communion (saint Thomas d'Aquin, trad. Sertillanges)
- Prière d'actions de grâces (saint Thomas d'Aquin, trad. Sertillanges)
- Prière de sainte Gertrude à Marie (Ave, candidum lilium)
- Prière pour la rémission des péchés (saint Thomas d'Aquin, trad. Sertillanges)
- Prière pour les agonisants
- Prière pour les contemplateurs (saint Thomas d'Aquin, trad. Sertillanges)
- Prière pour obtenir les vertus (saint Thomas d'Aquin, trad. Sertillanges)
- Prière pour obtenir une bonne mort, de saint Vincent Ferrier
- Prière à la bienheureuse Vierge Marie (saint Thomas d'Aquin, trad. Sertillanges)
- Prières aux intentions du Souverain Pontife : un Pater, un Ave et un Gloria (notice)
- Recevez, Seigneur, toute ma liberté (saint Ignace de Loyola)
- Rosaire, méthode plus courte (« Permettez-moi de vous louer, Vierge sainte »)
- Salutation au très saint Cœur de Jésus et de Marie : Ave Cor sanctissimum (saint Jean Eudes)
- Salutation à la très sainte Vierge Marie, Mère de Dieu : Ave Maria, Filia Dei Patris (saint Jean Eudes)
- Scapulaire de bénédiction et de protection
- Seigneur, Dieu tout-puissant, qui nous avez fait parvenir au commencement de ce jour (oraison de Prime)
- Souvenez-vous (prière de saint Bernard)
- Trois Gloria Patri en action de grâces pour les privilèges de la sainte Vierge (notice)
- À Marie Médiatrice de toutes grâces
- Ô Bienheureuse Trinité, Dieu unique, je crois en vous
- Ô Très Sainte Trinité, je vous adore habitant par votre grâce en mon âme

### Du recueil *Liber precum* de 1857 (45)

- Seconde prière de saint Ambroise pour la préparation à la messe
- Prière de saint Anselme « Spes mea, Christe Deus »
- Prières de saint Augustin
- Oraisons du vénérable Bède et des sept paroles du Christ en croix
- Lamentation sur la Passion du Christ, tirée de saint Bernard
- Prières attribuées à saint Bernard pour l'âme qui a d'elle-même d'humbles sentiments, I-IV
- Prières attribuées à saint Bernard pour l'âme qui a d'elle-même d'humbles sentiments, V-X
- Prière de saint Jean Chrysostome (« Domine Deus meus, magnus et terribilis »)
- Livret de la couronne de la Vierge, attribué à saint Ildefonse, 1 (prologue et chapitres I-III)
- Livret de la couronne de la Vierge, attribué à saint Ildefonse, 2 (chapitres IV-VI)
- Livret de la couronne de la Vierge, attribué à saint Ildefonse, 3 (chapitres VII-IX)
- Livret de la couronne de la Vierge, attribué à saint Ildefonse, 4 (chapitres X-XII)
- Livret de la couronne de la Vierge, attribué à saint Ildefonse, 5 (chapitres XIII-XV)
- Livret de la couronne de la Vierge, attribué à saint Ildefonse, 6 (chapitres XVI-XVIII)
- Livret de la couronne de la Vierge, attribué à saint Ildefonse, 7 (chapitres XIX-XXI)
- Livret de la couronne de la Vierge, attribué à saint Ildefonse, 8 (chapitres XXII-XXV et conclusion)
- Dialogue entre Dieu et le pécheur, attribué au pape Innocent III
- Élévations de l'âme à Dieu, prières attribuées à saint Augustin, I-XIII (« Mentis ad Deum elevationes piæ et devotæ. Orationes S. Augustino adscriptæ »)
- Élévations de l'âme à Dieu, prières attribuées à saint Augustin, XIV-XXV
- Élévations de l'âme à Dieu, prières attribuées à saint Augustin, XXVI-XXXI
- Élévations de l'âme à Dieu, prières attribuées à saint Augustin, XXXII-XXXVII
- Action de grâces après la messe « Amantissime, benignissime », et trois prières du pape Innocent III
- Prières de saint Jean Gualbert, pour soi et son supérieur, et pour tous les ordres de l'Église
- Prières de saint Jean Gualbert à la Vierge et à saint Michel ; invocation de saint Augustin aux saints
- Oraisons méditatives de Guillaume de Saint-Thierry, I-III
- Oraisons méditatives de Guillaume de Saint-Thierry, IV-VI
- Oraisons méditatives de Guillaume de Saint-Thierry, VII-IX
- Oraisons méditatives de Guillaume de Saint-Thierry, X-XI
- Oraisons méditatives de Guillaume de Saint-Thierry, XII
- Prières recueillies par Hugues de Saint-Victor (« Orationes ab Hugone a Sancto Victore collectæ »)
- Prières tirées du Libellus precum (saints Hilaire, Jean l'Évangéliste, Martin, Ambroise, Jérôme, Éphrem, Grégoire, Isidore, Eugène ; défunts, voyageurs)
- Méditation de saint Anselme sur le Miserere, 1 (§ 1-11 : Miserere mei, Deus … Et peccatum meum contra me est semper)
- Méditation de saint Anselme sur le Miserere, 2 (§ 12-21 : Tibi soli peccavi … Asperges me, Domine, hyssopo)
- Méditation de saint Anselme sur le Miserere, 3 (§ 22-32 : Auditui meo dabis gaudium … Exsultabit lingua mea justitiam tuam)
- Méditation de saint Anselme sur le Miserere, 4 (§ 33-45 : Domine, labia mea aperies … Amen)
- Prières tirées du livre ancien « Officia per ferias » (saints Isidore, Grégoire, Augustin, Jérôme, Colomban, Éphrem, Jean de Fécamp)
- Prière de saint Augustin « Ante oculos tuos », prière « Obsecro te » et prières d'action de grâces de la liturgie de saint Jean Chrysostome
- Prières de saint Pierre Damien (« Sancti Petri Damiani preces »)
- Quatrième préparation à la messe, et prières de saint Ambroise, de saint Anselme et de la liturgie mozarabe
- Cinquième préparation à la messe : confessions, prières de saint Ambroise, de saint Pierre Damien, de la liturgie de saint Jean Chrysostome et de saint Jean Gualbert
- Rythmes et vers à la sainte Vierge (à la suite de l'office de saint Pierre Damien)
- Méditation sur le Salve Regina (parmi les opuscules de saint Bonaventure)
- Prières tirées du livre « De usu psalmorum » (treize offices de versets et d'oraisons)
- Prières tirées du livre « De usu psalmorum », seconde partie (« Orationes per ordinem e libri, de usu psalmorum, secunda parte desumptæ »)
- Contemplations d'un homme docte et saint (Viri docti et sancti contemplationes), I-VI

### Pages

Leçons du IIe nocturne, oraison du saint, Martyrologe, Somme, Écriture, la roue, couronnes achevées, méditations, mois,
Guéranger, livret à imprimer (seule la langue visible s'imprime).

## Du latin que l'app n'a pas en français : il reste visible (13)

- Confiteor, Misereatur et Indulgentiam (latin)
- Exercice de piété pour les malades et moribonds : dispositions et protestations chrétiennes pour bien mourir (saint Jean Eudes)
- Exercice du matin à la très-sainte Trinité
- Exercice pour la prière du soir
- La prière en famille : obligation des parents, examen et prières du soir faits ensemble (saint Jean Eudes)
- La Triple Couronne d’or du Sacré-Cœur de Jésus
- Litanies de l'Enfant Jésus, qui se disent depuis Noël jusqu'à la Purification
- Neuvaine au Très Saint Sacrement pour obtenir toutes sortes de grâces
- Neuvaine en l'honneur du séraphique Père saint François d'Assise
- Prière du matin
- Prière à Marie et aux anges pour être préservé d’accidents (O bonne Mère, repoussez loin de vos enfants)
- Prières dans les douleurs privées : souffrance, épreuve et tentation, ennemis, maladie, mort subite, pour un malade, pour un mort, après la mort d'un enfant (Léon Gautier, Prières à la Vierge, la Vie)
- Élévation à Jésus sur le sujet du martyre ; oraison en l'honneur de tous les saints Martyrs (saint Jean Eudes, Royaume de Jésus, II, § XLVI-XLVII)

## Le latin porte l'indulgence, mais l'app n'a que le français (3)

- La petite couronne de la Sainte Vierge
- Litanies des Saints
- Prière du soir
