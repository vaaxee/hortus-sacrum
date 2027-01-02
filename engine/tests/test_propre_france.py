"""Propre de France de 1954 : un test par fête, avec sa source ; le calendrier universel reste intact.

    cd engine && python3 tests/test_propre_france.py

Pièces d'avant 1955, lues sur l'image (« [x] ») :
[A] propre d'Avignon, bréviaire, Mame, imprimatur du 12 avril 1949 : index des parties d'été et d'automne, et fascicules
    « Officia propria pro Gallia » reliés avec lui (archive.org, propre-d-avignon-1948-breviaire) ;
[L] « Kalendarium perpetuum in usum diœcesis Insulensis », Lille, 1950, p. 3-5 (propre-de-lille-1950-breviaire) ;
[R] « Kalendarium perpetuum ad usum archidiœcesis Rotomagensis », Rouen, 1951, p. 3-12 (propre-de-rouen-1951-breviaire).
Liste nationale : [M] La Maison-Dieu, n° 72, 1962, « Le nouveau Propre de France » (texte numérisé, après 1955).
"""
import datetime as dt
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "engine"))

from hebdo import build, liturgy, propres  # noqa: E402

ANNEES = range(2025, 2031)
JEANNE = "Ste Jeanne d’Arc, Vierge"
REINE = "Bienheureuse Vierge Marie, Reine"


