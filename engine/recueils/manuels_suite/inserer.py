"""Suite des manuels de confréries : insère dans data/prieres/sources.json les pièces des fichiers <manuel>.txt.
Usage : python3 -I engine/recueils/manuels_suite/inserer.py [<manuel>.txt …]
Format d'un fichier : un en-tête « @manuel » (préfixe, partie, ouvrage, edition, url), puis des pièces « @@ slug » suivies de
champs « cle: valeur » (titre, page, usage, indulgence, partie, ouvrage), d'une ligne vide et du corps ; un latin en regard
suit une ligne « @latin ». Dans « page », ce qui suit les numéros, entre parenthèses, est une note de travail. Une pièce déjà présente est remplacée à sa place ; une pièce nouvelle va à la fin."""
import json, pathlib, sys

ICI = pathlib.Path(__file__).resolve().parent
SRC = ICI.parents[2] / 'data/prieres/sources.json'


def champs(lignes):
    c = {}
    while lignes and lignes[0].strip():
        k, v = lignes.pop(0).split(':', 1)
        c[k.strip()] = v.strip()
    return c


def lire(f):
    tete, *blocs = f.read_text(encoding='utf-8').split('\n@@ ')
    lignes = tete.split('\n')
    assert lignes.pop(0) == '@manuel', f
    m = champs(lignes)
    for b in blocs:
        lignes = b.split('\n')
        slug = lignes.pop(0).strip()
        c = champs(lignes)
        corps, _, latin = '\n'.join(lignes).partition('\n@latin\n')
        assert corps.strip() and c['titre'] and c['page'], slug
        # « page: 12-14 (notes de lecture) » : seuls les numéros se lisent dans l'app, le reste va dans note_interne
        page, _, note = c['page'].partition(' (')
        yield {
            'id': f"{m['prefixe']}:{slug}", 'titre': c['titre'], 'partie': c.get('partie', m['partie']), 'categorie': '',
            'usage': c.get('usage', ''), 'indulgence': c.get('indulgence', ''),
            'source': {'ouvrage': c.get('ouvrage', m['ouvrage']), 'edition': m['edition'], 'page': page, 'url': m['url']},
            'latin': latin.strip(), 'corps': corps.strip(),
            **({'note_interne': note.removesuffix(')')} if note else {}),
        }


if __name__ == '__main__':
    d = json.loads(SRC.read_text(encoding='utf-8'))
    rang = {p['id']: i for i, p in enumerate(d['pieces'])}
    for f in [ICI / a for a in sys.argv[1:]] or sorted(ICI.glob('*.txt')):
        for p in lire(f):
            if p['id'] in rang:
                d['pieces'][rang[p['id']]] = p
            else:
                rang[p['id']] = len(d['pieces'])
                d['pieces'].append(p)
            print(p['id'], len(p['corps']))
    SRC.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
