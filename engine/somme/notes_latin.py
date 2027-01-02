#!/usr/bin/env python3
"""Notes là où le français imprimé dit autre chose que le latin (Iª q. 50 et suivantes, Iª-IIæ).

Règle de l'utilisateur (2 janvier 2027) : le mot du livre reste ; une courte note, distincte du texte, dit ce que porte
le latin. notes_latin.tsv donne les mots du livre et ceux du latin, tels quels, et le sens donné dans l'audit
(docs/audits/SOMME_FRANCAIS_LATIN_2027-01-02.md). La note va dans le champ « notes_latin » de la partie ; ni « fr » ni
« la » ne bougent.

Usage : python3 -I notes_latin.py <dossier data/somme> [question…]  (sans effet sur une question déjà annotée)
construire.py l'applique à chaque question qu'il construit.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import parties  # noqa: E402

TABLE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'notes_latin.tsv')


def table():
    out = {}
    for ligne in open(TABLE, encoding='utf-8'):
        if ligne.strip() and not ligne.startswith('#'):
            _, _, q, a, partie, livre, latin, sens = ligne.rstrip('\n').split('\t')
            out.setdefault(q, []).append((int(a), partie, {'livre': livre, 'latin': latin, 'sens': sens}))
    return out


def partie_de(doc, a, partie):
    if a == 0:
        return doc['prooemium']
    art = doc['articles'][a - 1]
    if partie in ('ti', 'sc', 'co'):
        return art[{'ti': 'titre', 'sc': 'sed_contra', 'co': 'respondeo'}[partie]]
    return art['objections' if partie.startswith('obj') else 'reponses'][int(partie[3:]) - 1]


def toutes(doc):
    yield doc['prooemium']
    for a in doc['articles']:
        yield from (a['titre'], *a['objections'], a['sed_contra'], a['respondeo'], *a['reponses'])


def annoter(doc, notes):
    """Pose les notes de la question ; rend vrai si elle a changé."""
    avant = json.dumps(doc, ensure_ascii=False)
    for p in toutes(doc):
        p.pop('notes_latin', None)
    for a, partie, note in notes:
        p = partie_de(doc, a, partie)
        for nom, mots, texte in (('livre', note['livre'], p['fr']), ('latin', note['latin'], p['la'].replace('*', ''))):
            if texte.count(mots) != 1:
                raise SystemExit(f'{doc["ref"]} a. {a} {partie} : « {mots} » ({nom}) {texte.count(mots)} fois')
        p.setdefault('notes_latin', []).append(note)
    return json.dumps(doc, ensure_ascii=False) != avant


def main():
    dossier, seules = sys.argv[1], set(sys.argv[2:])
    for q, notes in sorted(table().items(), key=lambda x: parties.rang(x[0])):
        if seules and q not in seules:
            continue
        chemin = os.path.join(dossier, parties.fichier(q))
        doc = json.load(open(chemin, encoding='utf-8'))
        if annoter(doc, notes):
            doc['revision'] += 1
            with open(chemin, 'w', encoding='utf-8') as f:
                json.dump(doc, f, ensure_ascii=False, indent=1)
        print(f'q. {q} : {len(notes)} notes')


if __name__ == '__main__':
    main()
