"""Fautes évidentes des livres, corrigées dans data/prieres/sources.json (décision du 2 janv. 2027).
Usage : python3 -I engine/recueils/bibliotheque_catholique/textes/corriger.py
Lit coquilles.tsv (pièce, page, forme imprimée, forme corrigée). Les fichiers .md gardent la forme imprimée ; la table et
« note_interne » la gardent aussi. Rejouable : une ligne déjà faite est passée ; une ligne introuvable arrête tout."""
import json, pathlib

ICI = pathlib.Path(__file__).resolve().parent
SRC = ICI.parents[3] / 'data/prieres/sources.json'
d = json.loads(SRC.read_text(encoding='utf-8'))
pieces = {x['id']: x for x in d['pieces']}
notes = {}
for ligne in (ICI / 'coquilles.tsv').read_text(encoding='utf-8').splitlines()[1:]:
    ident, page, avant, apres = ligne.split('\t')
    p = pieces[ident]
    if avant in p['corps'].replace(apres, ''):
        p['corps'] = p['corps'].replace(avant, apres)
    elif apres not in p['corps']:
        raise SystemExit(f'introuvable : {ligne}')
    notes.setdefault(ident, []).append(f'p. {page}, « {avant} » → « {apres} »')
for ident, l in notes.items():
    p = pieces[ident]
    debut = p.get('note_interne', '').split(' Fautes évidentes du livre corrigées')[0]
    p['note_interne'] = (debut + ' Fautes évidentes du livre corrigées, vues sur l’image : ' + ' ; '.join(l) + '.').strip()
SRC.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print(sum(map(len, notes.values())), 'fautes,', len(notes), 'pièces')
