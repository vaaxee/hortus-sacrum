#!/usr/bin/env python3
"""Chaîne de production PDF de l'étude « Le mystère de la Sainte Trinité devant ses objections ».

Étapes :
  1. concatène dans l'ordre : page de titre, table des matières, ch0 … ch10, appareil
     (bibliographie, répertoires…), puis annexes (annexe_*.md) ;
  2. remplace chaque ligne `[[SCHEMA:nom]]` par une figure numérotée (SVG de ../schemas/,
     inséré dans la page) avec légende ; une balise `[[SCHEMA:nom]]` au fil du texte devient
     un renvoi « figure n » ;
  3. supprime les commentaires HTML (`<!-- BIBLIO: … -->` etc.) ;
  4. convertit en HTML avec pandoc (gabarit template.html, feuille style.css) ;
  5. imprime en PDF A4 avec Chromium/Playwright (print.cjs) :
       --mode paged  (défaut) : paged.js, notes en bas de page, titres courants, folios,
                                numéros de page dans la table des matières ;
       --mode simple          : impression Chromium directe, notes en fin de chapitre,
                                folio par displayHeaderFooter ;
  6. affiche le compte de pages (corps ch0-ch10 hors annexes, appareil, annexes) et de mots.

Les fichiers des chapitres ne sont jamais modifiés : tout se fait sur des copies en mémoire.

Usage :
  python3 build.py [--mode paged|simple] [--parties DIR] [--out FICHIER.pdf] [--html-only]
                   [--schemas]   (régénère d'abord les SVG avec schemas.py)
"""
import argparse
import glob
import html
import json
import os
import re
import subprocess
import sys

import index_build as IX

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = os.path.dirname(HERE)                       # …/reports/Étude Trinité
OUTDIR = os.path.join(HERE, "out")

TITRE = "Le mystère de la Sainte Trinité devant ses objections"

LEGENDES = {
    "processions": "Deux processions, quatre relations réelles, trois personnes, une seule essence.",
    "distinctions": "Typologie des distinctions et place assignée par les écoles à la distinction "
                    "entre l’essence et les relations.",
    "axiome": "L’axiome d’identité comparée (<i>quae sunt eadem uni tertio, sunt eadem inter se</i>) : "
              "les quatre positions documentées et leurs tenants.",
    "triangle": "Le triangle « est / n’est pas » (<i>Scutum fidei</i>), figure didactique.",
    "perfection": "Les positions sur la perfection relative des personnes divines.",
    "auriol": "L’instance d’Auriol : la voie scotiste et les réponses thomistes.",
    "objections": "Matrice des douze familles d’objections : adversaires, réponse, verdict.",
    "ecoles": "Frise des auteurs et des écoles.",
    "aseite": "L’argument d’aséité et la distinction de l’essence et de la personne.",
    "regles_exegetiques": "Les quatre règles de lecture des textes de subordination.",
    "gdl_ternaire": "La structure ternaire de l’étant créé selon Guérard des Lauriers (schéma I de "
                    "« La struttura ternaria dell’ente creato », <i>Renovatio</i> 9, 1974, p. 455, "
                    "et pp. 470-474) : vestige, non image adéquate ; l’application à la Trinité n’est "
                    "pas faite par l’auteur dans les textes lus.",
    "gdl_sacrifice": "Le sacrifice offert à la Trinité selon Guérard des Lauriers (« L’Immaculée-Conception, "
                     "clé des privilèges de Marie », <i>Revue thomiste</i> 55, 1955 ; <i>Breve esame critico</i>, "
                     "1969 ; « Marie est co-Rédemptrice », 1974).",
    "formalisation_structure": "Planche I. Formalisation de la thèse : des articles de foi (Tolède XI, "
                               "Latran IV, Florence) au nombre des Personnes, des relations et des notions ; "
                               "matrice de l’identité et de la distinction. Notation de l’étude.",
    "formalisation_logique": "Planche II. Formalisation de la thèse : l’axiome d’identité comparée en forme, "
                             "les prémisses rationnelles des objections, le statut de la défense et l’échelle "
                             "des verdicts. Notation de l’étude.",
}
NOMS_LIBRES = {  # libellé de renvoi lorsque le schéma n'a pas (encore) de figure numérotée
    "distinctions": "le schéma des distinctions",
    "axiome": "le schéma de l’axiome",
    "objections": "la matrice des objections",
}

