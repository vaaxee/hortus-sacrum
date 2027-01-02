"""Épître et évangile des messes qui tombent un dimanche (page « La messe du dimanche »).

Le calendrier de l'app (data/calendar) donne l'office du dimanche et son fichier Divinum Officium ; la messe de ce fichier
(Missel romain, état de 1954, commit épinglé : skill hortus-calendar) donne la référence des deux lectures. Aucun texte
n'est repris : l'app lit le passage dans la Bible livrée (Vulgate clémentine, Crampon 1923).

Chaque référence est contrôlée : le latin du missel doit se retrouver dans les versets annoncés de la Vulgate. « --relire »
signale aussi les débuts et les fins qui diffèrent : ce sont les mots que le missel ajoute ou change (relus le 1er janv. 2027).
Quand la numérotation de Crampon diffère, LIEUX_CRAMPON la donne, relue sur le texte (« fr | la », comme data/roues.json).

Usage : python3 engine/messe/lectures.py           écrit data/messe/lectures.json
        python3 engine/messe/lectures.py --relire   imprime les deux bouts de chaque passage, latin et français
"""
from __future__ import annotations

import difflib
import json
import re
import sys
import unicodedata
from pathlib import Path

R = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(R / "engine"))
from hebdo import do, enrich  # noqa: E402

LIVRES = {
    "Rom": "Rm", "Matt": "Mt", "Luc": "Lc", "Marc": "Mc", "Joann": "Jn", "Joannes": "Jn", "Philipp": "Ph", "Phil": "Ph",
    "1 Cor": "1 Co", "2 Cor": "2 Co", "Act": "Ac", "Acts": "Ac", "Col": "Col", "1 Thess": "1 Th", "Ephes": "Ep", "Gal": "Ga",
    "Hebr": "He", "1 Joannes": "1 Jn", "1 John": "1 Jn", "1 Petri": "1 P", "1 Pet": "1 P", "2 Petri": "2 P", "Jas": "Jc",
    "Apoc": "Ap", "Eccli": "Si", "Prov": "Pr", "Ezech": "Ez", "Judith": "Jdt", "Cant": "Ct", "Isa": "Is", "Is": "Is",
    "Malach": "Ml",
}
# Versets de Crampon, quand ils ne sont pas ceux de la Vulgate (relus dans les deux textes livrés).
LIEUX_CRAMPON = {"Si 24, 23-31": "Si 24, 17-21 | 24, 23-31", "Ac 7, 54-59": "Ac 7, 54-60 | 7, 54-59"}


def norme(s: str) -> list[str]:
    s = unicodedata.normalize("NFD", s.lower().replace("æ", "ae").replace("œ", "oe").replace("j", "i"))
    return re.findall(r"[a-z]+", "".join(c for c in s if unicodedata.category(c) != "Mn"))


# Conditions de DO qui ne parlent pas de rubriques, mais d'un commun : vraies en 1954 (le commun des Souverains Pontifes
# est de 1942 ; SetupString.pl, prédicat « summorum pontificum »).
COMMUNS = {"communi summorum pontificum"}


def _choisir(path: str, secs: list, sec: str) -> list[str] | None:
    """La section que lit 1954 : une variante dont la condition est vraie passe devant ; une condition inconnue échoue."""
    pris = None
    for nom, cond, lignes in secs:
        if nom != sec:
            continue
        c = " ".join(cond.lower().split())
        if c and c not in COMMUNS and not re.match(r"(?:(?:sed|si|vero|deinde)\s+)?rubric", c):
            raise ValueError(f"{path} [{sec}] : condition non lue « {cond} »")
        if (pris is None and not c) or c in COMMUNS or (c and do.cond_true(cond)):
            pris = lignes
    return None if pris is None else [l for l in do.resolve_lines(pris) if l.strip()]


def section(path: str, sec: str, chemin: tuple = ()) -> tuple[list[str], tuple]:
    """La lecture de la messe et le chemin suivi pour la trouver (renvois de DO : commun, messe d'une autre fête).

    DO range les communs avec l'office (horas/Commune) ; tout autre fichier absent fait échouer, sans rien prendre ailleurs."""
    path = {"Sancti/12-25": "Sancti/12-25m3", "Tempora/Epi1-0g": "Tempora/Epi1-0"}.get(path, path)
    if (path, sec) in chemin:
        raise ValueError(f"renvoi en rond : {chemin}")
    chemin = (*chemin, (path, sec))
    f = do._file("missa", "Latin", path)
    if path.startswith("Commune/") and not f.exists():
        f = do._file("horas", "Latin", path)
    if not f.exists():
        raise ValueError(f"renvoi vers un fichier absent : {chemin}")
    head, secs = do.parse(f)
    b = _choisir(path, secs, sec)
    if b:
        r = next((l for l in b if not l.startswith("!")), "")
        if not r.startswith("@"):
            return b, chemin
        vers, _, s2 = r[1:].strip().partition(":")
        return section(vers or path, s2 or sec, chemin)
    if head.startswith("@"):
        return section(head[1:].split(":")[0], sec, chemin)
    if v := enrich._vide(path):
        return section(v, sec, chemin)
    raise ValueError(f"pas de lecture : {chemin}")


