"""vers.py : refait la ligne « 284 | … » de fix-sam.txt (prière en vers de Complies du samedi, une ligne par vers),
d'après la couche texte des vues 284-285 et le brouillon sam.raw.md ; vérifie que les mots sont les mêmes."""
import re, subprocess
D = '/tmp/claude-0/-home-user-hortus-sacrum/4af8c38b-9069-56c8-94f0-f69c1f837304/scratchpad/rs8/'
P = '/home/user/hortus-sacrum/vendor/sources/recueils-saints/bc-bonaventure-psautier/bc-bonaventure-psautier.pdf'
L = []
for v in (284, 285):
    L += [l.strip() for l in subprocess.run(['pdftotext', '-f', str(v), '-l', str(v), '-layout', P, '-'], capture_output=True, text=True).stdout.split('\n')]
a = L.index("VIERGE , l'objet de notre amour,")
b = [i for i, l in enumerate(L) if l.startswith('Montrez-moi')][0]
vers = [l for l in L[a:b + 1] if l and not re.fullmatch(r'\d+|\d+ +LE SAMEDI.*', l)]
vers = [re.sub(r' +([,.])', r'\1', re.sub(r' +', ' ', l)) for l in vers]
vers = [re.sub(r'(?<=\w) ?([;:!?])', r' \1', l) for l in vers]
vers[0] = vers[0].replace('VIERGE', 'Vierge')
vers = [l.replace('Devantvous', 'Devant vous') for l in vers]
md = open(D + 'sam.raw.md').read()
k = md.find("Vierge, l'objet")
e = md.find('éclat divin.', k) + len('éclat divin.')
old = md[k:e]
assert re.findall(r'\w+', re.sub(r'<<<v \d+>>>', '', old).replace('Devantvous', 'Devant vous')) == re.findall(r'\w+', '\n'.join(vers))
line = '284 | ' + old.replace('\n', '\\n') + ' | ' + '\\n'.join(vers) + " | image : prière en vers, une ligne par vers (romain) ; « Devantvous » en deux mots\n"
t = open(D + 'fix-sam.txt').read().split('\n')
t = [x for x in t if not x.startswith('284 | ')]
t.insert(len(t) - 2, line.rstrip('\n'))
open(D + 'fix-sam.txt', 'w').write('\n'.join(t))
print('ok', len(vers))
