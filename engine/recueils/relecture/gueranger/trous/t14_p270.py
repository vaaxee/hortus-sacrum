"""T. XIV, p. 270 (Notre-Dame des Sept Douleurs) : le bord droit de la page manque à la seule numérisation trouvée
(archive.org lanneliturgiqu14gu ; l'exemplaire de canadienfrancais.org en est tiré). Les trois petits mots sont lus dans
la transcription d'abbe-pivert.com (exception nommée des sources), dont la longueur convient à ce qui reste sur l'image.
Usage : python3 -I t14_p270.py <racine du dépôt>"""
import json, sys

CHEMIN = sys.argv[1] + '/data/recueils/gueranger/v14.json'
doc = json.load(open(CHEMIN, encoding='utf-8'))
[e] = [x for x in doc['entrees'] if 'union sublime […] Père' in x['corps']]
for avant, apres in (('union sublime […] Père', 'union sublime au Père'),
                     ('ce même Fils […] sa virginité', 'ce même Fils de sa virginité'),
                     ('bien aussi […] Marie', 'bien aussi à Marie')):
    assert e['corps'].count(avant) == 1, avant
    e['corps'] = e['corps'].replace(avant, apres)
e['complement'] = 'Trois petits mots de la p. 270, perdus à la numérisation, sont repris de la transcription d’abbe-pivert.com.'
print(e['cle'], e['titre'], '[…]' in e['corps'])
json.dump(doc, open(CHEMIN, 'w', encoding='utf-8'), ensure_ascii=False)
