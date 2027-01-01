"""Partitions de chant grégorien : data/chant/chant.json (lu par app/src/lib/chant.ts).

    python3 engine/chant/construire.py

Entrées, versionnées ici :
- gregobase.json : pièces prises à GregoBase (licence CC0), notation GABC telle quelle, avec transcripteur et adresse ;
- releve.json : relecture de chaque pièce sur les pages d'un livre imprimé avant 1955 : livre, page, corrections
  (le livre fait foi), et les pièces absentes de ces livres ;
- choix.json : texte de l'Introït dans l'app (antienne, verset) → pièce, et sa page quand le livre la redonne ailleurs.
Le script n'écrit ni note ni parole : il applique le relevé et compare les paroles chantées à celles du Missel de l'app.
"""
import difflib
import glob
import json
import re
import sys
import unicodedata
from pathlib import Path

ICI = Path(__file__).parent
RACINE = ICI.parent.parent
SORTIE = RACINE / "data" / "chant" / "chant.json"
# graphies qui ne sont pas des différences de texte (v/u, j/i, æ/œ/e, doubles consonnes des éditions)
GRAPHIES = (("sollemn", "solemn"), ("umquam", "unquam"), ("bracch", "brach"), ("intelleg", "intellig"), ("millia", "milia"), ("repp", "rep"))


def norme(mot: str) -> str:
    s = mot.lower().replace("æ", "ae").replace("œ", "oe").replace("ǽ", "ae")
    s = "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c))
    s = re.sub(r"[^a-z]", "", s)
    for a, b in GRAPHIES:
        s = s.replace(a, b)
    return s.replace("j", "i").replace("v", "u").replace("ae", "e").replace("oe", "e").replace("y", "i")


def mots(s: str) -> list[str]:
    """Mots tels qu'imprimés, sans la ponctuation qui les entoure."""
    out = [re.sub(r"^[^\w]+|[^\w]+$", "", m) for m in s.replace("*", " ").replace("†", " ").split()]
    return [m for m in out if norme(m)]


def paroles(gabc: str) -> str:
    """Paroles chantées d'un fragment GABC (sans les notes, ni les mentions en italique « Ps. », « T. P. »)."""
    t = re.sub(r"<sp>'?ae</sp>", "æ", re.sub(r"<sp>'?oe</sp>", "œ", gabc))
    t = re.sub(r"<(i|sp|v|alt)>.*?</\1>", "", t, flags=re.S)
    t = re.sub(r"<[^>]*>|\([^)]*\)|[{}]", "", t)
    return re.sub(r"\s+", " ", t).strip()


def ecarts(missel: str, chant: str) -> list[list[str]]:
    a, b = mots(missel), mots(chant)
    # « cantábo » et « can tábo » : même texte, autrement coupé
    if "".join(map(norme, a)) == "".join(map(norme, b)):
        return []
    sm = difflib.SequenceMatcher(None, [norme(x) for x in a], [norme(x) for x in b], autojunk=False)
    out = []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal" or "".join(map(norme, a[i1:i2])) == "".join(map(norme, b[j1:j2])):
            continue
        if op != "replace":  # un mot de plus ou de moins : avec son voisin, pour qu'on le retrouve
            d = 1 if i1 and j1 else 0
            i1, j1 = i1 - d, j1 - d
            if not d:
                i2, j2 = i2 + 1, j2 + 1
        colle = "".join(map(norme, a))
        while colle.count("".join(map(norme, a[i1:i2]))) > 1 and i2 < len(a) and j2 < len(b):
            i2, j2 = i2 + 1, j2 + 1  # un mot qui revient plus loin : avec le suivant, pour dire lequel
        while colle.count("".join(map(norme, a[i1:i2]))) > 1 and i2 == len(a) and i1 and j1:
            i1, j1 = i1 - 1, j1 - 1  # à la fin du texte : avec le précédent
        out.append([" ".join(a[i1:i2]), " ".join(b[j1:j2])])
    return out


