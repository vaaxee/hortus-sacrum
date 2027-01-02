"""Vérifie data/office/breviaire-fr/hugueny/*.json (français d'Hugueny) contre le latin du Bréviaire livré.

    python3 engine/office/test_hugueny.py [--manques]

Échoue si une pièce n'a ni page ni français, si son latin (ou son empreinte) n'existe pas dans le Bréviaire livré, si
deux pièces se disputent la même place, ou si le français paraît tronqué (trop court pour son latin, ou phrase latine sans
vis-à-vis) sans être dans COURTES, la liste des cas vérifiés sur l'image, ou si un latin porte
le français d'un autre (doxologie propre, variante), si un « N. » n'a pas son nom pour l'écran (« a_l_ecran »), ou si
temps-pascal.json n'est pas ce que calcule hugueny_pascal.py. Donne ensuite la part de chaque heure couverte sur l'année ; « --manques »
liste les lignes sans français, les plus fréquentes d'abord.
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
import unicodedata
from collections import Counter
from functools import lru_cache
from pathlib import Path

import hugueny_pascal

ROOT = Path(__file__).resolve().parents[2]
OFFICE = ROOT / "data" / "office"
FICHIERS = [json.loads(f.read_text(encoding="utf-8")) for f in sorted((OFFICE / "breviaire-fr" / "hugueny").glob("*.json"))]
PIECES = [p for f in FICHIERS for p in f["pieces"]]
VOLUMES = {v for f in FICHIERS for v in f["source"]["volumes"]}
ANNEE = OFFICE / "breviaire" / "2026-2027"
COMMUNS = json.loads((ANNEE / "communs.json").read_text(encoding="utf-8"))["paragraphes"]
HEURES = {0: "matines", 1: "laudes", 2: "prime", 3: "tierce", 4: "sexte", 5: "none", 6: "vêpres", 7: "complies"}
# Lignes de Divinum Officium qui ne sont pas du texte à dire : titres, références, rubriques.
RUBRIQUE = re.compile(
    r"^(###|\[r\](?!Ant\.|Absolutio|Benedictio)|Extra Chorum|Deinde dicitur|Si post Completorium|secunda Domine|"
    r"(Pater Noster|Credo) dicitur|In hac oratione, ad litteram|Et si tunc terminetur|Reliqua omittuntur)"
)

# Français court pour son latin, mais conforme au livre : chaque cas a été vu sur l'image (empreinte du latin : raison).
COURTES = {
    "d562e206f7f1": "propre des saints VI, p. 32 : entier, tour plus bref",
    "bba95ba99945": "propre du temps VIII, p. 42 : entier, tour plus bref",
    "55bf64991f5a": "propre du temps VIII, p. 43 : entier, tour plus bref",
    "0e22d1bbacb0": "propre du temps VIII, p. 77 : entier, tour plus bref",
    "99c253e85457": "propre du temps II, p. 192 : entier, tour plus bref (« On l'appela du nom de Jésus que lui avait donné l'Ange »)",
    "cadddca0a0e2": "« Deus, in adjutórium » : formule brève, entière",
    "295034b7f9bf": "« Deus, in adjutórium » : formule brève, entière",
    "4b5be98b1026": "« Pour nos frères absents. » : entier",
    "811f588ab3f9": "p. CIV : « et gloriósus » non rendu par le livre (note)",
    "d3c05f752228": "p. [85] : entier, tour plus bref",
    "7baa87d8136d": "p. [62] : entier, tour plus bref",
    "a04360d3f693": "p. [87] : « neque Virtútes » non rendu par le livre (note)",
    "99c66a8ba1d4": "p. [147] : entier, tour plus bref",
    "2a6ce004fa08": "p. [113] : entier, un seul verbe pour « ament » et « díligant »",
    "0eec5e8388ea": "p. [224] : entier, tour plus bref",
    "44b0b45bfa49": "p. [74] : entier, phrases liées autrement",
    "0a8a5968b7e4": "Carême, p. 79 : entier, tour plus bref",
    "b525cf5f4577": "Carême, p. 99 : entier, phrases liées autrement",
    "e51e5893e4f4": "Carême, p. 145 : entier, « mieux vaut le vendre »",
    "ab463c3eba46": "Carême, p. 146 : entier, tour plus bref",
    "e1bedc6eac55": "Carême, p. 61 : entier, tour plus bref",
    "59b4d1b23581": "Carême, p. 89 : entier, tour plus bref",
    "03b8b9872a7b": "Passion, p. 64 : entier, « appropinquavérunt et stetérunt » en un verbe",
    "acb971f06ebe": "Passion, p. 75 : entier, tour plus bref",
    "089ec6b88090": "Passion, p. 127 : « profíciunt et fáciunt fructum » non rendu par le livre (note)",
    "b3b2ecaab39c": "Passion, p. 129 : entier, tour plus bref",
    "1c285f504744": "Passion, p. 129 : « super me » non rendu par le livre",
    "ee288167aee1": "Passion, p. 130 : entier, tour plus bref",
    "c6ee3f30d5f4": "Ascension, p. 102 : entier, tour plus bref",
    "920540e71605": "Ascension, p. 102 : entier, tour plus bref",
    "177fb18fc91a": "Ascension, p. 102 : entier, tour plus bref",
    "49a997af4062": "Saints, fascicule 3, p. 23 : entier, tour plus bref",
    "1439ff19d5bc": "Saints, fascicule 3, p. 23 : entier, tour plus bref",
    "b02978e57f0f": "Épiphanie, p. 52 : entier, tour plus bref",
    "abfc70c74e79": "Épiphanie, p. 58 : entier, tour plus bref",
    "7014c4f45960": "Triduum, p. 39 : entier, tour plus bref",
    "86bdc5c18224": "Octave de Pâques, p. 160 : entier, l'énumération sans « et » répété",
    "546748d7b8b9": "Octave de Pâques, p. 169 : entier, tour plus bref",
    "5d8d08de6948": "propre du temps, p. 151 : entier, tour plus bref",
    "e92a5aaaa80f": "propre du temps, p. 152 : entier, tour plus bref",
    "cda02cb29671": "propre du temps, p. 160 : entier, tour plus bref",
    "2dac95ee10f4": "propre du temps, p. 162 : entier, tour plus bref",
    "f80a9132842c": "propre du temps, p. 164 : entier, tour plus bref",
    "eb76be3bc757": "propre du temps, p. 174 : entier, tour plus bref",
    "7d299b024dbf": "propre du temps, p. 176 : entier, tour plus bref",
    "a34dada5f3b0": "propre du temps, p. 191 : entier, tour plus bref",
    "b625148beaee": "propre du temps, p. 26 : entier, tour plus bref",
    "3a5121524e77": "propre du temps, p. 27 : « qui creávit cælum et terram » non rendu par le livre",
    "0cf1d2e6c922": "propre du temps XI, p. 59 : titre entier, « De l'Encyclique du Pape Pie XI »",
}

# Doxologies propres : ce que dit le latin, et ce que le français de la même strophe doit donc dire.
DOXOLOGIES = {
    r"a mórtuis\s+surréxit": r"ressuscit",
    r"natus es de Vírgine": r"Vierge",
    r"victor in cælum redis": r"ciel|cieux",
    r"te revélas párvulis": r"petits|enfants",
    r"apparuísti géntibus": r"nations|Gentils|peuples",
}


# Même français pour deux latins un peu différents : c'est bien ce que porte le livre (empreinte du latin : différence).
MEMES = {
    "3dd89522a97b": "propre du temps X, p. 85 : verset et début d'antienne, mêmes mots",
    "09c059c898c5": "propre du temps X, pp. 120 et 142 : « Sermo » et « De Sermóne », même titre",
    "0608d3e2005c": "« Homilía » et « De Homilía » : même titre d'homélie",
    "dc7c4d165b45": "« Homilía » et « De Homilía » : même titre d'homélie",
    "769c440877e3": "propre du temps II, p. 207 : deux « alléluia » imprimés, un seul en latin (note de lecture)",
    "7d3e712ff292": "p. 285, « exaltáre » ; p. 9, « exsúrge »",
    "93eadc94e55c": "p. 48, « autem » non rendu",
    "e61c140aa1b4": "p. 294, « tacúeris » ; p. 229, « táceas »",
    "bb1a24f8614f": "p. LXIV, « et » en moins",
    "2ab9b9e7ff7b": "p. 158, même sens, autre cas",
    "39f59e5e98ab": "p. LVI, « nostri » ; p. XLIX, « nobis »",
    "48e1e2a50687": "p. 296, « Dóminus » en plus",
    "2b77a80a6dc5": "p. [17], « cæli » et « cælum »",
    "378a96466736": "p. [176], « deprecátus » et « deprecáta »",
    "1867ecfc0fd4": "p. [221], « María » en moins",
    "cd834809e8e9": "Carême, p. 42, mêmes mots dans un autre ordre",
    "6d90e4566dec": "t7, p. 125, « ejúsdem » non rendu",
    "80073eaa8a06": "« S. » et « sancti » : même titre d'homélie",
    "313606ce4fb0": "« De Homilía » et « Homilía » : même titre",
}


def mots(t: str) -> list[str]:
    """Les mots, sans accents, ponctuation ni balises : deux graphies d'un même latin y sont égales."""
    t = re.sub(r"\[/?r\]|Ant\.|\bbr\.", "", t).lower()
    t = re.sub(r"[\u0300-\u036f]", "", unicodedata.normalize("NFD", t))
    return re.findall(r"[a-z]+", t.replace("æ", "ae").replace("œ", "oe").replace("j", "i"))


