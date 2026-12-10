"""Ajoute (ou remplace) une entrée de pieces.json : python3 -I ajouter.py <nom> <tome> <pages> <titre> <usage>
Le nom donne l'id `liberprecum1857:<nom>` et les fichiers <nom>.md (traduction de travail) et <nom>.la.md (latin)."""
import json, pathlib, sys

ICI = pathlib.Path(__file__).resolve().parent
F = ICI / 'pieces.json'
P = json.loads(F.read_text(encoding='utf-8')) if F.exists() else []
nom, tome, pages, titre, usage = sys.argv[1:6]
URL = {'1': 'https://archive.org/details/liberprecuminquo01unse', '2': 'https://archive.org/details/liberprecuminquo02unse'}
TRAD = "Hortus Sacrum, traduction de travail du 10 décembre 2026 (non approuvée), à relire"
e = {
    'id': 'liberprecum1857:' + nom,
    'titre': titre + ' (traduction de travail, non approuvée, à relire)',
    'partie': 'Liber precum, prières des saints Pères (traduction de travail)',
    'categorie': '',
    'usage': usage + ' Traduction de travail (non approuvée), à relire : le latin de l\'édition est donné en regard.',
    'indulgence': '',
    'source': {
        'ouvrage': 'Liber precum, in quo variae et multae egregiae preces ex operibus SS. Patrum desumptae continentur, ad usum cleri tum regularis tum secularis, t. ' + ('I' if tome == '1' else 'II'),
        'edition': "Paris (Lutetiae), Louis Vivès, 1857 ; Besançon, impr. veuve Charles Deis ; approbation « † Pierre, évêque de Saint-Claude » (vue sur l'image, t. I, vue 11) ; exemplaire du Boston College (archive.org). Latin seul dans l'édition ; français : Traduction de travail (non approuvée), à relire (Hortus Sacrum, 10 déc. 2026)",
        'url': URL[tome],
        'page': pages,
    },
    'fichier': nom + '.md',
    'fichier_latin': nom + '.la.md',
    'traduction': TRAD,
    'revision': 1,
}
i = next((k for k, x in enumerate(P) if x['id'] == e['id']), None)
if i is None:
    P.append(e)
else:
    e['revision'] = P[i]['revision']
    P[i] = e
F.write_text(json.dumps(P, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print(e['id'], len(P))
