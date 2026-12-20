"""Les Soliloques, le Manuel, et les Meditations de S. Augustin, traduction nouuelle, par le sieur D.L.C.C.
ecclesiastique, tome I, Paris, Charles Savreux, 1664 (archive.org « bub_gb_qhnQF4ObHP4C », numérisation Google).
Approbation des docteurs de Sorbonne N. Gobillon et N. Petitpied, 28 juin 1662 (vue n11) ; privilège du 6 juillet 1662.
Le scan ne contient que le tome I (Soliloques, Manuel) : les Méditations (tome II) sont à fournir.
Pièces : Soliloques, chapitre II ; Manuel, chapitres X à XV, XVII, XXII à XXIV (voir decisions.txt pour le reste).
Doublons cherchés (5-grammes et sens) : la préface et les ch. I à IX du Manuel sont déjà dans anselme1848:
meditation-15-manuel-amour-de-dieu (trad. Denain, 1848), les ch. XXXI à XXXVI dans anselme1848:meditation-22 (le
Proslogion) : exclus. Recoupements partiels avec anselme1848:t2-meditation-17 (ch. X, XI) et avec les traductions de
travail liberprecum1857:hugues-saint-victor et elevations-augustin-1 : pièces ajoutées, pièces existantes intactes.
Transcription : lecture page par page sur les images d'archive.org, comparée à la couche ABBYY et à Tesseract (fra),
écarts tranchés sur l'image (decisions.txt). Orthographe de 1664 gardée.
Bibliothèque (Prières) seulement : aucune ligne dans programme.json, aucune indulgence comptée.
Usage : python3 -I engine/recueils/augustin1664/inserer.py"""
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