NBSP, NNBSP = "\u00a0", "\u202f"


# ------------------------------------------------------------------ fichiers
def lister(parties):
    fichiers = sorted(glob.glob(os.path.join(parties, "*.md")))
    base = {os.path.basename(f): f for f in fichiers}
    corps, annexes, appareil = [], [], []
    for n in range(0, 20):
        cand = [f for b, f in base.items() if re.match(rf"ch{n}(\D.*)?\.md$", b)]
        corps += sorted(cand)
    for b, f in base.items():
        if b.startswith("annexe"):
            annexes.append(f)
        elif not re.match(r"ch\d", b) and not b.startswith(("titre", "_", "README")):
            appareil.append(f)

    def cle_annexe(f):
        m = re.search(r"(\d+)", os.path.basename(f))
        return (int(m.group(1)) if m else 99, os.path.basename(f))

    def cle_appareil(f):
        b = os.path.basename(f).lower()
        for i, k in enumerate(("biblio", "ligne", "repert", "répert", "obtenir", "index")):
            if k in b:
                return (i, b)
        return (9, b)

    return corps, sorted(appareil, key=cle_appareil), sorted(annexes, key=cle_annexe)


# ------------------------------------------------------------------ prétraitement
def charger_svg(nom, k):
    p = os.path.join(ROOT, "schemas", nom + ".svg")
    if not os.path.exists(p):
        return None
    s = open(p, encoding="utf-8").read()
    s = re.sub(r'<style class="fonts-standalone">.*?</style>', "", s, flags=re.S)
    s = re.sub(r"<\?xml[^>]*\?>", "", s)
    # ids uniques par occurrence (un même schéma peut figurer deux fois)
    s = s.replace(f'id="{nom}-', f'id="{nom}{k}-').replace(f"url(#{nom}-", f"url(#{nom}{k}-")
    s = s.replace(f'aria-labelledby="{nom}-t {nom}-d"', f'aria-labelledby="{nom}{k}-t {nom}{k}-d"')
    # largeur fluide : la hauteur suit le viewBox
    s = re.sub(r'(<svg[^>]*?) width="\d+" height="\d+"', r"\1", s, count=1)
    return s


class Figures:
    def __init__(self):
        self.n = 0
        self.premiere = {}   # nom -> numéro de la première figure
        self.liste = []

    def numeroter(self, textes):
        """Premier passage : numéros des balises seules sur une ligne, dans l'ordre du document."""
        for t in textes:
            for m in re.finditer(r"^[ \t]*\[\[SCHEMA:([^\]\s]+)\]\][ \t]*$", t, flags=re.M):
                nom = m.group(1)
                self.n += 1
                self.liste.append((self.n, nom))
                self.premiere.setdefault(nom, self.n)
        self._compteur = iter(self.liste)

    def figure(self, m):
        n, nom = next(self._compteur)
        svg = charger_svg(nom, n)
        leg = LEGENDES.get(nom, html.escape(nom.replace("_", " ")))
        if svg is None:
            corps = f'<div class="svgwrap">Schéma « {html.escape(nom)} » à dessiner (voir schemas/demandes.md).</div>'
            cls = "schema manquant"
        else:
            corps = f'<div class="svgwrap">{svg}</div>'
            cls = "schema"
        return ("\n```{=html}\n"
                f'<figure class="{cls}" id="fig-{n}">{corps}'
                f'<figcaption><span class="fignum">Figure {n}.</span> {leg}</figcaption></figure>\n'
                "```\n")

    def renvoi(self, m):
        nom = m.group(1)
        if nom in self.premiere:
            n = self.premiere[nom]
            return f"[figure {n}](#fig-{n})"
        return NOMS_LIBRES.get(nom, f"le schéma « {nom.replace('_', ' ')} »")


