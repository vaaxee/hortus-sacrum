"""Mois du Sacré-Cœur (Lefebvre, 1869) : monte data/recueils/mois-sacre-coeur.json depuis `texte/Snn.txt`, le texte de chaque
jour lu en entier sur l'image (repère `[[PPP]]` = page du PDF d'archive.org ; page du livre = PPP - 12 ; « > » en tête de ligne = vers).

Même montage que le mois de saint Joseph (`../joseph/monter.py`), sans changer un mot. Le titre du jour passe dans `titre` ;
la page de titre d'une neuvaine et le sous-titre restent en rubrique, en tête du jour.
Le 23 juin, absent de l'ancien recueil, est AJOUTÉ À LA FIN : les corrections de l'utilisateur tiennent au rang.
Coquilles corrigées : `coquilles.tsv` (jour, page du PDF, imprimé, corrigé), reportées dans `note_interne`.

Usage : python3 engine/recueils/relecture/sacre-coeur/monter.py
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
RECUEIL = ICI.parents[3] / "data" / "recueils" / "mois-sacre-coeur.json"
DECALAGE = 12

PAROLES = "Les paroles de Jésus à la bienheureuse Marguerite-Marie"
ETUDE = "Étude du Cœur de Jésus dans "
TITRES = ["Le Cœur de Jésus est un motif touchant d’aimer ce bon Maître", "Le Cœur de Jésus est le plus parfait modèle d’amour",
          "La Croix du Cœur de Jésus", "La Croix du Cœur de Jésus (suite)", "La couronne d’épines nous révèle le mal du péché véniel",
          "La plaie du Cœur, source de grâce et de miséricorde", "L’eau et le sang, figure de la grâce",
          "Les flammes du Cœur de Jésus", "Les flammes du Cœur de Jésus", "Les regards du Cœur de Jésus", "Les larmes du Cœur de Jésus",
          "Les soupirs ou les cris du Cœur de Jésus", "Les effusions du Cœur de Jésus", "Les effusions du Cœur de Jésus (suite)",
          "Les effusions du Cœur de Jésus (suite)", PAROLES, PAROLES, PAROLES, ETUDE + "son enfance", ETUDE + "sa vie publique",
          ETUDE + "ses miracles", ETUDE + "ses mystères", ETUDE + "ses mystères", ETUDE + "ses mystères",
          "L’agonie du Cœur de Jésus au Tabernacle", ETUDE + "ses opprobres", "La mort de Jésus — Testament de son Cœur",
          "Les trois abîmes du Cœur de Jésus", "Les trois cultes du Cœur de Jésus", "Les trois Cœurs : Jésus, Marie, Joseph"]


def lettres(t: str) -> str:
    return commun.nu(t).upper().translate(commun.SANS)


def sous_titre(x: str) -> str:
    return re.sub(r"^PREMIER ATTRIBUT", "Premier attribut", x.strip("— "))


def monter(n: int) -> dict:
    brut = (ICI / "texte" / f"S{n:02d}.txt").read_text(encoding="utf-8")
    page = int(re.match(r"\s*\[\[(\d+)\]\]", brut)[1]) - DECALAGE
    # Vers : le saut de ligne se garde (marque provisoire \x00, retirée après le recollage).
    prepare = re.sub(r"\n(?:\[\[\d+\]\]\n)?> ", "\x00", re.sub(r"\n\n> ", "\n\n", brut))
    al = commun.signes(commun.recoller(prepare)).replace("\x00", "\n").split("\n\n")
    # En tête : neuvaine (capitales), titre du jour, sous-titre ; chacun sur sa ligne dans le fichier.
    lignes = [x.strip() for x in brut.split("\n") if x.strip() and not x.startswith("[[")]
    cible = lettres(TITRES[n - 1])
    i = next(k for k, x in enumerate(lignes[:6]) if lettres(x) == cible or lettres(x) + "SUITE" == cible)
    k = i + 1
    while re.match(r"— .* —$|§ \d|PREMIER ATTRIBUT", lignes[k]):
        k += 1
    tete = lignes[:k]
    # Retire l'en-tête du texte recollé, sans rien perdre : même suite de lettres.
    lu = ""
    while len(lu) < len(commun.nu("".join(tete))):
        lu += commun.nu(al.pop(0))
    assert lu == commun.nu("".join(tete)), (n, tete)
    rubriques = (["\n".join(tete[:i])] if i else []) + [sous_titre(x) for x in tete[i + 1:]]
    corps = "\n\n".join([f"[r]{r}[/r]" for r in rubriques] + [f"*{al[0]}*"] + al[1:])
    corps = re.sub(r"### Notes (?=1\.)", "### Notes\n\n", corps)
    assert commun.nu(brut).replace(commun.nu(lignes[i]), "", 1).lower() == commun.nu(corps).lower(), f"jour {n} : texte changé au montage"
    e = {"cle": f"J:{n}", "titre": f"{commun.JOURS[n - 1]} jour — {TITRES[n - 1]}", "tome": 1, "page": page, "corps": corps}
    notes = [x.split("\t") for x in (ICI / "coquilles.tsv").read_text(encoding="utf-8").splitlines() if x.startswith(f"J:{n}\t")]
    if notes:
        e["note_interne"] = "Fautes de l’imprimé ou usure du scan, corrigées : " + " ; ".join(
            f"p. {int(p) - DECALAGE}, {a} → {b}" for _, p, a, b in notes) + "."
    return e


if __name__ == "__main__":
    d = json.loads(RECUEIL.read_text(encoding="utf-8"))
    ordre = [int(e["cle"][2:]) for e in d["entrees"]]
    if 23 not in ordre:
        ordre.append(23)
    assert sorted(ordre) == list(range(1, 31)) and ordre[-1] == 23, ordre
    d["entrees"] = [monter(n) for n in ordre]
    d["provenance"] = ("archive.org, moisdusacrecoeur00lefe ; chaque page du mois lue en entier sur l’image du livre, puis relue par un "
                       "second lecteur ; orthographe gardée")
    d["provenance_interne"] = ("archive.org, moisdusacrecoeur00lefe (PDF p. 21 à 338) ; lecture machine reprise mot à mot sur l'image, puis second "
                               "regard complet (engine/recueils/relecture/sacre-coeur) ; coquilles évidentes corrigées, voir note_interne ; "
                               "le 23 juin est à la fin du recueil pour ne déplacer aucun rang")
    RECUEIL.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(len(d["entrees"]), "jours,", sum(len(e["corps"]) for e in d["entrees"]), "signes")