def mal_apparies(pieces: list[dict]) -> list[str]:
    """Français donné à un latin dont il n'est pas la traduction : doxologie propre non rendue, ou même français pour deux
    latins qui diffèrent (strophe par strophe), hors noms propres signalés par « note » et cas de MEMES."""
    fautes = []
    vus: dict[str, tuple[list[str], str]] = {}
    for p in pieces:
        ou = f"{p.get('page')}, {p['la_sha1']}"
        las, frs = p["la"].split("\n\n"), p.get("fr", "").split("\n\n")
        if len(las) != len(frs):
            las, frs = [p["la"]], [p.get("fr", "")]
        for la, fr in zip(las, frs):
            for latin, francais in DOXOLOGIES.items():
                if "\n" in la and re.search(latin, la, re.I) and not re.search(francais, fr, re.I):
                    fautes.append(f"{ou} : doxologie propre non rendue ({latin})")
            a = mots(la)
            b, autre = vus.setdefault(" ".join(mots(fr)), (a, ou))
            if a == b or p["la_sha1"] in MEMES or autre[-12:] in MEMES:
                continue
            ecart = max(
                sum((Counter(a) - Counter(b)).values()),
                sum((Counter(b) - Counter(a)).values()),
            )
            if "note" not in p or ecart > 4:
                fautes.append(f"{ou} : même français que {autre}, pour un autre latin ({ecart} mots)")
    return fautes


