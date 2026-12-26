from apply15 import S
P="""Dans sa rage infernale, il poursuit l'image de votre divin fils dans l'homme et dans l'humanité. Venez au secours de vos enfants. Arrachez-les à la dent meurtrière du serpent. Le monstre connaît votre puissance ; il sait que vous pouvez sauver sa victime tant qu'elle n'est pas sortie encore des conditions du temps, et que l'éternité ne s'est pas encore ouverte pour elle. Vous avez, ô Marie, remporté d'éclatants triomphes pour le salut de vos enfants ; ne vous lassez pas, nous vous en supplions, d'être secourable pour les pauvres pécheurs. C'est vous surtout, et les faits le prouvent, que Jésus avait en vue lorsque, voulant remplir de convives la salle du festin éternel, il dit aux ministres de son amour : « Forcez-les d'entrer 1. »

Nos voix suppliantes montent vers vous, ô notre Auxiliatrice, car nos besoins nous pressent ; mais nous n'avons garde d'oublier les devoirs particuliers qui vous sont dus en ces jours où la sainte Eglise honore vos ineffables relations avec votre fils ressuscité. Avec quelles délices elle s'identifie aux transports de bonheur qui ont tout à coup remplacé dans votre âme les angoisses du Calvaire et du sépulcre ! C'est à la mère consolée en son fils, triomphante en son fils, que nous offrons, avec les fleurs du printemps, l'hommage annuel de nos louanges dans tout le cours du mois dont les grâces"""
S(9,'D:05-24',r"Dans sa rage infernale il.*?tout le cours du mois dont les grâces",P,P)
Q="""de son pied elle écrase la tête du cruel dragon qui infecte de son venin les habitants de la terre, et les entraîne avec lui aux enfers. Maintenant, dompté sous le pied de la jeune vierge, il abaisse honteusement sa crête enflammée ; vaincu, il n'ose plus relever la tête.

En même temps, le Dieu du ciel ceint de deux couronnes le front de la chaste martyre : l'une porte en traits de lumière le nombre mystérieux de soixante ; sur l'autre, le centenaire exprime les mérites qu'Agnès a conquis.

Heureuse vierge, illustration nouvelle, noble habitante de la cité céleste, daigne incliner vers nos misères ta tête ceinte du double diadème. A toi seule le Dieu suprême donna la puissance de rendre chaste un jour le lieu même du crime.

Un regard de ta bonté dirigé vers moi me rendra pur, en inondant mon cœur de sa lumière ; tout ce que ton œil daigne fixer, comme autrefois tout ce que ton noble pied toucha, participe aussitôt à la pureté qui en toi réside.

Terrena mundi qui ferus omnia Spargit venenis, mergit et inferis, Nunc virginali perdomitus solo, Cristas cerebri deprimit ignei, Nec victus audet tollere verticem.

Cingit coronis interea Deus Frontem duabus martyris innubæ : Unam decemplex edita sexies Merces perenni lumine conficit : Centenus extat fructus in altera.

O virgo felix, o nova gloria, Cœlestis arcis nobilis incola, Intende nostris colluvionibus Vultum gemello cum diademate :

Cui posse soli Cunctiparens dedit Castum vel ipsum reddere fornicem.

Purgabor oris propitiabilis Fulgore, nostrum si jecur impleas. Nil non pudicum est, quod pia visere Digneris, almo vel pede tangere.

Le concert"""
import json
b={e['cle']:e['corps'] for e in json.load(open('essai/v03.json'))['entrees']}['D:01-21'];i=b.find('de son pied elle');print(b[i-900:i])
S(3,'D:01-21',r"de son pied elle écrase la t[èê]te du.*?réside\.\s*\S?\s*Le concert",Q,Q)
S(9,'D:05-24',r"(sanglier) (Le mal est)",r"\1. \2","sanglier.")
S(9,'D:05-24',r"grand péril, 6 notre",r"grand péril, ô notre","ô")
S(9,'D:05-24',r"dans la Pique au",r"dans la Pâque au","Pâque")
