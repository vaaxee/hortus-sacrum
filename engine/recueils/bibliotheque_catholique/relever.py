#!/usr/bin/env python3
"""Relevé du catalogue de bibliotheque-catholique.com (aucun texte, aucun PDF).

Usage : python3 -I relever.py <dossier de cache> <sortie.json>

1. plan du site (sitemap.xml) : toutes les fiches de livres ;
2. pages de liste de chaque rubrique (dix livres par page) : titre, auteur, lien du PDF, fiche ;
3. fiches du plan du site absentes des listes : lues une à une ;
4. index public des PDF (pdfs.bibliotheque-catholique.com/pdfs/) : nom, date, taille.

Une requête à la fois, une seconde de pause, tout est gardé en cache : relancer reprend sans
retélécharger. robots.txt : « Allow: / », seul « ?lightbox= » est exclu (vu le 1er janvier 2027).
"""
import hashlib, html, json, os, re, sys, time, unicodedata, urllib.error, urllib.parse, urllib.request

SITE = 'https://www.bibliotheque-catholique.com'
PDFS = 'https://pdfs.bibliotheque-catholique.com/pdfs/'
AGENT = 'Mozilla/5.0 (X11; Linux x86_64) releve-catalogue/1.0'
cache, sortie = sys.argv[1], sys.argv[2]
os.makedirs(cache, exist_ok=True)


def lire(url):
    """Contenu d'une page, depuis le cache si elle y est ; None si la page n'existe pas."""
    f = os.path.join(cache, hashlib.sha256(url.encode()).hexdigest()[:24])
    if os.path.exists(f):
        return open(f, encoding='utf-8').read() or None
    u = urllib.parse.quote(url, safe=":/?=&%;,'()!@+~#*")
    for essai in range(4):
        time.sleep(1 + 4 * essai)
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': AGENT}), timeout=60) as r:
                brut = r.read()
                jeu = r.headers.get_content_charset() or 'utf-8'
            texte = brut.decode(jeu, 'replace')
            if 'id="wix-warmup-data"' in texte:  # ne garder que les données utiles de la page
                texte = (re.search(r'<title>.*?</title>', texte, re.S) or [''])[0] + re.search(
                    r'id="wix-warmup-data">.*?</script>', texte, re.S)[0]
            break
        except urllib.error.HTTPError as e:
            if e.code in (404, 410):
                texte = ''
                break
        except OSError:
            pass
    else:
        print('ECHEC', url, file=sys.stderr)
        return None
    open(f, 'w', encoding='utf-8').write(texte)
    return texte or None


def net(s):
    s = re.sub(r'<br ?/?>|</p>', ' ', s or '')
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).replace('\u200b', '').strip()


def props(page):
    d = json.loads(re.search(r'id="wix-warmup-data">(.*?)</script>', page, re.S)[1])
    p = {}
    for u in d['platform'].get('ssrPropsUpdates', []):
        for k, v in u.items():
            p.setdefault(k, {}).update(v)
    return p


def cle(url):
    """Forme comparable d'une adresse : décodée, accents composés."""
    return unicodedata.normalize('NFC', urllib.parse.unquote(html.unescape(url)))


def liste(page):
    """Livres d'une page de liste, et nombre de pages."""
    p, livres, total = props(page), {}, 1
    for k, v in p.items():
        total = max(total, v.get('totalPages') or 1)
        if '__' not in k:
            continue
        it = livres.setdefault(k.split('__', 1)[1], {'textes': []})
        h = (v.get('link') or {}).get('href', '')
        if '/pdfs/' in h:
            it['pdf'] = h
        elif h.startswith(SITE) and h.count('/') > 3:
            it['page'] = h
        if v.get('html') and net(v['html']):
            it['textes'].append((v['html'], net(v['html'])))
    res = []
    for it in livres.values():
        if 'pdf' not in it and 'page' not in it:
            continue
        t = [x for h, x in it['textes']]
        res.append({'titre': t[0] if t else '', 'auteur': t[1] if len(t) > 1 else '', 'notice': ' '.join(t[2:]),
                    'page': it.get('page', ''), 'pdf': it.get('pdf', '')})
    return res, total


