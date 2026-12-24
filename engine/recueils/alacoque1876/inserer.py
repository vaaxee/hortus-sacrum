"""Vie et œuvres de la bienheureuse Marguerite-Marie Alacoque, publication de la Visitation de Paray-le-Monial,
2e éd., Paris, Poussielgue frères, 1876 (approbation de l'évêque d'Autun en tête du t. I). Archive.org
`vieetoeuvres02alac` (t. II) ; page imprimée = vue − 6.
Pièces : t. II, « Prières composées par la Bienheureuse », section Ire, le Petit livret (p. 536-549), sept pièces ;
section II (p. 549-565), quinze pièces (l'oraison à Notre-Seigneur victime, p. 555, déjà entière dans breviaire-sc:exercice-messe, est exclue) ;
cantiques (p. 567-580), six pièces, gardées au féminin (vers rimés).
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
	# Section II
	('exercice-du-matin', 'Aussitôt que je suis éveillée', 'Aussitôt que je suis éveillé'),
	('exercice-du-matin', 'je suis plus sujette', 'je suis plus sujet'),
	('exercice-du-matin', "de m'avoir préservée cette nuit", "de m'avoir préservé cette nuit"),
	('exercice-du-matin', 'Humblement prosternée à vos pieds', 'Humblement prosterné à vos pieds'),
	('exercice-du-matin', "qu'une misérable pécheresse", "qu'un misérable pécheur"),
	('exercice-du-matin', 'et suis tellement marrie', 'et suis tellement marri'),
	('exercice-du-matin', 'je suis obligée de faire', 'je suis obligé de faire'),
	('pour-la-sainte-messe', "j'aimerais mieux être privée que", "j'aimerais mieux être privé que"),
	('pour-la-sainte-messe', 'et ainsi unie je me présente', 'et ainsi uni je me présente'),
	('pour-la-sainte-messe', 'comme cachée dans ses plaies, couverte de son sang et chargée de ses mérites', 'comme caché dans ses plaies, couvert de son sang et chargé de ses mérites'),
	('pour-la-sainte-messe', 'et me transformez toute en vous', 'et me transformez tout en vous'),
	('pour-la-sainte-messe', 'Je me donne aussi toute à vous', 'Je me donne aussi tout à vous'),
	('oraison-a-jesus-roi', 'votre esclave et votre sujette', 'votre esclave et votre sujet'),
	('oraison-a-jesus-roi', "après m'avoir vidée", "après m'avoir vidé"),
	('oraison-a-jesus-roi', 'comme liée et enchaînée', 'comme lié et enchaîné'),
	('autre-oraison-prodigue', "Voici cette prodigue, ô Père pitoyable, qui a péché contre vous en dissipant les biens dont vous l'avez enrichie.", "Voici ce prodigue, ô Père pitoyable, qui a péché contre vous en dissipant les biens dont vous l'avez enrichi."),
	('autre-oraison-prodigue', "l'aimable qualité de fille de votre Cœur", "l'aimable qualité de fils de votre Cœur"),
	('oraison-a-jesus-medecin', 'comme une malade désespérée', 'comme un malade désespéré'),
	('oraison-a-jesus-medecin', 'car je suis prête à tout souffrir', 'car je suis prêt à tout souffrir'),
	('oraison-a-jesus-medecin', 'que je sois sauvée', 'que je sois sauvé'),
	('oraison-a-jesus-medecin', "je suis prête d'employer", "je suis prêt d'employer"),
	('acte-amour-contrition-parfaite', 'Humblement prosternée devant vous', 'Humblement prosterné devant vous'),
	('acte-amour-contrition-parfaite', "m'auriez vomie et rejetée", "m'auriez vomi et rejeté"),
	('acte-amour-contrition-parfaite', 'pauvre misérable pécheresse', 'pauvre misérable pécheur'),
	('acte-amour-contrition-parfaite', "d'être abandonnée à moi-même", "d'être abandonné à moi-même"),
	('acte-amour-contrition-parfaite', 'être privée de votre amour', 'être privé de votre amour'),
	('acte-amour-contrition-parfaite', 'indigne chétive pécheresse', 'indigne chétif pécheur'),
	('acte-amour-contrition-parfaite', "d'être abîmée dans l'enfer", "d'être abîmé dans l'enfer"),
	('acte-amour-contrition-parfaite', 'être transformée en vous', 'être transformé en vous'),
	('acte-amour-contrition-parfaite', "m'être aimée désordonnément", "m'être aimé désordonnément"),
	('oraison-amour-sacre-coeur', 'anéantie devant vous', 'anéanti devant vous'),
	('acte-adoration-saint-sacrement', 'que je sois séparée de vous', 'que je sois séparé de vous'),
	('acte-adoration-sacre-coeur', "qu'étant toute à vous, puisque vous m'avez enfantée", "qu'étant tout à vous, puisque vous m'avez enfanté"),
	('acte-adoration-sacre-coeur', "Je m'offre donc toute à vous", "Je m'offre donc tout à vous"),
	('convention-amour-obeissance', "d'être une bonne religieuse", "d'être un bon religieux"),
	('convention-amour-obeissance', 'humble et obéissante', 'humble et obéissant'),
	('pacte-avec-le-sacre-coeur', 'humblement prosternée devant vous', 'humblement prosterné devant vous'),
	('pacte-avec-le-sacre-coeur', 'veux être toute à vous', 'veux être tout à vous'),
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
