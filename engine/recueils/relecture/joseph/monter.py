"""Mois de saint Joseph (Lefebvre, 1890) : monte data/recueils/mois-joseph.json depuis `texte/Jnn.txt`,
le texte de chaque jour lu en entier sur l'image (repère `[[PPP]]` = page du PDF d'archive.org ; page du livre = PPP - 10).

Le montage ne change aucun mot : il recolle les pages, met une espace devant « ; : ! ? » comme les autres recueils, met
l'épigraphe latine en italique et les sous-titres en rubrique, porte le titre dans `titre`. `controler()` le vérifie.
Les coquilles corrigées (`coquilles.tsv` : jour, page du PDF, imprimé, corrigé) vont dans `note_interne`.

Usage : python3 engine/recueils/relecture/joseph/monter.py
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ICI = Path(__file__).resolve().parent
RECUEIL = ICI.parents[3] / "data" / "recueils" / "mois-joseph.json"
DECALAGE = 10

JOURS = ["Premier", "Deuxième", "Troisième", "Quatrième", "Cinquième", "Sixième", "Septième", "Huitième", "Neuvième", "Dixième",
         "Onzième", "Douzième", "Treizième", "Quatorzième", "Quinzième", "Seizième", "Dix-septième", "Dix-huitième", "Dix-neuvième",
         "Vingtième", "Vingt et unième", "Vingt-deuxième", "Vingt-troisième", "Vingt-quatrième", "Vingt-cinquième",
         "Vingt-sixième", "Vingt-septième", "Vingt-huitième", "Vingt-neuvième", "Trentième", "Trente et unième"]
PATRON = "Saint Joseph protecteur spécial "
TITRES = ["Joseph père nourricier de Jésus-Christ", "Joseph époux de la Vierge Marie", "Joseph enfant de progrès",
          "La fuite en Égypte", "Jésus perdu et retrouvé à Jérusalem", "Nazareth", "La patience", "La simplicité", "L’obéissance",
          "La foi", "L’espérance", "La charité", "La prudence", "La justice", "La force", "La tempérance", "La pureté", "L’humilité",
          PATRON + "des quatre âges", PATRON + "des pauvres et des riches", PATRON + "de la famille",
          PATRON + "de la famille", PATRON + "de la famille", PATRON + "des pauvres pécheurs",
          PATRON + "des malades", PATRON + "des mourants", PATRON + "de l’Église et du patrimoine de saint Pierre",
          "Les trois premières douleurs et allégresses de saint Joseph",
          "Suite des sept douleurs et des sept allégresses de saint Joseph", "La mort de saint Joseph", "Clôture"]


def recoller(t: str) -> str:
    """Retire les repères de page : ligne vide à côté du repère = alinéa, sinon la phrase continue."""
    t = re.sub(r"^\s*\[\[\d+\]\]\s*", "", t)
    t = re.sub(r"(\s*)\[\[\d+\]\](\s*)", lambda m: "\n\n" if "\n\n" in m[1] or "\n\n" in m[2] else " ", t)
    t = re.sub(r"\n{3,}", "\n\n", t)
    t = re.sub(r"(?<!\n)\n(?!\n)", " ", t)
    return re.sub(r" +([,)]|\.(?!\.))", r"\1", t).strip()


def signes(t: str) -> str:
    t = re.sub(r"(?<=[^\s!?:;«(])([;:!?])", r" \1", t)
    t = re.sub(r"([!?]) +(?=[!?])", r"\1", t)
    t = re.sub(r"« *", "« ", t)
    t = re.sub(r" *»", " »", t)
    return re.sub(r"  +", " ", t)


def nu(t: str) -> str:
    return re.sub(r"[\W_]|\[/?r\]", "", re.sub(r"\[/?r\]|\[\[\d+\]\]", "", t))


def phrase(a: str) -> str:
    """« — PREMIER TITRE — » → « — Premier titre — » : le livre varie d'un jour à l'autre, l'app non."""
    if not capitales(a):
        return a
    k = next(i for i, c in enumerate(a) if c.isalpha())
    return a[: k + 1] + a[k + 1:].lower()


def capitales(a: str) -> bool:
    lettres = [c for c in a if c.isalpha()]
    return bool(lettres) and all(c.isupper() for c in lettres)


def monter(n: int) -> dict:
    brut = (ICI / "texte" / f"J{n:02d}.txt").read_text()
    page = int(re.match(r"\s*\[\[(\d+)\]\]", brut)[1]) - DECALAGE
    al = signes(recoller(brut)).split("\n\n")
    tete: list[str] = []
    # En tête : lignes en capitales (neuvaine, titre) et sous-titre entre tirets ou parenthèses, jusqu'à l'épigraphe.
    while capitales(al[0]) or re.match(r"— .* —$|\((premier|second|troisième) jour du triduum", al[0], re.I):
        tete.append(al.pop(0))
    titre = TITRES[n - 1]
    i = next(k for k, a in enumerate(tete) if nu(a).lower().replace("é", "e") == nu(titre).upper().lower().replace("é", "e")
             or nu(a).translate(SANS) == nu(titre).upper().translate(SANS))
    rubriques = (["\n".join(tete[:i])] if i else []) + [phrase(r) for r in tete[i + 1:]]
    corps = [f"[r]{r}[/r]" for r in rubriques] + [f"*{al[0]}*"] + al[1:]
    corps = "\n\n".join(corps)
    corps = re.sub(r"### Notes (?=1\.)", "### Notes\n\n", corps)
    controler(n, brut, tete[i], corps)
    e = {"cle": f"J:{n}", "titre": f"{JOURS[n - 1]} jour — {titre}", "tome": 1, "page": page, "corps": corps}
    notes = [x.split("\t") for x in (ICI / "coquilles.tsv").read_text().splitlines() if x.startswith(f"J:{n}\t")]
    if notes:
        e["note_interne"] = "Fautes de l’imprimé ou usure du scan, corrigées : " + " ; ".join(
            f"p. {int(p) - DECALAGE}, {a} → {b}" for _, p, a, b in notes) + "."
    return e


SANS = str.maketrans("ÀÂÉÈÊÎÔÛÇ", "AAEEEIOUC")


def controler(n: int, brut: str, titre: str, corps: str) -> None:
    """Mêmes lettres, dans le même ordre, avant et après le montage (le titre seul est retiré du corps)."""
    a, b = nu(brut), nu(corps)
    assert a.replace(nu(titre), "", 1).lower() == b.lower(), f"jour {n} : texte changé au montage"


if __name__ == "__main__":
    d = json.loads(RECUEIL.read_text())
    avant = d["entrees"]
    d["entrees"] = [monter(n) for n in range(1, 32)]
    assert [e["cle"] for e in avant] == [e["cle"] for e in d["entrees"]]
    d["provenance"] = ("archive.org, moisdesaintjosep00lefe ; chaque page du mois lue en entier sur l’image du livre, puis relue par un "
                       "second lecteur ; orthographe gardée")
    d["provenance_interne"] = ("archive.org, moisdesaintjosep00lefe (PDF p. 33 à 385) ; lecture machine reprise mot à mot sur l'image, puis second "
                               "regard complet (engine/recueils/relecture/joseph) ; coquilles évidentes corrigées, voir note_interne")
    RECUEIL.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    print(len(d["entrees"]), "jours,", sum(len(e["corps"]) for e in d["entrees"]), "signes")
