"""Élixir de l'amour divin extrait de la Passion de Jésus-Christ par le feu de l'oraison, traduit du texte latin de saint
Bonaventure, Bruxelles, H. Goemaere, 1861 (Bois-le-Duc, G. Mosmans ; Paris, J. B. Pélagaud). Imprimatur de
l'Archevêché de Malines, 12 décembre 1860, J. B. Van Hemel, vic. gén. (vue 5). PDF de bibliotheque-catholique.com
(numérisation Google) ; page imprimée = vue − 3.
Pièces : I, ch. XII ; II, ch. XII ; III, ch. XIII, XIV, XVI (voir decisions.txt pour le reste du livre).
Doublons cherchés (5-grammes et sens) : I, ch. III déjà dans gautier1897:mai-17 (exclu) ; III, ch. XVI recoupe la
traduction de travail liberprecum1857:salve-regina (pièce ajoutée, pièce existante intacte).
Transcription : couche texte Google et Tesseract (fra) fusionnées, écarts tranchés sur l'image page par page
(decisions.txt). Orthographe de l'édition gardée.
Bibliothèque (Prières) seulement : aucune ligne dans programme.json, aucune indulgence comptée.
Usage : python3 -I engine/recueils/bonaventure1861/inserer.py"""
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
