"""Mots suspects de la bibliothèque (fautes de lecture automatique) : une LISTE à trancher sur l'image, jamais une correction.
Usage : python3 -I engine/recueils/relecture/bibliotheque/suspects.py <sortie.tsv> [--branchees | --lectures] [--formes]
--branchees : les pièces de la journée ; --lectures : data/office (français) et data/recueils, au lieu des prières ;
--formes : une ligne par forme vue trois fois au plus (compte, motif, proposition, première place, contexte).
Demande hunspell et son dictionnaire français (apt : hunspell hunspell-fr).
Colonnes : pièce, champ, mot, nombre dans la bibliothèque, motif, proposition d'hunspell (indice seulement), contexte."""
import collections, json, re, subprocess, sys
from pathlib import Path

R = Path(__file__).resolve().parents[4]
EXCLUS = re.compile(r'^(precieuxsang1890|eudes\w*|alcantara1867|olier1856|bonaventure1846|utilisateur):')
MOT = re.compile(r"[^\W\d_]+(?:-[^\W\d_]+)*")
SEULES = set("aàyôoOAÀYÔÉéNPRVBSJCMDLHT")


def hunspell(mots):
    """mot → propositions, pour les seuls mots absents du dictionnaire (sans proposition pour les lectures : trop long)."""
    if '--lectures' in sys.argv:
        r = subprocess.run(['hunspell', '-i', 'utf-8', '-d', 'fr', '-l'], input='\n'.join(mots), capture_output=True, text=True, check=True).stdout
        return {m: [] for m in r.split()}
    r = subprocess.run(['hunspell', '-i', 'utf-8', '-d', 'fr', '-a'], input=''.join(f'^{m}\n' for m in mots),
                       capture_output=True, text=True, check=True).stdout
    absents = {}
    for l in r.splitlines():
        if l.startswith('&'):
            t, p = l.split(':', 1)
            absents.setdefault(t.split()[1], p.strip().split(', ')[:3])
        elif l.startswith('#'):
            absents.setdefault(l.split()[1], [])
    return absents


def champs(p):
    for k in ('titre', 'usage', 'partie', 'indulgence', 'corps'):
        if p.get(k):
            yield k, p[k]


def lectures():
    """Chaque chaîne des recueils de lecture et de l'office français, comme une pièce (latin exclu)."""
    LATIN = {'la', 'latin', 'url', 'id', 'source', 'ref', 'note_interne'}
    def feuilles(x, ou):
        if isinstance(x, str):
            if len(x) > 20 and not x.startswith('http'): yield ou, x
        elif isinstance(x, list):
            for i, v in enumerate(x): yield from feuilles(v, f'{ou}/{i}')
        elif isinstance(x, dict):
            for k, v in x.items():
                if k not in LATIN: yield from feuilles(v, f'{ou}/{k}')
    fichiers = [*(R / 'data/office/breviaire-fr').rglob('*.json'), R / 'data/office/parvum-fr.json', *(R / 'data/recueils').rglob('*.json')]
    return [{'id': str(f.relative_to(R / 'data')) + ou, 'corps': t} for f in sorted(fichiers) for ou, t in feuilles(json.loads(f.read_text()), '')]


def main():
    sortie = sys.argv[1]
    pieces = lectures() if '--lectures' in sys.argv else [p for p in json.loads((R / 'data/prieres/sources.json').read_text())['pieces'] if not EXCLUS.match(p['id'])]
    if '--branchees' in sys.argv:
        ids = set(re.findall(r'"([a-z0-9-]+:[a-z0-9-]+)"', (R / 'data/programme/programme.json').read_text()))
        choisies = [p for p in pieces if p['id'] in ids]
    else:
        choisies = pieces
    latin = set()
    for p in pieces:
        latin |= {m.lower() for m in MOT.findall(p.get('latin') or '')}
        latin |= {m.lower() for i in re.findall(r'\*[^*]+\*', p['corps']) for m in MOT.findall(i)} if p.get('latin') else set()
    compte = collections.Counter(m for p in pieces for _, t in champs(p) for m in MOT.findall(t))
    absents = hunspell(sorted({m for p in choisies for _, t in champs(p) for m in MOT.findall(t) if len(m) > 1}))
    lignes = []
    for p in choisies:
        for k, t in champs(p):
            for m in MOT.finditer(t):
                w = m.group()
                ctx = re.sub(r'\s+', ' ', t[max(0, m.start() - 45):m.end() + 35])
                if len(w) == 1:
                    ap = t[m.end():m.end() + 1]
                    if w in SEULES or ap in "'’." or t[m.start() - 1:m.start()] in ("'", '’', '-') or not w.isalpha(): continue
                    lignes.append((p['id'], k, w, compte[w], 'isolée', '', ctx))
                elif w in absents and w.lower() not in latin:
                    s = absents[w]
                    motif = 'collé' if any(' ' in x and x.replace(' ', '') == w for x in s) else 'inconnu'
                    lignes.append((p['id'], k, w, compte[w], motif, ', '.join(s), ctx))
            for m in re.finditer(r"[^\W\d_]\d+[^\W\d_]|[^\W\d_]{2,}[|\\^~{}<>][^\W\d_]*|[^\W\d_]-\s[^\W\d_]|\s,|\.\.\s?,|[a-zà-ÿ][A-ZÀ-Ý]|[^\W\d_]{3,}[.;][a-zà-ÿ]", t):
                lignes.append((p['id'], k, m.group().strip(), 0, 'signe', '', re.sub(r'\s+', ' ', t[max(0, m.start() - 45):m.end() + 35])))
    if '--formes' in sys.argv:
        vues = collections.OrderedDict()
        for i, _, w, n, motif, prop, ctx in lignes:
            if n <= 3 and motif != 'signe': vues.setdefault(w, (w, n, motif, prop, i, ctx))
        lignes = sorted(vues.values(), key=lambda l: (l[4], l[0]))
        Path(sortie).write_text('\n'.join('\t'.join(map(str, l)) for l in lignes) + '\n')
        return print(len(choisies), 'pièces,', len(lignes), 'formes')
    Path(sortie).write_text('\n'.join('\t'.join(map(str, l)) for l in lignes) + '\n')
    print(len(choisies), 'pièces,', len(lignes), 'suspects,', len({l[2] for l in lignes}), 'formes')


main()
