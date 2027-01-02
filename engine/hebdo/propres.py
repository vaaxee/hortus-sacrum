"""Propre de France, état de 1954 : une couche nommée par-dessus le calendrier romain universel, calculée par le même moteur.

Usage : python -m hebdo.propres 2025 [2026 …]   (depuis le dossier engine/)
Sortie : data/calendar-france/Y-(Y+1).json : pour chaque date, les seuls champs qui diffèrent de data/calendar. Ces
fichiers-là restent le calendrier universel et ne changent pas.

Sources, lues sur l'image sauf mention contraire (détail : docs/conception/PROPRE_DE_FRANCE.md) :
- [A] propre d'Avignon, bréviaire, Mame, imprimatur du 12 avril 1949, et fascicules « Officia propria pro Gallia » qui y sont
  reliés (archive.org, propre-d-avignon-1948-breviaire) ;
- [L] calendrier de Lille, 1950 ; [R] calendrier de Rouen, 1951 ;
- [M] La Maison-Dieu, n° 72, 1962, « Le nouveau Propre de France » (texte numérisé) : liste nationale de 1914 à 1961 ;
- Acta Apostolicæ Sedis, t. 14 (1922), p. 185-187, et t. 36 (1944), p. 329-330 : patronnes de la France.
"""
from __future__ import annotations

import contextlib
import datetime as dt
import json
import sys

from . import build, do, enrich, liturgy

OUT = build.ROOT / "data" / "calendar-france"
NOM = "France"
# les Introïts que DO n'a pas, avec leurs livres
MESSES = json.loads((build.ROOT / "engine" / "messe" / "france.json").read_text(encoding="utf-8"))
RANGS = {"2e cl.": 5.0, "dbl maj.": 4.0, "dbl": 3.0}


def _nouvelle(office: str, latin: str, rang: str, **plus) -> dict:
    """Fête absente du calendrier universel : aucun fichier DO ; son Introït vient de MESSES (`_introit`)."""
    return {"office": office, "latin": latin, "rank": rang, "rank_value": RANGS[rang], "color": "blanc", "path": "", **plus}


def _elevee(fichier: str, rang: str | None = None, **plus) -> dict:
    """Fête déjà au calendrier universel (fichier DO) : même nom, même messe ; rang élevé si `rang` est donné."""
    chemin = "Sancti/" + fichier
    nom = liturgy.fixname(liturgy.frname(fichier))
    r = do.rank_value(chemin)
    return {"office": nom, "latin": do.title(chemin)[1] or "", "path": chemin, "remplace": chemin,
            "rank": rang or liturgy.rlabel(chemin, False, nom, r), "rank_value": RANGS[rang] if rang else r,
            "color": "rouge" if "Martyr" in nom else "blanc", **plus}


def _introit(cle: str) -> dict:
    """L'Introït d'une fête de France, et le livre à citer sous lui."""
    i = MESSES["introits"].get(cle)
    if not i:
        return {}
    s = MESSES["sources"]
    source = (f"{s['la']['ouvrage']}, 1921, p. {i['page_la']} ; français : {s['fr']['ouvrage']}, "
              f"1949, p. {i['page_fr']}.")
    return {"introit": {"la": i["la"], "fr": i["fr"], "source": source}, "introit_incipit": enrich.debut_antienne(i["la"])}


SECONDAIRE = "Patronne secondaire de la France"


def fetes() -> dict[str, dict]:
    """Fêtes communes à toute la France, par date (MM-JJ)."""
    return {
        "01-03": _nouvelle("Ste Geneviève, Vierge", "S. Genovefæ Virginis", "dbl"),
        "05-15": _elevee("05-15"),
        "05-30": _nouvelle("Ste Jeanne d’Arc, Vierge", "S. Joannæ de Arc Virginis", "2e cl.", titre=SECONDAIRE),
        "06-03": _nouvelle("Ste Clotilde, Reine, Veuve", "S. Clotildis Reginæ, Viduæ", "dbl"),
        "07-19": _elevee("07-19", "dbl maj."),
        "08-09": _elevee("08-09"),
        "08-15": _elevee("08-15", titre="Patronne principale de la France"),
        "08-25": _elevee("08-25", "dbl maj."),
        "10-01": _elevee("10-01", "dbl maj."),
        "10-03": _elevee("10-03", "2e cl.", titre=SECONDAIRE),
        # double comme S. Jean Léonardi, qui passe en mémoire ([A] p. 34, [R], [M]) ; double majeur à Lille seulement ([L])
        "10-09": _elevee("10-09t", "dbl", rank_value=3.05),
        "11-11": _elevee("11-11", "dbl maj."),
    }