def pretraiter(texte, stem, figs):
    texte = texte.replace("\r\n", "\n")
    texte = re.sub(r"<!--.*?-->", "", texte, flags=re.S)                  # commentaires masqués
    texte = re.sub(r"^[ \t]*\[\[SCHEMA:([^\]\s]+)\]\][ \t]*$", figs.figure, texte, flags=re.M)
    texte = re.sub(r"\[\[SCHEMA:([^\]\s]+)\]\]", figs.renvoi, texte)      # renvois au fil du texte
    texte = re.sub(r"\[\^([^\]\s]+)\]", lambda m: f"[^{stem}-{m.group(1)}]", texte)  # notes : ids uniques
    # repère de partie (comptes de pages par fichier) : juste après le premier titre de niveau 1
    texte = re.sub(r"^(#[ \t][^\n]*\n)", lambda m: m.group(1) + "\n```{=html}\n"
                   f'<div class="repere-partie" id="partie-{stem}"></div>\n```\n', texte, count=1, flags=re.M)
    if not texte.endswith("\n"):
        texte += "\n"
    return texte


# ------------------------------------------------------------------ texte original en couleur
_FRW = set("le la les des du une dans pour sur au aux ce cette elle nous pas qui il est et que".split())
_OTH = set(("quod ad cum sed enim ergo autem ut sicut quia vel nec ab ex per sunt etiam igitur "
            "non in est et esse quae qui hoc eius sive tamen nisi neque "
            "the of and is that della che è degli il el los las del una "
            "der die das und ist nicht ein eine zu den dem von").split())


def _est_original(html_frag):
    """Vrai si le fragment n'est pas en français (latin, grec, allemand, anglais, italien, espagnol)."""
    t = re.sub(r"<[^>]+>", " ", html_frag)
    if re.search(r"[\u0370-\u03ff\u1f00-\u1fff]{3,}", t):
        return True
    w = re.findall(r"[a-zàâäéèêëîïôöûüçòß]+", t.lower().replace("'", " ").replace("’", " "))
    if len(w) < 1:
        return False
    fr = sum(x in _FRW for x in w) - 0.5 * sum(x in ("et", "est", "il", "que") for x in w)
    oth = sum(x in _OTH for x in w) - 0.5 * sum(x in ("et", "est", "il", "in", "non") for x in w)
    if re.search(r"[éèêàùç]", t) and fr >= oth:
        return False
    return oth > fr


def marquer_originaux(h):
    """Met en couleur le texte original (non français) des citations, sans toucher au texte :
    paragraphes de blocs de citation, et « original » des couples « original » (« traduction »)."""
    def bloc(m):
        def par(pm):
            attrs, corps = pm.group(1), pm.group(2)
            nu = re.sub(r"<[^>]+>", "", corps).strip()
            if nu.startswith("—") or not _est_original(corps):
                return pm.group(0)
            return f'<p class="orig"{attrs}>{corps}</p>'
        return re.sub(r"<p([^>]*)>(.*?)</p>", par, m.group(0), flags=re.S)
    h = re.sub(r"<blockquote>.*?</blockquote>", bloc, h, flags=re.S)

    def couple(m):
        orig = m.group(1)
        if _est_original(orig) or not _est_original(m.group(3)):
            if _est_original(orig):
                return f'«<span class="orig">{orig}</span>»{m.group(2)}(«'
        return m.group(0)
    h = re.sub(r"«((?:(?!«|»|</?p\b).){1,1500}?)»([ \u00a0]?)\(«(?=((?:(?!»).){1,1500})»)", couple, h, flags=re.S)
    return h


