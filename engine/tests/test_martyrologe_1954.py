"""Martyrologe : chaque éloge dans l'état que lit la version « Divino Afflatu - 1954 » de Divinum Officium.

    cd engine && python3 tests/test_martyrologe_1954.py

Témoin : le lecteur de l'Office (engine/office/lire.py, transcription de SetupString.pl), écrit à part. Audit :
docs/audits/MARTYROLOGE_LATIN_1954_2026-12-29.md.
"""
import datetime as dt
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / "engine"), str(ROOT / "engine" / "office")]

import lire  # noqa: E402
from hebdo import do, liturgy  # noqa: E402

JOURS = [(dt.date(2028, 1, 1) + dt.timedelta(n)).strftime("%m-%d") for n in range(366)]
# Éloges que la liste latine ne donne qu'à partir de 1955 ou de 1960 : aucun latin de 1954.
SANS_ETAT_DE_1954 = {("01-01", "Octava-Nativitatis"), ("05-01", "Joseph-Opificis"), ("07-03", "Irenaei"),
                     ("07-21", "Laurentii"), ("10-08", "Sergii-Bacchi")}


def sections(md, lang):
    return do.parse(do.BASE / "horas" / lang / "Martyrologium" / f"{md}.txt")[1]


class Martyrologe(unittest.TestCase):
    def test_meme_etat_que_le_lecteur_de_l_office(self):
        for md in JOURS:
            c = lire.Contexte(2028, int(md[:2]), int(md[3:]), 0, "Pent01")
            for lang in ("Latin", "Francais"):
                attendu = {}
                for k, cond, corps in sections(md, lang):
                    if k != "Titulus" and (not cond or lire.vero(cond, c)):
                        attendu[k] = " ".join(l.strip() for l in corps if l.strip())
                rendu = do.martyrology(md, lang)
                self.assertEqual(len(rendu), len(dict(rendu)), f"{md} {lang} : une clé deux fois")
                self.assertEqual(dict(rendu), attendu, f"{md} {lang}")

    def test_saint_pierre_nolasque(self):
        t = dict(do.martyrology("12-25", "Latin"))["Petri-Nolasci"]
        self.assertIn("Ipsíus autem festum cólitur quinto Kaléndas Februárii", t)

    def test_eloges_sans_etat_de_1954(self):
        sans = set()
        for md in JOURS:
            la = dict(do.martyrology(md, "Latin"))
            connues = {k for k, _, _ in sections(md, "Latin")}
            sans |= {(md, k) for k, _ in do.martyrology(md) if k in connues and k not in la}
        self.assertEqual(sans, SANS_ETAT_DE_1954)

    def test_annees_livrees(self):
        for f in sorted((ROOT / "data" / "calendar").glob("*.json")):
            for j in json.loads(f.read_text(encoding="utf-8")):
                md = liturgy.kal_key(dt.date.fromisoformat(j["date"]))
                la = dict(do.martyrology(md, "Latin"))
                self.assertEqual([(m["cle"], m["texte"], m["texte_la"]) for m in j["martyrologe"]],
                                 [(k, t, la.get(k)) for k, t in do.martyrology(md)], j["date"])


if __name__ == "__main__":
    unittest.main()
