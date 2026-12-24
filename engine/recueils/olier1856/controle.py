"""Contrôle mot à mot des pièces, transcrites sur l'image, contre deux lectures automatiques indépendantes : la couche
texte de Google/archive.org (uvrescompltesru00oliegoog_djvu.xml → JSON, une page par vue) et une lecture Tesseract
(dossier de fichiers <vue>.txt). Affiche les passages qu'AUCUNE des deux ne confirme (chacun se tranche sur l'image),
puis, avec --un, ceux qu'une seule confirme.
Usage : python3 -I controle.py pages.json dossier_tesseract [--un]"""
import difflib, json, pathlib, re, sys

ICI = pathlib.Path(__file__).resolve().parent
P = json.load(open(sys.argv[1], encoding='utf-8'))
T = pathlib.Path(sys.argv[2])
norme = lambda t: re.findall(r"[^\W_]+", re.sub(r'(\w)-\s*\n+\s*(\w)', r'\1\2', t).lower().replace('œ', 'oe').replace('æ', 'ae'))


def absents(corps, texte):
	s = difflib.SequenceMatcher(None, corps, texte, autojunk=False)
	vus = set()
	for a, _, n in s.get_matching_blocks():
		vus |= set(range(a, a + n))
	ajouts = {i1: ' '.join(texte[j1:j2]) for op, i1, i2, j1, j2 in s.get_opcodes() if op in ('replace', 'insert')}
	return set(range(len(corps))) - vus, ajouts


for p in json.loads((ICI / 'pieces.json').read_text(encoding='utf-8')):
	vues = [int(v) for v in re.findall(r"\d+", p["source"]["page"].split("vue")[1])]
	portee = range(vues[0], vues[-1] + 1)
	corps = norme(re.sub('[¹²³]', '', (ICI / p['fichier']).read_text(encoding='utf-8')))
	a, xa = absents(corps, norme('\n'.join(P[v] for v in portee)))
	b, xb = absents(corps, norme('\n'.join((T / f'{v}.txt').read_text(encoding='utf-8') for v in portee)))
	fautes = sorted(a & b)
	print(f"\n{p['id']} : {len(corps)} mots, {len(fautes)} sans appui")
	for i in fautes:
		print('  ', ' '.join(corps[max(0, i - 3):i]), f'[{corps[i]}]', ' '.join(corps[i + 1:i + 3]), '|', xa.get(i, ''), '|', xb.get(i, ''))
	# mots présents dans les deux lectures et absents de la transcription (oublis)
	for i in sorted(set(xa) & set(xb)):
		if i and i < len(corps) and set(xa[i].split()) & set(xb[i].split()) - {''}:
			commun = [m for m in xb[i].split() if m in xa[i].split()]
			if len(commun) < 40:
				print('   OUBLI ?', ' '.join(corps[max(0, i - 4):i]), '<', ' '.join(commun), '>', ' '.join(corps[i:i + 3]))
	if '--un' in sys.argv:
		print('   une seule :', ' '.join(corps[i] for i in sorted(a ^ b)))