# 6 novembre : la Dédicace de l'église propre ne vaut que dans les églises consacrées ([L], [R], [A]). Elle ne change pas
# l'office du jour ; on la signale.
MENTIONS = {
    "11-06": {"fete": "France/11-06",
              "texte": "Dans les églises consacrées, hors cathédrales : Dédicace de l’église propre, double de 1re classe avec octave"},
}


def solennites(annee: int) -> dict[str, dict]:
    """Solennités que l'indult du 9 avril 1802 remet au dimanche, et celle de Ste Jeanne d'Arc ; année civile, date → mention. L'office du dimanche demeure.
    Le dimanche est celui qui suit la fête (calendrier imprimé de 1936 : 12 janvier, 14 juin, 5 juillet). Rien quand la fête
    tombe un dimanche, ni quand ce dimanche est de 1re classe (Missel, Additiones, tit. IV, n. 3 : Précieux Sang, 2029)."""
    fetes_ = {"epiphanie": (dt.date(annee, 1, 6), "l’Épiphanie"),
              "fete-dieu": (liturgy.easter(annee) + dt.timedelta(60), "la Fête-Dieu"),
              "pierre-et-paul": (dt.date(annee, 6, 29), "saints Pierre et Paul")}
    out = {}
    for cle, (jour, nom) in fetes_.items():
        dimanche = jour + dt.timedelta((6 - jour.weekday()) % 7)
        if dimanche == jour or (dimanche.month, dimanche.day) == (7, 1):
            continue
        de = "des" if nom.startswith("saints") else "de"
        out[dimanche.isoformat()] = {"fete": f"France/solennite-{cle}", "texte": f"En France, solennité {de} {nom}, remise à ce dimanche"}
    # Ste Jeanne d'Arc : le 2e dimanche de mai (choix de l'utilisateur, 2 janvier 2027 ; Rouen 1951, p. 6), sauf à la Pentecôte
    mai = dt.date(annee, 5, 8)
    dimanche = mai + dt.timedelta(6 - mai.weekday())
    if dimanche != liturgy.easter(annee) + dt.timedelta(49):
        out[dimanche.isoformat()] = {"fete": "France/solennite-jeanne-d-arc",
                                     "texte": "En France, solennité de sainte Jeanne d’Arc, célébrée ce dimanche"}
    return out


@contextlib.contextmanager
def france():
    """Calcule avec le propre de France ; à la sortie, le moteur est rendu au calendrier universel."""
    liturgy.clear_local()
    try:
        for md, f in fetes().items():
            liturgy.register_local(md, {"propre": NOM, "cle": f"France/{md}", **_introit(f"France/{md}"), **f})
        yield
    finally:
        liturgy.clear_local()


def differences(y: int) -> dict[str, dict]:
    """Année liturgique y : date → champs à poser sur le calendrier universel."""
    universel = build.build_year(y)
    with france():
        local = build.build_year(y)
    remises = {**solennites(y), **solennites(y + 1)}
    out = {}
    for u, f in zip(universel, local, strict=True):
        diff = {k: v for k, v in f.items() if u.get(k) != v}
        if m := MENTIONS.get(u["date"][5:]) or remises.get(u["date"]):
            diff["mentions"] = [m]
        if diff:
            out[u["date"]] = diff
    return out


def main(argv: list[str]) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for y in map(int, argv):
        p = OUT / f"{y}-{y + 1}.json"
        jours = differences(y)
        p.write_text(json.dumps({"propre": NOM, "jours": jours}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(f"{p.relative_to(build.ROOT)} : {len(jours)} jours")


if __name__ == "__main__":
    main(sys.argv[1:])
