"""controle.py : mots de la transcription finale qui ne sont confirmés ni par Tesseract ni par ABBYY (fautes de frappe
possibles), et mots des deux lectures absents de la transcription (omissions possibles)."""
import re, sys, difflib
sys.path.insert(0, '/tmp/claude-0/-home-user-hortus-sacrum/4af8c38b-9069-56c8-94f0-f69c1f837304/scratchpad/th')
from brouillon import SPEC, prendre, joindre  # noqa
from fusion import norm, abbyy  # noqa
E = '/home/user/hortus-sacrum/.claude/worktrees/agent-ab7596b2e3b92b7e9/engine/recueils/thomas1921/'


def toks(t):
    t = t.lower().replace('‐', '').replace('œ', 'oe').replace('æ', 'ae')
    t = re.sub(r'-\s+', '', t)
    return re.findall(r"[a-zà-ÿ]+", t)


for nom, lv1, ll1, lv2, ll2, fv1, fl1, fv2, fl2 in SPEC:
    for lang, (v1, l1, v2, l2), ext, suf in (('la', (lv1, ll1, lv2, ll2), 'l', '.la.md'), ('fr', (fv1, fl1, fv2, fl2), 'f', '.md')):
        F = toks(open(E + nom + suf).read())
        T = toks(norm(joindre(prendre(v1, l1, v2, l2, ext)), lang))
        A = toks(abbyy(v1, l1, v2, l2, lang, 0))
        def ecarts(X):
            sm = difflib.SequenceMatcher(None, F, X, autojunk=False)
            s = set()
            for op, a1, a2, b1, b2 in sm.get_opcodes():
                if op in ('replace', 'delete'):
                    s.update(range(a1, a2))
            return s
        both = sorted(ecarts(T) & ecarts(A))
        for i in both:
            print(nom, lang, '…', ' '.join(F[max(0, i - 3):i]), '[' + F[i] + ']', ' '.join(F[i + 1:i + 3]))
