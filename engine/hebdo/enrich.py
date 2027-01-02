"""Introït (incipit), notice du Martyrologe et entrées du martyrologe du jour (données DO)."""
from __future__ import annotations

import datetime as dt
import re
import unicodedata

from . import do, liturgy

MOIS = {'janvier': 1, 'février': 2, 'mars': 3, 'avril': 4, 'mai': 5, 'juin': 6, 'juillet': 7, 'août': 8,
        'septembre': 9, 'octobre': 10, 'novembre': 11, 'décembre': 12}


def _vide(path: str) -> str | None:
    # un office tiré d'une autre fête (« ex Sancti/01-06 » au rang) en a la messe : le 11 janvier, dans l'octave de l'Épiphanie,
    # [Rule] ne renvoie au commun des papes que pour la mémoire de S. Hygin
    for l in do.missa("Latin", path, "Rank") or []:
        if m := re.search(r";;ex ((?:Sancti|Tempora)/[\w-]+)", l):
            return m.group(1)
    for sec in ("Rule", "Rank"):
        for l in do.missa("Latin", path, sec) or []:
            m = re.search(r"\b(?:vide|ex)\s+([A-Za-z0-9/\-]+)", l)
            if m:
                # DO écrit parfois « ex sancti/06-24 » : sans la majuscule, le fichier n'est trouvé que sur un disque qui
                # ignore la casse (4e jour dans l'octave de S. Jean-Baptiste)
                t = re.sub(r"^(sancti|tempora|commune)/", lambda x: x.group(0).capitalize(), m.group(1))
                return t if "/" in t else "Commune/" + t
    return None


def introit_lines(path: str, lang: str = "Latin", depth: int = 0, ecrit: list[str] | None = None) -> list[str] | None:
    """Introït de ce fichier ; « ecrit » reçoit le fichier où son texte se trouve vraiment."""
    if path == "Sancti/12-25":
        path = "Sancti/12-25m3"
    if path == "Sancti/10-31v":          # vigile de la Toussaint anticipée
        path = "Sancti/10-31"
    b = do.missa(lang, path, "Introitus", ecrit=ecrit)
    if not b and path.startswith("Commune/"):
        # variantes de nommage DO : « C2-1b » → « C2b-1 » → « C2-1 »
        for alt in (re.sub(r"(C\d+)-(\d)([a-z])$", r"\1\3-\2", path), re.sub(r"[a-z]$", "", path)):
            if alt != path:
                b = do.missa(lang, alt, "Introitus", ecrit=ecrit)
                if b:
                    break
    if not b:
        v = _vide(path)
        if v and depth < 3 and v != path:
            return introit_lines(v, lang, depth + 1, ecrit)
        return None
    return b


def incipit(path: str) -> str | None:
    return debut_antienne(corrige_introit(introit_lines(path) or []))


def debut_antienne(lignes: list[str]) -> str | None:
    for l in lignes:
        if l.startswith("v. "):
            parts = re.split(r"[:,;.!?]", l[3:])
            t = parts[0].strip()
            if len(t.split()) < 2 and len(parts) > 1:      # « Salve, sancta Parens »
                t = t + ", " + parts[1].strip()
            w = t.split()
            return " ".join(w[:5]) + ("…" if len(w) > 5 else "")
    return None


def sans_introit(path: str) -> bool:
    """Jours dont la fonction n'a pas d'Introït : Vendredi saint et Samedi saint. DO donne leur texte entier d'un seul
    tenant (« Full text » dans [Rule]). Une férie ordinaire sans messe propre, elle, reprend l'Introït du dimanche."""
    return "Full text" in (do.missa("Latin", path, "Rule") or [])


SAMEDI_BVM = "Office de la Sainte Vierge"

