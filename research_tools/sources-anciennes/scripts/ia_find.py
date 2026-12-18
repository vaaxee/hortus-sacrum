#!/usr/bin/env python3
"""Recherche archive.org (métadonnées et plein texte) avec le statut d'accès de chaque item.

  ia_find.py "Guérard des Lauriers" [--fts] [--max 200] [--out resultats.jsonl]

Chaque ligne JSON : identifier, title, date, access ("public" | "restreint (prêt)").
Les items restreints ne sont jamais téléchargés par ce plugin : ils relèvent du prêt
contrôlé d'archive.org (compte de l'utilisateur), non d'un contournement.
"""
import argparse, json, sys
from internetarchive import search_items

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("query")
    ap.add_argument("--fts", action="store_true", help="recherche dans le texte intégral (OCR)")
    ap.add_argument("--max", type=int, default=200)
    ap.add_argument("--out")
    a = ap.parse_args()
    q = a.query if a.fts else f'({a.query}) OR title:({a.query}) OR creator:({a.query})'
    fields = ["identifier", "title", "date", "access-restricted-item", "collection"]
    s = search_items(q, fields=fields, full_text_search=a.fts)
    out = open(a.out, "w") if a.out else sys.stdout
    n = 0
    for r in s:
        if n >= a.max: break
        if a.fts and "fields" in r:  # l'API plein texte renvoie les champs imbriqués (listes)
            f = r["fields"]
            one = lambda k: (f.get(k) or [None])[0] if isinstance(f.get(k), list) else f.get(k)
            r = {"identifier": one("identifier"), "title": one("meta_title"),
                 "date": one("meta_date") or one("meta_year"),
                 "collection": f.get("meta_collection", []),
                 "highlight": (r.get("highlight") or {}).get("text"),
                 "page": one("page_num")}
        restr = str(r.get("access-restricted-item", "")).lower() == "true" or "inlibrary" in str(r.get("collection", ""))
        rec = {"identifier": r.get("identifier"), "title": r.get("title"), "date": r.get("date"),
               "access": "restreint (prêt)" if restr else "public",
               "url": f"https://archive.org/details/{r.get('identifier')}"}
        if a.fts:
            rec["extrait"] = r.get("highlight") or r.get("text", "")
            rec["page"] = r.get("page")
        print(json.dumps(rec, ensure_ascii=False), file=out); n += 1
    print(f"# {n} résultats", file=sys.stderr)

if __name__ == "__main__":
    main()
