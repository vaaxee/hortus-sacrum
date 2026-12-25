"""Occurrences rares des années 2025-2031, comparées aux rubriques et aux tables de Divinum Officium (1954).

    cd engine && python3 tests/test_occurrences_1954.py

Références (texte latin dans vendor/do, web/www/horas/Help/Rubrics) :
- Annonciation un dimanche des Rameaux : le dimanche l'emporte et la fête passe au lundi après le dimanche in Albis.
  *Duæ tabellæ ex rubricis generalibus Breviarii juxta constitutionem « Divino afflatu » reformatis excerptæ*,
  « Dominicæ I classis quæ in occurrentia, etiam accidentali, Festis quibuslibet præferuntur : … Palmarum … » ;
  *Additiones*, tit. IV, n. 1 et 3 ; Rubriques générales du Bréviaire, tit. VII, n. 3, et tit. X, n. 1 (rien dans la
  semaine sainte ni dans l'octave de Pâques). Table DO : Transfer/401.txt, « 04-09=03-25 ».
- 9 décembre un lundi : 2e jour dans l'octave de l'Immaculée Conception. Table DO : Transfer/f.txt,
  « 12-09=12-09-da;;DA » ; Sancti/12-09-da renvoie à Sancti/12-09bmv.
- 30 décembre libre : l'octave de Noël est privilégiée, on y fait l'office ou la commémoraison chaque jour
  (*Additiones*, tit. III, n. 2). Tempora/Nat30, « Diei VI infra Octavam Nativitatis », semi-double, messe Puer natus.
"""
import datetime as dt
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "engine"))

from hebdo import build, liturgy  # noqa: E402

IC2 = "2e jour dans l’octave de l’Immaculée Conception"
NOEL6 = "6e jour dans l’octave de Noël"


class Occurrences(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.jours = {j["date"]: j for y in range(2025, 2031) for j in build.build_year(y)}

    def attendu(self, date, **champs):
        j = self.jours[date]
        self.assertEqual({k: j[k] for k in champs}, champs, date)

    def test_annonciation_un_dimanche_des_rameaux(self):
        self.attendu("2029-03-25", office="Dimanche des Rameaux", rang="dim. 1re cl.", couleur="violet",
                     commemoraisons=[], est_fete_sanctorale=False, fichier_divinum_officium="Tempora/Quad6-0")
        self.assertTrue(self.jours["2029-03-25"]["introit_incipit"].startswith("Dómine, ne longe"))
        self.attendu("2029-04-09", office="Annonciation de la Bienheureuse Vierge Marie", rang="1re cl.",
                     couleur="blanc", commemoraisons=[], fichier_divinum_officium="Sancti/03-25")

    def test_annonciation_une_seule_fois_par_an(self):
        dates = [d for d, j in self.jours.items() if j["fichier_divinum_officium"] == "Sancti/03-25"]
        self.assertEqual(dates, ["2026-03-25", "2027-04-05", "2028-03-25", "2029-04-09", "2030-03-25", "2031-03-25"])

    def test_annonciation_tables_sans_version(self):
        """Lignes de translation sans étiquette de version : elles valent pour toutes (Directorium.pm, load_transfers)."""
        for date in ("2002-04-08", "2012-03-26", "2018-04-09"):     # Pâques le 31 mars, le 8 avril, le 1er avril
            self.assertEqual(liturgy.office(dt.date.fromisoformat(date)).path, "Sancti/03-25", date)

    def test_9_decembre_un_lundi(self):
        self.attendu("2030-12-09", office=IC2, rang="semi-dbl", couleur="blanc", commemoraisons=["Férie de l’Avent"],
                     introit_incipit="Gaudens gaudébo in Dómino")
        self.assertEqual(self.jours["2030-12-09"]["introit"], self.jours["2030-12-10"]["introit"])

    def test_30_decembre_libre(self):
        for date in ("2028-12-30", "2030-12-30"):
            self.attendu(date, office=NOEL6, temporal=NOEL6, rang="semi-dbl", couleur="blanc", commemoraisons=[],
                         est_fete_sanctorale=False, fichier_divinum_officium="Tempora/Nat30",
                         introit_incipit="Puer natus est nobis")
        for date in ("2025-12-30", "2026-12-30", "2027-12-30", "2029-12-30"):
            self.attendu(date, office="Dimanche dans l’octave de Noël")

    def test_fichiers_de_simple_renvoi(self):
        """Fichiers DO réduits à un renvoi « @Sancti/… » : le nom est celui du fichier visé, jamais la clé."""
        self.attendu("2028-12-24", office="Vigile de la Nativité de Notre-Seigneur", couleur="violet")
        self.attendu("2029-01-08", office="3e jour dans l’octave de l’Épiphanie", couleur="blanc")
        self.attendu("2031-11-02", office="22e dimanche après la Pentecôte",
                     commemoraisons=["Deuxième jour dans l’octave de la Toussaint"])
        self.attendu("2031-11-03", office="Commémoraison de tous les fidèles défunts", couleur="noir",
                     commemoraisons=["Troisième jour dans l’octave de la Toussaint"])

    def test_aucun_nom_de_fichier_affiche(self):
        for d, j in self.jours.items():
            for n in (j["office"], j["temporal"] or "", *j["commemoraisons"]):
                self.assertNotRegex(n, r"^\d\d-|^[A-Z][a-z]+\d", d)
            self.assertTrue(j["fichier_divinum_officium"], d)


if __name__ == "__main__":
    unittest.main()
