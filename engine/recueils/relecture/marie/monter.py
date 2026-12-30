"""Mois de Marie (Lefebvre, 1888) : monte data/recueils/mois-marie.json depuis `texte/Mnn.txt`, le texte de chaque jour lu en
entier sur l'image (repère `[[PPP]]` = page du PDF d'archive.org ; page du livre = PPP - 10).

Même montage que le mois de saint Joseph (`../joseph/monter.py`), sans changer un mot. Un titre d'une seule ligne passe dans
`titre` ; un titre de plusieurs lignes y passe abrégé et reste entier, en rubrique, en tête du jour.
Coquilles corrigées : `coquilles.tsv` (jour, page du PDF, imprimé, corrigé), reportées dans `note_interne`.

Usage : python3 engine/recueils/relecture/marie/monter.py
"""
from __future__ import annotations

import importlib.util
import json
import re
from pathlib import Path

ICI = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("monter_joseph", ICI.parent / "joseph" / "monter.py")
commun = importlib.util.module_from_spec(spec)
spec.loader.exec_module(commun)
RECUEIL = ICI.parents[3] / "data" / "recueils" / "mois-marie.json"
DECALAGE = 10

TITRES = ["Mystère de l’Immaculée Conception", "Mystère de la Nativité", "Mystère de la Présentation",
          "Mystère de la vie cachée de Marie au Temple", "Le mariage de la sainte Vierge avec saint Joseph", "L’Annonciation",
          "Mystère de la Visitation", "L’Expectation, ou l’attente du divin enfantement", "La Nativité de Notre-Seigneur Jésus-Christ",
          "Adoration des bergers", "L’adoration des Mages", "La fuite en Égypte", "Mystère de la Purification",
          "Jésus perdu et retrouvé dans le Temple à Jérusalem", "Nazareth (premier tableau)", "Nazareth (deuxième tableau)",
          "Nazareth (troisième tableau)", "Les noces de Cana", "La vie publique de Jésus", "Douleurs de Marie (premier tableau)",
          "Douleurs de Marie (deuxième tableau)", "Douleurs de Marie (troisième tableau)", "Douleurs de Marie (quatrième tableau)",
          "Mystère eucharistique", "Mystère de la Résurrection", "Mystère de l’Ascension", "Mystère de la Pentecôte",
          "La mort de Marie", "Tableau de la résurrection de la sainte Vierge", "Couronnement de la sainte Vierge dans le ciel",
          "Clôture"]
LIGNES_DE_TITRE = {9: 2, 20: 4, 21: 3, 22: 4, 23: 4, 24: 2, 26: 2, 27: 2}


def monter(n: int) -> dict:
    brut = (ICI / "texte" / f"M{n:02d}.txt").read_text(encoding="utf-8")
    m = re.match(r"\s*\[\[(\d+)\]\]\s*", brut)
    reste = brut[m.end():]
    tete: list[str] = []
    for _ in range(LIGNES_DE_TITRE.get(n, 1)):
        ligne, reste = reste.split("\n", 1)
        tete.append(ligne.strip())
        reste = reste.lstrip("\n")
    assert all(commun.capitales(x) for x in tete), (n, tete)
    al = commun.signes(commun.recoller(reste)).split("\n\n")
    assert not commun.capitales(al[0]), (n, al[0])
    blocs = [f"[r]{chr(10).join(tete)}[/r]"] if len(tete) > 1 else []
    corps = "\n\n".join(blocs + [f"*{al[0]}*"] + al[1:])
    corps = re.sub(r"### Notes (?=1\.)", "### Notes\n\n", corps)
    a, b = commun.nu(brut), commun.nu(corps)
    if len(tete) == 1:
        a = a.replace(commun.nu(tete[0]), "", 1)
        assert commun.nu(tete[0]).translate(commun.SANS) == commun.nu(TITRES[n - 1]).upper().translate(commun.SANS), (n, tete)
    assert a == b, f"jour {n} : texte changé au montage"
    e = {"cle": f"J:{n}", "titre": f"{commun.JOURS[n - 1]} jour — {TITRES[n - 1]}", "tome": 1, "page": int(m[1]) - DECALAGE, "corps": corps}
    notes = [x.split("\t") for x in (ICI / "coquilles.tsv").read_text(encoding="utf-8").splitlines() if x.startswith(f"J:{n}\t")]
    if notes:
        e["note_interne"] = "Fautes de l’imprimé ou usure du scan, corrigées : " + " ; ".join(
            f"p. {int(p) - DECALAGE}, {a} → {b}" for _, p, a, b in notes) + "."
    return e


if __name__ == "__main__":
    d = json.loads(RECUEIL.read_text(encoding="utf-8"))
    avant = d["entrees"]
    d["entrees"] = [monter(n) for n in range(1, 32)]
    assert [e["cle"] for e in avant] == [e["cle"] for e in d["entrees"]]
    d["provenance"] = ("archive.org, moisdemarieconte00lefe ; chaque page du mois lue en entier sur l’image du livre, puis relue par un "
                       "second lecteur ; orthographe gardée")
    d["provenance_interne"] = ("archive.org, moisdemarieconte00lefe (PDF p. 31 à 332) ; lecture machine reprise mot à mot sur l'image, puis second "
                               "regard complet (engine/recueils/relecture/marie) ; coquilles évidentes corrigées, voir note_interne")
    RECUEIL.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(len(d["entrees"]), "jours,", sum(len(e["corps"]) for e in d["entrees"]), "signes")
