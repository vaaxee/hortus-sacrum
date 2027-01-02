"""Martyrologe : chaque éloge dans l'état que lit la version « Divino Afflatu - 1954 » de Divinum Officium.

    cd engine && python3 tests/test_martyrologe_1954.py

Témoin : le lecteur de l'Office (engine/office/lire.py, transcription de SetupString.pl), écrit à part. Audit :
docs/audits/MARTYROLOGE_LATIN_1954_2026-12-29.md.
"""
import datetime as dt
import json
import re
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
                d = dt.date.fromisoformat(j["date"])
                self.assertEqual([(m["cle"], m["texte"], m["texte_la"]) for m in j["martyrologe"]],
                                 do.martyrologe_1954(d.year, liturgy.kal_key(d)), j["date"])
                self.assertTrue(j["martyrologe"], f"{j['date']} : aucun éloge")

    def test_aucun_eloge_hors_de_1954(self):
        retires = {("01-01", "Octava-Nativitatis"), ("05-01", "Joseph-Opificis"), ("07-03", "Irenaei"),
                   ("07-21", "Laurentii"), ("10-08", "Sergii-Bacchi"),
                   ("12-06", "Separatio"), ("12-07", "Separatio"), ("12-08", "Separatio")}
        perdus = {(md, k) for md in JOURS for k, _ in do.martyrology(md)
                  if k not in {c for c, _, _ in do.martyrologe_1954(2027, md)}}
        self.assertEqual(perdus, retires)
        # ces saints gardent leur éloge à leur jour de 1954
        for md, mot in (("03-19", "saint Joseph"), ("06-28", "saint Irénée"), ("07-22", "saint Laurent de Brindes"),
                        ("10-07", "Serge et Bacchus")):
            self.assertTrue(any(mot in fr and la for _, fr, la in do.martyrologe_1954(2027, md)), f"{md} {mot}")

    def test_eloges_sans_francais(self):
        """La liste de 1954 appelle seize clés que le français de DO n'a pas : deux ont leur latin et reçoivent leur
        français d'un Martyrologe de 1878 (data/source/martyrologe_francais.json), les autres sont vides dans la source, en
        latin aussi. Un texte qui y paraîtrait un jour ferait échouer cet essai, pour qu'il soit montré."""
        seuls, vides = set(), set()
        for md in JOURS:
            if md == "02-29":
                continue
            rendus = {k: (fr, la) for k, fr, la in do.martyrologe_1954(2027, md)}
            for jour, k in do.liste_1954(2027, md):
                if k not in rendus:
                    vides.add((md, k))
                elif not rendus[k][0]:
                    seuls.add((md, k))
        self.assertEqual(seuls, set())
        # un complément ne sert que là où DO n'a pas de français
        for (jour, cle), texte in do.martyrologe_complements().items():
            self.assertFalse(dict(do.martyrology(jour, "Francais")).get(cle), f"{jour} {cle}")
            self.assertIn((cle, texte), [(k, fr) for k, fr, _ in do.martyrologe_1954(2027, jour)])
        self.assertEqual(vides, {
            ("04-18", "Anthiae"), ("04-27", "Egberti-Presbyteri"), ("05-16", "Simonis-Stock"),
            ("05-29", "Mille-Quingentorum-Viginti-Quinque-Martyrum"), ("06-15", "Philippi-Nerii"),
            ("06-17", "Botulphi-Abbatis"), ("07-09", "Willibaldi-Eystettensis"), ("09-09", "Petri-Claver"),
            ("09-25", "Vincentii-Strambi"), ("10-03", "Thomae-Herefordensis"), ("10-23", "Petri-Paschasii"),
            ("11-14", "Erconvaldi-Londinensis"), ("11-27", "Gregorii-Thaumaturgi"), ("12-26", "Et-Alibi-Plurimorum"),
            ("12-25", "Quod-Lectionis")})  # la dernière n'est qu'une rubrique (« Quod sequitur, legitur… »)

    def test_fevrier_bissextile(self):
        """2028 : la vigile de S. Matthias passe du 23 au 24 février ; le 25 lit les éloges du 24 (S. Matthias)."""
        jours = {j["date"]: j["martyrologe"]
                 for j in json.loads((ROOT / "data/calendar/2027-2028.json").read_text(encoding="utf-8"))}
        cles = {d: [m["cle"] for m in jours[f"2028-02-{d}"]] for d in (23, 24, 25, 26, 29)}
        self.assertEqual(cles[23][0], "Petri-Damiani")
        self.assertNotIn("Matthiae-2", cles[23])
        self.assertEqual([(m["cle"], m["texte"], m["texte_la"]) for m in jours["2028-02-24"]],
                         [("Matthiae-2", "Vigile de Saint Matthias, Apôtre.", "Vigília sancti Matthíæ Apóstoli.")])
        self.assertEqual(cles[25], [k for k, _, _ in do.martyrologe_1954(2027, "02-24")])
        self.assertEqual(cles[25][0], "Matthiae")
        self.assertEqual(cles[26], [k for k, _, _ in do.martyrologe_1954(2027, "02-25")])
        self.assertEqual(cles[29], [k for k, _, _ in do.martyrologe_1954(2027, "02-28")])
        commune = json.loads((ROOT / "data/calendar/2026-2027.json").read_text(encoding="utf-8"))
        self.assertEqual(next(j for j in commune if j["date"] == "2027-02-23")["martyrologe"][0]["cle"], "Matthiae-2")

    def test_ordre_du_martyrologe_de_prime(self):
        """Témoin : Prime du Bréviaire livré (rendu par le code de Divinum Officium, sans les
        rubriques), qui lit les éloges du lendemain."""
        def mots(t):
            return re.sub(r"[\W_]+", "", re.sub(r"\[/?r\]|/:[^/]*:/", "", t)).lower()
        jours = {j["date"]: j["martyrologe"]
                 for j in json.loads((ROOT / "data/calendar/2026-2027.json").read_text(encoding="utf-8"))}
        vus, annonces = 0, set()
        for f in sorted((ROOT / "data/office/breviaire/2026-2027").glob("*.json")):
            jour = json.loads(f.read_text(encoding="utf-8"))
            if "date" not in jour:
                continue
            m = re.search(r"### Martyrologium\\n\\n[^\\]*\\n(.*?)\\n℣\. Et álibi", json.dumps(jour, ensure_ascii=False))
            lendemain = jours.get((dt.date.fromisoformat(jour["date"]) + dt.timedelta(1)).isoformat())
            if not m or not lendemain:
                continue
            prime = mots(m.group(1).replace("\\n", "\n"))
            livre = "".join(mots(x["texte_la"] or "") for x in lendemain)
            # avant les éloges, Prime annonce certaines fêtes mobiles (« Domínica Septuagésima, in qua… »)
            self.assertTrue(prime.endswith(livre), jour["date"])
            if prime != livre:
                annonces.add(jour["date"])
            vus += 1
        self.assertGreater(vus, 350)
        self.assertEqual(len(annonces), 24)


if __name__ == "__main__":
    unittest.main()