def refs(ligne: str) -> list[tuple[str, int, int, int]]:
    """« !1 Cor 9:24-27; 10:1-5 » → [(1 Co, 9, 24, 27), (1 Co, 10, 1, 5)] ; les versets contigus se fondent."""
    m = re.match(r"^!((?:\d )?[A-Za-z]+)\.? (.+?)\.?\s*$", ligne)
    if not m:
        raise ValueError(f"référence non lue : {ligne}")
    out: list[tuple[str, int, int, int]] = []
    c = 0
    for x in re.split(r"[;,]\s*", m[2].replace("13, 22", "13:22")):
        y = re.match(r"^(?:(\d+):)?(\d+)(?:-(\d+))?$", x)
        if not y:
            raise ValueError(f"référence non lue : {ligne}")
        c = int(y[1] or c)
        a, b = int(y[2]), int(y[3] or y[2])
        if out and out[-1][1] == c and out[-1][3] + 1 == a:
            out[-1] = (*out[-1][:3], b)
        else:
            out.append((LIVRES[m[1]], c, a, b))
    return out


_bible: dict[str, dict] = {}


def versets(livre: str, c: int, a: int, b: int, langue: str) -> list[str]:
    if livre not in _bible:
        _bible[livre] = json.load(open(R / "data" / "ecriture" / f"{livre.replace(' ', '').lower()}.json"))
    ch = next(x for x in _bible[livre]["chapitres"] if x["n"] == c)
    return [t for n, t in ch[langue] if a <= n <= b]


def ecrire(r: tuple[str, int, int, int]) -> str:
    l, c, a, b = r
    la = f"{l} {c}, {a}" + (f"-{b}" if b != a else "")
    return LIEUX_CRAMPON.get(la, la)


ENTREE = re.compile(r"^(?:(?:In illo tempore|In illis diebus|In diebus illis|Fratres|Carissimi|Carissime)\b[^:]*:\s*)?"
                    r"(?:(?:Dixit|Dicebat|Ait|Dicebant)\b[^:]{0,70}:\s*)?", re.I)
SORTIE = re.compile(r",? *(?:in|per) (?:Christ[ou]|Jes[u]m?)(?: Jes[u]m?| Christum)?,? Domin[ou]m? nostr[ou]m?\.\s*$|,? ait Dominus omnipotens\.\s*$", re.I)


def controle(missel: str, rs: list) -> tuple[float, bool, bool]:
    """Part du missel qui est dans le passage de la Vulgate ; ses premiers, puis ses derniers mots, sont-ils dans le
    premier, puis le dernier verset ? (Le missel ouvre par « In illo témpore », et coupe parfois un verset.)"""
    sans = "".join(c for c in unicodedata.normalize("NFD", missel) if unicodedata.category(c) != "Mn")
    m = norme(SORTIE.sub("", ENTREE.sub("", sans)))
    vs = [norme(v) for r in rs for v in versets(*r, "la")]
    tout = [w for v in vs for w in v]
    part = sum(t.size for t in difflib.SequenceMatcher(None, m, tout, autojunk=False).get_matching_blocks()) / len(m)

    def communs(x: list[str], y: list[str]) -> bool:
        return sum(w in y for w in x) >= len(x) - 2
    return part, communs(m[:6], vs[0]), communs(m[-6:], vs[-1])


def construire(relire: bool = False) -> dict:
    messes: dict[str, dict] = {}
    for f in sorted((R / "data" / "calendar").glob("*.json")):
        # le dimanche qu'une fête de France prend (Ste Thérèse, 3 octobre 2027) a les lectures de cette fête
        france = json.load(open(f.parent.with_name("calendar-france") / f.name))["jours"]
        jours = [x for j in json.load(open(f)) for x in (j, {**j, **france.get(j["date"], {})})]
        for j in jours:
            p = j["fichier_divinum_officium"]
            if j["jour"] != "dimanche" or p in messes:
                continue
            messes[p] = {}
            for cle, sec in (("epitre", "Lectio"), ("evangile", "Evangelium")):
                b, chemin = section(p, sec)
                rs = [r for l in b if re.match(r"^!\d? ?[A-Z]", l) for r in refs(l)]
                i = next(n for n, l in enumerate(b) if l.startswith("!"))
                texte = " ".join(l for l in b[i + 1:] if not l.startswith("!"))
                messes[p][cle] = [ecrire(r) for r in rs]
                if not texte:       # la Passion du dimanche des Rameaux : DO n'en donne que la référence
                    continue
                t = controle(texte, rs)
                bon = t[0] > 0.85 and t[1] and t[2]
                if relire:
                    print(f"{'  ' if bon else '??'} {p} {cle} {[ecrire(r) for r in rs]} " + f"{t[0]:.2f} {t[1]} {t[2]}")
                    if not bon:
                        print("     MISSEL", texte[:160], "…", texte[-110:])
                        print("     VULG  ", versets(*rs[0], "la")[0][:140], "…", versets(*rs[-1], "la")[-1][-110:])
                if t[0] < 0.85:
                    raise ValueError(f"{p} {cle} : le latin du missel n'est pas dans {rs}")
    return dict(sorted(messes.items()))


if __name__ == "__main__":
    m = construire("--relire" in sys.argv)
    if "--relire" not in sys.argv:
        sortie = R / "data" / "messe" / "lectures.json"
        sortie.parent.mkdir(exist_ok=True)
        sortie.write_text(json.dumps({
            "source": "Missale Romanum, état de 1954, d’après Divinum Officium",
            "messes": m}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(len(m), "messes")