def fiche(url, page):
    p = props(page)
    pdf = next((v['link']['href'] for v in p.values() if '/pdfs/' in (v.get('link') or {}).get('href', '')), '')
    t = [v['html'] for v in p.values() if v.get('html')]
    h1 = next((net(x) for x in t if x.startswith('<h1')), '')
    tp = net(re.search(r'<title>(.*?)</title>', page, re.S)[1]).split('|', 1)[-1].strip()
    auteur = tp[: -len(h1)].strip(' -') if h1 and tp.endswith(h1) else tp.split(' - ')[0]
    return {'titre': h1 or tp, 'auteur': auteur, 'notice': max((net(x) for x in t), key=len, default=''),
            'page': url, 'pdf': pdf}


# 1. plan du site
cartes = re.findall(r'<loc>([^<]+)', lire(SITE + '/sitemap.xml'))
plan, rubriques = {}, []
for c in cartes:
    urls = [html.unescape(u) for u in re.findall(r'<loc>([^<]+)', lire(c) or '')]
    if 'pages-sitemap' in c:
        rubriques = urls
    else:
        plan.update({cle(u): u for u in urls})
# rubriques liées dans le menu mais absentes du plan des pages
rubriques += [SITE + '/bible', SITE + '/histoire-des-papes'] + [SITE + '/' + k[len(SITE) + 1:].split('/')[0] for k in plan]
rubriques = sorted(set(rubriques))

# 2. listes
livres, pages_vues, sans_liste = {}, 0, []
for r in rubriques:
    nom = r[len(SITE):].strip('/')
    if nom in ('', 'blog'):
        continue
    page = lire(r)
    if not page or 'warmup' not in page:
        sans_liste.append(nom)
        continue
    lot, total = liste(page)
    n = 1
    while n < total:
        n += 1
        q = lire(f'{r}?dynamic_page={n}')
        if q:
            lot += liste(q)[0]
    pages_vues += total
    for b in lot:
        b['rubrique'] = nom
        livres.setdefault(cle(b['page'] or b['pdf']), b)
    print(f'{nom}: {total} pages, {len(lot)} livres', flush=True)

# 3. fiches du plan absentes des listes
manque = [u for k, u in plan.items() if k not in livres and u.rstrip('/').count('/') > 4]
print('fiches à lire une à une :', len(manque), flush=True)
for u in manque:
    p = lire(u)
    if p and 'warmup' in p:
        livres[cle(u)] = {**fiche(u, p), 'rubrique': u[len(SITE) + 1:].split('/')[0], 'vu_par': 'fiche seule'}

# 4. index des fichiers
index, a_voir = {}, [PDFS]
while a_voir:
    d = a_voir.pop()
    for h, date, taille in re.findall(
            r'<td><a href="([^"?][^"]*)">[^<]*</a>\s*</td><td[^>]*>\s*([\d: -]*?)\s*</td><td[^>]*>\s*([^\s<]+)\s*</td>', lire(d) or ''):
        h = html.unescape(h)
        if h.startswith('/'):
            continue
        u = d + h
        if h.endswith('/'):
            a_voir.append(u)
        else:
            index[cle(u)] = {'url': u, 'date': date, 'taille': taille}
print('fichiers dans l\'index :', len(index), flush=True)

utilises = set()
for b in livres.values():
    k = cle(b['pdf']).replace('http://', 'https://') if b['pdf'] else ''
    i = index.get(k)
    b['taille'] = i['taille'] if i else ''
    b['dans_index'] = bool(i)
    if i:
        utilises.add(k)
# Fichiers déposés sans fiche : livres seulement. « _en_attente » est l'atelier du site (non publié) : compté, pas listé.
hors = [k for k in sorted(index) if k not in utilises]
attente = sum('/_en_attente/' in k for k in hors)
reste = [{**index[k]} for k in hors if k.lower().endswith(('.pdf', '.epub')) and '/_en_attente/' not in k]
res = {'releve': time.strftime('%Y-%m-%d'), 'bilan': {
    'fiches_du_plan': len(plan), 'pages_de_liste': pages_vues, 'livres': len(livres),
    'livres_hors_plan': sum(k not in plan for k in livres), 'fiches_du_plan_non_lues': [u for k, u in plan.items() if k not in livres],
    'livres_sans_pdf': sum(not b['pdf'] for b in livres.values()), 'pages_sans_liste': sans_liste,
    'fichiers_index': len(index), 'livres_sans_fiche': len(reste), 'fichiers_en_attente_non_listes': attente},
    'livres': sorted(livres.values(), key=lambda b: (b['rubrique'], b['auteur'], b['titre'])), 'fichiers_sans_fiche': reste}
json.dump(res, open(sortie, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps(res['bilan'], ensure_ascii=False, indent=1))
