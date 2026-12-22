"""Petite bibliothèque de dessin SVG pour les schémas de l'étude.

Balisage du texte (dans les chaînes) :
  *…*  italique (termes latins)      ¤…¤  demi-gras
  ~…~  rouge sombre                  ^…^  petites capitales
Les largeurs sont calculées sur les métriques réelles d'EB Garamond
(glyph_widths.json, tiré des fichiers de build/fonts/).
"""
import json
import os
import re
from xml.sax.saxutils import escape

HERE = os.path.dirname(os.path.abspath(__file__))
_W = json.load(open(os.path.join(HERE, "glyph_widths.json"), encoding="utf-8"))

INK = "#1c1a17"
RED = "#7a1f1f"
PAPER = "#fbf8f3"
ROSE = "#f6ecea"
GREY = "#5f5a55"
RULE = "#b3a89c"
FONT = "'EB Garamond', 'DejaVu Serif', Georgia, serif"

# Largeurs des signes logiques absents d'EB Garamond : rendus par la police de
# repli (DejaVu Serif), métriques relevées dans DejaVuSerif.ttf.
MATH = {'≐': 0.838, '≡': 0.838, '→': 0.838, '⇒': 0.838, '∀': 0.604, '∃': 0.542, '∧': 0.732,
        '∨': 0.732, '⊢': 0.86, '⊬': 0.86, '⊥': 0.94, '∈': 0.74, '∉': 0.74, '≠': 0.838, '↛': 0.838,
        '⊆': 0.838, '⟨': 0.39, '⟩': 0.39, '₁': 0.401, '₂': 0.401, '₃': 0.401, '⇔': 0.838,
        '↔': 0.838, '∘': 0.49, '⊨': 0.86}

MARKS = {"*": "it", "¤": "b", "~": "red", "^": "sc"}
NBSP = "\u00a0"
NNBSP = "\u202f"


def typo(s):
    """Typographie française : apostrophe courbe, espaces insécables."""
    s = s.replace("'", "’")
    s = s.replace("« ", "«" + NBSP).replace(" »", NBSP + "»")
    for p in (" :", " ;", " ?", " !"):
        s = s.replace(p, NNBSP + p[1])
    s = re.sub(r"(\d) (\d{3})", "\\1" + NNBSP + "\\2", s)
    s = re.sub(r"\b(n\.|nn\.|q\.|a\.|c\.|d\.|p\.|pp\.|disp\.|th\.|art\.|cap\.|diss\.|ch\.|fam\.|S\.|t\.|l\.) ", lambda m: m.group(1) + NBSP, s)
    s = s.replace("§ ", "§" + NBSP).replace(" —", NBSP + "—")
    s = re.sub(r"(\d), (\d)", "\\1," + NBSP + "\\2", s)
    s = re.sub(r"\b(Jn|Mt|Mc|Lc|Co|Tm|Pr|Ph|He|Col|Ap|Rm|Gn|Is|Ps|Ac|Ep|Jc|I|II|III|IV) (\d)", "\\1" + NBSP + "\\2", s)
    return s


# ------------------------------------------------------------------ texte
def parse(s, state=None):
    """Découpe une chaîne balisée en runs (texte, style) ; style = frozenset."""
    st = set(state or ())
    runs, buf = [], ""
    for ch in typo(s):
        if ch in MARKS:
            if buf:
                runs.append((buf, frozenset(st)))
                buf = ""
            st ^= {MARKS[ch]}
        else:
            buf += ch
    if buf:
        runs.append((buf, frozenset(st)))
    return runs


def _key(style):
    it, b = "it" in style, "b" in style
    return "bi" if (it and b) else "i" if it else "b" if b else "r"


def run_width(text, style, size):
    table = _W[_key(style)]
    w = 0.0
    for c in text:
        if "sc" in style and c.islower():
            w += table.get(c.upper(), 0.6) * 0.78
        else:
            w += table.get(c, 0.25 if c in (NBSP, NNBSP) else MATH.get(c, 0.55))
    if "sc" in style:
        w += 0.04 * len(text)  # léger interlettrage des petites capitales
    return w * size


def width(s, size):
    return sum(run_width(t, st, size) for t, st in parse(s))


def wrap(s, maxw, size):
    """Renvoie une liste de lignes ; chaque ligne est une liste de runs."""
    runs = parse(s)
    # mots avec style : on découpe chaque run aux espaces
    words = []  # liste de listes de (fragment, style) ; un mot peut chevaucher des runs
    cur = []
    for text, st in runs:
        parts = text.split(" ")
        for i, p in enumerate(parts):
            if i > 0:
                words.append(cur)
                cur = []
            if p:
                cur.append((p, st))
    words.append(cur)
    words = [w for w in words if w]
    lines, line, lw = [], [], 0.0
    for wd in words:
        ww = sum(run_width(t, st, size) for t, st in wd)
        sp = run_width(" ", wd[0][1], size)
        if line and lw + sp + ww > maxw:
            lines.append(line)
            line, lw = [], 0.0
        if line:
            line.append((" ", wd[0][1]))
            lw += sp
        line.extend(wd)
        lw += ww
    if line:
        lines.append(line)
    # fusion des runs contigus de même style
    out = []
    for ln in lines:
        merged = []
        for t, st in ln:
            if merged and merged[-1][1] == st:
                merged[-1] = (merged[-1][0] + t, st)
            else:
                merged.append((t, st))
        out.append(merged)
    return out


