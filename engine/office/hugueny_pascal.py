"""Alléluias du Temps pascal au Commun des saints, d'après la règle du livre (Hugueny, Commun, p. [3]).

    python3 engine/office/hugueny_pascal.py [--ecrire]

Le livre ne réimprime pas le Commun au Temps pascal ; il dit : « tout est dit comme en dehors du Temps Pascal, mais on ajoute un
seul Alleluia, à l'Invitatoire, aux Antiennes, aux Versets et à leurs Répons, ainsi qu'aux Répons après les Leçons (...), et
les Répons brefs des Heures sont dits avec un double Alleluia, à la manière du Répons suivant : Le Seigneur l'a aimé et l'a
paré. * Alléluia, alléluia. »

Pour chaque ligne latine du Bréviaire livré, entre Pâques et le samedi après la Pentecôte, qui n'a pas de français et qui est
mot pour mot une ligne du Commun suivie de l'alléluia, ce module donne le français du Commun suivi de l'alléluia. Rien d'autre
n'est ajouté. Sortie : data/office/breviaire-fr/hugueny/temps-pascal.json, chaque pièce marquée « regle », avec « d_apres »
(empreinte du latin de la pièce du Commun). engine/office/test_hugueny.py refait ce calcul et compare.
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OFFICE = ROOT / "data" / "office"
DOSSIER = OFFICE / "breviaire-fr" / "hugueny"
SORTIE = DOSSIER / "temps-pascal.json"
ANNEE = OFFICE / "breviaire" / "2026-2027"
# dimanche de Pâques et samedi après la Pentecôte, 2027
TEMPS_PASCAL = ("03-28", "05-22")
HEURES = ["matines", "laudes", "prime", "tierce", "sexte", "none", "vêpres", "complies"]
SIGNE = re.compile(r"^(\[r\]Ant\.\[/r\]|℟\.br\.|[℣℟]\.|\*) ")
SIMPLE = re.compile(r"[,.]? allelúja\.$", re.I)
DOUBLE = re.compile(r"[,.]? \* Allelúja, allelúja\.$", re.I)


def signe(t: str) -> str:
    m = SIGNE.match(t)
    return m[1] if m else ""


def mots(t: str) -> str:
    t = re.sub(r"[\u0300-\u036f]", "", unicodedata.normalize("NFD", SIGNE.sub("", t).lower()))
    return " ".join(re.findall(r"[a-z]+", t.replace("æ", "ae").replace("œ", "oe").replace("j", "i")))


def heures(p: dict) -> list[str]:
    return re.split(r", | et ", p["heure"])


def simple(fr: str) -> str:
    """« …, alléluia. » ; après ? ou !, le signe du livre reste et l'alléluia suit."""
    if re.search(r"[?!]$", fr):
        return f"{fr} Alléluia."
    return re.sub(r"[.;,:]?$", "", fr) + ", alléluia."


def double(fr: str) -> str:
    """Le répons bref d'un seul tenant, sans son étoile ni le signe qui la précède, puis « * Alléluia, alléluia. », comme l'exemple du livre."""
    tete = SIGNE.match(fr)[0]
    corps = re.sub(r"[.,]? ?\* ?(\w)", lambda m: " " + m[1].lower(), fr[len(tete):])
    return tete + re.sub(r"[.;,:]?$", "", corps) + ". * Alléluia, alléluia."


def pieces() -> tuple[list[dict], list[str]]:
    sources = [
        p
        for f in sorted(DOSSIER.glob("commun-*.json"))
        for p in json.loads(f.read_text(encoding="utf-8"))["pieces"]
        if "\n" not in p["la"]
    ]
    communs = json.loads((ANNEE / "communs.json").read_text(encoding="utf-8"))["paragraphes"]
    tout = [p for f in sorted(DOSSIER.glob("*.json")) if f != SORTIE for p in json.loads(f.read_text(encoding="utf-8"))["pieces"]]
    deja = {(h, p["la"]) for p in tout for h in heures(p) if "apres" not in p}
    trouvees: dict[tuple[str, str], dict] = {}
    doubles: list[str] = []
    for f in sorted(ANNEE.glob("[01]*.json")):
        if not TEMPS_PASCAL[0] <= f.stem <= TEMPS_PASCAL[1]:
            continue
        jour = json.loads(f.read_text(encoding="utf-8"))
        for i, h in enumerate(HEURES):
            for x in jour["heures"][i]:
                for la in (communs[x] if x >= 0 else jour["propres"][-x - 1]).split("\n"):
                    bref = bool(DOUBLE.search(la))
                    if (h, la) in deja or not signe(la) or not (bref or SIMPLE.search(la)):
                        continue
                    nu = (DOUBLE if bref else SIMPLE).sub("", la)
                    if re.search("allelúja", nu, re.I):
                        continue
                    bases = [
                        p for p in sources
                        if h in heures(p) and signe(p["la"]) == signe(la) and mots(p["la"]) == mots(nu)
                    ]
                    if not bases:
                        continue
                    moins = min(len(heures(p)) for p in bases)
                    bases = [p for p in bases if len(heures(p)) == moins]
                    generales = [p for p in bases if "apres" not in p] or bases
                    if len({double(p["fr"]) if bref else simple(p["fr"]) for p in generales}) > 1:
                        doubles.append(f"{h} : {la}")
                        continue
                    b = generales[0]
                    fr = double(b["fr"]) if bref else simple(b["fr"])
                    p = trouvees.setdefault((la, fr), {
                        "la_sha1": hashlib.sha1(la.encode("utf-8")).hexdigest()[:12],
                        "la": la,
                        "heure": [],
                        "fr": fr,
                        "page": b["page"],
                        "regle": "alléluia ajouté d'après la p. [3]",
                        "d_apres": b["la_sha1"],
                    } | ({"source": b["source"]} if "source" in b else {}) | ({"a_l_ecran": b["a_l_ecran"]} if "a_l_ecran" in b else {}) | ({"note": b["note"]} if "note" in b else {}))
                    if h not in p["heure"]:
                        p["heure"].append(h)
    sortie = []
    for p in trouvees.values():
        sortie.append(p | {"heure": ", ".join(h for h in HEURES if h in p["heure"])})
    return sortie, sorted(set(doubles))


def main() -> int:
    ps, doubles = pieces()
    print(f"{len(ps)} pièces ; laissées en latin, deux français possibles : {len(doubles)}")
    print("\n".join(doubles))
    if "--ecrire" in sys.argv:
        modele = json.loads((DOSSIER / "commun-confesseurs.json").read_text(encoding="utf-8"))
        vol = {k: v for k, v in modele["source"]["volumes"].items() if k == "corps" or any(p.get("source") == k for p in ps)}
        d = {
            "titre": "Bréviaire romain en français (Hugueny) : Commun des saints au Temps pascal, alléluias ajoutés par la règle du livre",
            "source": modele["source"] | {"volumes": vol},
            "droits": modele["droits"],
            "methode": "Fichier calculé par engine/office/hugueny_pascal.py, à ne pas corriger à la main : le français du Commun, "
            "suivi de l'alléluia que prescrit la p. [3] (« on ajoute un seul Alleluia, à l'Invitatoire, aux Antiennes, aux Versets "
            "et à leurs Répons, ainsi qu'aux Répons après les Leçons » ; « les Répons brefs des Heures sont dits avec un double "
            "Alleluia »). « regle » marque ces pièces ; « page » et « d_apres » renvoient au texte imprimé sans alléluia.",
            "pieces": ps,
        }
        SORTIE.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
