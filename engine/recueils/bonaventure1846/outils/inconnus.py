"""inconnus.py MD [MD_DEJA_LIVRES...] : mots absents du dictionnaire français et des textes déjà livrés (à voir sur l'image)."""
import re, sys, glob, unicodedata
from spellchecker import SpellChecker
sp = SpellChecker(language='fr')
known = set()
for f in glob.glob('/home/user/hortus-sacrum/.claude/worktrees/agent-a578bc52b3251e246/engine/recueils/*/*.md'):
    known |= {w.lower() for w in re.findall(r"[\wÀ-ÿœæ]+", open(f).read())}
t = unicodedata.normalize('NFC', open(sys.argv[1]).read())
cur = None
seen = set()
for part in re.split(r'(<<<v \d+>>>)', t):
    m = re.match(r'<<<v (\d+)>>>', part)
    if m:
        cur = m.group(1); continue
    for w in re.findall(r"[A-Za-zÀ-ÿœæŒÆ]+", part):
        lw = w.lower()
        if lw in known or lw in seen or not sp.unknown([lw]):
            continue
        seen.add(lw)
        k = part.find(w)
        print(f'v{cur} | {w} | {part[max(0, k - 40):k + 40].replace(chr(10), " ")}')