# Introït de la messe de la Sainte Vierge le samedi, qui change avec le temps : Missale Romanum, Ratisbonne, Pustet, 1939,
# p. [49]-[54] (messes II à V) ; mêmes temps au Graduel vatican de 1908, p. [84]-[88]. Le latin est lu dans DO.
# L'office du samedi ne se fait pas pendant l'Avent : la messe I (« Rorate ») n'est pas ici.
# Français : dom Guéranger, L'Année liturgique (Oudin), t. XIV, p. 194 (Salve) ; t. V, p. 602-603 (Vultum). Au t. V les deux
# lettrines voisines sont interverties (« Tultum… », « Vous les puissants ») ; la reprise porte bien « Tous les puissants ».
INTROITS_SAMEDI_FR = {
    "Commune/C10": ("!Sedulius",
                    "v. Salut, Mère sainte, ô vous dont l’enfantement a mis au monde le Roi qui gouverne le ciel et la terre "
                    "dans les siècles des siècles.",
                    "!Ps 44:2",
                    "Mon cœur a proféré une parole excellente ; c’est au Roi que je dédie mes chants."),
    "Commune/C10b": ("!Ps 44:13; 44:15-16",
                     "v. Tous les puissants de la terre imploreront votre regard. A votre suite viendront des chœurs de "
                     "vierges, vos compagnes ; elles seront présentées au Roi dans la joie et l’allégresse.",
                     "!Ps 44:2",
                     "Mon cœur éclate en un cantique excellent ; c’est à la gloire du Roi que je consacre mon œuvre."),
}

# Coquilles de DO dans l'Introït. « fasssent » : français du « Rorate », déjà corrigé dans le livret imprimé
# (engine/legacy/gen.py). Les autres sont relues sur le Missale Romanum de 1939 (Ratisbonne, Pustet) : 8 mai, p. 584 ;
# Sainte Famille, p. 46 ; S. Boniface (5 juin), p. 607 ; Notre-Dame du Mont-Carmel (16 juillet), p. 663 ; et, dans le
# verset du psaume, dimanche de la Passion, p. 137 ; 2e dimanche après la Pentecôte, p. 400 ; les sept Frères martyrs
# (10 juillet), p. 657 ; S. Camille (18 juillet), p. 665 ; 14e dimanche après la Pentecôte, p. 420 (un « V. » de trop).
# Les trois dernières : le début du verset, collé à sa référence, ne se lisait pas (2 juin : même Introït, 22 juin du
# Missel de 1939).
COQUILLES_INTROIT = {
    "fasssent": "fassent",
    "qui tácitis verbum": "qui fácitis verbum",
    "Quand j'aura fait": "Quand j'aurai fait",
    "ô Très-Haut..": "ô Très-Haut.",
    "Exsúltet gáudio pater Justi": "Exsúltat gáudio pater Justi",
    "ultra vos fletus": "ultra vox fletus",
    "Gaudeamus omnes in Domino diem festum celebrantes sub honore beatae Mariæ Virginis: de cujus assumptione gaudent, "
    "angeli, et collaudant Filium Dei.":
    "Gaudeámus omnes in Dómino, diem festum celebrántes sub honóre beátæ Maríæ Vírginis: de cujus solemnitáte gaudent "
    "Angeli et colláudant Fílium Dei.",
    "ipsa me de duxérunt": "ipsa me deduxérunt",
    "Díligam te. Dómine, virtus": "Díligam te, Dómine, virtus",
    "ex hoc nunc, ei usque": "ex hoc nunc, et usque",
    "in dic mala": "in die mala",
    "V. Quam dilécta tabernácula": "Quam dilécta tabernácula",
    "!Ps 33:2 Benedícam Dóminum\nin omni": "!Ps 33:2\nBenedícam Dóminum in omni",
    "!Ps 33:2 Je bénirai": "!Ps 33:2\nJe bénirai",
    "!Ps 66:2. Que Dieu": "!Ps 66:2.\nQue Dieu",
    "nomen est in ætérnum\n": "nomen est in ætérnum.\n",      # point final imprimé, Missel de 1939, p. 48
}


# Autres noms des livres de l'Écriture dans DO, d'une langue ou d'un fichier à l'autre.
LIVRES = {"gn": "gen", "act": "acta", "acts": "acta", "esd": "esdr", "joannes": "joann", "isa": "is"}


