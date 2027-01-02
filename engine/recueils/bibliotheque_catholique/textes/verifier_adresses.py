"""L'adresse de chaque pièce mène-t-elle bien à son livre ? (défaut trouvé à la relecture de la PR #469)
Usage : python3 -I engine/recueils/bibliotheque_catholique/textes/verifier_adresses.py [--en-ligne <dossier des PDF>]
Sans option : pour toute pièce de sources.json ou de pieces.json prise à bibliotheque-catholique.com, le nom du fichier doit
partager ses mots avec l'ouvrage cité. Lancé par inserer.py, qui n'écrit rien si une adresse est fausse.
--en-ligne : pour les pièces de pieces.json, le fichier derrière l'adresse doit avoir la taille et le début de celui qui a servi à
recopier (<dossier>/<LIVRES>/livre.pdf) ; pour archive.org, le titre de la notice est comparé. Une requête à la fois, avec une pause."""
import json, pathlib, re, sys, time, unicodedata, urllib.parse, urllib.request

ICI = pathlib.Path(__file__).resolve().parent
AGENT = 'Mozilla/5.0 (X11; Linux x86_64) releve-catalogue/1.0'
SITE = 'bibliotheque-catholique.com'
# début de l'identifiant → dossiers des PDF qui ont servi à recopier
LIVRES = {
    'vincent1808': ['vincent-maximes'],
    'huguet1863': ['huguet-neuvaine-joseph'],
    'huguet1859': ['p3-huguet-pouvoir-joseph'],
    'weber1898': ['weber-gethsemani'],
    'segur1863': ['segur-prie-dieu'],
    'bonconseil1887': ['p2-t-en-grande-partie-de-l-histoire-de-la-madone-de-bon-conseil'],
    'gay1887': ['gay-rosaire-t1', 'gay-rosaire-t2'],
}
VIDES = set('abbe saint sainte pour dans avec mgr pere reverend louis tome edition chanoine bienheureux'.split())


def mots(s):
    s = unicodedata.normalize('NFD', urllib.parse.unquote(s).replace('œ', 'oe')).encode('ascii', 'ignore').decode().lower()
    return {m for m in re.findall(r'[a-z]{4,}', s) if m not in VIDES}


def accord(ouvrage, titre):
    a, b = mots(ouvrage), mots(titre)
    return len(a & b) >= max(2, min(len(a), len(b)) / 2)


def rubrique(u):
    """Page d'une rubrique du site, et non d'un livre : adresse imprécise, pas fausse."""
    return urllib.parse.urlparse(u).path.strip('/').count('/') == 0


def fausses(pieces):
    return [(p['id'], p['source']['ouvrage'], urllib.parse.unquote(u.rsplit('/', 1)[1])) for p in pieces
            if SITE in (u := p['source'].get('url') or '') and not rubrique(u) and not accord(p['source']['ouvrage'], u.rsplit('/', 1)[1])]


def ouvrir(u, debut=False):
    time.sleep(2)
    u = urllib.parse.quote(urllib.parse.unquote(u), safe=":/,'()!@+;&=~")
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': AGENT, **({'Range': 'bytes=0-65535'} if debut else {})}), timeout=90)


def en_ligne(pieces, dossier):
    vues, mauvaises = set(), 0
    for p in pieces:
        u = p['source']['url']
        if u in vues:
            continue
        vues.add(u)
        if 'archive.org' in u:
            titre = json.load(ouvrir(u.replace('/details/', '/metadata/')))['metadata']['title']
            ok, dit = accord(p['source']['ouvrage'], titre), titre
        else:
            if not u.lower().endswith('.pdf'):  # page du site : le PDF qu'elle propose
                u = re.search(r'https?://[^"\']+\.pdf', ouvrir(u).read().decode('utf-8', 'ignore'))[0]
            with ouvrir(u, True) as r:
                taille, debut = int((r.headers.get('Content-Range') or '/0').rsplit('/', 1)[1]), r.read(65536)
            ok, dit = False, f'{taille} octets'
            for d in LIVRES[p['id'].split(':')[0]]:
                f = pathlib.Path(dossier) / d / 'livre.pdf'
                if f.exists() and f.stat().st_size == taille and f.read_bytes()[:len(debut)] == debut:
                    ok, dit = True, f'le même fichier que {d}, {taille} octets'
        mauvaises += not ok
        print('ok  ' if ok else 'FAUX', p['id'], '|', dit, '|', urllib.parse.unquote(u), flush=True)
    return mauvaises


if __name__ == '__main__':
    table = json.loads((ICI / 'pieces.json').read_text(encoding='utf-8'))
    livrees = json.loads((ICI.parents[3] / 'data/prieres/sources.json').read_text(encoding='utf-8'))['pieces']
    f = fausses(livrees + table)
    for x in f:
        print('FAUX', *x, sep=' | ')
    n = sum(SITE in (p['source'].get('url') or '') for p in livrees)
    vagues = sum(SITE in (u := p['source'].get('url') or '') and rubrique(u) for p in livrees)
    print(f'{n} pièces livrées du site, {len(f)} adresses fausses, {vagues} menant à une rubrique')
    if '--en-ligne' in sys.argv:
        f += [1] * en_ligne(table, sys.argv[sys.argv.index('--en-ligne') + 1])
    raise SystemExit(bool(f))
