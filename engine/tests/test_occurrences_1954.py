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
- Petit dimanche et fête de 1re ou 2e classe, ou fête du Seigneur à neuf leçons : office de la fête, commémoraison du
  dimanche (*Additiones*, tit. IV, n. 2 ; *Notanda*, n. 10).
- Dimanche après l'Épiphanie sans place avant la Septuagésime : anticipé au samedi (Rubriques générales, tit. IV, n. 5).
  Tables DO d'une année bissextile : janvier et février suivent la table de Pâques du lendemain (Directorium.pm).
- Saint du samedi où un dimanche est anticipé : commémoré (décision de l'utilisateur du 25 décembre 2026, contre le
  calendrier papier). *Additiones*, tit. IV, n. 4 et 5 : « fit de Dominica cum Commemoratione Officii occurrentis […]
  Idem fit in Dominicis minoribus » ; *Notanda*, n. 12 : aux dimanches anticipés « integra manent privilegia Dominicæ
  tam in occursu » ; DO, horascommon.pl, occurrence (« winner is Tempora » : l'office du sanctoral est commémoré).
- Commémoraisons sous les doubles de 1re et 2e classe et le jour des défunts : *Additiones*, tit. VII, n. 1 à 3 et 5.
- Vigile un jour de fête solennelle : aucune commémoraison, sauf celle de l'Épiphanie (Rubriques générales, tit. VI, n. 2).
- Samedi libre : office de la Sainte Vierge ; « de Festo autem Simplici, in Sabbato occurrente, fit tantum
  commemoratio » (Rubriques générales, tit. VIII, n. 1).
"""
import datetime as dt
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "engine"))

from hebdo import build, do, enrich, liturgy  # noqa: E402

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
                     commemoraisons=[])      # défunts : « nulla fit Commemoratio » (Additiones, tit. VII, n. 3)

    def test_fete_qui_l_emporte_sur_un_petit_dimanche(self):
        self.attendu("2029-11-18", office="Dédicace des Basiliques des Ss. Pierre et Paul", rang="dbl maj.",
                     couleur="blanc", est_fete_sanctorale=True, fichier_divinum_officium="Sancti/11-18",
                     commemoraisons=["6e dimanche après l’Épiphanie (repris après la Pentecôte)"])
        self.attendu("2031-08-10", office="S. Laurent, Martyr", rang="2e cl.", couleur="rouge",
                     commemoraisons=["10e dimanche après la Pentecôte"])
        self.attendu("2031-09-14", office="Exaltation de la Sainte Croix", rang="dbl maj.", couleur="rouge",
                     commemoraisons=["15e dimanche après la Pentecôte"])
        self.attendu("2031-11-09", office="Dédicace de l’Archibasilique du Très-Saint-Sauveur",
                     couleur="blanc", commemoraisons=["23e dimanche après la Pentecôte", "S. Théodore, Martyr"])

    def test_double_majeur_ordinaire_un_dimanche(self):
        """Un double majeur qui n'est pas une fête du Seigneur cède au dimanche, même petit."""
        self.attendu("2027-08-01", office="11e dimanche après la Pentecôte",
                     commemoraisons=["S. Pierre aux Liens", "Ss. Macchabées, Martyrs"])

    def test_dimanche_anticipe_annee_bissextile(self):
        self.attendu("2028-02-12", office="6e dimanche après l’Épiphanie (anticipé au samedi)", rang="dim.",
                     couleur="vert", est_fete_sanctorale=False, fichier_divinum_officium="Tempora/Epi6-0")

    def test_saint_du_samedi_sous_un_dimanche_anticipe(self):
        attendus = {
            "2026-01-31": ("4e", ["S. Jean Bosco, Confesseur"]),
            "2027-01-23": ("3e", ["S. Raymond de Peñafort, Confesseur", "Ste Émérentienne, Vierge et Martyre"]),
            "2028-02-12": ("6e", ["Sept Saints Fondateurs de l’Ordre des Servites de la Bse Vierge Marie"]),
            "2030-02-16": ("6e", []),       # aucun saint au calendrier ce jour-là
            "2031-02-08": ("5e", ["S. Jean de Matha, Confesseur"])}
        self.assertEqual([d for d, j in self.jours.items() if "(anticipé au samedi)" in j["office"]], list(attendus))
        for d, (n, saints) in attendus.items():
            self.attendu(d, jour="samedi", office=f"{n} dimanche après l’Épiphanie (anticipé au samedi)", rang="dim.",
                         couleur="vert", est_fete_sanctorale=False, commemoraisons=saints)
        # seul cas voisin gardé selon le papier : aucune octave simple sous le Saint Nom de Jésus
        self.attendu("2027-01-03", office="Très Saint Nom de Jésus", commemoraisons=[])

    def test_dimanches_de_noel_et_de_l_epiphanie(self):
        noel = "Dimanche dans l’octave de Noël"
        self.attendu("2028-12-24", office="Vigile de la Nativité de Notre-Seigneur",
                     commemoraisons=["4e dimanche de l’Avent"])
        self.attendu("2026-12-24", commemoraisons=[])
        self.attendu("2028-12-31", office=noel, commemoraisons=["S. Sylvestre, Pape et Confesseur", "Octave de Noël"])
        self.attendu("2030-12-29", office=noel, commemoraisons=["S. Thomas, Évêque et Martyr", "Octave de Noël"])
        self.attendu("2031-01-05", office="Très Saint Nom de Jésus",
                     commemoraisons=["Vigile de l’Épiphanie", "S. Télesphore, Pape et Martyr"])
        famille = "Sainte Famille de Jésus, Marie et Joseph"
        self.attendu("2029-01-07", office=famille, commemoraisons=["2e jour dans l’octave de l’Épiphanie"])
        self.attendu("2030-01-12", office=famille, commemoraisons=["7e jour dans l’octave de l’Épiphanie"])
        self.attendu("2030-01-13", office="Octave de l’Épiphanie (Baptême du Seigneur)", commemoraisons=[])

    def test_rien_d_une_octave_commune_sous_une_fete_de_1re_ou_2e_classe(self):
        self.attendu("2026-04-25", office="S. Marc, Évangéliste", commemoraisons=[])
        self.attendu("2028-05-04", office="Invention de la Sainte Croix", commemoraisons=["Ste Monique, Veuve"])
        self.attendu("2031-05-01", office="Ss. Philippe et Jacques, Apôtres", commemoraisons=[])
        self.assertNotIn("Quatrième jour dans l’octave de S. Joseph", self.jours["2031-05-03"]["commemoraisons"])
        # le jour dans l'octave du Saint-Sacrement est un semi-double, non une fête : il n'exclut rien
        self.attendu("2030-06-26", office="Dans l’octave du Saint-Sacrement",
                     commemoraisons=["Ss. Jean et Paul, Martyrs", "3e jour dans l’octave de S. Jean-Baptiste"])
        # l'octave du Sacré-Cœur est privilégiée : elle se commémore
        self.attendu("2027-06-05", commemoraisons=["Dans l’octave du Sacré-Cœur", "S. Boniface, Évêque et Martyr"])

    def test_rien_d_une_vigile_sous_une_fete_de_1re_classe(self):
        self.attendu("2028-06-23", office="Sacré-Cœur de Jésus", commemoraisons=[])
        self.attendu("2030-06-28", office="Sacré-Cœur de Jésus", commemoraisons=["S. Irénée, Évêque et Martyr"])

    def test_samedi_libre_avec_un_saint_de_rite_simple(self):
        attendus = {
            "2026-02-14": "S. Valentin", "2026-06-20": "S. Silvère", "2026-07-11": "S. Pie", "2026-09-26": "S. Cyprien",
            "2028-08-26": "S. Zéphyrin", "2028-10-21": "S. Hilarion", "2029-02-03": "S. Blaise",
            "2029-07-21": "Ste Praxède", "2029-08-11": "S. Tiburce", "2029-09-01": "S. Gilles",
            "2030-01-19": "Ss. Marius", "2030-07-27": "S. Pantaléon", "2030-10-05": "S. Placide",
            "2031-02-15": "Ss. Faustin", "2031-10-25": "Ss. Chrysanthe"}
        vus = {}
        for d, j in self.jours.items():
            if j["office"] == liturgy.SATBVM:
                self.assertEqual((j["jour"], j["rang"], j["couleur"], j["est_fete_sanctorale"]),
                                 ("samedi", "simple", "blanc", False), d)
                if j["commemoraisons"]:
                    vus[d] = j["commemoraisons"]
        self.assertEqual(set(vus), set(attendus))
        for d, saint in attendus.items():
            self.assertTrue(vus[d][0].startswith(saint), (d, vus[d]))

    def test_introit_du_samedi_selon_le_temps(self):
        """Missale Romanum, Ratisbonne, Pustet, 1939, p. [49]-[54] : « Vultum tuum » de Noël à la Purification,
        « Salve, sancta Parens » ensuite, avec deux alléluias au temps pascal (latin seul)."""
        vus = {"noel": 0, "pascal": 0, "autre": 0}
        for d, j in self.jours.items():
            if j["office"] != liturgy.SATBVM or d == "2030-01-19":       # ce jour-là, messe du dimanche remis
                continue
            self.assertFalse((j["tempora"] or "").startswith("Adv"), d)      # la messe « Rorate » n'est pas prévue
            la, fr = j["introit"]["la"], j["introit"]["fr"]
            self.assertEqual((len(la), la[1], fr[1]), (6, la[5], fr[5]), d)
            temps = "noel" if d[5:] < "02-02" else "pascal" if (j["tempora"] or "").startswith("Pasc") else "autre"
            vus[temps] += 1
            self.assertTrue(la[1].startswith("v. Vultum tuum" if temps == "noel" else "v. Salve, sancta parens"), d)
            self.assertTrue(j["introit_incipit"].startswith("Vultum tuum" if temps == "noel" else "Salve, sancta Parens"), d)
            self.assertEqual(la[1].endswith("sæculórum, allelúja, allelúja."), temps == "pascal", d)
            self.assertEqual("allel" in la[1].lower(), temps == "pascal", d)
            self.assertNotIn("allél", fr[1].lower(), d)      # Guéranger ne les imprime pas : rien n'est ajouté
        self.assertEqual(vus, {"noel": 0, "pascal": 2, "autre": 26})
        # le seul samedi du temps de Noël, 19 janvier 2030, a la messe du dimanche remis : la règle se contrôle à part
        noel = enrich.introit_du_samedi(dt.date(2030, 1, 26), "Epi2-6")
        self.assertTrue(noel["la"][1].startswith("v. Vultum tuum"))

    def test_introit_du_8_mai(self):
        """« qui fácitis verbum ejus » (même Missel, p. 584) ; DO écrit « tácitis »."""
        n = 0
        for d, j in self.jours.items():
            if j["office"].startswith("L’Apparition de S. Michel"):
                n += 1
                self.assertIn("poténtes virtúte, qui fácitis verbum ejus", j["introit"]["la"][1], d)
            self.assertNotIn("tácitis", " ".join((j["introit"] or {"la": []})["la"]), d)
        self.assertEqual(n, 5)

    def test_introit_des_papes(self):
        """« Si díligis me » (commun de 1942) à chaque fête de pape, avec le français du même Introït ; missel de 1942-1944."""
        # papes joints à d'autres martyrs (28 juillet, 16 septembre) : « Intret » ; messes propres de S. Pie X et de S. Clément
        autres = {"Sancti/07-28": "Intret in conspéctu tuo", "Sancti/09-16": "Intret in conspéctu tuo",
                  "Sancti/09-03": "Éxtuli eléctum de pópulo", "Sancti/11-23": "Dicit Dóminus"}
        vus = set()
        for d, j in self.jours.items():
            if not re.search(r"\bPapes?\b", j["office"]):
                continue
            if autre := autres.get(j["fichier_divinum_officium"]):
                self.assertEqual(j["introit_incipit"], autre, d)
            else:
                vus.add(j["fichier_divinum_officium"])
                self.assertEqual(j["introit_incipit"], "Si díligis me", d)
                self.assertRegex(j["introit"]["fr"][1], "Si tu m’aimes, Simon[- ]Pierre", d)
        self.assertEqual(len(vus), 21)

    def test_introit_francais_du_latin(self):
        """Le français est celui de l'Introït latin, jamais celui d'une autre messe (docs/audits/INTROITS_DEUX_LANGUES_2027-01-01.md)."""
        for date, fr in (("2026-03-07", "Au milieu de l’assemblée"), ("2026-07-21", "Je parlerai de vos prescriptions"),
                         ("2026-10-27", "Que les gémissements des captifs"), ("2025-12-13", "Vous avez aimé la justice"),
                         ("2026-05-22", "Écoutez, Seigneur, ma voix"), ("2026-05-23", "Quand j'aurai fait éclater ma sainteté"),
                         ("2029-01-08", "Sur un trône élevé"), ("2030-12-29", "Tandis qu'un profond silence")):
            self.assertIn(fr, self.jours[date]["introit"]["fr"][1], date)

    def test_docteurs_de_1954(self):
        """Tout office dont le titre latin de 1954 porte « Ecclésiæ Doctóris » est nommé Docteur en français."""
        vus = set()
        for d, j in self.jours.items():
            f = j["fichier_divinum_officium"] or ""
            if f.startswith("Sancti/") and "Doctoris" in (do.title(f)[1] or ""):
                vus.add(f)
                self.assertIn("Docteur", j["office"], d)
        self.assertGreater(len(vus), 25)
        self.assertIn("Sancti/06-13", vus)

    def test_introit_du_11_janvier(self):
        """Dans l'octave de l'Épiphanie, la messe de la fête ; S. Hygin, pape, n'a qu'une mémoire."""
        for an in range(2028, 2032):
            self.attendu(f"{an}-01-11", introit_incipit="Ecce, advénit dominátor Dóminus")

    def test_introit_du_dimanche_dans_l_octave_de_l_epiphanie(self):
        """Cédé à la Sainte Famille, il se remet au jour suivant de l'octave, ou au 19 janvier s'il tombe le 13 (Missel de
        1939, p. 48)."""
        remis = {"2026-01-12", "2027-01-11", "2028-01-10", "2029-01-08", "2030-01-19"}
        for d in remis:
            self.attendu(d, introit_incipit="In excélso throno vidi sedére…")
        self.assertEqual({d for d, j in self.jours.items() if (j["introit_incipit"] or "").startswith("In excélso throno")}, remis)

    def test_introit_des_dimanches_repris_apres_la_pentecote(self):
        """5e et 6e dimanches après l'Épiphanie repris en novembre : « Dicit Dóminus » (Missel de 1939, p. 446)."""
        repris = [d for d, j in self.jours.items() if "repris après la Pentecôte" in j["office"]]
        self.assertEqual(repris, ["2026-11-08", "2026-11-15", "2027-11-07", "2027-11-14", "2028-11-19", "2029-11-04",
                                  "2029-11-11", "2031-11-16"])
        for d in repris:
            self.attendu(d, introit_incipit="Dicit Dóminus")

    def test_introit_des_feries_apres_la_trinite(self):
        """Férie avant la Fête-Dieu : le 1er dimanche après la Pentecôte, non la Trinité (Graduel de 1908, p. 290)."""
        for d in ("2026-06-03", "2027-05-24", "2030-06-17"):
            self.attendu(d, introit_incipit="Dómine, in tua misericórdia sperávi")
            self.assertTrue(self.jours[d]["introit"]["fr"])

    def test_samedi_d_octave_simple(self):
        """L'octave simple l'emporte sur l'office du samedi (Tabellæ)."""
        self.attendu("2026-01-03", office="Octave de saint Jean, Apôtre et Évangéliste")
        self.attendu("2027-09-11", office="Samedi dans l’octave de la Nativité de la Sainte Vierge")

    def test_samedis_de_la_merci(self):
        """Ils finissent le samedi qui précède la fête du 24 septembre, même pris par les douze samedis (25 déc. 2026)."""
        for an in range(2026, 2032):
            dates = [d for d, j in self.jours.items() if d.startswith(str(an))
                     and any("Merci" in x["libelle"] for x in j["devotions"])]
            veille = dt.date(an, 9, 23)
            samedi = veille - dt.timedelta((veille.weekday() - 5) % 7)
            self.assertEqual(dates, [(samedi - dt.timedelta(7 * k)).isoformat() for k in range(6, -1, -1)])

    def test_aucun_nom_de_fichier_affiche(self):
        for d, j in self.jours.items():
            for n in (j["office"], j["temporal"] or "", *j["commemoraisons"]):
                self.assertNotRegex(n, r"^\d\d-|^[A-Z][a-z]+\d", d)
            self.assertTrue(j["fichier_divinum_officium"], d)


if __name__ == "__main__":
    unittest.main()