def decouper(gabc: str) -> dict:
    """Antienne, alléluia du temps pascal (à part), puis psaume et Gloria."""
    seg = re.split(r"(\(::\))", gabc)
    seg = ["".join(seg[i:i + 2]).strip() for i in range(0, len(seg), 2) if "".join(seg[i:i + 2]).strip()]
    tp = len(seg) > 1 and set(map(norme, mots(paroles(seg[1])))) == {"alleluia"}
    return {"antienne": seg[0], "tp": seg[1] if tp else None, "suite": " ".join(seg[2 if tp else 1:])}


def verset(d: dict) -> str:
    return paroles(d["suite"].split("(::)")[0])


def corrige(gabc: str, edits: list[dict], ref: str) -> str:
    for e in edits:
        if gabc.count(e["ancien"]) != 1:
            sys.exit(f"{ref} : « {e['ancien']} » trouvé {gabc.count(e['ancien'])} fois")
        gabc = gabc.replace(e["ancien"], e["nouveau"])
    return gabc


def sans_signes(gabc: str) -> str:
    """Les notes seules : sans point, épisème ni ictus (droits du livre incertains : SOURCES_UTILISEES.md)."""
    return re.sub(r"\([^)]*\)", lambda m: re.sub(r"_\[[^]]*\]|[._']", "", m[0]), gabc)


def sans_parentheses(s: str) -> str:
    return re.sub(r"\([^)]*\)", "", s)


def main() -> None:
    brut = json.loads((ICI / "gregobase.json").read_text())["pieces"]
    releve = json.loads((ICI / "releve.json").read_text())
    choix = json.loads((ICI / "choix.json").read_text())
    pieces, parts = {}, {}
    for cle, r in releve["pieces"].items():
        b = brut[cle]
        g = re.sub(r"</?(nlba|eu|clear)/?>", "", r.get("gabc") or corrige(b["gabc"], r.get("edits", []), cle))
        # l'astérisque de l'intonation, hors des paroles : l'outil de dessin le met en rouge
        g = re.sub(r"\((,|)\)\s*\* ?(?=\w)", r"*(\1) ", g)
        g = re.sub(r"\)\s*\* ?(?=\w)", ") *() ", g)
        g = re.sub(r"\s+", " ", g.replace("(z)", "")).strip()
        if r.get("signes") is False:
            g = sans_signes(g)
        d = decouper(g) if r["genre"] == "introit" else {"antienne": g, "tp": None, "suite": ""}
        parts[cle] = d
        pieces[cle] = {"incipit": " ".join(mots(paroles(d["antienne"]))[:4]), "mode": b["mode"], "livre": r["livre"], "page": r["page"],
                       **({"ajout": r["ajout"]} if r.get("ajout") else {}), **({"signes": False} if r.get("signes") is False else {}), "gabc": d["antienne"],
                       **({"tp": d["tp"]} if d["tp"] else {}), **({"suite": d["suite"]} if d["suite"] else {})}
    introits = {}
    for c in choix["introits"]:
        d = parts[c["piece"]]
        alle = lambda s: [m for m in mots(s) if norme(m) == "alleluia"]
        missel, chant = sans_parentheses(c["antienne"]), paroles(d["antienne"])
        if "(" in c["antienne"] and alle(chant):  # l'alléluia entre parenthèses au Missel est chanté ici
            missel = c["antienne"]
        elif d["tp"] and len(alle(missel)) > len(alle(chant)):  # texte propre au temps pascal : l'alléluia à part se chante
            chant += " " + paroles(d["tp"])
        ecart = ecarts(missel, chant)
        ecart += ecarts(c["verset"], verset(d))
        introits[c["antienne"] + "|" + c["verset"]] = {"piece": c["piece"], **({"page": c["page"]} if c.get("page") else {}), **({"ecart": ecart} if ecart else {})}
    SORTIE.parent.mkdir(exist_ok=True)
    SORTIE.write_text(json.dumps({"note": "engine/chant/construire.py ; sources : SOURCES_UTILISEES.md, « Chant grégorien ».",
                                  "livres": releve["livres"], "pieces": pieces, "introits": introits,
                                  "antiennes": choix["antiennes"]}, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(pieces)} pièces, {len(introits)} introïts, {sum('ecart' in i for i in introits.values())} avec écart")


if __name__ == "__main__":
    main()
