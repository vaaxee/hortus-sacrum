"""Somme : texte latin (édition léonine, Rome 1888) d'après la transcription du Corpus Thomisticum (E. Alarcón),
découpé par question et article : prooemium, arg., s. c., co., ad.

Usage : python3 -I latin_ct.py <dossier des pages sth10NN.html> <q0> <q1> <sortie.json> [I-II]
« I-II » : pages sth2NNN.html de la Iª-IIæ ; les questions y portent leur clé (parties.py), et le prologue de la partie
(sth2000.html, « I-II pr. ») va dans « pr_partie » de la q. 1.
Sortie : {"1": {"pr": "...", "articles": {"1": {"arg": [...], "sc": "...", "co": "...", "ad": [...]}}}}
Le texte est gardé tel quel (orthographe léonine : « huius », « quae ») ; les italiques des citations sont rendues par
*…* (balisage du projet). Les numéros de paragraphe [28232] et les références « Iª q. 1 a. 1 arg. 1 » sont retirés.
"""

import glob
import html
import json
import re
import sys


def lire(dossier, serie='1'):
    paras = {}
    for f in sorted(glob.glob(f'{dossier}/sth{serie}*.html')):
        s = open(f, encoding='utf-8', errors='replace').read()
        for title, body in re.findall(r'<P TITLE="([^"]+)">(.*?)</P>', s, re.S):
            body = re.sub(r'<A NAME="\d+"><SPAN CLASS="ref">.*?</SPAN></A>', '', body, flags=re.S)
            body = re.sub(r'</?I>', '*', body)
            body = re.sub(r'<[^>]+>', '', body)
            body = html.unescape(body)
            body = re.sub(r'\s+', ' ', body).strip()
            body = body.replace('* *', ' ').replace('**', '')
            paras[title] = body
    return paras


def main():
    d, q0, q1, dest = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    nom = sys.argv[5] if len(sys.argv) > 5 else 'I'
    P = lire(d, {'I': '1', 'I-II': '2'}[nom])
    prefixe = {'I': '', 'I-II': 'Ia-IIae '}[nom]
    pr_partie = P.pop(f'{nom} pr.', '') if prefixe else ''
    out = {}
    for t, body in P.items():
        if prefixe:
            t = re.sub(rf'^{nom} q\.', 'I q.', t)
        # question d'un seul article (q. 71, 72) : « I q. 71 arg. 1 » ; sa première phrase annonce la question
        t = re.sub(r'^(I q\. \d+) (?=arg|s\. c|co|ad)', r'\1 a. 1 ', t)
        m = re.match(r'I q\. (\d+) (pr\.|a\. (\d+) (arg\. (\d+)|s\. c\.(?: \d)?|co\.|ad (\d+)|ad arg\.|ad))$', t)
        if not m:
            print('?', t, file=sys.stderr)
            continue
        q = int(m.group(1))
        if not q0 <= q <= q1:
            continue
        Q = out.setdefault(f'{prefixe}{q}', {'pr': '', 'articles': {}})
        if m.group(2) == 'pr.':
            Q['pr'] = body
            continue
        A = Q['articles'].setdefault(m.group(3), {'arg': [], 'sc': '', 'co': '', 'ad': []})
        k = m.group(4)
        if k.startswith('arg'):
            A['arg'].append(body)
            assert len(A['arg']) == int(m.group(5)), t
        elif k.startswith('s. c.'):
            A['sc'] = (A['sc'] + '\n\n' + body).strip()
        elif k == 'co.':
            A['co'] = (A['co'] + '\n\n' + body).strip()
        else:
            A['ad'].append(body)
    for Q in out.values():
        a = Q['articles']['1']['arg']
        m = re.match(r'(.+?\.) (Et videtur .*)$', a[0], re.S)
        if not Q['pr'] and m:
            Q['pr'], a[0] = m.groups()
    if pr_partie and q0 <= 1:
        out[f'{prefixe}1']['pr_partie'] = pr_partie
    json.dump(out, open(dest, 'w'), ensure_ascii=False, indent=1)
    for q in out:
        print(q, {a: (len(x['arg']), len(x['ad'])) for a, x in out[q]['articles'].items()})


if __name__ == '__main__':
    main()