def passage(lignes: list[str] | None) -> tuple[str, str] | None:
    """Livre et chapitre (ou psaume) de la première référence : assez pour savoir si deux langues disent le même Introït.
    Le verset n'est pas comparé : DO l'écrit parfois mal dans une des deux langues, sur un même texte."""
    for l in lignes or []:
        if m := re.match(r"!\s*(\d(?= ?[A-Z]))? ?([A-Za-z]+)\.? *(\d+)", l):
            livre = m[2].lower()
            return (m[1] or "") + LIVRES.get(livre, livre), m[3]
    return None


def messe_du_samedi(d: dt.date) -> str:
    """Fichier DO de la messe de la Sainte Vierge le samedi : « Vultum tuum » de Noël à la Purification, sinon « Salve »."""
    return "Commune/C10b" if (d.month, d.day) >= (12, 25) or (d.month, d.day) < (2, 2) else "Commune/C10"


def introit_du_samedi(d: dt.date, tempora: str | None) -> dict:
    path = messe_du_samedi(d)
    # « (Allelúja, allelúja.) » : temps pascal seulement, et « Vultum tuum » ne se dit pas alors le samedi
    la = [l.replace(" (Allelúja, allelúja.)", "") for l in introit_lines(path)]
    ref, antienne, ref_ps, psaume = INTROITS_SAMEDI_FR[path]
    fr = [ref, antienne, ref_ps, psaume, "&Gloria", antienne]
    if tempora and tempora.startswith("Pasc"):          # Missel de 1939, p. [52] : « sæculórum, allelúja, allelúja » ;
        # Guéranger ne les imprime pas : le français reste tel quel
        la = [re.sub(r"\.$", ", allelúja, allelúja.", l) if l.startswith("v. ") else l for l in la]
    return {"la": la, "fr": fr}


def messe_du_jour(path: str, d: dt.date) -> str:
    """Fichier DO de la messe qui se dit vraiment, quand ce n'est pas celui de l'office (Missale Romanum, 1939) :
    - dimanches après l'Épiphanie repris après la Pentecôte, et leurs féries : chants du 23e dimanche, « Dicit Dóminus » (p. 446) ;
    - dimanche dans l'octave de l'Épiphanie, cédé à la Sainte Famille : remis au jour suivant de l'octave s'il tombe du 7 au
      11 janvier, au 19 s'il tombe le 13 (p. 48) ;
    - férie entre la Trinité et la Fête-Dieu : 1er dimanche après la Pentecôte, non la Trinité (Graduel de 1908, p. 290)."""
    if (m := re.match(r"Tempora/Epi([3-6]-\d)$", path or "")) and d.month > 6:
        return "Tempora/PentEpi" + m[1]
    if re.match(r"Tempora/Pent01-[1-3]$", path or ""):
        return "Tempora/Pent01-0a"
    if d.month == 1 and d.day > 6:
        s1 = liturgy.epiphany_sunday1(d.year)
        remis = s1 + dt.timedelta(1) if 7 <= s1.day <= 11 else dt.date(d.year, 1, 19) if s1.day == 13 else None
        if d == remis:
            return "Tempora/Epi1-0a"
    return path


def office_incipit(office_name: str, path: str, d: dt.date) -> str | None:
    if (messe := messe_du_jour(path, d)) != path:
        return incipit(messe)
    if office_name.startswith(SAMEDI_BVM):
        path = messe_du_samedi(d)
        return "Salve, sancta Parens" if path == "Commune/C10" else incipit(path)
    if path and sans_introit(path):
        return None
    inc = incipit(path) if path else None
    if not inc and path and path.startswith("Tempora/"):
        inc = incipit(path.rsplit("-", 1)[0] + "-0")
    return inc


def corrige_introit(lignes: list[str]) -> list[str]:
    texte = "\n".join(lignes) + "\n"
    for faux, juste in COQUILLES_INTROIT.items():
        texte = texte.replace(faux, juste)
    return texte[:-1].split("\n")