def ecran(pieces: list[dict]) -> list[str]:
    """« a_l_ecran » : [imprimé, montré], dans l'ordre du texte. Les mots remplacés sont dans le livre, et il ne reste aucun « N. »
    là où le latin dit le nom."""
    fautes = []
    for p in pieces:
        ou, fr = f"{p.get('page')}, {p['la_sha1']}", p.get("fr", "")
        for imprime, montre in p.get("a_l_ecran", []):
            if fr.count(imprime) != 1:
                fautes.append(f"{ou} : {imprime!r} n'est pas une fois dans le français")
            fr = fr.replace(imprime, montre, 1)
        if re.search(r"(?<![\w'])N\.", fr) and not re.search(r"(?<!\w)N\.", p["la"]):
            fautes.append(f"{ou} : « N. » sans nom à l'écran")
    return fautes


def lettres(t: str) -> str:
    return re.sub(r"[\W\d]", "", re.sub(r"\[/?r\]|Ant\.|[℣℟]\.(br\.)?", "", t))


def membres(t: str) -> list[str]:
    """Le texte coupé à la ponctuation forte."""
    t = re.sub(r"\[/?r\]|Ant\.|[℣℟]\.(br\.)?", "", re.sub(r"N(\.{1,3}|…)", "N", t))
    return [x.strip() for x in re.split(r"[.:;?!—]+|\n\n", t) if lettres(x)]


def sans_vis_a_vis(la: str, fr: str) -> list[str]:
    """Membres du latin que l'alignement par longueurs (Gale et Church) laisse sans français."""
    noms = membres(la)
    a = [len(lettres(x)) for x in noms]
    b = [len(lettres(x)) for x in membres(fr)]
    r = max(sum(b) / max(1, sum(a)), 1.17)  # 1,17 : rapport médian du livre
    pas = [(1, 1), (1, 2), (2, 1), (2, 2), (1, 3), (3, 1), (2, 3), (3, 2), (1, 4), (4, 1), (1, 0), (0, 1)]

    @lru_cache(None)
    def mieux(i: int, j: int) -> tuple[float, tuple[int, ...]]:
        if i == len(a) and j == len(b):
            return 0.0, ()
        choix: tuple[float, tuple[int, ...]] = (float("inf"), ())
        for di, dj in pas:
            if i + di > len(a) or j + dj > len(b):
                continue
            x, y = sum(a[i : i + di]) * r, sum(b[j : j + dj])
            if 0 in (di, dj):
                cout = 4 + 0.02 * max(x, y)
            else:
                cout = (x - y) ** 2 / (6.8 * max(x, y)) + (di + dj if di + dj > 2 else 0)
            suite, seuls = mieux(i + di, j + dj)
            if cout + suite < choix[0]:
                choix = (cout + suite, ((i,) if dj == 0 else ()) + seuls)
        return choix

    return [noms[i] for i in mieux(0, 0)[1] if a[i] >= 12]


