"""Compare le nouveau moteur au calendrier 2026-2027 validé (data/source/calendrier_2026-2027.json).

Écarts connus et acceptés (corrections du nouveau moteur) : voir KNOWN et DECIDES.
"""
import datetime as dt
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "engine"))

from hebdo import build, do  # noqa: E402

REF = json.loads((ROOT / "data/source/calendrier_2026-2027.json").read_text(encoding="utf-8"))
FIELDS = ["date", "jour", "office", "rang", "couleur", "commemoraisons", "temporal", "est_fete_sanctorale",
          "fichier_divinum_officium", "introit_incipit", "station", "notice_martyrologe", "jeune_abstinence"]
# 22 févr. : la condition DO « rubrica 1930 » (monastique) était prise à tort pour 1954.
KNOWN = {("2027-02-22", "office"), ("2027-02-22", "notice_martyrologe"),
         # jours dans l'octave de la Fête-Dieu : Introït de la fête (Cibavit), non celui de la Trinité
         ("2027-05-28", "introit_incipit"), ("2027-05-29", "introit_incipit"),
         # Vendredi et Samedi saints : la fonction n'a pas d'Introït (Missel 1920) ; l'ancien moteur mettait celui des Rameaux
         ("2027-03-26", "introit_incipit"), ("2027-03-27", "introit_incipit")}

# Écarts décidés, avec leur valeur exacte : toute autre valeur reste un écart.
# 23 janvier : le saint du samedi est commémoré sous le dimanche anticipé, comme dans DO (décision de l'utilisateur du
# 25 décembre 2026, docs/cahier/DECISIONS_ET_LIMITES.md, « Occurrences rares ») ; le papier ne le faisait pas.
DECIDES = {("2027-01-23", "commemoraisons"): ["S. Raymond de Peñafort, Confesseur", "Ste Émérentienne, Vierge et Martyre"]}
# 13 juin : S. Antoine de Padoue est Docteur depuis 1946 ; le titre français de DO ne le disait pas.
DECIDES["2027-06-13", "commemoraisons"] = ["S. Antoine de Padoue, Confesseur et Docteur de l’Église"]
# Fêtes des papes : « Si díligis me », commun de 1942, que le papier ne connaissait pas ; contrôlées une à une sur un missel de
# 1942-1944 (docs/cahier/DECISIONS_ET_LIMITES.md, « Introït du jour »).
DECIDES |= {(j, "introit_incipit"): "Si díligis me" for j in (
    "2026-12-11", "2026-12-31", "2027-01-16", "2027-03-12", "2027-04-22", "2027-04-26", "2027-05-05", "2027-05-25",
    "2027-07-03", "2027-07-13", "2027-09-23", "2027-10-14", "2027-10-26", "2027-11-12")}
# 11 janvier : le dimanche dans l'octave, cédé à la Sainte Famille, se remet au premier jour de l'octave (Missale Romanum, 1939,
# p. 48) ; le papier mettait la messe de la mémoire de S. Hygin.
DECIDES["2027-01-11", "introit_incipit"] = "In excélso throno vidi sedére…"
# Messes remises (hebdo/enrich.py, messe_du_jour ; Missel de 1939, p. 446 ; Graduel de 1908, p. 290) : le papier mettait l'Introït
# de l'office.
DECIDES["2027-05-24", "introit_incipit"] = "Dómine, in tua misericórdia sperávi"
DECIDES |= {(j, "introit_incipit"): "Dicit Dóminus" for j in ("2027-11-07", "2027-11-14")}
# Coquilles de Divinum Officium, déjà corrigées dans l'Introït entier (COQUILLES_INTROIT).
DECIDES["2027-01-10", "introit_incipit"] = "Exsúltat gáudio pater Justi"
DECIDES["2027-07-16", "introit_incipit"] = "Gaudeámus omnes in Dómino"

# Sept samedis de la Merci : reculés d'une semaine pour finir le 18 septembre, samedi qui précède la fête (décision de
# l'utilisateur du 25 décembre 2026) ; le papier les finissait le 11, le 18 étant le premier des douze samedis.
MERCI = "Sept samedis de N.-D. de la Merci"


def merci_reculee(ref):
    """Le papier, avec la seule série de la Merci une semaine plus tard ; le reste est comparé tel quel."""
    serie = {(dt.date.fromisoformat(r["date"]) + dt.timedelta(7)).isoformat(): [x for x in r["devotions"] if x["libelle"].startswith(MERCI)]
             for r in ref}
    return {r["date"]: [x for x in r["devotions"] if not x["libelle"].startswith(MERCI)] + serie.get(r["date"], []) for r in ref}


