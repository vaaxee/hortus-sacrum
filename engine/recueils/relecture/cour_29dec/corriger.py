"""« Cour » lu par la machine pour « Cœur » ou « pour » : corrections, chacune vue sur l'image du livre (29 déc. 2026).
Usage : python3 -I engine/recueils/relecture/cour_29dec/corriger.py   (depuis la racine ; rejouable sans effet)
Chaque passage doit se trouver une seule fois, avant ou après correction ; sinon rien n'est écrit."""
import json
from pathlib import Path

R = Path(__file__).resolve().parents[4] / 'data' / 'recueils'
IA = 'https://archive.org/details/'
# (fichier, image, passage livré, passage du livre)
CAS = [
    ('gueranger/v12.json', IA + 'lanneliturgiqu12gu, p. 598 (vue n609)',
     "mil cinq cent trenteneuf ; il avait trente-six ans. Le culte public rendu aussitôt à un si grand personnage. Cour sa sainteté et ses nomreux miracles,",
     "mil cinq cent trente-neuf ; il avait trente-six ans. Le culte public rendu aussitôt à un si grand personnage, pour sa sainteté et ses nombreux miracles,"),
    # la colonne latine était mêlée à la fin de la phrase
    ('gueranger/v12.json', IA + 'lanneliturgiqu12gu, p. 598-599 (vues n609-n610)',
     "mil huit cent quatrevingt-dix-sept, au jour de eumdemque anno millesimo octingentesimo nonagesimo septimo, in l'Ascension du Seigneur, "
     "l'inscrivit solennellement aux fastes des Sainrs. festo Ascensionis dominicae,\n\nfastis adscripsit.\n\nT^N cette Octave des saints Apôtres, vous ïl> nous",
     "mil huit cent quatre-vingt-dix-sept, au jour de l'Ascension du Seigneur, l'inscrivit solennellement aux fastes des Saints.\n\n"
     "En cette Octave des saints Apôtres, vous nous"),
    ('gueranger/v13.json', IA + 'lanneliturgiqu13gu, p. 183 (vue n192)',
     "conquérir l'âme de ceux Cour lesquels le Christ", "conquérir l'âme de ceux pour lesquels le Christ"),
    ('gueranger/v13.json', IA + 'lanneliturgiqu13gu, p. 131 (vue n140)',
     "aux applaudissements du monde,\n\nCour illustrer comme", "aux applaudissements du monde, pour illustrer comme"),
    ('hamon.json', 't. I, p. 162 (PDF 189, bibliotheque-catholique.com)',
     "les mouvements de ce grand Cour ; voilà", "les mouvements de ce grand Cœur ; voilà"),
    ('hamon.json', 't. II, table des matières, p. 464 (PDF 491, bibliotheque-catholique.com)',
     '"table": "Sacré-Cour . Première méditation"', '"table": "Sacré-Cœur. — Première méditation"'),
]

textes = {}
for f, image, avant, apres in CAS:
    t = textes.setdefault(f, (R / f).read_text(encoding='utf-8'))
    a, b = ((x if x[0] == '"' else json.dumps(x, ensure_ascii=False)[1:-1]) for x in (avant, apres))
    if t.count(a) == 1:
        textes[f] = t.replace(a, b)
        print('corrigé ', image)
    elif t.count(a) == 0 and t.count(b) == 1:
        print('déjà fait', image)
    else:
        raise SystemExit(f'{f} : passage trouvé {t.count(a)} fois : {avant[:60]}')
for f, t in textes.items():
    json.loads(t)
    (R / f).write_text(t, encoding='utf-8')
