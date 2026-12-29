"""Chapelet de saint Michel : le texte du livret remplacé par celui de Beringer 1925 (décision de l'utilisateur, 28 déc. 2026).

Le livret (docs/livret, p. 28) donnait la couronne angélique sous la source « Raccolta, 1910 ». La Raccolta de 1910 est
une édition anglaise : ce français (invocation en tête, quatre Pater avant les salutations, autre rédaction) ne vient
d'aucune édition ancienne identifiée. Il est remplacé par le français de Beringer, *Les Indulgences, leur nature et leur
usage*, trad. Ph. Mazoyer, 4e éd. française, Paris, Lethielleux, 1925, t. I, n° 913, p. 478-479 (archive.org
`lesindulgences0001beri`, images n493 et n494), recopié mot pour mot sur l'image des deux pages.

Tel qu'imprimé : « o bienheureux » (sans accent), « daignez-nous délivrer » (avec le trait d'union), « Eglise » (sans
accent). Le verset d'ouverture est imprimé sur une ligne (« ℣. … — ℟. … ») : mis sur deux lignes, sans le tiret.
Chaque salutation est imprimée sous la ligne qui dit quoi réciter (« 1. Un Pater et trois Ave Maria au premier chœur des
anges. ») : l'édition ne dit pas laquelle se dit d'abord ; l'ordre imprimé est gardé.

Ce qui reste du livret : la prière de Léon XIII (« Saint Michel Archange, défendez-nous dans le combat »), qui suit le
chapelet. Ce qui en sort : la notice « Promesses », qui n'avait pas de source ; les promesses sont désormais lues dans
*Le Précieux Sang et les saints Anges, ou Nouveau mois de saint Michel*, Saint-Hyacinthe, 1893, p. 40-41
(`moissaintmichel1893:origine-couronne-angelique`, data/prieres/sources.json), que le programme montre en notice repliée.

La pièce prend `revision` : l'app remplace le texte en base, sauf s'il a été modifié par l'utilisateur (seed.ts,
reviserLivret). À rejouer après engine/livret/extract.py, comme engine/indulgences/thesaurisons_livret.py.
Usage : python3 -I engine/livret/couronne_angelique.py   (idempotent)
"""
import json, pathlib

RACINE = pathlib.Path(__file__).resolve().parents[2]
PJ = RACINE / 'data/prieres/jardin.json'
ID = 'chapelet-de-saint-michel-archange'
REVISION = 1  # à augmenter si le texte change encore
SOURCE = ('Chapelet : Beringer, Les Indulgences, leur nature et leur usage, trad. Ph. Mazoyer, 4e éd. française, Paris, '
          'P. Lethielleux, 1925, t. I, n° 913, p. 478-479 (archive.org lesindulgences0001beri), relu sur l’image ; '
          'prière de Léon XIII : livret')
USAGE = 'chaque jour, le matin ; 8 mai, 29 sept. ; avant la communion'

