"""Somme théologique : pose le prologue général (« Quia catholicae veritatis doctor ») avant la Iª q. 1.

La q. 1 vient du vote des quatre lectures (R.json), qui n'est pas dans le dépôt : son fichier n'est donc pas reconstruit,
seul le champ « prologue_partie » y est posé. Français : texte/4.txt et texte/5.txt (Lachat, 1880, t. I, p. 1-2) ; latin :
Corpus Thomisticum, sth0000.html, relu mot à mot sur l'image de l'édition léonine (t. IV, scan n22).

Usage : python3 -I prologue.py <sth0000.html> <dossier data/somme>
"""
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import construire  # noqa: E402
import coquilles  # noqa: E402


def latin(chemin):
    s = open(chemin, encoding='utf-8', errors='replace').read()
    m = re.search(r'Quia Catholicae veritatis doctor.*?materia patietur\.', s, re.S)
    t = re.sub(r'<[^>]+>', '', re.sub(r'</?I>', '*', m.group(0)))
    return re.sub(r'\s+', ' ', html.unescape(t)).strip()


def main():
    chemin = os.path.join(sys.argv[2], 'Ia-01.json')
    ancien = json.load(open(chemin, encoding='utf-8'))
    doc = {}
    for cle, v in ancien.items():  # même place que dans construire.py : avant l'intitulé
        if cle == 'titre':
            doc.update(construire.prologue_partie('1', 1, {'1': {'pr_partie': latin(sys.argv[1])}}))
        if cle != 'prologue_partie':
            doc[cle] = v
    coquilles.corriger(doc, coquilles.table()['1'])
    doc['revision'] += doc != ancien
    with open(chemin, 'w', encoding='utf-8') as f:
        json.dump(doc, f, ensure_ascii=False, indent=1)
    print(f"q. 1 : révision {doc['revision']}")


if __name__ == '__main__':
    main()
