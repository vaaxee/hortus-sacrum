"""fusion.py : double lecture (Tesseract et ABBYY d'archive.org) de chaque pièce de brouillon.SPEC.
Les deux lectures sont normalisées (î/í → i, etc.), alignées mot à mot ; accord → mot gardé ; désaccord → le mot
présent dans le vocabulaire relu de l'app (latin : bréviaire ; français : prières) s'il est seul à y être, sinon
⟪tess|abbyy⟫ à trancher sur l'image. Sortie : f/<pièce>.<la|fr>.txt."""
import re, json, glob, difflib, collections, sys
sys.path.insert(0, '/tmp/claude-0/-home-user-hortus-sacrum/4af8c38b-9069-56c8-94f0-f69c1f837304/scratchpad/th')
from brouillon import SPEC, prendre, joindre  # noqa
H = '/tmp/claude-0/-home-user-hortus-sacrum/4af8c38b-9069-56c8-94f0-f69c1f837304/scratchpad/th/'
R = '/home/user/hortus-sacrum/.claude/worktrees/agent-ab7596b2e3b92b7e9/data/'
voc = {'la': collections.Counter(), 'fr': collections.Counter()}
for f in glob.glob(R + 'office/breviaire/2026-2027/*.json')[:80] + [R + 'recueils/breviaire.json']:
    voc['la'].update(w.lower() for w in re.findall(r"[A-Za-zæœÆŒ]+", open(f).read()))
for f in [R + 'prieres/sources.json', R + 'prieres/jardin.json']:
    voc['fr'].update(w.lower() for w in re.findall(r"[\wÀ-ÿœŒ]+", open(f).read()))


def norm(t, lang):
    t = t.replace('î', 'i').replace('í', 'i').replace('ï', 'i' if lang == 'la' else 'ï').replace('ì', 'i')
    t = t.replace('’', "'").replace('»', '.').replace('*', '.').replace('♦', '.')
    if lang == 'la':
        t = t.replace('æ', 'ae').replace('œ', 'oe')
    return t


def mots(t):
    return re.findall(r"⟦v\d+⟧|@@ v\d+|\n\n|[\wÀ-ÿœŒæÆ'‐-]+|[^\s\w]", t)


def page_txt(v1, l1, v2, l2, ext, lang):
    L = prendre(v1, l1, v2, l2, ext)
    return norm(joindre(L), lang)


def abbyy(v1, l1, v2, l2, lang, n_tess):
    # l1/l2 sont des numéros de ligne Tesseract : on prend toute la page ABBYY et on laisse l'alignement couper
    out = []
    for v in range(v1, v2 + 1, 2):
        L = open(f'{H}hi/h-{v:03d}.png.d.txt').read().split('\n')
        out += L
    return norm(' '.join(out).replace('- ', '‐'), lang)


def ok(w, lang):
    return voc[lang][re.sub(r"^[ldmnstcj]'|^qu'", '', w.lower().replace('‐', ''))] > 0


for nom, lv1, ll1, lv2, ll2, fv1, fl1, fv2, fl2 in SPEC:
    for lang, (v1, l1, v2, l2), ext in (('la', (lv1, ll1, lv2, ll2), 'l'), ('fr', (fv1, fl1, fv2, fl2), 'f')):
        T = mots(page_txt(v1, l1, v2, l2, ext, lang))
        A = mots(abbyy(v1, l1, v2, l2, lang, len(T)))
        sm = difflib.SequenceMatcher(None, [w.lower() for w in T], [w.lower() for w in A], autojunk=False)
        out, n = [], 0
        for op, a1, a2, b1, b2 in sm.get_opcodes():
            if op == 'equal':
                out += T[a1:a2]
                continue
            if op == 'insert':
                continue  # hors du découpage Tesseract (titres, autres pièces) ou bruit
            t, a = T[a1:a2], A[b1:b2]
            tw = [w for w in t if re.match(r'\w', w)]
            aw = [w for w in a if re.match(r'\w', w)]
            if not aw:
                out += t
                continue
            if all(ok(w, lang) for w in tw) and tw and not all(ok(w, lang) for w in aw):
                out += t
            elif all(ok(w, lang) for w in aw) and not (tw and all(ok(w, lang) for w in tw)):
                out += a
            else:
                out.append('⟪' + ' '.join(t) + '|' + ' '.join(a) + '⟫'); n += 1
        s = ' '.join(out)
        s = re.sub(r' ?\n\n ?', '\n\n', s)
        s = re.sub(r' ([,.;:!?)\]])', r'\1', s).replace('( ', '(')
        open(f'{H}f/{nom}.{lang}.txt', 'w').write(s + '\n')
        print(nom, lang, 'à trancher', n)