# ------------------------------------------------------------------ post-traitement HTML
def typo_fr(h):
    """Espaces fines insécables et apostrophes, sur les seuls nœuds texte (hors svg, script, style)."""
    out, pos = [], 0
    proteges = re.compile(r"<(svg|script|style|code|pre)\b.*?</\1>", re.S)
    for m in proteges.finditer(h):
        out.append(_typo_seg(h[pos:m.start()]))
        out.append(m.group(0))
        pos = m.end()
    out.append(_typo_seg(h[pos:]))
    return "".join(out)


def _typo_seg(seg):
    parts = re.split(r"(<[^>]+>)", seg)
    for i in range(0, len(parts), 2):
        t = parts[i]
        if not t:
            continue
        t = t.replace("'", "’")
        t = re.sub(r"«[ \u00a0]?", "«" + NBSP, t)
        t = re.sub(r"[ \u00a0]?»", NBSP + "»", t)
        t = re.sub(r"[ \u00a0]([;:!?])", NNBSP + r"\1", t)
        t = re.sub(r"(\b(?:n|nn|q|a|c|d|p|pp|t|l|art|disp|th|diss|cap|sect|ch|fol|col|éd|vol))\. (?=[\dIVXLC])",
                   r"\1." + NBSP, t)
        t = re.sub(r"(\d), (\d)", r"\1," + NBSP + r"\2", t)
        t = re.sub(r"§ ", "§" + NBSP, t)
        t = re.sub(r" — ", NBSP + "— ", t)
        parts[i] = t
    return "".join(parts)


def placer_reperes(h):
    """Loge les repères de comptage dans les sections voisines, pour qu'un repère
    isolé entre deux sauts de page ne crée pas de page blanche (paged.js)."""
    # repère de fin : à la fin de la section précédente
    h = re.sub(r'(</section>)(\s*)(<div class="repere" id="fin-corps"></div>)', r'\3\1\2', h)
    # repères de début : juste après le titre de la section suivante
    # (pandoc peut avoir laissé le repère dans la section précédente : les fermetures
    # de section qui le suivent sont remontées avant lui)
    def apres_titre(m):
        return m.group(2) + "\n" + m.group(3) + m.group(1)
    h = re.sub(r'(<div class="repere" id="debut-[a-z]+"></div>)((?:\s*</section>)*)\s*'
               r'(<section[^>]*>\s*<h1[^>]*>.*?</h1>)',
               apres_titre, h, flags=re.S)
    return h


def notes_en_bas_de_page(h):
    """Déplace le contenu des notes pandoc à l'appel (pour float: footnote de paged.js)."""
    notes = {}
    sec = re.search(r"<(section|aside)[^>]*class=\"footnotes[^\"]*\"[^>]*>.*?</\1>", h, flags=re.S)
    if not sec:
        return h
    for m in re.finditer(r'<li id="(fn\d+)">(.*?)</li>', sec.group(0), flags=re.S):
        contenu = m.group(2)
        contenu = re.sub(r'<a href="#fnref\d+"[^>]*>.*?</a>', "", contenu, flags=re.S)
        contenu = contenu.strip()
        contenu = re.sub(r"^<p>", "", contenu)
        contenu = re.sub(r"</p>\s*$", "", contenu)
        contenu = re.sub(r"</p>\s*<p>", "<br>", contenu)
        contenu = contenu.replace("<p>", "").replace("</p>", "")
        contenu = re.sub(r"</?blockquote>", "", contenu)
        notes[m.group(1)] = contenu.strip()
    h = h.replace(sec.group(0), "")

    def remplace(m):
        fid = m.group(1)
        return f'<span class="footnote">{notes.get(fid, "")}</span>'
    h = re.sub(r'<a href="#(fn\d+)" class="footnote-ref"[^>]*>.*?</a>', remplace, h, flags=re.S)
    return h


