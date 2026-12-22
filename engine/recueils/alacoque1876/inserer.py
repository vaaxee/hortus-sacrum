"""Vie et œuvres de la bienheureuse Marguerite-Marie Alacoque, publication de la Visitation de Paray-le-Monial,
2e éd., Paris, Poussielgue frères, 1876 (approbation de l'évêque d'Autun en tête du t. I). Archive.org
`vieetoeuvres02alac` (t. II) ; page imprimée = vue − 6.
Pièces : t. II, « Prières composées par la Bienheureuse », section Ire, le Petit livret (p. 536-549), sept pièces.
Doublons cherchés (7-grammes, contre sources.json, jardin.json et les recueils) : aucune pièce entière dans l'app ;
le Petit bréviaire du Sacré-Cœur (breviaire-sc:*) en reprend des passages épars, mis au masculin (decisions.txt).
Transcription : lue sur l'image page par page (150 dpi), couche texte archive.org en contrôle (decisions.txt).
Orthographe de l'édition gardée ; crochets et notes de l'éditeur de 1876 gardés.
Masculin (décision de l'utilisateur du 22 déc. 2026, comme pour le Petit bréviaire le 2 déc.) : le texte imprimé, au
féminin (la sainte écrit pour ses novices), est gardé dans `corps_source` ; `corps` reçoit la forme masculine par les
REGLES ci-dessous, qui ne changent que ce qui désigne la personne qui prie (jamais l'âme, la Vierge, une chose).
Bibliothèque (Prières) seulement : aucune ligne dans programme.json, aucune indulgence comptée.
Usage : python3 -I engine/recueils/alacoque1876/inserer.py"""
import json, pathlib, sys

MENTION = "adapté au masculin à la demande de l'utilisateur (22 déc. 2026)"
# (fichier, avant, après) : chaque « avant » doit se trouver dans le texte imprimé ; toutes ses occurrences changent.
REGLES = [
	('amende-honorable', 'je me vois convaincue de tant', 'je me vois convaincu de tant'),
	('amende-honorable', "de m'être ainsi éloignée de vous", "de m'être ainsi éloigné de vous"),
	('amende-honorable', "m'avait cherchée et aimée le premier", "m'avait cherché et aimé le premier"),
	('amende-honorable', 'que je suis obligée à vos bontés', 'que je suis obligé à vos bontés'),
	('amende-honorable', "de m'avoir si longtemps supportée", "de m'avoir si longtemps supporté"),
	('amende-honorable', "que j'en suis confuse!", "que j'en suis confus!"),
	('trente-trois-salutations', 'Pour rendez-moi meilleure.', 'Pour rendez-moi meilleur.'),
	('consecration-sacre-coeur', 'fidèles et constantes en cette résolution', 'fidèles et constants en cette résolution'),
	('a-la-sainte-vierge', 'nous sommes toutes dévouées et consacrées', 'nous sommes tous dévoués et consacrés'),
	('a-la-sainte-vierge', "en qualité de filles, de servantes et d'esclaves", "en qualité de fils, de serviteurs et d'esclaves"),
	('a-la-sainte-vierge', 'si nous sommes soutenues de sa grâce', 'si nous sommes soutenus de sa grâce'),
	('a-la-sainte-vierge', 'nous transforme toutes en lui-même', 'nous transforme tous en lui-même'),
	('a-la-sainte-vierge', 'filles et servantes de sa sainte Mère', 'fils et serviteurs de sa sainte Mère'),
	('oraison-sacre-coeur', 'je devrais être persécutée, tourmentée', 'je devrais être persécuté, tourmenté'),
	('oraison-sacre-coeur', "j'en suis très-contente", "j'en suis très-content"),
	('oraison-sacre-coeur', 'je suis toute à vous', 'je suis tout à vous'),
	('oraison-sacre-coeur', 'changez-moi toute en vous', 'changez-moi tout en vous'),
	('oraison-sacre-coeur', 'Humblement prosternée au pied', 'Humblement prosterné au pied'),
	('aspirations-sainte-communion', "qui m'avez créée pour être", "qui m'avez créé pour être"),
	('aspirations-sainte-communion', 'Je suis plongée dans', 'Je suis plongé dans'),
	('aspirations-sainte-communion', 'je suis retombée misérablement', 'je suis retombé misérablement'),
	('aspirations-sainte-communion', "m'avoir rendue, dans le baptême, et plus saine et plus sainte que je ne méritais, je me suis, par ma faute, engagée", "m'avoir rendu, dans le baptême, et plus sain et plus saint que je ne méritais, je me suis, par ma faute, engagé"),
	('aspirations-sainte-communion', 'Celle que vous aimez', 'Celui que vous aimez'),
	('aspirations-sainte-communion', 'imprudente à mon danger', 'imprudent à mon danger'),
	('aspirations-sainte-communion', 'je suis bien pourvue de mérites', 'je suis bien pourvu de mérites'),
	('aspirations-sainte-communion', 'que je sois privée de vous aimer', 'que je sois privé de vous aimer'),
	('aspirations-sainte-communion', "d'être unie à vous", "d'être uni à vous"),
	('acte-de-contrition', 'humblement prosternée devant vous', 'humblement prosterné devant vous'),
	('acte-de-contrition', 'je me suis rendue indigne', 'je me suis rendu indigne'),
	('acte-de-contrition', 'à cette pauvre criminelle que voici devant vous comme anéantie', 'à ce pauvre criminel que voici devant vous comme anéanti'),
	('acte-de-contrition', "d'être un seul moment privée de vous aimer", "d'être un seul moment privé de vous aimer"),
	('acte-de-contrition', 'pitié de cette pauvre criminelle', 'pitié de ce pauvre criminel'),
	('acte-de-contrition', 'assez punie', 'assez puni'),
	('acte-de-contrition', "m'ont déjà précipitée", "m'ont déjà précipité"),
	('acte-de-contrition', 'une si misérable pécheresse', 'un si misérable pécheur'),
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
