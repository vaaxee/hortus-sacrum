"""Révélations de sainte Mechtilde, Le Livre de la grâce spéciale, traduites sur l'édition latine des Pères bénédictins
de Solesmes, nouvelle édition revue et corrigée, Tours et Paris, Mame, 1921 (permis de réimprimer, Fr. Paul Delatte, abbé
de Solesmes, 27 juillet 1920 ; permis d'imprimer, Tours, 2 septembre 1920 ; vus sur l'image). Archive.org
`lelivredelagrace00mech` ; page imprimée = vue − 31.
Seize prières et pratiques ; les autres sont déjà dans l'app sous une autre traduction (decisions.txt).
Masculin (décision de l'utilisateur du 22 déc. 2026) : REGLES ; le texte imprimé reste dans `corps_source`.
Bibliothèque (Prières) seulement, sauf « trois-laudate-dominum », notice de l'Angélus (prog:laudate-mechtilde, 25 déc. 2026) ;
aucune indulgence comptée ici.
Usage : python3 -I engine/recueils/mechtilde1921/inserer.py"""
import json, pathlib, sys

MENTION = "adapté au masculin à la demande de l'utilisateur (22 déc. 2026)"
REGLES = [
	('dans-la-peine', 'votre servante, pour laquelle', 'votre serviteur, pour lequel'),
]

ICI = pathlib.Path(__file__).resolve().parent
SRC = ICI.parents[2] / 'data/prieres/sources.json'
d = json.loads(SRC.read_text(encoding='utf-8'))
fautes = 0
for p in json.loads((ICI / 'pieces.json').read_text(encoding='utf-8')):
	nom = p.pop('fichier')[:-3]
	imprime = (ICI / f'{nom}.md').read_text(encoding='utf-8').strip()
	corps = imprime
	for f, avant, apres in REGLES:
		if f != nom:
			continue
		if avant not in corps:
			fautes += 1
			print('   !!! introuvable :', nom, avant)
		corps = corps.replace(avant, apres)
	p['corps'] = corps
	if corps != imprime:
		p['corps_source'] = imprime
		p['source']['edition'] += ' ; ' + MENTION
	i = next((k for k, x in enumerate(d['pieces']) if x['id'] == p['id']), None)
	if i is None:
		d['pieces'].append(p)
	else:
		d['pieces'][i] = p
	print(p['id'], len(p['corps']))
if fautes:
	sys.exit(f'{fautes} règle(s) introuvable(s)')
SRC.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
