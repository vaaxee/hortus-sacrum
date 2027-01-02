"""Somme théologique : corrige les fautes d'impression évidentes de 1880 d'après l'exemplaire de 1855.

Décision de l'utilisateur (1er janvier 2027) : une faute évidente de l'édition de 1880 est corrigée quand l'exemplaire de
1855 (même traduction) porte le bon mot, vu sur l'image des deux. Les écarts de mots entre les deux tirages ne sont pas des
fautes : 1880 est gardé. Une faute que 1855 porte aussi n'est pas corrigée (docs/audits/COQUILLES_SOMME_2027-01-01.md).

coquilles_1855.tsv garde la forme imprimée en 1880 : « tome, page du scan de 1880, question, forme de 1880, forme de
1855 », et « lecture » en sixième colonne quand la faute était dans notre transcription (1880 imprime déjà la seconde
forme). « $ » à la fin d'une forme : fin d'alinéa ; « ^ » au début : début d'alinéa. Chaque forme est unique dans sa
question, avant comme après : la correction se défait (app/src/lib/somme.test.ts).

Usage : python3 -I coquilles.py <dossier data/somme> [question…]  (sans effet sur une question déjà corrigée)
construire.py l'applique à chaque question qu'il construit ; les pages de texte/ restent telles que 1880 les imprime.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import parties  # noqa: E402

TABLE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coquilles_1855.tsv')
METHODE = (' ; fautes d’impression évidentes de 1880 corrigées d’après l’exemplaire de 1855, vu sur l’image '
           '(engine/somme/coquilles_1855.tsv) ; les autres gardées')


def table():
    out = {}
    for ligne in open(TABLE, encoding='utf-8'):
        if ligne.strip() and not ligne.startswith('#'):
            q, ancien, nouveau = ligne.rstrip('\n').split('\t')[2:5]
            out.setdefault(q, []).append((ancien, nouveau))
    return out


def motif(forme):
    nu = forme.removeprefix('^').removesuffix('$')
    return re.compile((r'(?:(?<=\n\n)|\A)' if forme[0] == '^' else '') + re.escape(nu)
                      + (r'(?=\n\n|\Z)' if forme[-1] == '$' else '')), nu


def porteurs(doc):
    """Tous les textes français d'une question."""
    if 'prologue_partie' in doc:
        yield doc['prologue_partie']['texte']
    yield doc['titre']
    yield doc['prooemium']
    for a in doc['articles']:
        yield from (a['titre'], *a['objections'], a['sed_contra'], a['respondeo'], *a['reponses'])


def corriger(doc, paires):
    """Applique les corrections à la question ; rend le nombre de corrections faites."""
    faites = 0
    for ancien, nouveau in paires:
        (m, _), (m2, nu) = motif(ancien), motif(nouveau)
        avant = [p for p in porteurs(doc) for _ in m.finditer(p['fr'])]
        apres = [p for p in porteurs(doc) for _ in m2.finditer(p['fr'])]
        if not avant and len(apres) == 1:
            continue  # déjà corrigée
        if len(avant) != 1 or apres:
            raise SystemExit(f'{doc["ref"]} : « {ancien} » {len(avant)} fois, « {nouveau} » {len(apres)} fois')
        avant[0]['fr'] = m.sub(lambda _: nu, avant[0]['fr'])
        faites += 1
    for a in doc['articles']:
        # numéro omis ou faux en 1880, rétabli : la note n'a plus lieu d'être
        for nom, liste in (('l’objection', a['objections']), ('la réponse', a['reponses'])):
            for j, p in enumerate(liste, 1):
                if p['fr'].startswith(f'{j}° '):
                    a['notes'] = [n for n in a.get('notes', []) if f'{nom} {j} ' not in n or 'le numéro' not in n]
        if a.get('notes') == []:
            del a['notes']
    fr = doc['source']['fr']
    if paires and METHODE not in fr['relecture']:
        garde = ' ; fautes d’impression gardées'
        r = fr['relecture']
        # objet neuf : construire.py partage le même entre plusieurs questions
        doc['source']['fr'] = {**fr, 'relecture': r.replace(garde, METHODE, 1) if garde in r else r + METHODE}
    return faites


def main():
    dossier, seules = sys.argv[1], set(sys.argv[2:])
    for q, paires in sorted(table().items(), key=lambda x: parties.rang(x[0])):
        if seules and q not in seules:
            continue
        chemin = os.path.join(dossier, parties.fichier(q))
        doc = json.load(open(chemin, encoding='utf-8'))
        n = corriger(doc, paires)
        if n:
            doc['revision'] += 1
            with open(chemin, 'w', encoding='utf-8') as f:
                json.dump(doc, f, ensure_ascii=False, indent=1)
        print(f'q. {q} : {n} corrections')


if __name__ == '__main__':
    main()