def office_introit(office_name: str, path: str, d: dt.date, tempora: str | None) -> dict | None:
    """Introït complet (latin, et français s'il existe), lignes brutes de DO :
    « !Ps 24:1 » = référence, « v. … » = antienne, « &Gloria » = Gloria Patri."""
    if (messe := messe_du_jour(path, d)) != path:
        path = messe
    elif office_name.startswith(SAMEDI_BVM):
        return introit_du_samedi(d, tempora)
    if not path or sans_introit(path):
        return None
    def lire(lang, ecrit=None):
        b = introit_lines(path, lang, ecrit=ecrit)
        if not b and path.startswith("Tempora/"):
            b = introit_lines(path.rsplit("-", 1)[0] + "-0", lang, ecrit=ecrit)
        return b
    ecrit: list[str] = []
    la, fr = lire("Latin", ecrit), lire("Francais")
    if not la:
        return None
    # le fichier français renvoie parfois à une autre messe que le latin : on prend alors le français du fichier où le latin
    # est écrit, sinon rien (docs/audits/INTROITS_DEUX_LANGUES_2027-01-01.md)
    if passage(fr) != passage(la):
        fr = do.missa("Francais", ecrit[-1], "Introitus")
    return {"la": corrige_introit(la), "fr": corrige_introit(fr) if fr else None}


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def keyname(fr: str) -> str | None:
    m = re.match(r"^(?:S\.|Ste|Ss\.|Stes)\s+([^,]+)", fr)
    if not m:
        return None
    n = re.split(r"\s+(?:et|de|d’|Ier|II|VII|le|la)\b", m.group(1))[0]
    return n.strip()


def notice(md: str, fr: str, depth: int = 0) -> str | None:
    kn = keyname(fr)
    if not kn or depth > 1:
        return None
    kk = norm(kn)
    for k, t in do.martyrology(md):
        if kk in norm(t):
            m = re.search(r"dont il est fait mention le [^()]*\((\d+)\s+(\w+)\)", t)
            if m and depth == 0 and m.group(2) in MOIS:
                r = notice(f"{MOIS[m.group(2)]:02d}-{int(m.group(1)):02d}", fr, 1)
                if r:
                    return r
            return t
    return None


STOP = set('bienheureuse vierge marie notre seigneur jesus christ octave saints saint sainte fete commemoraison '
           'apotre apotres confesseur martyr eveque docteur eglise pape apparition les des de la du le et'.split())


def kw(fr: str) -> list[str]:
    w = re.findall(r"[\w’-]+", norm(fr).replace("-", " "))
    return [x for x in w if len(x) > 3 and x not in STOP]


def notice2(md: str, fr: str) -> str | None:
    r = notice(md, fr.replace("-", " "))
    if r:
        return r
    ks = kw(fr)
    if not ks:
        return None
    for k, t in do.martyrology(md):
        nt = norm(t).replace("-", " ")
        if all(x in nt for x in ks):
            return t
    return None


def short(t: str, lim: int = 230) -> str:
    if len(t) <= lim:
        return t
    out = ""
    for s in re.split(r"(?<=[.;])\s+", t):
        if len(out) + len(s) > lim and out:
            break
        out += (" " if out else "") + s
    if len(out) > lim + 80:
        out = out[:lim].rsplit(" ", 1)[0]
    return out + (" […]" if out != t else "")


GRANDS = ("1re cl.", "2e cl.", "dbl maj.")


def notice_for(md: str, office_name: str, rank: str, isfeast: bool) -> str | None:
    """Notice abrégée (calendrier papier) pour les fêtes de 1re et 2e classe et les doubles majeurs."""
    if not isfeast or rank not in GRANDS:
        return None
    if office_name.startswith("Octave") or "jour dans" in office_name:
        return None
    name = office_name.replace("Toussaint", "tous les Saints")
    t = notice2(md, name)
    if not t or t.startswith("Le lendemain"):
        return None
    return short(t, 210)


def martyrology_entries(annee: int, md: str) -> list[dict]:
    return [{"cle": k, "texte": fr, "texte_la": la} for k, fr, la in do.martyrologe_1954(annee, md)]