def sommaire(h):
    """Entrées de la table : texte + points de conduite ; le numéro est ajouté par CSS (target-counter)."""
    def entree(m):
        return f'<a href="{m.group(1)}"{m.group(2)}><span class="toc-t">{m.group(3)}</span><span class="toc-dots"></span></a>'
    debut = h.find('<nav class="sommaire"')
    fin = h.find("</nav>", debut)
    if debut < 0:
        return h
    bloc = re.sub(r'<a href="(#[^"]+)"([^>]*)>(.*?)</a>', entree, h[debut:fin], flags=re.S)
    return h[:debut] + bloc + h[fin:]


def titres_courants(h):
    """Titre courant court (avant le premier « : » ou « — » du titre), via data-court."""
    def court(m):
        attrs, inner = m.group(1), m.group(2)
        txt = re.sub(r"<[^>]+>", "", inner)
        txt = html.unescape(txt)
        mm = re.match(r"^(Chapitre \d+|Annexe[^—:]*|[^—:]+?)\s*[—:]\s*(.*)$", txt)
        if mm and mm.group(1).startswith("Chapitre"):
            reste = re.split(r"\s*[:;,(]\s*", mm.group(2))[0]
            c = f"{mm.group(1)} — {reste}"
        else:
            c = re.split(r"\s*[:;(]\s*", txt)[0]
        if len(c) > 80:
            c = c[:78].rsplit(" ", 1)[0] + "…"
        return f'<h1{attrs} data-court="{html.escape(c, quote=True)}">{inner}</h1>'
    return re.sub(r"<h1([^>]*)>(.*?)</h1>", court, h, flags=re.S)


# ------------------------------------------------------------------ sigles, index, table de l'annexe
def _entree_toc(href, titre, sous=""):
    return (f'<li><a href="#{href}"><span class="toc-t">{titre}</span><span class="toc-dots"></span></a>{sous}</li>')


def appareils_de_consultation(h, mode, textes_corps, apparat):
    """Liste des sigles (après la table des matières), index du corps (fin de l'appareil, avant
    l'annexe) et table des pièces de l'annexe. Index et table : mode paged seulement (folios)."""
    info = {}
    d, f = h.find('id="debut-corps"'), h.find('id="fin-corps"')
    corps_html = h[d:f] if 0 <= d < f else ""
    toc_ajouts = []
    if mode == "paged":
        h, ix = IX.indexer(h, textes_corps, apparat, avertir=lambda m: print("index :", m))
        bloc = typo_fr(IX.html_index(ix))
        info["index_entrees"] = {k: len(v) for k, v in ix.entrees.items()}
        info["index_ancres"] = ix.n
        if bloc:
            # avant la page de partie de l'annexe (sinon en fin de volume)
            m = re.search(r'<section id="[^"]*" class="level1 page-partie">', h)
            k = m.start() if m else h.rfind("</body>")
            h = h[:k] + bloc + "\n" + h[k:]
            for sid, titre in (("index-des-auteurs", "Index des auteurs"), ("index-des-references", "Index des références"),
                               ("index-des-notions", "Index des notions")):
                if f'id="{sid}"' in bloc:
                    toc_ajouts.append(_entree_toc(sid, titre))
        auteurs = IX.auteurs_index(textes_corps, apparat, avertir=lambda m: None)
        h, n = IX.table_annexe(h, auteurs)
        if n:
            info["table_annexe_pieces"] = n
    sig = typo_fr(IX.html_sigles(textes_corps, apparat, corps_html))
    k = h.find("</nav>")
    if k >= 0:
        h = h[:k + 6] + "\n" + sig + h[k + 6:]
    # table des matières
    nav_d = h.find('<nav class="sommaire"')
    nav_f = h.find("</nav>", nav_d)
    if nav_d >= 0:
        nav = h[nav_d:nav_f]
        m = re.search(r'<section id="([^"]*)" class="level1 page-partie">', h)
        li = nav.rfind(f'<li><a href="#{m.group(1)}"') if m else -1
        if 'id="table-des-textes-de-lannexe"' in h and li >= 0:
            fin_a = nav.find("</a>", li) + 4
            nav = nav[:fin_a] + '\n<ul>\n' + _entree_toc("table-des-textes-de-lannexe",
                                                         "Table des textes de l’annexe") + "\n</ul>" + nav[fin_a:]
        if toc_ajouts:
            if li >= 0:
                nav = nav[:li] + "\n".join(toc_ajouts) + "\n" + nav[li:]
            else:
                k2 = nav.rfind("</ul>")
                nav = nav[:k2] + "\n".join(toc_ajouts) + "\n" + nav[k2:]
        h = h[:nav_d] + nav + h[nav_f:]
    return h, info


