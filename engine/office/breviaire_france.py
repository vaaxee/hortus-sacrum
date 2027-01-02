"""Bréviaire romain, offices propres à la France (docs/conception/PROPRE_DE_FRANCE.md).

    python3 engine/office/breviaire_france.py 2026            # année liturgique 2026-2027
    python3 engine/office/breviaire_france.py 2026 --controle # recalcule et compare, sans écrire

Même moteur que breviaire.py : celui de Divinum Officium, sans règle réécrite. Dans une copie de liens, on ajoute au
calendrier la fête que la couche `data/calendar-france` place ce jour-là, avec sa fiche au format de DO
(`engine/office/france/<MM-JJ>.txt`, mot pour mot d'après le propre imprimé). Le moteur compose alors ses heures, les
mémoires, et les vêpres de la veille et du jour.

Sortie, data/office/breviaire-france/<AAAA-AAAA>/<MM-JJ>.json : comme dans breviaire/, et les
réf. >= 0 visent le même `communs.json`. Le jour de la fête, les huit heures ; la veille, ses heures de l'universel, avec les vêpres de la fête.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import shutil
import tempfile
from pathlib import Path

import breviaire as b

FICHES = Path(__file__).parent / "france"
# fiche (date propre de la fête) → rang de DO dans son calendrier ; le livre est cité dans data/office/breviaire-france/offices.json
RANGS = {"05-30": "5", "10-01": "4", "10-03": "5", "10-09": "3"}
# jours où DO fête déjà ce saint, à un rang plus bas : la ligne de la France la remplace sans rien perdre
RELEVES = {"10-01", "10-03"}
# l'office de DO ce jour-là, dont on fait mémoire après la fête de France : (fiche de DO, nom, rang)
MEMOIRES = {"10-09": ("10-09", "S. Joannis Leonardi Confessoris", "3")}
# les calendriers dont celui de 1954 hérite
HERITAGE = ("1939", "1906", "1888", "1570")


def titre(fiche: str) -> str:
    """Le nom latin de l'office, deuxième ligne de la fiche."""
    return (FICHES / f"{fiche}.txt").read_text(encoding="utf-8").split("\n")[1]


def fetes(annee: int) -> dict[str, str]:
    """{ date : fiche } : les fêtes de la couche France dont l'office est transcrit."""
    couche = json.loads((b.ROOT / "data" / "calendar-france" / f"{annee}-{annee + 1}.json").read_text(encoding="utf-8"))
    out = {}
    for date, j in couche["jours"].items():
        fiche = (j.get("fete_propre") or "").removeprefix("France/")
        if fiche in RANGS:
            out[date] = fiche
    return out


def moteur_avec(dossier: Path, posees: dict[str, str]) -> None:
    """Copie de liens du moteur, où les fêtes de la France sont au calendrier de 1954."""
    b.CGI = b.moteur_corrige(dossier)
    www = dossier / "web" / "www"
    kal = www / "Tabulae" / "Kalendaria" / "1954.txt"
    texte = kal.read_text(encoding="utf-8")
    # 1954 ne note que ses différences : un saint de ce jour peut venir des calendriers dont il hérite (DO, Tabulae/data.txt)
    herites = "\n".join((kal.parent / f"{v}.txt").read_text(encoding="utf-8") for v in HERITAGE)
    kal.unlink()
    for date, fiche in posees.items():
        mmjj = date[5:]
        memoire = MEMOIRES.get(mmjj)
        if memoire and f"{mmjj}={memoire[0]}~" not in herites:
            raise SystemExit(f"{date} : {memoire[1]} n'est plus l'office de DO ce jour-là")
        if not memoire and mmjj not in RELEVES and any(l.startswith(mmjj + "=") for l in (texte + "\n" + herites).split("\n")):
            raise SystemExit(f"{date} : ce jour a déjà une ligne au calendrier de 1954, à traiter à la main")
        a_deux = f"~{memoire[0]}={titre(fiche)}={RANGS[fiche]}={memoire[1]}={memoire[2]}=" if memoire else f"={titre(fiche)}={RANGS[fiche]}="
        texte += f"\n{mmjj}={fiche}France{a_deux}"
        shutil.copy(FICHES / f"{fiche}.txt", www / "horas" / "Latin" / "Sancti" / f"{fiche}France.txt")
    kal.write_text(texte + "\n", encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("annee", type=int)
    ap.add_argument("--controle", action="store_true")
    a = ap.parse_args()
    nom = f"{a.annee}-{a.annee + 1}"
    universel = b.ROOT / "data" / "office" / "breviaire" / nom
    communs = json.loads((universel / "communs.json").read_text(encoding="utf-8"))["paragraphes"]
    index = {p: i for i, p in enumerate(communs)}
    posees = fetes(a.annee)
    fichiers: dict[str, dict] = {}
    with tempfile.TemporaryDirectory() as tmp:
        moteur_avec(Path(tmp), posees)
        for date, fiche in posees.items():
            jour = dt.date.fromisoformat(date)
            veille = jour - dt.timedelta(days=1)
            calcule = b.jour(jour)
            if titre(fiche) not in calcule["office"]:
                raise SystemExit(f"{date} : DO dit « {calcule['office']} », pas la fête de France")
            vepres, _ = b.heure(veille, "Vesperae")
            complies, _ = b.heure(veille, "Completorium")
            u = json.loads((universel / f"{veille:%m-%d}.json").read_text(encoding="utf-8"))
            heures = [[communs[r] if r >= 0 else u["propres"][-r - 1] for r in h] for h in u["heures"]]
            heures[6:8] = [vepres, complies]
            fichiers[f"{veille:%m-%d}"] = {"date": veille.isoformat(), "office": u["office"], "heures": heures}
            fichiers[f"{jour:%m-%d}"] = calcule

    sorties = {}
    for mmjj, j in fichiers.items():
        propres: list[str] = []
        refs = []
        for h in j["heures"]:
            r = []
            for p in h:
                if p not in index:
                    propres.append(p)
                r.append(index.get(p, -len(propres)))
            refs.append(r)
        sorties[f"{mmjj}.json"] = {"date": j["date"], "office": j["office"], "heures": refs, "propres": propres}
    dossier = b.ROOT / "data" / "office" / "breviaire-france" / nom
    for f, d in sorties.items():
        texte = json.dumps(d, ensure_ascii=False, separators=(",", ":")) + "\n"
        if a.controle:
            if (dossier / f).read_text(encoding="utf-8") != texte:
                raise SystemExit(f"{f} : la donnée livrée n'est pas celle que le moteur calcule")
        else:
            dossier.mkdir(parents=True, exist_ok=True)
            (dossier / f).write_text(texte, encoding="utf-8")
    print(f"{len(posees)} fête(s), {len(fichiers)} jours {'conformes' if a.controle else 'écrits'} : {', '.join(fichiers)}")


if __name__ == "__main__":
    main()