# n° 913, p. 478-479
RANGS = ['premier', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième', 'huitième', 'neuvième']
SALUTATIONS = [
    'Par l’intercession de saint Michel et du chœur céleste des Séraphins, que le Seigneur nous rende dignes d’être '
    'enflammés d’une parfaite charité. Ainsi soit-il.',
    'Par l’intercession de saint Michel et du chœur céleste des Chérubins, que le Seigneur nous fasse la grâce '
    'd’abandonner la voie du péché et de courir dans celle de la perfection chrétienne. Ainsi soit-il.',
    'Par l’intercession de saint Michel et du chœur céleste des Trônes, que le Seigneur répande dans nos cœurs l’esprit '
    'd’une véritable et sincère humilité. Ainsi soit-il.',
    'Par l’intercession de saint Michel et du chœur céleste des Dominations, que le Seigneur nous fasse la grâce de '
    'dominer nos sens et de nous corriger de nos mauvaises passions. Ainsi soit-il.',
    'Par l’intercession de saint Michel et du chœur céleste des Puissances, que le Seigneur daigne protéger nos âmes '
    'contre les embûches et les tentations du démon. Ainsi soit-il.',
    'Par l’intercession de saint Michel et du chœur admirable des Vertus célestes, que le Seigneur ne nous laisse pas '
    'succomber à la tentation, mais qu’il nous délivre du mal. Ainsi soit-il.',
    'Par l’intercession de saint Michel et du chœur céleste des Principautés, que le Seigneur remplisse nos âmes de '
    'l’esprit d’une véritable et sincère obéissance. Ainsi soit-il.',
    'Par l’intercession de saint Michel et du chœur céleste des Archanges, que le Seigneur nous accorde le don de la '
    'persévérance dans la foi et dans les bonnes œuvres, pour pouvoir arriver à la possession de la gloire du paradis. '
    'Ainsi soit-il.',
    'Par l’intercession de saint Michel et du chœur céleste de tous les Anges, que le Seigneur daigne nous accorder '
    'd’être gardés par eux pendant cette vie mortelle, pour être conduits ensuite à la gloire éternelle du ciel. Ainsi '
    'soit-il.',
]
QUATRE_PATER = ('On récite ensuite quatre *Pater* : le premier à saint Michel ; le second à saint Gabriel ; le troisième à '
                'saint Raphaël ; le quatrième à l’ange gardien.')
ANTIENNE = ('*Antienne.* Très glorieux saint Michel, chef et prince des armées célestes, gardien des âmes, vainqueur des '
            'esprits rebelles, favori de la maison royale de Dieu, notre admirable guide après Jésus-Christ, vous dont '
            'l’excellence et la vertu sont suréminentes, daignez-nous délivrer de tous les maux, nous tous qui recourons à '
            'vous avec confiance, et faites par votre incomparable protection que nous avancions chaque jour dans la '
            'fidélité à servir Dieu.')
VERSET = ('Priez pour nous, o bienheureux saint Michel, prince de l’Eglise de Jésus-Christ.',
          'Afin que nous puissions être dignes de ses promesses.')
PRIERE = ('Dieu tout-puissant et éternel, qui, par un prodige de bonté et de miséricorde pour le salut commun des hommes, '
          'avez choisi pour prince de votre Eglise le très glorieux archange saint Michel, rendez-nous dignes, nous vous en '
          'prions, d’être délivrés, par sa bienveillante protection, de tous nos ennemis, afin qu’à notre mort aucun d’eux '
          'ne puisse nous inquiéter ; mais qu’il nous soit donné d’être introduits par lui en la présence de votre '
          'puissante et auguste Majesté. Par les mérites de Jésus-Christ Notre-Seigneur. Ainsi soit-il.')

BERINGER = [
    {'type': 'verset', 'v': 'O Dieu, venez à mon aide.', 'r': 'Hâtez-vous, Seigneur, de me secourir.'},
    {'type': 'texte', 'texte': 'Gloire soit au Père, etc.'},
]
for i, (rang, salut) in enumerate(zip(RANGS, SALUTATIONS), 1):
    BERINGER += [
        {'type': 'sous-titre', 'texte': f'{i}. Un *Pater* et trois *Ave Maria* au *{rang}* chœur des anges.'},
        {'type': 'texte', 'texte': salut},
    ]
BERINGER += [
    {'type': 'rubrique', 'texte': QUATRE_PATER},
    {'type': 'texte', 'texte': ANTIENNE},
    {'type': 'verset', 'v': VERSET[0], 'r': VERSET[1]},
    {'type': 'intertitre', 'texte': 'Prière'},
    {'type': 'texte', 'texte': PRIERE},
]

jardin = json.loads(PJ.read_text())
p = next(x for x in jardin['pieces'] if x['id'] == ID)
# la prière de Léon XIII, telle que le livret la porte : son intertitre, sa rubrique, son texte
k = next(i for i, b in enumerate(p['blocs']) if b == {'type': 'intertitre', 'texte': 'Prière à saint Michel Archange'})
leon = p['blocs'][k:k + 3]
assert [b['type'] for b in leon] == ['intertitre', 'rubrique', 'texte'], leon
assert leon[2]['texte'].startswith('Saint Michel Archange, défendez-nous dans le combat ; soyez notre secours')
p['blocs'] = BERINGER + leon
p['source'] = SOURCE
p['usage'] = USAGE
p['revision'] = max(p.get('revision', 0), REVISION)
PJ.write_text(json.dumps(jardin, ensure_ascii=False, indent=1) + '\n')
print(f'{ID} : {len(p["blocs"])} blocs, révision {p["revision"]}')