# ------------------------------------------------------------------ compte de mots
def mots(texte):
    t = re.sub(r"<!--.*?-->", "", texte, flags=re.S)
    t = re.sub(r"\[\[SCHEMA:[^\]]+\]\]", "", t)
    t = re.sub(r"\(https?://[^)]+\)", "", t)
    return len(re.findall(r"[\wÀ-ÿ’'-]+", t))


# ------------------------------------------------------------------ principal
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--mode", choices=["paged", "simple"], default="paged")
    ap.add_argument("--parties", default=os.path.join(ROOT, "parties"))
    ap.add_argument("--out", default=os.path.join(ROOT, "Etude_Trinite.pdf"))
    ap.add_argument("--html-only", action="store_true")
    ap.add_argument("--schemas", action="store_true", help="régénérer d'abord les SVG")
    ap.add_argument("--sous-titre", default="Étude de théologie")
    ap.add_argument("--surtitre", default="")
    ap.add_argument("--date", default="2026")
    a = ap.parse_args()

    if a.schemas:
        subprocess.run([sys.executable, os.path.join(HERE, "schemas.py")], check=True)

    corps, appareil, annexes = lister(a.parties)
    if not corps:
        sys.exit(f"Aucun chapitre trouvé dans {a.parties}")
    textes = {f: open(f, encoding="utf-8").read() for f in corps + appareil + annexes}
    figs = Figures()
    figs.numeroter([textes[f] for f in corps + appareil + annexes])

    morceaux = ['```{=html}\n<div class="repere" id="debut-corps"></div>\n```\n']
    stats = {"mots": {}}
    for f in corps:
        stem = os.path.splitext(os.path.basename(f))[0]
        morceaux.append(pretraiter(textes[f], stem, figs))
        stats["mots"][stem] = mots(textes[f])
    morceaux.append('```{=html}\n<div class="repere" id="fin-corps"></div>\n```\n')
    if appareil:
        morceaux.append('```{=html}\n<div class="repere" id="debut-appareil"></div>\n```\n')
        for f in appareil:
            stem = os.path.splitext(os.path.basename(f))[0]
            morceaux.append(pretraiter(textes[f], stem, figs))
    if annexes:
        morceaux.append('```{=html}\n<div class="repere" id="debut-annexes"></div>\n```\n')
        morceaux.append('# Annexe — Textes intégraux {.partie-titre-md}\n\n'
                        '```{=html}\n<p class="partie-note">Textes cités dans leur intégralité, '
                        'auxquels renvoie le corps de l’étude ; hors du compte des pages du corps.</p>\n```\n')
        morceaux.append('::: {.annexes}\n')
        for f in annexes:
            stem = os.path.splitext(os.path.basename(f))[0]
            morceaux.append(pretraiter(textes[f], stem, figs))
            stats["mots"][stem] = mots(textes[f])
        morceaux.append(':::\n')
    md = "\n\n".join(morceaux)

    os.makedirs(OUTDIR, exist_ok=True)
    md_path = os.path.join(OUTDIR, "etude.md")
    open(md_path, "w", encoding="utf-8").write(md)
    html_path = os.path.join(OUTDIR, "etude.html")
    cmd = ["pandoc", md_path, "-f", "markdown+smart-implicit_figures", "-t", "html5",
           "--template", os.path.join(HERE, "template.html"),
           "--section-divs", "--toc", "--toc-depth=2", "--wrap=none",
           "-M", f"title={TITRE}", "-M", f"pagetitle={TITRE}", "-M", "lang=fr",
           "-V", f"soustitre={a.sous_titre}", "-V", f"surtitre={a.surtitre}", "-V", f"date={a.date}",
           "-V", f"mode={a.mode}", "-o", html_path]
    if a.mode == "paged":
        cmd += ["-V", "paged=1"]
    else:
        cmd += ["--reference-location=section"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit("pandoc : " + r.stderr)
    for ligne in r.stderr.splitlines():
        print("pandoc :", ligne)

    h = open(html_path, encoding="utf-8").read()
    # page de partie pour l'annexe
    h = re.sub(r'<section id="([^"]*)" class="level1 partie-titre-md">\s*<h1 class="partie-titre-md">(.*?)</h1>',
               r'<section id="\1" class="level1 page-partie"><h1 class="partie-titre">\2</h1>', h, flags=re.S)
    h = placer_reperes(h)
    if a.mode == "paged":
        h = notes_en_bas_de_page(h)
    h = sommaire(h)
    h = titres_courants(h)
    h = marquer_originaux(h)
    h = typo_fr(h)
    h, info_ix = appareils_de_consultation(h, a.mode, [(os.path.splitext(os.path.basename(f))[0], textes[f]) for f in corps],
                                           next((textes[f] for f in appareil if "apparat" in os.path.basename(f)),
                                                "\n".join(textes[f] for f in appareil)))
    stats.update(info_ix)
    # pas de nœud texte blanc entre l'ouverture d'une section et son titre : paged.js le
    # composerait seul sur une page avant le saut de page du titre (page blanche numérotée)
    h = re.sub(r"(<section\b[^>]*>)\s+(?=<h[1-6]\b)", r"\1", h)
    open(html_path, "w", encoding="utf-8").write(h)
    print("HTML :", html_path)
    if a.html_only:
        return

    res = subprocess.run(["node", os.path.join(HERE, "print.cjs"), html_path, a.out, a.mode],
                         capture_output=True, text=True)
    sys.stderr.write(res.stderr)
    if res.returncode:
        sys.exit("impression : échec")
    info = json.loads(res.stdout.strip().splitlines()[-1])
    stats.update(info)
    if a.mode == "simple":
        # compte du corps seul : second rendu sans appareil ni annexes
        h2 = h
        i = h2.find('id="fin-corps"')
        if i > 0:
            j = h2.rfind("<", 0, i)
            h2 = h2[:j] + "</body></html>"
            p2 = os.path.join(OUTDIR, "corps_seul.html")
            open(p2, "w", encoding="utf-8").write(h2)
            r2 = subprocess.run(["node", os.path.join(HERE, "print.cjs"), p2,
                                 os.path.join(OUTDIR, "corps_seul.pdf"), "simple"], capture_output=True, text=True)
            if not r2.returncode:
                stats["pages_corps_avec_liminaires"] = json.loads(r2.stdout.strip().splitlines()[-1])["pages_total"]
    corps_mots = sum(v for k, v in stats["mots"].items() if k.startswith("ch"))
    print(f"PDF : {a.out}")
    print(f"Figures : {figs.n} ({', '.join(n for _, n in figs.liste)})")
    print("Mots par fichier :", ", ".join(f"{k} {v}" for k, v in stats["mots"].items()))
    print(f"Mots du corps (ch0-ch10) : {corps_mots}")
    for k in ("pages_total", "pages_liminaires", "pages_sigles", "pages_corps", "pages_appareil", "pages_index",
              "pages_annexes", "pages_table_annexe", "pages_corps_avec_liminaires", "pages_par_partie",
              "index_entrees", "index_ancres", "index_folios"):
        if k in stats:
            print(f"{k} : {stats[k]}")
    json.dump(stats, open(os.path.join(OUTDIR, "stats.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