# États français d'autres versions, que l'ancien moteur donnait à la suite de l'éloge de 1954 sous la même clé : (jour, clé,
# condition Divinum Officium). Chacun est retrouvé par son texte exact dans la source ; tout autre écart reste un écart.
ETATS_ECARTES = [("2027-01-13", "Octava-Epiphaniae", "rubrica 1955"),
                 ("2027-01-13", "Octava-Epiphaniae", "rubrica 1960 aut rubrica Newcal"),
                 ("2027-02-02", "Catharinae-Ricciis", "rubrica 1888 aut rubrica 1906"),
                 ("2027-03-19", "Joseph-Sponsi", "rubrica 1570 aut rubrica 1617")]
# Éloges français que la liste de 1954 ne lit pas ce jour-là (ils sont de 1955 ou de 1960), et lignes de séparation « _ » :
# retirés (décision du 29 décembre 2026, docs/audits/MARTYROLOGE_LATIN_1954_2026-12-29.md).
HORS_LISTE = {("2027-01-01", "Octava-Nativitatis"), ("2027-05-01", "Joseph-Opificis"), ("2027-07-03", "Irenaei"),
              ("2027-07-21", "Laurentii"), ("2027-10-08", "Sergii-Bacchi"),
              ("2026-12-06", "Separatio"), ("2026-12-07", "Separatio"), ("2026-12-08", "Separatio")}
# Éloges de 1954 que DO ne donne qu'en latin : ajoutés, avec le français de data/source/martyrologe_francais.json.
LATIN_SEUL = {("2027-07-06", "Petri-Pauli"), ("2027-07-29", "Felicis-Secundi")}


def martyrologe_de_1954(r):
    """Éloges français du papier, sans les états d'autres versions."""
    liste = [(m["cle"], m["texte"]) for m in r["martyrologe"]]
    for jour, cle, cond in ETATS_ECARTES:
        if jour == r["date"]:
            _, secs = do.parse(do.BASE / "horas/Francais/Martyrologium" / f"{jour[5:]}.txt")
            corps = next(b for k, c, b in secs if (k, c) == (cle, cond))
            item = (cle, " ".join(l.strip() for l in corps if l.strip()))
            del liste[len(liste) - 1 - liste[::-1].index(item)]
    liste = [(k, t) for k, t in liste if (r["date"], k) not in HORS_LISTE]
    complements = do.martyrologe_complements()
    return liste + [(k, complements.get((j[5:], k), "")) for j, k in LATIN_SEUL if j == r["date"]]


def introit_ok(ref, new):
    """Incipits complétés (un seul mot auparavant) ou ajoutés là où l'ancien moteur n'en trouvait pas."""
    if ref is None:
        return new is not None
    return new is not None and new.lower().startswith(ref.rstrip("…").lower())


def strip_dev(lst):
    return [{k: v for k, v in x.items() if k in ("type", "libelle", "page_jardin")} for x in lst]


def main():
    new = build.build_year(2026)
    assert len(new) == len(REF), (len(new), len(REF))
    bad = 0
    devotions = merci_reculee(REF)
    for r, n in zip(REF, new):
        for k in FIELDS:
            if k == "introit_incipit" and introit_ok(r[k], n[k]):
                continue
            if (r["date"], k) in DECIDES and n[k] == DECIDES[r["date"], k]:
                continue
            if r[k] != n[k] and (r["date"], k) not in KNOWN:
                bad += 1
                print(r["date"], k, "| réf :", r[k], "| nouveau :", n[k])
        if sorted(map(json.dumps, devotions[r["date"]])) != sorted(map(json.dumps, strip_dev(n["devotions"]))):
            bad += 1
            print(r["date"], "devotions | réf :", devotions[r["date"]], "| nouveau :", strip_dev(n["devotions"]))
        # l'ordre est celui de la liste latine de 1954, non du fichier français : contrôlé par test_martyrologe_1954.py
        if sorted(martyrologe_de_1954(r)) != sorted((m["cle"], m["texte"]) for m in n["martyrologe"]):
            bad += 1
            print(r["date"], "martyrologe diffère")
    print(f"{bad} écart(s) sur {len(REF)} jours")
    return bad


if __name__ == "__main__":
    sys.exit(1 if main() else 0)
