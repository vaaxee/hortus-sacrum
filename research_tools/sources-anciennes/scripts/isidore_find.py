#!/usr/bin/env python3
"""Parcourt les répertoires listables d'isidore.co et repère/télécharge les fichiers par mots-clés.

  isidore_find.py --root URL [--root URL ...] --kw "lauriers" [--kw guerard] [--depth 2]
                  [--download DOSSIER] [--ext pdf,txt,epub,djvu]

Les mots-clés sont cherchés (sans accents, sans casse) dans le chemin décodé.
Un index de chaque parcours est écrit dans DOSSIER/index_isidore.tsv si --download est donné.
"""
import argparse, os, re, sys, time, unicodedata, urllib.parse, urllib.request

UA = {"User-Agent": "Mozilla/5.0 (recherche documentaire)"}

def norm(s):
    s = unicodedata.normalize("NFKD", s)
    return "".join(c for c in s if not unicodedata.combining(c)).lower()

def listing(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        html = r.read().decode("utf-8", "replace")
    hrefs = re.findall(r'href="([^"?#]+)"', html)
    return [h for h in hrefs if not h.startswith(("/", "http", "..")) and h != "./"]

def walk(root, depth, seen):
    stack = [(root, 0)]
    while stack:
        u, d = stack.pop()
        if u in seen: continue
        seen.add(u)
        try: entries = listing(u)
        except Exception as e:
            print(f"# échec {u}: {e}", file=sys.stderr); continue
        for h in entries:
            full = urllib.parse.urljoin(u, h)
            if h.endswith("/"):
                if d + 1 <= depth: stack.append((full, d + 1))
            else:
                yield full
        time.sleep(0.2)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", action="append", required=True)
    ap.add_argument("--kw", action="append", required=True)
    ap.add_argument("--depth", type=int, default=2)
    ap.add_argument("--download")
    ap.add_argument("--ext", default="pdf,txt,epub,djvu")
    a = ap.parse_args()
    exts = tuple("." + e for e in a.ext.split(","))
    kws = [norm(k) for k in a.kw]
    seen, hits = set(), []
    for root in a.root:
        for f in walk(root, a.depth, seen):
            path = norm(urllib.parse.unquote(f))
            if path.endswith(exts) and any(k in path for k in kws):
                hits.append(f); print(urllib.parse.unquote(f))
    if a.download:
        os.makedirs(a.download, exist_ok=True)
        with open(os.path.join(a.download, "index_isidore.tsv"), "a") as idx:
            for f in hits:
                name = urllib.parse.unquote(f.rstrip("/").split("/")[-1])
                dst = os.path.join(a.download, name)
                if not os.path.exists(dst):
                    req = urllib.request.Request(f, headers=UA)
                    with urllib.request.urlopen(req, timeout=300) as r, open(dst, "wb") as o:
                        o.write(r.read())
                idx.write(f"{name}\t{f}\n")
    print(f"# {len(hits)} fichiers", file=sys.stderr)

if __name__ == "__main__":
    main()
