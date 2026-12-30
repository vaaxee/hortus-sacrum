"""Mois des âmes du Purgatoire (Berlioux, 1888) : monte data/recueils/mois-purgatoire.json depuis `texte/Bnn.txt`, le texte de chaque
jour lu en entier sur l'image (première ligne : titre dans l'app ; repère `[[PPP]]` = page du PDF d'archive.org ; page du livre = PPP - 4).

Le montage ne change aucun mot : il recolle les pages et garde le reste tel quel. Le sommaire « 1° … 2° … »
est mis à raison d'un point par alinéa, comme dans le livre. Il remplace align.py à fixes.py, gardés pour mémoire de la première extraction. Coquilles corrigées : `coquilles.tsv` (jour, page du PDF, imprimé, corrigé),
reportées dans `note_interne`.

Usage : python3 engine/recueils/relecture/berlioux/monter.py
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ICI = Path(__file__).resolve().parent
RECUEIL = ICI.parents[3] / "data" / "recueils" / "mois-purgatoire.json"
DECALAGE = 4


def nu(t: str) -> str:
    return re.sub(r"\s|\[\[\d+\]\]", "", t)


def signes(t: str) -> str:
    """Espaces seulement : devant « ; : ! ? », dans « », et aucune dans “ ” ni ( )."""
    t = re.sub(r"(?<=[^\s!?:;«“(])([;:!?])", r" \1", t)
    t = re.sub(r"([!?]) +(?=[!?])", r"\1", t)
    t = re.sub(r"« *", "« ", re.sub(r" *»", " »", t))
    t = re.sub(r"“ +", "“", re.sub(r" +”", "”", t))
    return re.sub(r"\( +", "(", re.sub(r" +\)", ")", t))


def monter(n: int) -> dict:
    titre, brut = (ICI / "texte" / f"B{n:02d}.txt").read_text(encoding="utf-8").split("\n", 1)
    m = re.match(r"\s*\[\[(\d+)\]\]\s*", brut)
    # Ligne vide à côté du repère = alinéa ; sinon la phrase continue.
    t = re.sub(r"(\s*)\[\[\d+\]\](\s*)", lambda x: "\n\n" if "\n\n" in x[1] or "\n\n" in x[2] else " ", brut[m.end():])
    corps = signes(re.sub(r"\n{3,}", "\n\n", t)).strip()
    tete, reste = corps.split("PREMIER POINT.", 1)
    corps = re.sub(r"(?<=\S)\s+(?=[2-4]° )", "\n\n", tete) + "PREMIER POINT." + reste
    assert nu(brut) == nu(corps), f"jour {n} : texte changé au montage"
    e = {"cle": f"J:{n}", "titre": signes(titre).strip(), "tome": 1, "page": int(m[1]) - DECALAGE, "corps": corps}
    notes = [x.split("\t") for x in (ICI / "coquilles.tsv").read_text(encoding="utf-8").splitlines() if x.startswith(f"J:{n}\t")]
    if notes:
        e["note_interne"] = "Fautes de l’imprimé ou usure du scan, corrigées : " + " ; ".join(
            f"p. {int(p) - DECALAGE}, {a} → {b}" for _, p, a, b in notes) + "."
    return e


if __name__ == "__main__":
    d = json.loads(RECUEIL.read_text(encoding="utf-8"))
    avant = d["entrees"]
    d["entrees"] = [monter(n) for n in range(1, 31)]
    assert [e["cle"] for e in avant] == [e["cle"] for e in d["entrees"]]
    d["provenance"] = ("archive.org, moisdesamesdupur00berl ; chaque page du mois lue en entier sur l’image du livre, puis relue par un "
                       "second lecteur ; orthographe gardée")
    d["provenance_interne"] = ("archive.org, moisdesamesdupur00berl (PDF p. 19 à 302) ; première extraction de novembre 2026 (deux lectures machine "
                               "comparées, 454 désaccords tranchés sur l'image), reprise mot à mot sur l'image, puis second regard complet "
                               "(engine/recueils/relecture/berlioux) ; coquilles évidentes corrigées, voir note_interne")
    RECUEIL.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(len(d["entrees"]), "jours,", sum(len(e["corps"]) for e in d["entrees"]), "signes")
