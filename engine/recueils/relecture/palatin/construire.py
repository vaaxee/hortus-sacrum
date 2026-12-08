"""Écrit (ou complète) data/recueils/mois-purgatoire-palatin.json à partir de travail/jours.json (assembler.py) :
une entrée par jour, clé « J:n », page du livre = vue − 6. Les jours déjà présents sont remplacés, les autres gardés.
Usage : python3 -I construire.py <dossier cihm_04756> [premier jour] [dernier jour]"""
import json, pathlib, sys
D = pathlib.Path(sys.argv[1])
R = pathlib.Path(__file__).resolve().parents[4]
F = R / 'data/recueils/mois-purgatoire-palatin.json'
base = json.loads(F.read_text(encoding='utf-8')) if F.exists() else {
    'id': 'mois-purgatoire-palatin', 'mois': 11,
    'titre': 'Recueil d’exercices pieux en faveur des âmes du purgatoire : exercices pour le mois des morts',
    'auteur': 'J. Palatin, prêtre de Saint-Sulpice',
    'editions': {'1': 'Montréal, au presbytère de l’église Saint-Jacques, 1877 ; imprimatur d’Édouard-Charles [Fabre], évêque de Montréal, 29 septembre 1877'},
    'provenance': 'archive.org, cihm_04756 (vues n83 s.) ; deux lectures OCR indépendantes (couche texte d’archive.org et Tesseract) alignées mot à mot, chaque désaccord tranché sur l’image (engine/recueils/relecture/palatin/decisions.tsv), mots inconnus relus sur l’image (corrections.tsv), deux pages abîmées recopiées à la main (over/) ; orthographe et coquilles de l’édition gardées (« peires », « sièles », « commetire », « dechirants », « condammée », « lss ») ; coquilles résiduelles possibles',
    'entrees': []}
jours = json.loads((D / 'travail' / 'jours.json').read_text(encoding='utf-8'))
par = {e['cle']: e for e in base['entrees']}
R0, R1 = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (1, 30)
for j in jours:
    if not R0 <= j['rang'] <= R1: continue
    par[f"J:{j['rang']}"] = {'cle': f"J:{j['rang']}", 'titre': f"{j['titre']}. {j['sujet'].rstrip('.')}", 'tome': 1,
                             'page': j['vue'] - 6, 'corps': j['corps']}
base['entrees'] = sorted(par.values(), key=lambda e: int(e['cle'][2:]))
F.write_text(json.dumps(base, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print(F, len(base['entrees']), 'jours')
