#!/usr/bin/env python3
"""Réunit le relevé, les téléchargements et les fiches relues à l'œil en un catalogue publiable.

Usage : python3 -I assembler.py <releve.json> <pris.json> <titres.json> <fiches.tsv> <catalogue.json>

Les notices du site (textes récents) ne sont pas recopiées. Une ligne par livre, pour des différences lisibles.
"""
import html, json, re, sys, unicodedata, urllib.parse

releve, pris, titres, fiches, sortie = sys.argv[1:6]
lire = lambda f: json.load(open(f, encoding='utf-8'))
cle = lambda u: unicodedata.normalize('NFC', urllib.parse.unquote(html.unescape(u or '')))
d, P, T = lire(releve), {cle(b['pdf']): b for b in lire(pris)}, lire(titres)
T = T if isinstance(T, dict) else {t['id']: t for t in T}
F = {}
for l in open(fiches, encoding='utf-8'):
    if l.strip() and not l.startswith('#'):
        i, *reste = l.rstrip('\n').split('|')
        assert len(reste) == 5, l
        F[i] = dict(zip(('edition', 'approbation', 'dans_app', 'rang', 'usage'), reste))
manque = {b['id'] for b in P.values()} ^ set(F)
assert not manque, manque
vus = set()


def completer(r, url):
    b = P.get(cle(url))
    if not b:
        return r
    vus.add(b['id'])
    f = F[b['id']]
    r['pris'] = {'id': b['id'], 'rang': int(f['rang']), 'edition': f['edition'],
                 **({'approbation': f['approbation']} if f['approbation'] else {}), 'dans_app': f['dans_app'],
                 'usage': f['usage'], 'octets': b['octets'], 'sha256': b['sha256'], 'pages': b['pages'],
                 'pages_avec_texte': b['pages_avec_texte']}
    return r


livres = [completer({k: b.get(k) or '' for k in ('titre', 'auteur', 'rubrique', 'page', 'pdf', 'taille')}, b.get('pdf'))
          for b in d['livres']]
for b in livres:
    if b['rubrique'] == 'oeuvres-de-monseigneur-de-ségur':  # le site met la notice à la place de l'auteur
        b['auteur'] = 'Mgr de Ségur'
    annee = re.match(r'(1[5-9]\d\d) - ', cle(b['pdf']).split('/')[-1])
    if annee:
        b['annee_selon_le_site'] = annee[1]
sans = [completer({'fichier': cle(x['url']).split('/pdfs/')[-1], 'pdf': x['url'], 'date': x['date'], 'taille': x['taille']},
                  x['url']) for x in d['fichiers_sans_fiche']]
assert vus == set(F), set(F) - vus
with open(sortie, 'w', encoding='utf-8') as s:
    s.write('{\n"releve": ' + json.dumps(d['releve'], ensure_ascii=False) + ',\n"bilan": ' + json.dumps(d['bilan'], ensure_ascii=False))
    for nom, L in (('livres', livres), ('fichiers_sans_fiche', sans)):
        s.write(f',\n"{nom}": [\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in L) + '\n]')
    s.write('\n}\n')
print(len(livres), 'livres,', len(sans), 'fichiers sans fiche,', len(vus), 'pris')