def tronquee(p: dict) -> str:
    """Pourquoi le français semble incomplet, ou rien. Seuils : 0,85 dès 60 lettres de latin, 0,70 dès 25."""
    n = len(lettres(p["la"]))
    if n < 25 or p["la_sha1"] in COURTES:
        return ""
    r = len(lettres(p["fr"])) / n
    if r < (0.85 if n >= 60 else 0.70):
        return f"français court pour son latin ({r:.2f})"
    seuls = sans_vis_a_vis(p["la"], p["fr"])
    return f"latin sans vis-à-vis : {seuls[0][:60]!r}" if seuls else ""


def paragraphes(heure: int):
    """Les paragraphes de l'heure, jour après jour, sans le Martyrologe ; des psaumes et des
    cantiques (Fillion), les seules antiennes et le Gloria Patri."""
    for f in sorted(ANNEE.glob("[01]*.json")):
        jour = json.loads(f.read_text(encoding="utf-8"))
        for x in jour["heures"][heure]:
            t = COMMUNS[x] if x >= 0 else jour["propres"][-x - 1]
            debut = t[:80]
            if "Martyrolog" in debut:
                continue
            if re.search(r"\[r\](Psalmus|Canticum (?!Quicumque))", debut):
                t = "\n".join(x for x in t.split("\n") if re.match(r"\[r\]Ant\.|℣\. Glória Patri|℟\. Sicut erat", x))
            yield t


def heures(p: dict) -> list[str]:
    return re.split(r", | et ", p["heure"])


def main() -> int:
    echecs: list[str] = mal_apparies(PIECES) + ecran(PIECES)
    livrees = json.loads(hugueny_pascal.SORTIE.read_text(encoding="utf-8"))["pieces"]
    if livrees != hugueny_pascal.pieces()[0]:
        echecs.append("temps-pascal.json : relancer engine/office/hugueny_pascal.py --ecrire")
    propres = [t for f in ANNEE.glob("[01]*.json") for t in json.loads(f.read_text(encoding="utf-8"))["propres"]]
    livre = "\n\n".join(COMMUNS + propres) + "\n"
    places: dict[tuple[str, str, str], dict] = {}
    for n, p in enumerate(PIECES):
        nom = f"pièce {n} ({p.get('la', '')[:40]!r})"
        if not (p.get("fr") and p.get("page")):
            echecs.append(f"{nom} : sans français ou sans page")
        if hashlib.sha1(p["la"].encode("utf-8")).hexdigest()[:12] != p["la_sha1"]:
            echecs.append(f"{nom} : empreinte fausse")
        if ("\n" + p["la"] + "\n") not in "\n" + livre:
            echecs.append(f"{nom} : latin absent du Bréviaire livré")
        if "source" in p and p["source"] not in VOLUMES:
            echecs.append(f"{nom} : volume inconnu")
        if p.get("fr") and (raison := tronquee(p)):
            echecs.append(f"{nom}, {p.get('page')}, {p['la_sha1']} : {raison}")
        for h in heures(p):
            if h not in HEURES.values():
                echecs.append(f"{nom} : heure inconnue ({h})")
            cle = (h, p["la"], p.get("apres", ""))
            autre = places.get(cle)
            if autre and len(heures(autre)) == len(heures(p)):
                echecs.append(f"{nom} : deux pièces pour la même place ({h})")
            # la pièce qui vaut pour moins d'heures l'emporte sur la plus générale
            if not autre or len(heures(p)) < len(heures(autre)):
                places[cle] = p
    if echecs:
        print("\n".join(echecs))
        return 1

    servies: set[int] = set()
    print(f"{len(PIECES)} pièces, toutes datées d'une page et présentes dans le latin livré")
    for i, h in HEURES.items():
        blocs = sorted((la.split("\n") for hh, la, _ in places if hh == h and "\n" in la), key=len, reverse=True)
        fait = total = 0
        manques: Counter[str] = Counter()
        for t in paragraphes(i):
            lignes = [x for x in t.split("\n") if x]
            brut = t.split("\n")
            pris: set[str] = set()
            for b in blocs:
                if any(brut[k : k + len(b)] == b for k in range(len(brut))):
                    pris.update(b)
                    servies.add(id(places[(h, "\n".join(b), "")]))
            avant = ""
            for x in lignes:
                if RUBRIQUE.match(x):
                    continue
                total += 1
                p = places.get((h, x, avant)) or places.get((h, x, ""))
                if p:
                    servies.add(id(p))
                if p or x in pris:
                    fait += 1
                else:
                    manques[x] += 1
                avant = x
        print(f"{h} : {fait} lignes sur {total} dans l'année ont leur français ({100 * fait / total:.1f} %)")
        if "--manques" in sys.argv:
            for x, n in manques.most_common():
                print(f"  {n:4} {x[:110]}")
    inutiles = [p for p in PIECES if id(p) not in servies]
    for p in inutiles:
        print(f"jamais servie : {p['heure']}, {p['la'][:60]!r}")
    return 1 if inutiles else 0


if __name__ == "__main__":
    sys.exit(main())
