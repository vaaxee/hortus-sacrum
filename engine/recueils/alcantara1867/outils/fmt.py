"""fmt.py : applique decisions.txt aux textes provisoires (p1, p3, p9, pt), recolle les lignes coupées, met les titres
en forme, puis découpe les pièces décrites dans pieces.json -> out/<fichier>.md. Affiche les titres pour contrôle."""
import json, re, sys, os
G = '/tmp/claude-0/-home-user-hortus-sacrum/4af8c38b-9069-56c8-94f0-f69c1f837304/scratchpad/gm/'
E = '/home/user/hortus-sacrum/.claude/worktrees/agent-ab7596b2e3b92b7e9/engine/recueils/alcantara1867/'
textes = {k: open(G + k + '.md').read() for k in ('p1', 'p3', 'p9', 'pt')}
# décisions : partie | ancien | nouveau | raison   (ancien doit être unique, sauf raison commençant par « partout »)
for l in open(E + 'decisions.txt'):
    if not l.strip() or l.startswith('#'):
        continue
    p, a, n, why = [x.strip() for x in l.rstrip('\n').split(' | ')]
    a, n = eval(a), eval(n)
    t = textes[p]
    c = t.count(a)
    if c == 0 or (c > 1 and not why.startswith('partout')):
        sys.exit(f'décision inapplicable ({c}) : {l}')
    textes[p] = t.replace(a, n)
TITRES = json.load(open(E + 'titres.json'))


def blocs(t):
    out = []  # [type, texte, vue]
    v = 0
    for b in t.split('\n\n'):
        b = b.strip()
        if not b:
            continue
        m = re.match(r'@@ v(\d+)', b)
        if m:
            v = int(m.group(1)); continue
        if b.startswith('@@'):
            continue
        k, x = b.split(' ', 1)
        k = k.lstrip('C')
        if out and k == 'H' and out[-1][0] == 'H' and not out[-1][1].rstrip().endswith(('.', ':')):
            out[-1][1] += ' ' + x; continue
        if out and k in ('R', 'T') and out[-1][0] == k and re.search(r"[a-zà-ÿ,;\-]$", out[-1][1]) and (out[-1][1].endswith('-') or re.match(r"[a-zà-ÿ]", x)):
            sep = '' if out[-1][1].endswith('-') and not re.search(r'(très|Jésus|Saint)-$', out[-1][1]) else ' '
            prev = out[-1][1][:-1] if sep == '' else out[-1][1]
            out[-1][1] = prev + sep + x; continue
        out.append([k, x, v])
    return out


tous = {k: blocs(t) for k, t in textes.items()}
if len(sys.argv) > 1 and sys.argv[1] == 'titres':
    for k, B in tous.items():
        for b in B:
            if b[0] == 'H':
                print(json.dumps(b[1], ensure_ascii=False), ':', json.dumps(TITRES.get(b[1], ''), ensure_ascii=False), f'v{b[2]}')
    sys.exit()
os.makedirs(G + 'out', exist_ok=True)
for p in json.load(open(E + 'pieces.json')):
    B = tous[p['texte']]
    i = next((k for k, b in enumerate(B) if b[1].startswith(p["debut"])), None)
    if i is None: sys.exit("début introuvable : " + p["debut"])
    j = next((k for k, b in enumerate(B) if k > i and b[1].startswith(p['fin'])), len(B)) if p.get('fin') else len(B)
    md = []
    for k, x, v in B[i:j]:
        if k == 'H':
            if x not in TITRES:
                sys.exit('titre sans forme : ' + x)
            if TITRES[x]:
                md.append('## ' + TITRES[x])
        elif k == 'R':
            md.append('*' + x.strip() + '*')
        else:
            md.append(x)
    open(E + p['fichier'], 'w').write('\n\n'.join(md) + '\n')
    print(p['fichier'], B[i][2], B[j - 1][2], len('\n\n'.join(md)))
