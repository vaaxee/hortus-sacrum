#!/usr/bin/env python3
"""Télécharge les livres retenus et en tire le texte (hors de git).

Usage : python3 -I prendre.py <choix.json> <dossier> <releve.json>

choix.json : liste d'objets { "id", "pdf", … }. Chaque PDF va dans un dossier à lui (<dossier>/<id>/livre.pdf).
Un seul téléchargement à la fois, une seconde de pause, reprise d'un fichier commencé ; un livre déjà pris n'est pas
repris. <releve.json> reçoit pour chaque livre : taille, empreinte sha256, nombre de pages, état de la couche texte.
"""
import hashlib, html, json, os, re, shutil, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
import threading

AGENT = 'Mozilla/5.0 (X11; Linux x86_64) releve-catalogue/1.0'
choix, dossier, sortie = sys.argv[1:4]
RESERVE = 8 << 30  # toujours garder 8 Go libres
faits = {b['id']: b for b in json.load(open(sortie))} if os.path.exists(sortie) else {}


def prendre(url, f):
    u = urllib.parse.quote(urllib.parse.unquote(html.unescape(url)), safe=":/,'()!@+;&=~")
    part = f + '.part'
    for essai in range(5):
        time.sleep(1 + 5 * essai)
        deja = os.path.getsize(part) if os.path.exists(part) else 0
        h = {'User-Agent': AGENT, **({'Range': f'bytes={deja}-'} if deja else {})}
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=h), timeout=90) as r:
                suite = r.status == 206
                attendu = int(r.headers.get('Content-Length') or 0) + (deja if suite else 0)
                with open(part, 'ab' if suite else 'wb') as s:
                    shutil.copyfileobj(r, s, 1 << 20)
            if not attendu or os.path.getsize(part) == attendu:
                os.rename(part, f)
                return ''
        except urllib.error.HTTPError as e:
            if e.code in (401, 403, 404, 410):
                return f'HTTP {e.code}'
        except OSError as e:
            print('reprise', e, flush=True)
    return 'téléchargement interrompu'


def analyser(d):
    f = d + '/livre.pdf'
    if open(f, 'rb').read(5) != b'%PDF-':
        return {'erreur': 'pas un PDF'}
    h = hashlib.sha256()
    with open(f, 'rb') as s:
        while b := s.read(1 << 20):
            h.update(b)
    info = subprocess.run(['pdfinfo', f], capture_output=True, text=True, errors='replace').stdout
    n = int((re.search(r'^Pages:\s+(\d+)', info, re.M) or [0, 0])[1])
    subprocess.run(['pdftotext', '-layout', f, d + '/texte.txt'], capture_output=True, timeout=600)
    t = open(d + '/texte.txt', errors='replace').read() if os.path.exists(d + '/texte.txt') else ''
    pages = t.split('\f')
    pleines = sum(len(re.sub(r'\W', '', p)) > 200 for p in pages)
    mots = re.findall(r"[^\W\d_]{2,}", t)
    return {'octets': os.path.getsize(f), 'sha256': h.hexdigest(), 'pages': n, 'pages_avec_texte': pleines,
            'mots': len(mots), 'numerisation': (re.search(r'^(?:Creator|Producer):\s+(.+)', info, re.M) or ['', ''])[1]}


verrou = threading.Lock()


def finir(b, d):
    r = {'id': b['id'], 'pdf': b['pdf'], **analyser(d)}
    with verrou:
        faits[b['id']] = r
        json.dump(sorted(faits.values(), key=lambda x: x['id']), open(sortie, 'w'), ensure_ascii=False, indent=1)
        print(b['id'], r.get('octets'), r.get('pages'), r.get('pages_avec_texte'), r.get('erreur', ''), flush=True)


fils = []
for b in json.load(open(choix)):
    d = os.path.join(dossier, b['id'])
    if b['id'] in faits and 'sha256' in faits[b['id']]:
        continue
    os.makedirs(d, exist_ok=True)
    if not os.path.exists(d + '/livre.pdf'):
        if shutil.disk_usage(dossier).free < RESERVE:
            print('ARRET : disque presque plein')
            break
        e = prendre(b['pdf'], d + '/livre.pdf')
        if e:
            with verrou:
                faits[b['id']] = {'id': b['id'], 'pdf': b['pdf'], 'erreur': e}
                json.dump(sorted(faits.values(), key=lambda x: x['id']), open(sortie, 'w'), ensure_ascii=False, indent=1)
            print(b['id'], 'ECHEC', e, flush=True)
            continue
    t = threading.Thread(target=finir, args=(b, d))  # l'analyse est locale : elle ne sollicite pas le site
    t.start()
    fils.append(t)
    while sum(x.is_alive() for x in fils) > 2:
        time.sleep(.2)
for t in fils:
    t.join()
