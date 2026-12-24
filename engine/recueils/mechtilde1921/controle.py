"""Contrôle mot à mot des pièces contre la couche texte archive.org (lelivredelagrace00mech_djvu.xml → JSON, une page
par vue). Affiche les mots absents des pages citées : chacun doit s'expliquer par une faute de la couche texte.
Usage : python3 -I controle.py pages.json"""
import json, pathlib, re, sys

ICI = pathlib.Path(__file__).resolve().parent
P = json.load(open(sys.argv[1], encoding='utf-8'))
norme = lambda t: re.findall(r"[^\W\d_]+", t.lower().replace('œ', 'oe').replace('æ', 'ae'))
for p in json.loads((ICI / 'pieces.json').read_text(encoding='utf-8')):
	vues = [int(v) for v in re.findall(r"\d+", p["source"]["page"].split("vue")[1])]
	a, b = vues[0], vues[-1]
	texte = ' '.join(re.sub(r'-\n+', '', P[v]) for v in range(a, b + 1))
	mots = norme(texte)
	tri = set(zip(mots, mots[1:]))
	corps = norme((ICI / p['fichier']).read_text(encoding='utf-8'))
	manque = [f'{x} {y}' for x, y in zip(corps, corps[1:]) if (x, y) not in tri]
	print(p['id'], len(corps), 'mots ;', ' | '.join(manque))
