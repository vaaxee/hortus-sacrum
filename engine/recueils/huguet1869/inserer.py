"""R. P. Huguet, Les Perles de S. François de Sales… avec un choix de prières, 2e éd., Paris, Périsse frères (Régis
Ruffet), 1869 (lettre de l'évêque de Langres, 6 déc. 1865). Seulement le « choix de prières » du livre troisième
(De la sainte Messe) que l'app n'a pas : courte méthode et méditations pendant la Messe avec l'action de grâces.
La prière à la Vierge considérée comme Mère (p. 313-315) est déjà dans l'app (`weber:priere-filiale-saint-francois-de-sales`,
autre recension) ; les « perles » (livres I et II) sont des pensées, non des prières.
Transcription : lecture sur l'image (300 dpi), couche texte Google et Tesseract (fra, psm 6) en contrôle, écarts tranchés
sur l'image (decisions.txt).
Bibliothèque (Prières) seulement : aucune ligne dans programme.json, aucune indulgence comptée.
Usage : python3 -I engine/recueils/huguet1869/inserer.py"""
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
        d['pieces'][i] = p
    print(p['id'], len(p['corps']))
SRC.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
