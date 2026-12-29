"""Met chaque verset français de Fillion en face de la ligne latine où il commence vraiment.

    python3 engine/recueils/relecture/fillion/aligner.py            # corrige data/office/breviaire-fr/psautier-fillion.json
    python3 engine/recueils/relecture/fillion/aligner.py --verifier # n'écrit rien ; 1 s'il reste un écart

Cause du défaut (Ps 92 aux Laudes de Noël, déc. 2026) : Divinum Officium coupe les psaumes pour le chant, et numérote
chaque ligne d'après le verset qui la remplit. Quand un verset commence au milieu de la ligne précédente, DO le marque
parfois (« (4a) »), souvent non : le français se retrouvait alors une ligne trop bas. Fillion suit, lui, les versets de la
Vulgate : leur début exact se lit donc dans la Vulgate clémentine livrée (data/ecriture/ps.json), comparée mot à mot au
latin de l'office. Aucun mot d'aucun des deux textes n'est touché : seules changent `ligne_la` et, quand deux lignes
portent le même numéro, `rang_la` (2 = la seconde).

Contrôle indépendant (29 déc. 2026) : un lexique latin-français appris sur les 149 psaumes, sans dictionnaire, a donné
le même début que la Vulgate à une demi-ligne près, partout, sauf au Ps 92 (FILLION ci-dessous).
"""
from __future__ import annotations

import difflib
import json
import re
import sys
import unicodedata
from pathlib import Path

RACINE = Path(__file__).resolve().parents[4]
PSAUTIER = RACINE / 'data/office/breviaire-fr/psautier-fillion.json'
VULGATE = RACINE / 'data/ecriture/ps.json'
BREVIAIRE = RACINE / 'data/office/breviaire'

# Là où Fillion ne numérote pas comme la Vulgate livrée : verset → place de la ligne latine (0 = la première).
FILLION = {
    # v. 11 « Notas mihi fecisti » : la Vulgate livrée le joint au v. 10
    15: {11: 10},
    # v. 2 « Car il a affermi » = « Etenim firmavit » (au v. 1 dans la Vulgate livrée)
    92: {2: 1, 3: 2, 4: 4, 5: 6},
    # quatre versets chez Fillion, trois dans la Vulgate (DECOUPE d'assembler.py)
    132: {1: 0, 2: 1, 3: 2, 4: 3},
}

TETE = re.compile(r'^\[r\]Psalmus (\d+)(?:\((\d+[a-z]?)-(\d+[a-z]?)\))?\[/r\]$')
HORS = re.compile(r'^(\[r\]|℣\.|℟\.|&|\$)')


def cle(lab: str) -> tuple[int, str]:
    m = re.fullmatch(r'(\d+)([a-z]?)', lab)
    return (int(m[1]), m[2]) if m else (10**6, '')


def partie(labs: list[str], de: str | None, a: str | None) -> list[int]:
    """Places des lignes d'une partie « Psalmus N(a-b) » (même règle que app/src/lib/office/psautier-fr.ts)."""
    if not de:
        return list(range(len(labs)))
    d, f = cle(de), cle(a)
    sel = [i for i, x in enumerate(labs) if cle(x) >= d and (cle(x)[0] < f[0] or (cle(x)[0] == f[0] and (not f[1] or cle(x)[1] <= f[1])))]
    return [i for i in sel if labs[i] != str(f[0])] if f[1] == 'a' else sel


def mots(t: str) -> list[str]:
    t = t.lower().replace('æ', 'ae').replace('ǽ', 'ae').replace('œ', 'oe').replace('j', 'i')
    t = ''.join(c for c in unicodedata.normalize('NFD', t) if not unicodedata.combining(c))
    return re.findall(r'[a-z]+', t)


def latin_de_l_office(psaumes: dict[int, dict]) -> dict[int, dict[int, str]]:
    """Psaume → place de la ligne → latin chanté, lu dans les paragraphes communs du bréviaire livré."""
    lignes: dict[int, dict[int, str]] = {}
    for f in sorted(BREVIAIRE.glob('*/communs.json')):
        for para in json.loads(f.read_text('utf-8'))['paragraphes']:
            ls = para.split('\n')
            for i, l in enumerate(ls):
                m = TETE.match(l.strip())
                p = psaumes.get(int(m[1])) if m else None
                if not p or not p.get('lignes_la'):
                    continue
                fin = i + 1
                while fin < len(ls) and ls[fin].strip() and not HORS.match(ls[fin]):
                    fin += 1
                sel = partie([x for x in p['lignes_la'] if x != 'doxologie'], m[2], m[3])
                if len(sel) == fin - i - 1:
                    for place, t in zip(sel, ls[i + 1:fin]):
                        lignes.setdefault(int(m[1]), {}).setdefault(place, t)
    return lignes


def debuts(vulgate: list, lignes: dict[int, str]) -> dict[int, int]:
    """Verset de la Vulgate → place de la ligne de l'office où il commence, mots comparés un à un."""
    office, places = [], []
    for i in sorted(lignes):
        for m in mots(lignes[i]):
            office.append(m)
            places.append(i)
    texte, versets = [], []
    for v, t in vulgate:
        for k, m in enumerate(mots(t)):
            texte.append(m)
            versets.append((v, k))
    trouves: dict[int, int] = {}
    for a, b, n in difflib.SequenceMatcher(None, texte, office, autojunk=False).get_matching_blocks():
        for k in range(n):
            v, rang = versets[a + k]
            # au v. 1, la Vulgate porte le titre du psaume (« Canticum graduum David »), que l'office ne chante pas
            if v not in trouves and (rang <= 3 or v == vulgate[0][0]):
                trouves[v] = 0 if v == 1 else places[b + k]
    return trouves


def corriger(psaumes: list[dict]) -> list[str]:
    """Pose `ligne_la` et `rang_la` ; rend la liste des versets déplacés."""
    par_numero = {p['numero']: p for p in psaumes}
    office = latin_de_l_office(par_numero)
    vulgate = {c['n']: c['la'] for c in json.loads(VULGATE.read_text('utf-8'))['chapitres']}
    changes = []
    for n, lignes in sorted(office.items()):
        labs = [x for x in par_numero[n]['lignes_la'] if x != 'doxologie']
        if len(lignes) != len(labs):
            continue
        trouves = debuts(vulgate[n], lignes)
        precedent = 0
        for v in par_numero[n]['versets']:
            place = FILLION.get(n, {}).get(v['n'], trouves.get(v['n']))
            if place is None or place < precedent:
                raise SystemExit(f"Ps {n}, v. {v['n']} : début introuvable dans le latin de l'office")
            precedent = place
            lab, rang = labs[place], labs[:place + 1].count(labs[place])
            if (v.get('ligne_la'), v.get('rang_la', 1)) == (lab, rang):
                continue
            changes.append(f"Ps {n}, v. {v['n']} : ligne {v.get('ligne_la')} → {lab}{f' ({rang}e)' if rang > 1 else ''}")
            v['ligne_la'] = lab
            v.pop('rang_la', None)
            if rang > 1:
                v['rang_la'] = rang
    return changes


def main() -> None:
    d = json.loads(PSAUTIER.read_text('utf-8'))
    changes = corriger(d['psaumes'])
    print('\n'.join(changes))
    print(len(changes), 'versets à déplacer' if '--verifier' in sys.argv else 'versets déplacés')
    if '--verifier' in sys.argv:
        raise SystemExit(1 if changes else 0)
    if changes:
        PSAUTIER.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', 'utf-8')


if __name__ == '__main__':
    main()
