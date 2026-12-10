"""Écrit hi/h-NNN.png.d.txt : texte ABBYY (djvu.xml d'archive.org) de chaque vue, une ligne par LINE."""
import re, html
H = '/tmp/claude-0/-home-user-hortus-sacrum/4af8c38b-9069-56c8-94f0-f69c1f837304/scratchpad/th/'
x = open('/home/user/hortus-sacrum/vendor/sources/thomas1921/djvu.xml', encoding='utf-8').read()
objs = re.findall(r'<OBJECT.*?</OBJECT>', x, re.S)
for n, o in enumerate(objs, 1):
    lines = []
    for ln in re.findall(r'<LINE>(.*?)</LINE>', o, re.S):
        ws = [html.unescape(w) for w in re.findall(r'<WORD[^>]*>(.*?)</WORD>', ln, re.S)]
        lines.append(' '.join(ws))
    open(f'{H}hi/h-{n:03d}.png.d.txt', 'w').write('\n'.join(lines) + '\n')
print(len(objs))