class PropreDeFrance(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.universel = {j["date"]: j for y in ANNEES for j in build.build_year(y)}
        cls.diff = {d: x for y in ANNEES for d, x in propres.differences(y).items()}
        cls.jours = {d: {**j, **cls.diff.get(d, {})} for d, j in cls.universel.items()}

    def attendu(self, date, **champs):
        j = self.jours[date]
        self.assertEqual({k: j[k] for k in champs}, champs, date)

    # ------------------------------------------------------------ une fête, une source
    def test_genevieve_3_janvier_double(self):
        # [A] fascicule « pro Gallia », Pars hiemalis, p. 1 : « Die 3 januarii. Sanctæ Genovefæ virginis. Duplex »
        # [L] « 3 S. Genovefæ Virg., dupl. Com. Oct. S. Joannis Ap. et Ev. »
        self.attendu("2028-01-03", office="Ste Geneviève, Vierge", rang="dbl", couleur="blanc", propre="France",
                     commemoraisons=["Octave de saint Jean, Apôtre et Évangéliste"])
        # un dimanche, le Saint Nom de Jésus (2e classe) l'emporte
        self.attendu("2027-01-03", office="Très Saint Nom de Jésus", commemoraisons=["Ste Geneviève, Vierge"], propre=None)

    def test_jean_baptiste_de_la_salle_15_mai(self):
        # [M] double, comme au calendrier universel ; [R] double majeur (Rouen, propre du diocèse : non retenu)
        self.attendu("2028-05-15", rang="dbl", propre="France", fichier_divinum_officium="Sancti/05-15")

    def test_jeanne_d_arc_30_mai_2e_classe(self):
        # [L] « 30 S. Joannæ de Arc Virg., Galliæ patronæ secundariæ, dupl. II cl. Com. S. Felicis I Papæ et Mart. »
        # [R] de même ; [A] « dupl. II cl. » ; patronne : AAS 14 (1922), p. 185-187
        self.attendu("2029-05-30", office=JEANNE, rang="2e cl.", couleur="blanc", propre="France",
                     titre_propre="Patronne secondaire de la France", commemoraisons=["S. Félix Ier, Pape et Martyr"])

    def test_clotilde_3_juin_double(self):
        # [L] « 3 S. Clotildis Reginæ, Viduæ, dupl. » ; [R] et [A] de même
        self.attendu("2026-06-03", office="Ste Clotilde, Reine, Veuve", rang="dbl", couleur="blanc", commemoraisons=[])
        # octave de la Fête-Dieu : elle n'est que commémorée (Additiones, tit. IV, n. 4)
        self.attendu("2027-06-03", office="Octave du Saint-Sacrement", commemoraisons=["Ste Clotilde, Reine, Veuve"])

    def test_vincent_de_paul_19_juillet_double_majeur(self):
        # [L] « 19 S. Vincentii a Paulo Conf., dupl. maj. » ; [A] de même
        self.attendu("2027-07-19", office="S. Vincent de Paul, Confesseur", rang="dbl maj.", propre="France")

    def test_jean_marie_vianney_9_aout_double(self):
        # [L] « 9 S. Joannis Mariæ Vianney Conf., dupl. Com. Vigiliæ S. Laurentii ac S. Romani Mart. » ; [R] et [A] de même
        self.attendu("2027-08-09", rang="dbl", propre="France", fichier_divinum_officium="Sancti/08-09")

    def test_assomption_patronne_principale(self):
        # [R] « Galliæ patronæ principalis, dupl. I cl. cum Oct. communi » ; AAS 14 (1922), p. 185-187
        self.attendu("2027-08-15", rang="1re cl.", titre_propre="Patronne principale de la France",
                     office=self.universel["2027-08-15"]["office"])

    def test_louis_25_aout_double_majeur(self):
        # [L] « 25 S. Ludovici Regis, Conf., dupl. maj. » ; [A] de même
        self.attendu("2027-08-25", office="S. Louis, Roi et Confesseur", rang="dbl maj.", propre="France")
        # un double majeur cède au dimanche
        self.assertNotIn("2030-08-25", self.diff)

    def test_remi_1er_octobre_double_majeur(self):
        # [L] « 1 S. Remigii Ep. et Conf., dupl. maj. » ; [A] de même ; [R] le 5, la dédicace de la métropole prenant le 1er
        self.attendu("2027-10-01", office="S. Remi, Évêque et Confesseur", rang="dbl maj.", propre="France")

    def test_therese_3_octobre_2e_classe(self):
        # [L] « 3 S. Teresiæ a Jesu Infante Virg., Galliæ patronæ secundariæ, dupl. II cl. » ; [R] et [A] de même ;
        # patronne : AAS 36 (1944), p. 329-330. Une 2e classe l'emporte sur un petit dimanche (Additiones, tit. IV, n. 2).
        self.attendu("2027-10-03", rang="2e cl.", couleur="blanc", fichier_divinum_officium="Sancti/10-03",
                     titre_propre="Patronne secondaire de la France", commemoraisons=["20e dimanche après la Pentecôte"])

    def test_denis_9_octobre_double(self):
        # [A] p. 34 « Ss. Dionysii et Soc. Martyrum. Duplex » ; [R] « dupl. Com. S. Joannis Leonardi Conf. (dupl.) » ;
        # [M] double depuis le décret du 2 mai 1941. [L] seul : « dupl. maj. ».
        self.attendu("2027-10-09", office="Ss. Denis, Évêque, Rustique et Éleuthère, Martyrs", rang="dbl", couleur="rouge",
                     commemoraisons=["S. Jean Léonardi, Confesseur"])

    def test_dedicace_6_novembre_simple_mention(self):
        # [L] « In Ecclesiis consecratis, Dedicatio propriæ Ecclesiæ, dupl. I cl. cum Oct. communi » ; [R] et [A] de même
        for y in range(2026, 2032):
            self.assertEqual(list(self.diff[f"{y}-11-06"]), ["mentions"])

    def test_solennites_remises_au_dimanche(self):
        # indult du 9 avril 1802 ; « Le Foyer paroissial », Saint-Pierre, 1936 : 12 janvier, 10 mai, 14 juin et 5 juillet
        # Ste Jeanne d'Arc : [R] p. 6, « Dom. II Maji. — Solemnitas S. Joannæ de Arc Virg., dupl. II cl. » ; en 2035, Pentecôte : rien
        self.assertNotIn("2035-05-13", propres.solennites(2035))
        self.assertEqual(list(propres.solennites(1936)), ["1936-01-12", "1936-06-14", "1936-07-05", "1936-05-10"])
        lues = {d: [m["texte"] for m in x["mentions"]] for d, x in self.diff.items() if "mentions" in x and d[5:] != "11-06"}
        self.assertEqual({d: t for d, t in lues.items() if d.startswith("2027")}, {
            "2027-01-10": ["En France, solennité de l’Épiphanie, remise à ce dimanche"],
            "2027-05-09": ["En France, solennité de sainte Jeanne d’Arc, célébrée ce dimanche"],
            "2027-05-30": ["En France, solennité de la Fête-Dieu, remise à ce dimanche"],
            "2027-07-04": ["En France, solennité des saints Pierre et Paul, remise à ce dimanche"]})
        self.assertTrue(all(dt.date.fromisoformat(d).weekday() == 6 for d in lues))
        # la fête tombe un dimanche (Épiphanie 2030) ; le dimanche est de 1re classe (Précieux Sang, 1er juillet 2029) : rien
        self.assertEqual([d for d in lues if d.startswith("2030-01") or d.startswith("2029-07")], [])
        # une ligne, et l'office du dimanche ne change pas
        for d in lues:
            self.assertEqual(self.jours[d]["office"], self.universel[d]["office"], d)

    def test_martin_11_novembre_double_majeur(self):
        # [L] « 11 S. Martini Ep. et Conf., dupl. maj. Com. S. Mennæ Mart. » ; [A] de même
        self.attendu("2027-11-11", rang="dbl maj.", propre="France", commemoraisons=["S. Menne, Martyr"])

    # ------------------------------------------------------------ translation de sainte Jeanne d'Arc
    def test_translations(self):
        # premier jour libre (Additiones, tit. IV, n. 3). Un imprimé français pour la même date de Pâques (28 mars) :
        # Le Foyer paroissial, Saint-Pierre, 15 mai 1937, p. 92, « Calendrier du mois de juin 1937 » : « 5 samedi. Ste Jeanne
        # d'Arc ». Depuis 1954, Marie Reine, du même rang et plus digne, est remise ce jour-là : Jeanne passe au suivant.
        self.assertEqual(liturgy.easter(1937).replace(year=2027), liturgy.easter(2027))
        self.attendu("2027-06-05", office=REINE)
        self.assertEqual({d: j["office"] for d, j in self.jours.items() if j.get("fete_propre") == "France/05-30"},
                         dict.fromkeys(["2026-06-02", "2027-06-07", "2028-05-30", "2029-05-30", "2030-06-01", "2031-05-30"],
                                       JEANNE))

    def test_translation_de_1937_sans_marie_reine(self):
        # le même calcul, sans la fête de Marie Reine (1954), rend le 5 juin imprimé en 1937
        vrai = liturgy._cands

        def sans_reine(d, translations=True):
            cands, origine = vrai(d, translations)
            return [c for c in cands if c[1] != REINE] or [[1.0, "Férie", "", True, "", None]], origine
        try:
            liturgy._cands = sans_reine
            with propres.france():
                mises = liturgy._translations(1937)[1]
        finally:
            liturgy._cands = vrai
        self.assertEqual([(d, x["office"]) for d, l in mises.items() for x in l], [(dt.date(1937, 6, 5), JEANNE)])

    # ------------------------------------------------------------ la couche et le calendrier universel
    def test_une_seule_fois_par_an(self):
        for y in range(2026, 2032):
            cles = [j["fete_propre"] for d, j in self.jours.items() if d.startswith(str(y)) and j.get("fete_propre")]
            self.assertEqual(len(cles), len(set(cles)), y)

    def test_jamais_la_meme_fete_deux_fois_le_meme_jour(self):
        for d, j in self.jours.items():
            noms = [j["office"], *j["commemoraisons"]]
            self.assertEqual(len(noms), len(set(noms)), d)

    def test_introits_des_fetes_absentes_de_do(self):
        # lus sur l'image (engine/messe/france.json) ; le même latin se lit au propre de Strasbourg, p. 19, 50 et 56-57
        debuts = {"France/01-03": ("Venerémur omnes in Dómino voce", "p. 10 ;", "p. 19."),
                  "France/05-30": ("Cantémus Dómino", "p. 31 ;", "p. 50."),
                  "France/06-03": ("Vivit Dóminus", "p. 34 ;", "p. 56-57.")}
        vus = set()
        for d, j in self.jours.items():
            if not j.get("fete_propre") or j["fichier_divinum_officium"]:
                continue
            debut, la, fr = debuts[j["fete_propre"]]
            vus.add(j["fete_propre"])
            self.assertEqual(j["introit_incipit"], debut, d)
            self.assertIn(la, j["introit"]["source"], d)
            self.assertTrue(j["introit"]["source"].endswith(fr), d)
            for langue in ("la", "fr"):
                lignes = j["introit"][langue]
                antiennes = [x for x in lignes if x.startswith("v. ")]
                self.assertEqual((len(antiennes), len(set(antiennes)), lignes.count("&Gloria")), (2, 1, 1), d)
        self.assertEqual(vus, set(debuts))

    def test_rien_d_autre_ne_change(self):
        permis = {"office", "rang", "couleur", "commemoraisons", "est_fete_sanctorale", "propre", "fete_propre", "titre_propre",
                  "fichier_divinum_officium", "introit_incipit", "introit", "notice_martyrologe", "mentions"}
        for d, x in self.diff.items():
            self.assertLessEqual(set(x), permis, d)

    def test_calendrier_universel_intact_et_fichiers_a_jour(self):
        self.assertEqual(liturgy._LOCAL, {})
        for y in ANNEES:
            lu = json.loads((build.OUT / f"{y}-{y + 1}.json").read_text(encoding="utf-8"))
            self.assertEqual(lu, build.build_year(y), y)
            lu = json.loads((propres.OUT / f"{y}-{y + 1}.json").read_text(encoding="utf-8"))
            self.assertEqual(lu, {"propre": "France", "jours": propres.differences(y)}, y)


if __name__ == "__main__":
    unittest.main()