def tspans(runs, fill=INK):
    out = []
    for t, st in runs:
        attrs = []
        if "it" in st:
            attrs.append('font-style="italic"')
        if "b" in st:
            attrs.append('font-weight="600"')
        if "red" in st:
            attrs.append(f'fill="{RED}"')
        if "sc" in st:
            attrs.append('font-variant="small-caps" letter-spacing="0.04em"')
        a = (" " + " ".join(attrs)) if attrs else ""
        out.append(f"<tspan{a}>{escape(t)}</tspan>")
    return "".join(out)


def text(x, y, s, size=11, anchor="start", fill=INK, extra=""):
    """Une ligne de texte balisé, y = ligne de base."""
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" text-anchor="{anchor}" '
            f'fill="{fill}" {extra}>{tspans(parse(s), fill)}</text>')


def para(x, y, maxw, s, size=10.5, lh=None, anchor="start", fill=INK):
    """Paragraphe justifié à gauche (ou centré) ; y = haut du bloc. Renvoie (svg, hauteur)."""
    lh = lh or size * 1.28
    lines = wrap(s, maxw, size)
    ax = x if anchor == "start" else (x + maxw / 2 if anchor == "middle" else x + maxw)
    out = []
    for i, ln in enumerate(lines):
        by = y + size * 0.92 + i * lh
        out.append(f'<text x="{ax:.1f}" y="{by:.1f}" font-size="{size}" text-anchor="{anchor}" '
                   f'fill="{fill}">{tspans(ln, fill)}</text>')
    h = (len(lines) - 1) * lh + size * 1.2 if lines else 0
    return "\n".join(out), h


# ------------------------------------------------------------------ formes
def rect(x, y, w, h, fill=PAPER, stroke=INK, sw=0.8, rx=3, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return (f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>')


def block(x, y, w, parts, pad=7, fill=PAPER, stroke=INK, sw=0.8, rx=3, dash=None, gap=3, minh=0):
    """Boîte contenant une suite de paragraphes.
    parts : liste de (chaîne, taille, options) ; options : anchor, fill, gap.
    Renvoie (svg, hauteur)."""
    inner, cy = [], y + pad
    for i, p in enumerate(parts):
        s, size = p[0], p[1]
        o = p[2] if len(p) > 2 else {}
        if i:
            cy += o.get("gap", gap)
        svg, h = para(x + pad, cy, w - 2 * pad, s, size, anchor=o.get("anchor", "start"),
                      fill=o.get("fill", INK), lh=o.get("lh"))
        inner.append(svg)
        cy += h
    h = max(cy + pad - y, minh)
    return rect(x, y, w, h, fill, stroke, sw, rx, dash) + "\n" + "\n".join(inner), h


def line(x1, y1, x2, y2, stroke=INK, sw=0.8, dash=None, marker=None, marker_start=None):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    m = f' marker-end="url(#{marker})"' if marker else ""
    ms = f' marker-start="url(#{marker_start})"' if marker_start else ""
    return (f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{stroke}" '
            f'stroke-width="{sw}"{d}{m}{ms}/>')


def path(d, stroke=INK, sw=0.8, dash=None, marker=None, fill="none", marker_start=None):
    da = f' stroke-dasharray="{dash}"' if dash else ""
    m = f' marker-end="url(#{marker})"' if marker else ""
    ms = f' marker-start="url(#{marker_start})"' if marker_start else ""
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{da}{m}{ms}/>'


def label(x, y, s, size=9.5, anchor="middle", fill=INK):
    """Texte avec halo blanc (lisible sur les traits)."""
    return text(x, y, s, size, anchor, fill,
                extra='paint-order="stroke" stroke="#ffffff" stroke-width="3" stroke-linejoin="round"')


def defs(prefix):
    """Marqueurs de flèches noir et rouge, préfixés pour éviter les collisions d'id
    lorsque plusieurs SVG sont insérés dans la même page HTML."""
    return f"""<defs>
  <marker id="{prefix}-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0,1 L10,5 L0,9 z" fill="{INK}"/></marker>
  <marker id="{prefix}-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0,1 L10,5 L0,9 z" fill="{RED}"/></marker>
</defs>"""


FONT_STYLE = """<style class="fonts-standalone">
@font-face{font-family:'EB Garamond';font-style:normal;font-weight:400;src:url('../build/fonts/eb-garamond-latin-400-normal.woff2') format('woff2');}
@font-face{font-family:'EB Garamond';font-style:normal;font-weight:400;src:url('../build/fonts/eb-garamond-latin-ext-400-normal.woff2') format('woff2');unicode-range:U+0100-02AF,U+1E00-1EFF;}
@font-face{font-family:'EB Garamond';font-style:italic;font-weight:400;src:url('../build/fonts/eb-garamond-latin-400-italic.woff2') format('woff2');}
@font-face{font-family:'EB Garamond';font-style:italic;font-weight:400;src:url('../build/fonts/eb-garamond-latin-ext-400-italic.woff2') format('woff2');unicode-range:U+0100-02AF,U+1E00-1EFF;}
@font-face{font-family:'EB Garamond';font-style:normal;font-weight:600;src:url('../build/fonts/eb-garamond-latin-600-normal.woff2') format('woff2');}
@font-face{font-family:'EB Garamond';font-style:italic;font-weight:600;src:url('../build/fonts/eb-garamond-latin-600-italic.woff2') format('woff2');}
</style>"""


def svg(name, w, h, body, title, desc):
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-labelledby="{name}-t {name}-d" font-family="{FONT}" class="schema schema-{name}">
<title id="{name}-t">{escape(title)}</title>
<desc id="{name}-d">{escape(desc)}</desc>
{FONT_STYLE}
{defs(name)}
<rect x="0" y="0" width="{w}" height="{h}" fill="#ffffff"/>
{body}
</svg>
"""
