"""Vérifie data/office/breviaire-fr/hugueny/ordinaire.json (Prime et Complies d'Hugueny) contre le latin du Bréviaire livré.

    python3 engine/office/test_hugueny.py [--manques]

Échoue si une pièce n'a ni page ni français, si son latin (ou son empreinte) n'existe pas dans le Bréviaire livré, ou si
deux pièces se disputent la même place. Donne ensuite la part de Prime et de Complies couverte sur l'année ; « --manques »
liste les lignes sans français, les plus fréquentes d'abord.
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OFFICE = ROOT / "data" / "office"
FR = json.loads((OFFICE / "breviaire-fr" / "hugueny" / "ordinaire.json").read_text(encoding="utf-8"))
ANNEE = OFFICE / "breviaire" / "2026-2027"
COMMUNS = json.loads((ANNEE / "communs.json").read_text(encoding="utf-8"))["paragraphes"]
HEURES = {2: "prime", 7: "complies"}
DEUX = "prime et complies"
# Lignes de Divinum Officium qui ne sont pas du texte à dire : titres, références, rubriques.
RUBRIQUE = re.compile(
    r"^(###|\[r\](?!Ant\.|Benedictio)|Extra Chorum|Deinde dicitur|Si post Completorium|secunda Domine|"
    r"(Pater Noster|Credo) dicitur secreto)"
)


def paragraphes(heure: int):
    """Les paragraphes de l'heure, jour après jour, sans le Martyrologe ; des psaumes (Fillion), les seules antiennes."""
    for f in sorted(ANNEE.glob("[01]*.json")):
        jour = json.loads(f.read_text(encoding="utf-8"))
        for x in jour["heures"][heure]:
            t = COMMUNS[x] if x >= 0 else jour["propres"][-x - 1]
            debut = t[:80]
            if "Martyrolog" in debut:
                continue
            if re.search(r"\[r\](Psalmus|Canticum Simeonis)", debut):
                t = "\n".join(x for x in t.split("\n") if x.startswith("[r]Ant."))
            yield t


def main() -> int:
    echecs: list[str] = []
    propres = [t for f in ANNEE.glob("[01]*.json") for t in json.loads(f.read_text(encoding="utf-8"))["propres"]]
    livre = "\n\n".join(COMMUNS + propres) + "\n"
    places: dict[tuple[str, str, str], dict] = {}
    for n, p in enumerate(FR["pieces"]):
        nom = f"pièce {n} ({p.get('la', '')[:40]!r})"
        if not (p.get("fr") and p.get("page")):
            echecs.append(f"{nom} : sans français ou sans page")
        if hashlib.sha1(p["la"].encode("utf-8")).hexdigest()[:12] != p["la_sha1"]:
            echecs.append(f"{nom} : empreinte fausse")
        if ("\n" + p["la"] + "\n") not in "\n" + livre:
            echecs.append(f"{nom} : latin absent du Bréviaire livré")
        if "source" in p and p["source"] not in FR["source"]["volumes"]:
            echecs.append(f"{nom} : volume inconnu")
        if p["heure"] not in (*HEURES.values(), DEUX):
            echecs.append(f"{nom} : heure inconnue")
        for h in HEURES.values() if p["heure"] == DEUX else [p["heure"]]:
            cle = (h, p["la"], p.get("apres", ""))
            autre = places.get(cle)
            if autre and (autre["heure"] == DEUX) == (p["heure"] == DEUX):
                echecs.append(f"{nom} : deux pièces pour la même place ({h})")
            if not autre or autre["heure"] == DEUX:
                places[cle] = p
    if echecs:
        print("\n".join(echecs))
        return 1

    servies: set[int] = set()
    print(f"{len(FR['pieces'])} pièces, toutes datées d'une page et présentes dans le latin livré")
    for i, h in HEURES.items():
        blocs = sorted((la.split("\n") for hh, la, _ in places if hh == h and "\n" in la), key=len, reverse=True)
        fait = total = 0
        manques: Counter[str] = Counter()
        for t in paragraphes(i):
            lignes = [x for x in t.split("\n") if x]
            brut = t.split("\n")
            pris: set[str] = set()
            for b in blocs:
                if any(brut[k : k + len(b)] == b for k in range(len(brut))):
                    pris.update(b)
                    servies.add(id(places[(h, "\n".join(b), "")]))
            avant = ""
            for x in lignes:
                if RUBRIQUE.match(x):
                    continue
                total += 1
                p = places.get((h, x, avant)) or places.get((h, x, ""))
                if p:
                    servies.add(id(p))
                if p or x in pris:
                    fait += 1
                else:
                    manques[x] += 1
                avant = x
        print(f"{h} : {fait} lignes sur {total} dans l'année ont leur français ({100 * fait / total:.1f} %)")
        if "--manques" in sys.argv:
            for x, n in manques.most_common():
                print(f"  {n:4} {x[:110]}")
    inutiles = [p for p in FR["pieces"] if id(p) not in servies]
    for p in inutiles:
        print(f"jamais servie : {p['heure']}, {p['la'][:60]!r}")
    return 1 if inutiles else 0


if __name__ == "__main__":
    sys.exit(main())
