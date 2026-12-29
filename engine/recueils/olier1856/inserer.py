"""M. Olier, La Journée chrétienne, dans les Œuvres complètes publiées par l'abbé Migne, Paris, 1856,
col. 169-226 (première partie) et 227-282 (seconde). Archive.org `uvrescompltesru00oliegoog` ; colonnes d'une vue v : 2v − 17 et 2v − 16.
Quarante et une pièces : les actes et prières, sans les longues instructions (decisions.txt).
Aucune adaptation au masculin n'est nécessaire : l'auteur parle déjà au masculin.
Bibliothèque (Prières) seulement : aucune ligne dans programme.json, aucune indulgence comptée.
Usage : python3 -I engine/recueils/olier1856/inserer.py"""
import json, pathlib

ICI = pathlib.Path(__file__).resolve().parent
SRC = ICI.parents[2] / 'data/prieres/sources.json'
d = json.loads(SRC.read_text(encoding='utf-8'))
for p in json.loads((ICI / 'pieces.json').read_text(encoding='utf-8')):
	p['corps'] = (ICI / p.pop('fichier')).read_text(encoding='utf-8').strip()
	i = next((k for k, x in enumerate(d['pieces']) if x['id'] == p['id']), None)
	if i is None:
		d['pieces'].append(p)
	else:
		d['pieces'][i] = {**d['pieces'][i], **p}
	print(p['id'], len(p['corps']))
SRC.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
