#!/usr/bin/env python3
"""Grande bibliothèque : des pages relues au fichier du livre (data/livres/<id>.json) et à l'index (data/livres/index.json).

    python3 engine/livres/assembler.py            # construit
    python3 engine/livres/assembler.py --verifier # refuse si data/livres ne répond pas aux textes relus

Entrée : engine/livres/<id>/texte.txt (texte relu sur l'image, page par page) et engine/livres/<id>/fiche.json (titre, auteur,
source, noms des parties). Format du texte, aucune ligne n'étant récrite par le script :

    @ 27 p. 7             image 27 du scan, page imprimée 7 (« p. XXX » avant la page 1, « p. ? » sans numéro)
    >> suite              l'alinéa commencé à la page d'avant (mot coupé : « péné- »)
    # LIVRE PREMIER       partie ; « #s » son sous-titre
    ## 3 | Titre          chapitre (« ## - | Titre » sans numéro)
    ### Réflexion         ce qui suit est la réflexion jointe au chapitre
    #### Jésus-Christ     intertitre
"""
import gzip
import json
import re
import sys
from pathlib import Path

ICI = Path(__file__).parent
SORTIE = ICI.parent.parent / 'data' / 'livres'


def lire(dossier: Path) -> tuple[dict, dict]:
    fiche = json.loads((dossier / 'fiche.json').read_text('utf-8'))
    parties: list[dict] = []
    chapitres: list[dict] = []
    page = 0
    cible: list[str] | None = None  # paragraphes en cours (corps ou réflexion)
    for brut in (dossier / 'texte.txt').read_text('utf-8').split('\n'):
        l = brut.strip()
        if not l:
            continue
        if m := re.fullmatch(r'@ \d+ p\. (\d+|[IVXLC]+|\?)', l):
            if m[1].isalpha():  # pages romaines, avant la page 1 : 0
                continue
            page = int(m[1]) if m[1] != '?' else page + 1
            continue
        if m := re.fullmatch(r'# (.+)', l):
            n = len(parties)
            parties.append({'titre': fiche['parties'][n]['titre'], 'imprime': m[1], 'chapitres': []})
            cible = None
            continue
        if l.startswith('#s '):
            parties[-1]['sousTitre'] = l[3:]
            continue
        if m := re.fullmatch(r'## (\d+|-) \| (.+)', l):
            p = parties[-1]
            code = fiche['parties'][len(parties) - 1]['code']
            rang = int(m[1]) if m[1] != '-' else None
            cle = f'{code}-{rang}' if rang else f'{code}-a{sum("numero" not in c for c in p["chapitres"]) + 1}'
            p['chapitres'].append({'cle': cle, 'titre': m[2], **({'numero': rang} if rang else {})})
            chapitres.append({'cle': cle, 'corps': [], 'reflexion': [], 'pages': [page, page]})
            cible = chapitres[-1]['corps']
            continue
        if l == '### Réflexion':
            cible = chapitres[-1]['reflexion']
            continue
        if cible is None:
            raise SystemExit(f'{dossier.name}, p. {page} : texte hors chapitre : {l[:60]}')
        chapitres[-1]['pages'][1] = page
        if l.startswith('>> '):
            suite = l[3:]
            if not cible:
                raise SystemExit(f'{dossier.name}, p. {page} : suite sans début : {suite[:60]}')
            coupe = re.search(r'(\w)-(\*?)$', cible[-1])
            if coupe and not suite.startswith('='):
                joint = cible[-1][: coupe.start() + 1]
                cible[-1] = joint + (re.sub(r'^\*', '', suite, count=1) if coupe[2] else suite)
            elif suite.startswith('='):  # « Jésus-» / « =Christ » : le trait d'union est du mot
                cible[-1] += suite[1:]
            else:
                # une italique qui passe d'une page à l'autre n'en fait qu'une
                joint = cible[-1] + ' ' + suite
                cible[-1] = re.sub(r'\* \*(?=[^*]*\*)', ' ', joint) if cible[-1].endswith('*') and suite.startswith('*') else joint
        else:
            cible.append(re.sub(r'^#### ', '### ', l))
    for c in chapitres:
        c['corps'] = '\n\n'.join(c['corps']).replace("'", '’')
        r = '\n\n'.join(c.pop('reflexion')).replace("'", '’')
        if r:
            c['reflexion'] = r
    for p in parties:
        del p['imprime']
        for c in p['chapitres']:
            c['titre'] = c['titre'].replace("'", '’')
        if 'sousTitre' in p:
            p['sousTitre'] = p['sousTitre'].replace("'", '’')
    livre = {'id': dossier.name, 'revision': fiche['revision'], **{k: fiche[k] for k in ('passage',) if k in fiche}, 'chapitres': chapitres}
    poids = len(gzip.compress(json.dumps(livre, ensure_ascii=False, separators=(',', ':')).encode(), mtime=0))
    entree = {k: fiche[k] for k in ('titre', 'auteur', 'traducteur', 'source') if k in fiche}
    return livre, {'id': dossier.name, **entree, 'ko': round(poids / 1000), 'parties': parties}


def construire() -> dict[str, str]:
    ordre = json.loads((ICI / 'ordre.json').read_text('utf-8'))
    sortie, fiches = {}, []
    for i in ordre:
        livre, entree = lire(ICI / i)
        sortie[f'{i}.json'] = json.dumps(livre, ensure_ascii=False, indent='\t') + '\n'
        fiches.append(entree)
    note = 'Grande bibliothèque (engine/livres/assembler.py) : ne pas modifier à la main.'
    sortie['index.json'] = json.dumps({'note': note, 'livres': fiches}, ensure_ascii=False, indent='\t') + '\n'
    return sortie


if __name__ == '__main__':
    fichiers = construire()
    if '--verifier' in sys.argv:
        ecarts = [f for f, t in fichiers.items() if not (SORTIE / f).exists() or (SORTIE / f).read_text('utf-8') != t]
        print('écarts :', ecarts or 'aucun')
        sys.exit(bool(ecarts))
    SORTIE.mkdir(parents=True, exist_ok=True)
    for f, t in fichiers.items():
        (SORTIE / f).write_text(t, 'utf-8')
        print(f, len(t))
