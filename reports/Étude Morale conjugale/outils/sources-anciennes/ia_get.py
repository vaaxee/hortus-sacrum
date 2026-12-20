#!/usr/bin/env python3
"""Télécharge les fichiers PUBLICS d'items archive.org (PDF et texte OCR djvu.txt).

  ia_get.py IDENTIFIANT [IDENTIFIANT ...] --dest DOSSIER [--formats pdf,txt]

Refuse les items en accès restreint (prêt contrôlé) et le signale : ils se consultent
par l'emprunt officiel sur archive.org, avec le compte de l'utilisateur.
"""
import argparse, os, sys
from internetarchive import get_item

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ids", nargs="+")
    ap.add_argument("--dest", required=True)
    ap.add_argument("--formats", default="pdf,txt")
    a = ap.parse_args()
    want = a.formats.split(",")
    for ident in a.ids:
        it = get_item(ident)
        md = it.metadata or {}
        if not md:
            print(f"{ident}\tintrouvable"); continue
        if str(md.get("access-restricted-item", "")).lower() == "true":
            print(f"{ident}\tRESTREINT (prêt contrôlé) : non téléchargé — https://archive.org/details/{ident}"); continue
        d = os.path.join(a.dest, ident); os.makedirs(d, exist_ok=True)
        got = []
        for f in it.files:
            n = f["name"]
            if f.get("private") == "true": continue
            if ("pdf" in want and n.lower().endswith(".pdf") and "_encrypted" not in n) or \
               ("txt" in want and n.endswith("_djvu.txt")):
                dst = os.path.join(d, os.path.basename(n))
                if not os.path.exists(dst):
                    # destdir + files : évite le DirectoryTraversalError des versions récentes
                    it.download(files=[n], destdir=a.dest, no_directory=False, ignore_existing=True)
                got.append(n)
        print(f"{ident}\t{'; '.join(got) if got else 'aucun fichier public pdf/txt'}\t{md.get('title','')}")

if __name__ == "__main__":
    main()
