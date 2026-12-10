"""Liber precum, in quo variae et multae egregiae preces ex operibus SS. Patrum desumptae continentur, ad usum cleri,
Paris, Vivès, 1857, 2 vol. (approbation de Pierre, évêque de Saint-Claude, vue sur l'image : t. I, vue 11).
Archive.org `liberprecuminquo01unse`, `liberprecuminquo02unse`.

Latin seul dans l'édition. Décision de l'utilisateur du 10 déc. 2026 : TRADUCTIONS DE TRAVAIL françaises, non
approuvées, à relire. Le latin est recopié sur l'image (champ `latin`) ; le français (champ `corps`) est une traduction
de travail d'Hortus Sacrum, marquée dans le titre, dans `source.edition` et dans `traduction`. Aucune indulgence
comptée. Ce qui existe déjà dans l'app, même dans une autre traduction, est écarté (comparaison par le sens) :
voir decisions.txt. Liste pour relecture : docs/audits/LIBER_PRECUM_TRADUCTIONS_2026-12-10.md.
Bibliothèque (Prières) seulement : aucune ligne dans programme.json.
Usage : python3 -I engine/recueils/liberprecum1857/inserer.py"""
import json, pathlib

ICI = pathlib.Path(__file__).resolve().parent
SRC = ICI.parents[2] / 'data/prieres/sources.json'
d = json.loads(SRC.read_text(encoding='utf-8'))
for p in json.loads((ICI / 'pieces.json').read_text(encoding='utf-8')):
    corps = (ICI / p.pop('fichier')).read_text(encoding='utf-8').strip()
    latin = (ICI / p.pop('fichier_latin')).read_text(encoding='utf-8').strip()
    q = {k: p[k] for k in ('id', 'titre', 'partie', 'categorie', 'usage', 'indulgence', 'source')}
    q.update(latin=latin, corps=corps, traduction=p['traduction'], revision=p['revision'])
    i = next((k for k, x in enumerate(d['pieces']) if x['id'] == q['id']), None)
    if i is None:
        d['pieces'].append(q)
    else:
        d['pieces'][i] = q
    print(q['id'], len(corps), len(latin))
SRC.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
