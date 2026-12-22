#!/usr/bin/env python3
"""Génère les schémas SVG de l'étude dans ../schemas/NOM.svg.

Le contenu doctrinal de chaque schéma est tiré des notes de recherche
(research_notes/Trinité objections corpus scolastique/ 01-08 et
…/Trinité objections corpus scolastique 2/ 09-14) ; les renvois figurent dans
les commentaires de chaque fonction. Aucun contenu n'est à compléter de mémoire :
toute modification doctrinale doit être reportée depuis les notes.

Usage : python3 schemas.py [nom …]   (sans argument : tous les schémas)
"""
import os
import sys

from svglib import (GREY, INK, PAPER, RED, ROSE, RULE, block, label, line, para, path,
                    rect, svg, text, width)

from schemas_formel import formalisation_logique, formalisation_structure

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "schemas")
W = 640
C = {"anchor": "middle"}
G = {"fill": GREY}
GC = {"fill": GREY, "anchor": "middle"}


def source(y, s, size=8.8):
    svg_, h = para(20, y, W - 40, s, size, fill=GREY)
    return svg_, h


# ---------------------------------------------------------------- processions
def processions():
    """ST I q. 27-32 (doctrine) ; Habert, De Deo Trino, cap. IX q. 1-2 (note 02) ;
    Latran IV DS 804 (note 05) ; Lyon II DS 850 « tanquam ex uno principio » (note 05)."""
    n = "processions"
    b = []
    s, h = block(20, 12, 600, [
        ("^Une seule essence divine^, numériquement une : *essentia*, *natura*, *substantia*", 12.5, C),
        ("possédée tout entière par chacune des trois personnes — Latran IV : "
         "*quaelibet trium personarum est illa res*", 10, GC)], fill=ROSE, stroke=RED)
    b.append(s)
    top = 12 + h + 46
    pere, hp = block(30, top, 200, [("^Le Père^", 13.5, C), ("constitué par la *paternitas*", 10.5, C),
                                    ("notion propre : *innascibilitas*", 9.5, GC)])
    fils, hf = block(410, top, 200, [("^Le Fils^", 13.5, C), ("constitué par la *filiatio*", 10.5, C),
                                     ("engendré : *genitus*", 9.5, GC)], minh=hp)
    b += [pere, fils]
    # rattachement à l'essence
    for cx in (130, 510):
        b.append(line(cx, 12 + h, cx, top, stroke=RULE, dash="2 3"))
    b.append(label(320, 12 + h + 26, "chaque personne est l'essence entière, non une partie", 9, fill=GREY))
    # génération
    gy = top + 22
    b.append(line(232, gy, 406, gy, marker=f"{n}-a", sw=1))
    b.append(label(319, gy - 6, "¤génération¤ (*generatio*)", 10.5))
    b.append(label(319, gy + 13, "procession selon l'intellect", 9.5, fill=GREY))
    ry = top + hp - 16
    b.append(line(236, ry, 404, ry, stroke=RED, marker=f"{n}-r", marker_start=f"{n}-r"))
    b.append(label(320, ry + 13, "~relations opposées~ : *paternitas* / *filiatio*", 9.5))
    # spiration active
    sy = top + hp + 62
    spi, hs = block(215, sy, 210, [("*spiratio activa*", 12, C),
                                   ("une et commune au Père et au Fils ; non opposée à la paternité "
                                    "ni à la filiation, elle ne constitue pas de personne", 9.5, C)])
    b.append(spi)
    b.append(label(320, sy - 9, "un seul principe : *tanquam ex uno principio* (Lyon II)", 9.5, fill=GREY))
    b.append(path(f"M130,{top + hp} C130,{sy + 10} 170,{sy + 25} 213,{sy + 25}", marker=f"{n}-a"))
    b.append(path(f"M510,{top + hp} C510,{sy + 10} 470,{sy + 25} 427,{sy + 25}", marker=f"{n}-a"))
    b.append(label(150, sy + 34, "le Père spire", 9.5, "end", GREY))
    b.append(label(490, sy + 34, "le Fils spire", 9.5, "start", GREY))
    # Saint-Esprit
    ey = sy + hs + 58
    b.append(line(320, sy + hs, 320, ey - 2, marker=f"{n}-a", sw=1))
    b.append(label(330, sy + hs + 24, "¤spiration¤ (*spiratio*) :", 10.5, "start"))
    b.append(label(330, sy + hs + 37, "procession selon la volonté", 9.5, "start", GREY))
    b.append(label(310, sy + hs + 24, "~relations opposées~ :", 9.5, "end"))
    b.append(label(310, sy + hs + 37, "*spiratio activa* / *spiratio passiva*", 9.5, "end"))
    esp, he = block(205, ey, 230, [("^Le Saint-Esprit^", 13.5, C),
                                   ("constitué par la *spiratio passiva* (procession)", 10.5, C)])
    b.append(esp)
    # légende
    ly = ey + he + 26
    cols = [
        [("¤Quatre relations réelles¤", 10.5, C),
         ("*paternitas*, *filiatio*, *spiratio activa*, *spiratio passiva*", 10, C)],
        [("¤Trois personnes¤", 10.5, C),
         ("seules les relations opposées se distinguent réellement ; paternité, filiation et "
          "spiration passive constituent les personnes", 10, C)],
        [("¤Cinq notions¤", 10.5, C),
         ("innascibilité, paternité, filiation, spiration commune, procession", 10, C)],
    ]
    hs_ = [block(0, 0, 193, c)[1] for c in cols]
    for i, c in enumerate(cols):
        s, _ = block(20 + i * 203.5, ly, 193, c, minh=max(hs_), fill="#ffffff", stroke=RULE)
        b.append(s)
    sy2 = ly + max(hs_) + 12
    s, h2 = source(sy2, "D'après S. Thomas, *Summa theologiae* I, q. 27-32 ; Habert, *De Deo Trino*, cap. IX, "
                        "q. 1-2 (la spiration active ne se distingue que virtuellement de la paternité et de la "
                        "filiation) ; Latran IV (DS 804) ; Lyon II (DS 850).")
    b.append(s)
    H = sy2 + h2 + 10
    return n, H, "\n".join(b), ("Deux processions, quatre relations, trois personnes, une essence",
                               "Le Père engendre le Fils (procession selon l'intellect) ; le Père et le Fils, "
                               "comme un seul principe, spirent le Saint-Esprit (procession selon la volonté).")


# ---------------------------------------------------------------- distinctions
def distinctions():
    """Billuart, De Deo diss. II a. 3 (note 10 § 5) : virtuelle mineure « per modum impliciti
    et expliciti », majeure « per modum excludentis et exclusi » ; Godoy (note 14 § 3.6) ;
    Arriaga disp. XLII (note 14 § 3.5) ; Jean de Saint-Thomas disp. XIII a. 1 n. X, XXI-XXIII
    (note 09 § 1) ; Gonet, Clypeus disp. III (note 09 § 2) ; Henno (note 10 § 12) ;
    Scot, Ord. I d. 2 (note 05) ; Reims 1148 (note 02, Habert cap. IX)."""
    n = "distinctions"
    rows = [
        (0, "^Distinction^ (*distinctio*)", None, False),
        (1, "¤Réelle¤ (*realis*) : entre réalités, avant toute opération de l'esprit", None, False),
        (2, "¤Majeure¤ : entre chose et chose",
         "Entre les relations opposées (paternité, filiation, spiration passive) : distinction réelle, "
         "de foi. — Entre l'essence et les relations : thèse imputée à Gilbert de la Porrée, condamnée à "
         "Reims (1148) ; Henno précise : distinction « *stricte realiter* ».", True),
        (2, "¤Mineure¤ ou ¤modale¤ : entre une chose et son mode",
         "Durand de Saint-Pourçain : distinction modale de l'essence et des personnes — rejetée par "
         "Jean de Saint-Thomas (*Cursus*, disp. XIII, a. 1, n. X).", True),
        (1, "¤Formelle *ex natura rei*¤ : non-identité formelle antérieure à tout acte d'intellect, "
            "ni réelle actuelle ni de raison",
         "Scot (*Ordinatio* I, d. 2), « *sine assertione* » ; Henno : requise contre l'anoméen et le "
         "patripassien. — Rejetée par les thomistes (Billuart : les raisons scotistes « prouvent trop ») "
         "et par Arriaga (deux formalités *a parte rei* seraient deux entités réelles).", True),
        (1, "¤De raison¤ (*rationis*) : œuvre de l'intellect", None, False),
        (2, "¤Raisonnante¤ (*rationis ratiocinantis*) : sans fondement dans la chose", None, False),
        (2, "¤Raisonnée¤ (*rationis ratiocinatae*) ou ¤virtuelle¤ : *cum fundamento in re*",
         "« Commune sentence des thomistes » (Godoy) : Capréolus, le Ferrarais, Cajetan, Báñez, "
         "Salmanticenses ; chez les jésuites, Valentia, Suárez. Jean de Saint-Thomas : le « virtuel » "
         "n'est que le fondement de la distinction de raison. Gonet : distinction virtuelle « *in actu* », "
         "qui équivaut à l'actuelle. Arriaga : définie par la convenance de prédicats contradictoires à "
         "une même entité.", True),
        (3, "¤Majeure¤ : *per modum excludentis et exclusi*", None, False),
        (3, "¤Mineure¤ : *per modum impliciti et expliciti*",
         "Billuart (*De Deo*, diss. II, a. 3) : c'est par elle que les relations se distinguent de "
         "l'essence (et les attributs entre eux).", True),
    ]
    b = []
    b.append(text(330, 26, "~^Place de la distinction essence / relations^~", 10.5))
    b.append(line(330, 32, 620, 32, stroke=RED, sw=0.6))
    y = 42
    xs = {0: 20, 1: 42, 2: 70, 3: 98}
    right = 310
    stack = {}
    for lvl, node, note, hot in rows:
        x = xs[lvl]
        nw = right - x
        size = 12 if lvl == 0 else 10.2
        nb, nh = block(x, y, nw, [(node, size)], pad=6,
                       fill=ROSE if hot else ("#ffffff" if lvl else PAPER),
                       stroke=RED if hot else INK, sw=0.9 if hot else 0.7)
        hh = nh
        nsvg = ""
        if note:
            nsvg, noh = para(330, y + 3, 290, note, 9.4)
            hh = max(nh, noh + 6)
            b.append(line(right + 2, y + nh / 2, 326, y + nh / 2, stroke=RED, sw=0.6, dash="1.5 2"))
        b.append(nb)
        if nsvg:
            b.append(nsvg)
        # connecteur arborescent
        if lvl > 0:
            px, py = stack[lvl - 1]
            b.append(path(f"M{px},{py} V{y + nh / 2} H{x}", stroke=GREY, sw=0.7))
        stack[lvl] = (x + 10, y + nh)
        y += hh + 10
    s, h = source(y + 4, "Les cases en rouge marquent les distinctions auxquelles un auteur ou une thèse condamnée "
                         "ramène le rapport de l'essence et des relations. Voir ch. 3.")
    b.append(s)
    H = y + h + 14
    return n, H, "\n".join(b), ("Typologie des distinctions",
                               "Arbre des distinctions réelle, formelle et de raison, avec le placement par les "
                               "écoles de la distinction entre l'essence divine et les relations.")


# ---------------------------------------------------------------- axiome
def axiome():
    """Notes 10 § 16 (quatre positions, corrections), § 1, 3, 4, 6, 7, 9, 10, 11, 12 ;
    09 § 8 ; 02 (tableau comparatif Habert, Billuart, Tournely, Juénin, Charmes,
    Wirceburgenses, Gotti) ; 01 (Cajetan, Báñez) ; 05 (Scot n. 411 ; Frassen q. IV obj. 7) ;
    12 (Bellarmin) ; 11 (Doronzo n. 178 ; Dalmau nn. 364-367) ; 04 (Billot th. VIII) ;
    13 § 6.5 (Leibniz, Théodicée, Discours § 22 ; Defensio Trinitatis 1669)."""
    n = "axiome"
    b = []
    s, h = block(60, 12, 520, [
        ("*Quae sunt eadem uni tertio, sunt eadem inter se*", 14.5, C),
        ("« Les choses identiques à un même troisième sont identiques entre elles. »", 11, C),
        ("Instance : le Père est l'essence, le Fils est l'essence ; donc le Père est le Fils "
         "(Crell, Wissowatius, Bayle ; al-Warrāq).", 9.5, GC)], fill=ROSE, stroke=RED, pad=9)
    b.append(s)
    y0 = 12 + h + 26
    boxes = [
        [("~¤(i)¤~ ¤Restriction : identité adéquate¤", 11.5),
         ("La maxime vaut des choses identiques au tiers *re et ratione*, *per se*, *adaequate et "
          "convertibiliter* ; la personne et l'essence sont une même réalité, non une même raison.", 10),
         ("S. Thomas (*ST* I, q. 28, a. 3, ad 1 ; *De pot.* q. 8, a. 2, ad 10) ; Capréolus (deux "
          "conditions) ; Cajetan (glose : *quoad rationem identificationis in medio*) ; Ruiz de Montoya ; "
          "Bellarmin ; Henno (*uni tertio adaequate sumpto*) ; Billuart ; Billot ; Doronzo.", 9.4, G)],
        [("~¤(ii)¤~ ¤La maxime ne vaut pas d'un tiers infini¤", 11.5),
         ("Entendue de l'identité selon la chose, elle est « fausse » en Dieu ou n'a lieu que dans les "
          "créatures : l'essence infinie est un tiers *alterius rationis*.", 10),
         ("Valentia ; Suárez (*De Trin.* IV, c. 3 : *esse falsum*) ; Habert (*nego majorem*) ; Tournely "
          "(*absolute falsum… locum dumtaxat habere in creatis*) ; Juénin ; Wirceburgenses ; Gotti ; "
          "Dalmau (1964, après Suárez).", 9.4, G)],
        [("~¤(iii)¤~ ¤Glose *tertio incommunicabili*¤", 11.5),
         ("Vraie si le tiers est singulier et incommunicable ; l'essence divine est communicable à trois "
          "personnes réellement opposées.", 10),
         ("Becanus (1620) ; Báñez (*singulare et incommunicabile*) ; Pétau (2ᵉ réponse) ; Tournely "
          "(3ᵉ réponse) ; Juénin ; Th. de Charmes ; Wirceburgenses ; Gotti.", 9.4, G),
         ("~Crell : pétition de principe — aucun autre exemple d'un singulier communicable.~", 9.4)],
        [("~¤(iv)¤~ ¤Vázquez¤ (*In I*, disp. CXXIII)", 11.5),
         ("Maxime *non in universum vera* pour l'identité réelle, mais valable en Dieu pour l'identité "
          "de raison et de prédication ; le syllogisme repose sur le *dici de omni* ; prémisses prises "
          "au sens identique, non formel : quatre termes.", 10),
         ("Vázquez combat ceux qui restreignent la forme syllogistique au créé.", 9.4, G)],
    ]
    hs = [block(0, 0, 293, bx)[1] for bx in boxes]
    r1 = max(hs[0], hs[1])
    r2 = max(hs[2], hs[3])
    pos = [(20, y0, r1), (327, y0, r1), (20, y0 + r1 + 14, r2), (327, y0 + r1 + 14, r2)]
    for bx, (x, y, mh) in zip(boxes, pos):
        s, _ = block(x, y, 293, bx, minh=mh, fill="#ffffff")
        b.append(s)
    for x in (166, 473):
        b.append(line(x, 12 + h, x, y0 - 2, marker=f"{n}-a", stroke=GREY))
    y3 = y0 + r1 + 14 + r2 + 22
    b.append(text(20, y3, "~^Hors des quatre positions^~", 11))
    b.append(line(20, y3 + 5, 620, y3 + 5, stroke=RED, sw=0.6))
    extra = [
        [("¤Scot¤ et ¤Frassen¤ : distinguer l'identité", 11),
         ("*quaecumque aliqua identitate sunt eadem alicui, tali identitate inter se sunt eadem* "
          "(Scot, *Ordinatio* I, d. 2, n. 411) ; Frassen : *pari identitate* — identité essentielle "
          "des personnes, non personnelle ni suppositale.", 9.6)],
        [("¤Leibniz¤ : garder l'axiome, corriger la forme logique", 11),
         ("Le principe est « une suite immédiate de celui de la contradiction » (*Théodicée*, Discours, "
          "§ 22) ; « Dieu » signifie tantôt la substance divine, tantôt une personne (*Defensio "
          "Trinitatis*, 1669, contre Wissowatius).", 9.6)],
    ]
    he = max(block(0, 0, 293, e)[1] for e in extra)
    for i, e in enumerate(extra):
        s, _ = block(20 + i * 307, y3 + 14, 293, e, minh=he, fill=PAPER, stroke=RULE)
        b.append(s)
    y4 = y3 + 14 + he + 10
    s, h4 = source(y4, "Hurter combine (i), (ii) et (iii). Capréolus admet que, hors de ses conditions, la règle "
                       "ne vaut que *gratia materiae, non autem gratia formae*. Voir ch. 1.")
    b.append(s)
    H = y4 + h4 + 10
    return n, H, "\n".join(b), ("L'axiome d'identité comparée : quatre positions",
                               "Carte des réponses des théologiens à l'objection tirée de l'axiome « Quae sunt "
                               "eadem uni tertio, sunt eadem inter se » et leurs tenants.")


# ---------------------------------------------------------------- triangle
def triangle():
    """Figure didactique traditionnelle (Scutum fidei). Latran IV, DS 804 (note 05)."""
    import math
    n = "triangle"
    b = []
    P = (150, 104)
    F = (490, 104)
    S = (320, 388)
    D = (320, (104 + 104 + 388) / 3)
    rv, rd = 52, 50

    def shorten(a, c, r1, r2):
        dx, dy = c[0] - a[0], c[1] - a[1]
        L = math.hypot(dx, dy)
        ux, uy = dx / L, dy / L
        return (a[0] + ux * r1, a[1] + uy * r1, c[0] - ux * r2, c[1] - uy * r2)

    # côtés : non est
    for a, c, outward in ((P, F, -1), (F, S, 1), (S, P, 1)):
        x1, y1, x2, y2 = shorten(a, c, rv + 3, rv + 3)
        b.append(line(x1, y1, x2, y2, stroke=RED, sw=1.6))
        mx, my = (a[0] + c[0]) / 2, (a[1] + c[1]) / 2
        ang = math.degrees(math.atan2(c[1] - a[1], c[0] - a[0]))
        if ang > 90 or ang < -90:
            ang += 180
        nx, ny = -(c[1] - a[1]), (c[0] - a[0])
        L = math.hypot(nx, ny)
        nx, ny = nx / L, ny / L
        # placer le libellé à l'extérieur du triangle
        cx, cy = D
        if (mx + nx * 10 - cx) ** 2 + (my + ny * 10 - cy) ** 2 < (mx - cx) ** 2 + (my - cy) ** 2:
            nx, ny = -nx, -ny
        lx, ly = mx + nx * 15, my + ny * 15 + 4
        b.append(f'<g transform="rotate({ang:.1f} {lx:.1f} {ly - 4:.1f})">'
                 + text(lx, ly, "*non est*", 14, "middle", RED) + "</g>")
        lx2, ly2 = mx + nx * 30, my + ny * 30 + 4
        b.append(f'<g transform="rotate({ang:.1f} {lx2:.1f} {ly2 - 4:.1f})">'
                 + text(lx2, ly2, "n'est pas", 9.5, "middle", GREY) + "</g>")
    # rayons : est
    for a in (P, F, S):
        x1, y1, x2, y2 = shorten(a, D, rv + 3, rd + 5)
        b.append(line(x1, y1, x2, y2, stroke=INK, sw=1.3, marker=f"{n}-a"))
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        b.append(label(mx, my + 4, "*est*", 13))
    # cercles
    for (cx, cy), lat, fr in ((P, "*Pater*", "le Père"), (F, "*Filius*", "le Fils")):
        b.append(f'<circle cx="{cx}" cy="{cy}" r="{rv}" fill="{PAPER}" stroke="{RED}" stroke-width="1.4"/>')
        b.append(text(cx, cy + 2, lat, 17, "middle"))
        b.append(text(cx, cy + 18, fr, 10, "middle", GREY))
    cx, cy = S
    b.append(f'<circle cx="{cx}" cy="{cy}" r="{rv}" fill="{PAPER}" stroke="{RED}" stroke-width="1.4"/>')
    b.append(text(cx, cy - 6, "*Spiritus*", 15, "middle"))
    b.append(text(cx, cy + 10, "*Sanctus*", 15, "middle"))
    b.append(text(cx, cy + 25, "le Saint-Esprit", 9.5, "middle", GREY))
    cx, cy = D
    b.append(f'<circle cx="{cx}" cy="{cy}" r="{rd}" fill="{ROSE}" stroke="{INK}" stroke-width="1.6"/>')
    b.append(f'<circle cx="{cx}" cy="{cy}" r="{rd - 4}" fill="none" stroke="{INK}" stroke-width="0.5"/>')
    b.append(text(cx, cy + 4, "*Deus*", 19, "middle"))
    b.append(text(cx, cy + 20, "Dieu", 10, "middle", GREY))
    # propositions
    y = 470
    col1 = ["*Pater est Deus* — le Père est Dieu", "*Filius est Deus* — le Fils est Dieu",
            "*Spiritus Sanctus est Deus* — le Saint-Esprit est Dieu"]
    col2 = ["*Pater non est Filius* — le Père n'est pas le Fils",
            "*Filius non est Spiritus Sanctus* — le Fils n'est pas l'Esprit",
            "*Spiritus Sanctus non est Pater* — l'Esprit n'est pas le Père"]
    b.append(text(20, y, "¤*est*¤ : identité de chaque personne avec l'essence", 10.5))
    b.append(text(330, y, "~¤*non est*¤~ : distinction réelle des personnes", 10.5))
    for i, (a, c) in enumerate(zip(col1, col2)):
        b.append(text(28, y + 18 + i * 15, a, 9.8))
        b.append(text(338, y + 18 + i * 15, c, 9.8))
    s, h = source(y + 70, "Figure didactique traditionnelle (*Scutum fidei*). Cf. Latran IV (DS 804) : *quaelibet "
                          "trium personarum est illa res […] ut distinctiones sint in personis, et unitas in natura*.")
    b.append(s)
    H = y + 70 + h + 10
    return n, H, "\n".join(b), ("Le triangle « est / n'est pas » (Scutum fidei)",
                               "Le Père, le Fils et le Saint-Esprit aux sommets ; Dieu au centre ; « est » sur les "
                               "rayons, « n'est pas » sur les côtés.")


# ---------------------------------------------------------------- perfection
def perfection():
    """Notes 09 § 1 (i), § 2 (c), § 5 (d), § 8 n. 9 ; 10 § 5.3 (Billuart diss. III a. 5 ;
    Contenson, Bancel, Bañez nommés par Billuart) ; 11 Q. 3.1 (Dalmau th. 44), Q. 6
    (Franzelin th. XV), § 9.3 ; 11 Q. 1.1 (Doronzo nn. 169, 289) ; 14 § 3, tableau
    (Contenson, Ruiz disp. 29-30, Ledesma, Zumel, Granado) ; 08 famille 9 (évaluation)."""
    n = "perfection"
    b = []
    s, h = block(40, 12, 560, [
        ("Les relations divines apportent-elles une ¤perfection relative¤ propre ?", 13, C),
        ("Objection : si la paternité est une perfection, le Fils en manque ; sinon, ce qui constitue "
         "la personne n'est aucune perfection.", 10, GC)], fill=ROSE, stroke=RED, pad=8)
    b.append(s)
    y = 12 + h + 20
    rows = [
        ("Négative", "l'école thomiste commune",
         [("La relation, selon son *esse ad*, n'ajoute aucune perfection : toute la perfection de la "
           "personne est celle de l'essence, qu'elle possède par identité. Sinon « trois bons, trois "
           "parfaits » et l'égalité ôtée (Billuart, *De Trin.* diss. III, a. 5).", 10),
          ("Capréolus, le Ferrarais, Cajetan, Báñez¹, Nazarius, Salmanticenses, Gonet (*Manuale*), "
           "Billuart ; Billot (forme stricte) ; Garrigou-Lagrange ; Doronzo (la perfection de la relation "
           "est prise de l'*esse in*).", 9.4, G)]),
        ("Voie moyenne", "« probabilior »",
         [("Les relations disent perfection, mais par ordre au fondement, et cette perfection ne se "
           "multiplie pas.", 10),
          ("Jean de Saint-Thomas, *Cursus*, disp. XII, a. 3.", 9.4, G)]),
        ("Affirmative", "trois perfections relatives",
         [("Chaque relation dit une perfection relative propre : *perfectiones simplices, non simpliciter "
           "simplices* (Dalmau) ; rien n'est ajouté à la perfection *simpliciter*.", 10),
          ("Suárez (*De Trin.* III, c. 9-10) ; Valentia, Zumel, Ledesma, Granado (selon les "
           "Salmanticenses) ; Ruiz de Montoya (perfection « quidditative », non trois perfections "
           "*simpliciter*) ; Contenson, thomiste ; Tournely ; Dalmau (1964).", 9.4, G)]),
        ("*Per immanentiam*", "",
         [("Chaque personne a formellement la perfection relative qui la constitue, et celles des deux "
           "autres *non quidem ut constituens sed per immanentiam necessariam* ; perfections relatives "
           "dites *improprie*.", 10),
          ("Franzelin (*De Deo Trino*, th. XV) ; Pesch. — ~Critiques~ : Doronzo (n. 289 : l'immanence ne "
           "transfère pas une perfection) ; Scheeben.", 9.4, G)]),
    ]
    for lab, sub, parts in rows:
        s, rh = block(146, y, 474, parts, fill="#ffffff")
        lb = [(f"~¤{lab}¤~", 12, C)] + ([(sub, 9, GC)] if sub else [])
        _, lh = block(0, 0, 116, lb)
        ls, _ = block(20, y, 116, lb, minh=rh, fill=PAPER, stroke=RED)
        # recentrage vertical du libellé
        b.append(f'<g>{ls.split(chr(10))[0]}</g>')
        inner = "\n".join(ls.split("\n")[1:])
        b.append(f'<g transform="translate(0,{(rh - lh) / 2:.1f})">{inner}</g>')
        b.append(s)
        b.append(line(136, y + rh / 2, 146, y + rh / 2, stroke=RED))
        y += rh + 10
    s, h2 = block(20, y + 4, 600, [
        ("¤Bilan des notes¤ : la négative résout l'objection d'égalité au prix d'une thèse coûteuse (ce qui "
         "constitue les personnes n'est, comme tel, aucune perfection) ; l'affirmative concède une inégalité "
         "formelle de contenu relatif et doit expliquer pourquoi elle ne nuit pas ; la voie *per "
         "immanentiam* frôle l'idée qu'une personne est perfectionnée par une autre.", 9.6)],
        fill=PAPER, stroke=RULE)
    b.append(s)
    y2 = y + 4 + h2 + 8
    s, h3 = source(y2, "¹ Billuart range Báñez, avec Contenson et Bancel, parmi les tenants d'une perfection "
                       "relative ; les notes sur les thomistes le placent dans la négative : leçon à vérifier. "
                       "Voir ch. 4 et ch. 6.")
    b.append(s)
    H = y2 + h3 + 10
    return n, H, "\n".join(b), ("Positions sur la perfection relative",
                               "Arbre des positions : négative thomiste, voie moyenne de Jean de Saint-Thomas, "
                               "affirmative suarézienne, perfection possédée par immanence (Franzelin, Pesch).")


# ---------------------------------------------------------------- auriol
def auriol():
    """Note 09 § 2-3 (Gonet, Cajetan q. 39 a. 1 n. IX-XII, inférences : trois réponses
    thomistes), § 1 (h) (Jean de Saint-Thomas, « pura verba »), § 8 n. 7 ; note 10 § 10
    (Capréolus I d. 2 q. 3 a. 1), § 12 (Henno), § 5 (Billuart, De Deo diss. II a. 3) ;
    note 05 (Scot, non-identité formelle « sine assertione »)."""
    n = "auriol"
    b = []
    s, h = block(40, 12, 560, [
        ("~^L'instance d'Auriol^~ (rapportée par Capréolus, *Defensiones* I, d. 2, q. 3)", 11.5, C),
        ("*effectus in actu habet causam in actu*", 14, C),
        ("Que communicable et incommunicable, distingué et non distingué ne se contredisent pas, c'est un "
         "effet en acte, antérieur à tout acte de l'intellect ; il lui faut une cause en acte : une "
         "distinction actuelle *a parte rei*. Majeure jointe : *talis est identitas extremorum inter se, "
         "qualis est eorum identitas in medio*.", 10, C)], fill=ROSE, stroke=RED, pad=9)
    b.append(s)
    y0 = 12 + h + 34
    b.append(text(125, y0 - 10, "^on accorde la distinction actuelle^", 10.5, "middle", RED))
    b.append(text(428, y0 - 10, "^on la refuse : réponses thomistes^", 10.5, "middle", RED))
    b.append(line(250, 12 + h, 125, y0 - 24, marker=f"{n}-r", stroke=RED))
    b.append(line(390, 12 + h, 428, y0 - 24, marker=f"{n}-r", stroke=RED))
    left = [
        [("¤Scot¤", 11.5), ("Non-identité formelle *ex natura rei* entre l'essence et la propriété "
                            "personnelle, prouvée par les contradictoires *communicabile / incommunicabile* "
                            "(*Ordinatio* I, d. 2), « *sine assertione* ».", 9.8)],
        [("¤Henno¤", 11.5), ("La distinction formelle est requise contre l'anoméen et le "
                                     "patripassien ; la virtuelle n'est « *in tua mente, non in re* ».", 9.8)],
    ]
    ly = y0
    lys = []
    for p in left:
        s, hh = block(20, ly, 210, p)
        b.append(s)
        lys.append((ly, hh))
        ly += hh + 12
    right = [
        ("Capréolus", [("¤Capréolus¤", 11.5),
                       ("La non-contradiction est une négation, non un effet positif : elle ne demande pas de "
                        "cause positive en acte ; ou distinction *in fundamento*. Contre la majeure : la règle ne "
                        "vaut que *per se* et *adaequate et convertibiliter*.", 9.8)]),
        ("Cajetan", [("¤Cajetan¤ (*In I*, q. 39, a. 1, n. IX-XII)", 11.5),
                     ("Écarte la réponse par la négation. La non-contradiction vient soit de la distinction, "
                      "comme d'une cause quasi univoque, soit de ce qui *contient virtuellement* la "
                      "distinction, comme d'une ¤cause équivoque¤.", 9.8)]),
        ("Gonet", [("¤Gonet¤ (*Clypeus*, De Trin. disp. III)", 11.5),
                   ("Reprend Cajetan en durcissant : *distinctio virtualis in actu*, qui « équivaut » à la "
                    "distinction actuelle.", 9.8)]),
        ("JoST", [("¤Jean de Saint-Thomas¤ (disp. XIII, a. 1, n. XXI-XXIII)", 11.5),
                  ("Le « virtuel » n'est que le fondement de la distinction de raison ; une distinction "
                   "virtuelle « *a modernis inventa* » qui ferait davantage n'est que *pura verba*.", 9.8)]),
    ]
    ry = y0
    rpos = {}
    for key, p in right:
        s, hh = block(255, ry, 345, p, fill="#ffffff")
        b.append(s)
        rpos[key] = (ry, hh)
        ry += hh + 12
    # critiques internes
    cy1 = rpos["Cajetan"][0] + rpos["Cajetan"][1] / 2
    cy0 = rpos["Capréolus"][0] + rpos["Capréolus"][1] / 2
    b.append(path(f"M600,{cy1} C618,{cy1} 618,{cy0} 602,{cy0}", stroke=RED, dash="3 2", marker=f"{n}-r"))
    b.append(f'<g transform="rotate(90 624 {(cy0 + cy1) / 2:.1f})">'
             + label(624, (cy0 + cy1) / 2 + 3, "rejette", 8.5, fill=RED) + "</g>")
    gy = rpos["Gonet"][0] + rpos["Gonet"][1] / 2
    jy = rpos["JoST"][0] + rpos["JoST"][1] / 2
    b.append(path(f"M600,{jy} C618,{jy} 618,{gy} 602,{gy}", stroke=RED, dash="3 2", marker=f"{n}-r"))
    b.append(f'<g transform="rotate(90 624 {(gy + jy) / 2:.1f})">'
             + label(624, (gy + jy) / 2 + 3, "critique", 8.5, fill=RED) + "</g>")
    # Billuart contre Henno
    by = max(ly, ry) + 6
    s, hb = block(20, by, 600, [
        ("¤Billuart¤ contre Henno (*De Deo*, diss. II, a. 3)", 11.5),
        ("La distinction virtuelle suffit à vérifier les contradictoires, qui ne sont pas dits du même sous "
         "le même rapport ; les raisons scotistes, si elles prouvaient, prouveraient une distinction réelle "
         "entitative, *nimium et contra fidem*.", 9.8)], fill=PAPER, stroke=INK)
    b.append(s)
    hy = lys[1][0] + lys[1][1]
    b.append(line(125, by, 125, hy + 2, stroke=RED, dash="3 2", marker=f"{n}-r"))
    y2 = by + hb + 10
    s, h2 = source(y2, "Capréolus et Cajetan ne donnent pas la même solution : Cajetan rejette expressément la "
                       "réponse par la négation. Voir ch. 3.")
    b.append(s)
    H = y2 + h2 + 10
    return n, H, "\n".join(b), ("L'instance d'Auriol et les réponses",
                               "L'argument d'Auriol « effectus in actu habet causam in actu » ; la voie de Scot et de "
                               "Henno ; les réponses de Capréolus, Cajetan, Gonet, Jean de Saint-Thomas, Billuart.")


# ---------------------------------------------------------------- objections
def objections():
    """Familles 1-12 : note 01 § 7 (tableau), 04 (tableau), 06 (répartition des adversaires),
    07, 08 (évaluations familles 7-12), 12 (évaluations familles 10-12), 13 § 7 (classement :
    prémisse niée), 10 § 3 (Ruiz disp. XV, « Dico primo »), 14 § 3.5 (Arriaga), 11 § 9.3
    (inférences : trois difficultés ouvertes)."""
    n = "objections"
    b = []
    cols = [(20, 128), (152, 128), (284, 214), (502, 118)]
    heads = ["Famille", "Principaux adversaires", "Réponse catholique (clé)", "Verdict des notes"]
    y = 12
    b.append(rect(20, y, 600, 24, fill=RED, stroke=RED, rx=2))
    for (x, w), hd in zip(cols, heads):
        b.append(text(x + 6, y + 16, "^" + hd + "^", 10.5, fill="#ffffff"))
    y += 24
    R, H_, P = "r", "h", "p"   # résout / résout sous condition ou avec réserve / résidu
    rows = [
        ("¤1.¤ Contradiction logique", "communicable / incommunicable ; un et trois",
         "al-Warrāq ; Crell ; Bayle ; Hijab ; Cartwright",
         "les contradictoires ne sont pas dits du même sous le même rapport ; distinction virtuelle "
         "(thomistes) ou formelle (Scot)", R,
         "contradiction non prouvée ; le résidu passe à la famille 5"),
        ("¤2.¤ Identité et prédication", "*quae sunt eadem uni tertio* ; syllogisme expositoire",
         "Crescas ; Crell ; Wissowatius ; Bayle ; Mooney ; Branson",
         "identité adéquate ou *re et ratione* ; supposition de « Deus » ; terme *aequivalenter "
         "universalis* (Gonet)", H_,
         "résout formellement ; écoles divergentes ; répondre à Crell (pétition de principe)"),
        ("¤3.¤ Unité numérique", "quaternité ; nombre des dieux",
         "Raków ; Crell ; Ibn Taymiyya ; Zawadi ; Cartwright",
         "Latran IV : *quaelibet trium personarum est illa res* ; les substantifs se nombrent selon la "
         "forme signifiée", R, "résout"),
        ("¤4.¤ Distinction réelle", "dilemme attribut / essence ; opposition relative",
         "al-Warrāq ; ʿAbd al-Jabbār ; Ibn Taymiyya ; Saadia ; Albo",
         "seule l'opposition relative distingue (Florence : *ubi non obviat relationis oppositio*) ; "
         "la relation subsistante n'est ni attribut ni seconde essence", R,
         "résout : la disjonction n'est pas exhaustive"),
        ("¤5.¤ Simplicité", "essence et propriété : composition ?",
         "al-Kindī ; Maïmonide ; Crescas ; Mullins ; Brancatella",
         "la relation ne se distingue de l'essence que selon la raison (virtuellement), ou "
         "formellement selon Scot : pas de composition réelle", P,
         "résidu principal : la nature de cette distinction (Ruiz ; Arriaga : *tota difficultas*)"),
        ("¤6.¤ Relations subsistantes", "personne et relation ; perfection relative",
         "al-Warrāq ; Kairanawi ; Crell ; Hughes",
         "la personne divine signifie la relation comme subsistante ; la relation n'ajoute pas de "
         "perfection absolue", H_, "résout dans le cadre thomiste ; écoles divisées"),
        ("¤7.¤ Génération et procession", "causalité ; nécessaire ou libre ; achevée ou continue",
         "Crell ; Wissowatius ; Crescas ; Hijab ; Mullins ; Craig",
         "principe, non cause : ni nature *alia numero* ni dépendance ; nécessité de nature non "
         "contrainte ; génération sans devenir", H_,
         "résout sous condition : unité numérique de l'*esse* communiqué (de foi)"),
        ("¤8.¤ Communication de l'essence", "partition ou transfert ; le Fils peut-il engendrer ?",
         "ʿAbd al-Jabbār ; al-Warrāq ; Crell ; Mooney",
         "communication totale sans aliénation (Latran IV) ; *essentia non generat* ; *deitas ut "
         "Patris* (Cajetan)", R, "résout le dilemme ; le *comment* n'est pas établi"),
        ("¤9.¤ Égalité, nombre, conscience", "perfection de la paternité ; pourquoi trois ; Günther",
         "Hijab ; al-Nāshiʾ ; Crell ; Kairanawi ; Günther",
         "égalité par l'identité de l'essence ; trois *ex suppositione fidei* ; une intellection "
         "possédée relativement", P,
         "« pourquoi trois » expliqué, non démontré ; conscience traitée négativement"),
        ("¤10.¤ Attributs et appropriation", "attributs personnifiés ?",
         "al-Bāqillānī ; Saadia ; Ibn Taymiyya ; Kant",
         "l'approprié reste commun (*De ver.* q. 7, a. 3) ; seule l'opposition d'origine distingue", H_,
         "résout ; résidu mineur : l'arbitraire apparent de l'appropriation"),
        ("¤11.¤ Opérations et missions", "le Fils s'envoie, s'obéit ; incarnation du seul Verbe",
         "Ibn Taymiyya ; Wissowatius ; Hijab ; al-Jaʿfarī",
         "principe commun, terme personnel ; deux volontés dans le Christ ; Tolède XI", H_,
         "résout ; résidu : le propre d'une personne dans l'inhabitation"),
        ("¤12.¤ Exégèse", "versets « subordinatiens »",
         "Témoins de Jéhovah ; Buzzard ; Tuggy ; Crell",
         "quatre règles de lecture (figure correspondante)", H_,
         "résout la plupart ; résidus : Mc 13, 32 ; Pr 8, 22 ; 1 Co 15, 28"),
    ]
    for i, (fam, sub, adv, rep, v, vt) in enumerate(rows):
        cells = [
            [(fam, 10.2), (sub, 8.8, G)],
            [(adv, 9.2)],
            [(rep, 9.2)],
            [(vt, 9, {"fill": RED if v == P else INK})],
        ]
        hs = []
        for k, ((x, w), c) in enumerate(zip(cols, cells)):
            off = 14 if k == 3 else 0
            hs.append(block(x + off, y, w - off, c, pad=5, gap=1)[1])
        rh = max(hs)
        b.append(rect(20, y, 600, rh, fill=PAPER if i % 2 == 0 else "#ffffff", stroke="none", rx=0))
        for (x, w), c in zip(cols, cells):
            xx = x + (14 if c is cells[3] else 0)
            ww = w - (14 if c is cells[3] else 0)
            s_, _ = block(xx, y, ww, c, pad=5, gap=1, fill="none", stroke="none")
            b.append(s_)
        # pastille de verdict
        cx, cy = 512, y + 12
        if v == R:
            b.append(f'<circle cx="{cx}" cy="{cy}" r="4.2" fill="{INK}"/>')
        elif v == H_:
            b.append(f'<circle cx="{cx}" cy="{cy}" r="4.2" fill="#ffffff" stroke="{INK}" stroke-width="0.9"/>')
            b.append(f'<path d="M{cx},{cy - 4.2} A4.2,4.2 0 0 1 {cx},{cy + 4.2} z" fill="{INK}"/>')
        else:
            b.append(f'<circle cx="{cx}" cy="{cy}" r="4.2" fill="#ffffff" stroke="{RED}" stroke-width="1.6"/>')
        b.append(line(20, y + rh, 620, y + rh, stroke=RULE, sw=0.5))
        y += rh
    for x, _ in cols[1:]:
        b.append(line(x - 3, 36, x - 3, y, stroke=RULE, sw=0.5))
    b.append(rect(20, 12, 600, y - 12, fill="none", stroke=INK, sw=0.8, rx=2))
    y += 16
    lx = 20
    for v, lab in ((R, "résout"), (H_, "résout sous condition ou avec réserve"), (P, "difficulté résiduelle")):
        cx, cy = lx + 5, y - 3
        if v == R:
            b.append(f'<circle cx="{cx}" cy="{cy}" r="4.2" fill="{INK}"/>')
        elif v == H_:
            b.append(f'<circle cx="{cx}" cy="{cy}" r="4.2" fill="#ffffff" stroke="{INK}" stroke-width="0.9"/>')
            b.append(f'<path d="M{cx},{cy - 4.2} A4.2,4.2 0 0 1 {cx},{cy + 4.2} z" fill="{INK}"/>')
        else:
            b.append(f'<circle cx="{cx}" cy="{cy}" r="4.2" fill="#ffffff" stroke="{RED}" stroke-width="1.6"/>')
        b.append(text(lx + 14, y, lab, 9.5))
        lx += 14 + width(lab, 9.5) + 26
    s_, h = source(y + 8, "Le verdict résume les évaluations des notes ; il est discuté famille par famille aux ch. 1 à 8 "
                          "et récapitulé au ch. 9.")
    b.append(s_)
    H = y + 8 + h + 8
    return n, H, "\n".join(b), ("Matrice des objections",
                               "Douze familles d'objections, leurs principaux adversaires, la réponse catholique et "
                               "le verdict des notes : résout, résout sous condition, difficulté résiduelle.")


# ---------------------------------------------------------------- écoles
def ecoles():
    """Placement par siècle d'activité ; années = dates d'œuvres citées dans les notes
    (Becanus 1620, Ruiz 1625, Crell 1631, Wissowatius 1665, Leibniz 1669, Bayle 1697,
    Crescas v. 1398, Tuggy 2003, Mullins 2013, Craig 2019, Branson 2019, Hijab 2024,
    Dalmau 1964, Báñez 1584 éd.). Les autres dates sont omises."""
    n = "ecoles"
    b = []
    lanes = [("Thomistes", 98, 110), ("Scot et franciscains", 220, 98), ("Jésuites", 330, 112),
             ("Autres catholiques", 454, 82), ("Adversaires et interlocuteurs", 548, 80)]
    th, sc, je, au, ad = range(5)
    rows = [
        ("antérieurs", {ad: ["al-Warrāq"]}),
        ("XIIIᵉ s.", {th: ["Thomas d'Aquin"]}),
        ("XIVᵉ s.", {sc: ["Duns Scot", "Pierre Auriol"], ad: ["Crescas (v. 1398)"]}),
        ("XVᵉ s.", {th: ["Capréolus"]}),
        ("XVIᵉ s.", {th: ["Cajetan", "le Ferrarais", "Báñez"], je: ["Valentia", "Vázquez"]}),
        ("XVIIᵉ s.", {th: ["Jean de Saint-Thomas", "Gonet", "Contenson", "Salmanticenses"],
                     sc: ["Frassen"], je: ["Suárez", "Becanus (1620)", "Ruiz de Montoya (1625)", "Pétau"],
                     ad: ["Crell (1631)", "Wissowatius (1665)", "Leibniz (1669)¹", "Bayle (1697)"]}),
        ("XVIIIᵉ s.", {th: ["Billuart"], sc: ["Henno"], au: ["Habert", "Tournely"]}),
        ("XIXᵉ s.", {je: ["Franzelin", "Pesch"], au: ["Scheeben"]}),
        ("XXᵉ s.", {th: ["Garrigou-Lagrange", "Doronzo"], je: ["Billot", "Dalmau (1964)"]}),
        ("XXIᵉ s.", {ad: ["Tuggy (2003)", "Mullins (2013)", "Craig (2019)²", "Branson (2019)",
                         "Hijab (2024)"]}),
    ]
    y = 14
    for name, x, w in lanes:
        s_, h = para(x, y, w, "~^" + name + "^~", 10, anchor="middle")
        b.append(s_)
    y = 50
    b.append(line(20, y - 4, 620, y - 4, stroke=RED, sw=0.8))
    lh = 15
    for i, (cent, cells) in enumerate(rows):
        n_lines = max(len(v) for v in cells.values())
        rh = n_lines * lh + 12
        if i % 2 == 0:
            b.append(rect(20, y, 600, rh, fill=PAPER, stroke="none", rx=0))
        b.append(text(26, y + 15, "~" + cent + "~", 10.5))
        for k, names in cells.items():
            _, x, w = lanes[k]
            for j, nm in enumerate(names):
                ty = y + 15 + j * lh
                fill = RED if k == ad else INK
                b.append(f'<circle cx="{x + 3}" cy="{ty - 3.5}" r="1.8" fill="{fill}"/>')
                b.append(text(x + 9, ty, nm, 10, fill=INK))
        y += rh
    for _, x, _w in lanes:
        b.append(line(x - 6, 46, x - 6, y, stroke=RULE, sw=0.5))
    b.append(line(20, y, 620, y, stroke=RED, sw=0.8))
    s_, h = source(y + 8, "Placement par siècle d'activité, à titre indicatif ; les années entre parenthèses sont celles "
                          "d'œuvres citées dans l'étude. ¹ Leibniz défend la Trinité "
                          "contre Wissowatius. ² Craig, trinitaire, concède la prémisse de l'argument d'aséité.")
    b.append(s_)
    H = y + 8 + h + 8
    return n, H, "\n".join(b), ("Frise des auteurs et des écoles",
                               "Théologiens catholiques par école et adversaires, du XIIIe au XXIe siècle.")


# ---------------------------------------------------------------- aséité
def aseite():
    """Note 13 § 6.3 (Wissowatius, lettre à Boineburg, oct. 1665, arg. 5 ; Leibniz 1669),
    § 1.8 et § 8.2 (Mullins IP6, IP10, IP11), § 1.9 (Craig 2019), § 7 rang 6 (prémisse niée ;
    I, q. 33, a. 1 et 4), § 7 inférences (généalogie) ; 06 (Craig concède la prémisse) ;
    08 famille 7 (évaluation ; Bellarmin, Suárez) ; 04 Q. 3.1 (Pesch n. 506) ;
    05 A5 (Latran IV, DS 804-805)."""
    n = "aseite"
    b = []
    b.append(text(170, 22, "~^L'argument^~", 12, "middle"))
    b.append(text(470, 22, "~^La réponse^~", 12, "middle"))
    b.append(line(20, 30, 310, 30, stroke=RED, sw=0.6))
    b.append(line(330, 30, 620, 30, stroke=RED, sw=0.6))
    arg = [
        ("¤1.¤ Être Dieu, c'est être *a se* : n'avoir aucun principe d'exister ; ce qui a une cause de "
         "son existence n'a pas l'aséité.", "Wissowatius, arg. 5 ; Mullins IP6, IP10"),
        ("¤2.¤ Le Fils est *ab alio* : il reçoit l'être du Père, il a une cause de son existence.",
         "Mullins IP11"),
        ("¤3.¤ Donc le Fils n'est pas Dieu ; ou, s'il est *a se*, il n'est pas Fils.",
         "*aut est ab alio… aut non ab alio est sed a se ipso* (Wissowatius)"),
    ]
    y = 40
    apos = []
    for i, (t, src) in enumerate(arg):
        s_, h = block(20, y, 290, [(t, 10.2), (src, 9, G)], fill=ROSE if i == 2 else "#ffffff",
                      stroke=RED if i == 2 else INK)
        b.append(s_)
        apos.append((y, h))
        if i < 2:
            b.append(line(165, y + h, 165, y + h + 14, marker=f"{n}-a"))
        y += h + 16
    s_, hq = block(20, y, 290, [("Réplique anticipée : la question porte sur le Fils *quatenus est filius*, "
                                 "non *quatenus est essentia divina*.", 9.4, G)],
                   fill=PAPER, stroke=RULE, dash="3 2")
    b.append(s_)
    yl = y + hq
    rep = [
        ("(a)", "L'aséité est un attribut de l'essence : la même essence numérique, possédée par le Fils, "
                "est *a se*. *In ratione deitatis Filius et Spiritus non minus sunt a se quam Pater* (Pesch).", 0),
        ("(b)", "L'innascibilité est une notion du Père, non un attribut de la nature (*ST* I, q. 33, a. 1 et 4).", 0),
        ("(c)", "Principe n'est pas cause : la dépendance suit de la nouveauté d'une nature *alia numero*, non de "
                "l'origine comme telle (Bellarmin, Suárez) ; ni *actio* ni *dependentia*, mais un *influxus "
                "substantivus* (Pesch).", 1),
        ("(d)", "Latran IV, *Damnamus* (DS 804-805) : *illa res non est generans, neque genita* ; le Fils reçoit la "
                "substance du Père *sine ulla diminutione*.", 2),
    ]
    y = 40
    for lab, t, target in rep:
        s_, h = block(330, y, 290, [("~¤" + lab + "¤~ " + t, 9.8)], fill="#ffffff")
        b.append(s_)
        ty = apos[target][0] + apos[target][1] / 2
        b.append(path(f"M330,{y + h / 2} C320,{y + h / 2} 322,{ty} 312,{ty}", stroke=RED, sw=0.7,
                      dash="3 2", marker=f"{n}-r"))
        y += h + 10
    y = max(y, yl) + 18
    s_, hv = block(20, y, 600, [
        ("¤Évaluation¤ : la réponse résout sous une condition explicite — que ce qui est communiqué soit "
         "numériquement l'*esse* du Père (prémisse de foi, non démontrée) ; contre qui nie l'unité "
         "numérique, elle renvoie à la preuve positive de la consubstantialité.", 9.8)],
        fill=PAPER, stroke=RULE)
    b.append(s_)
    y += hv + 24
    b.append(text(20, y, "~^Filiation de l'argument^~", 11))
    b.append(line(20, y + 5, 620, y + 5, stroke=RED, sw=0.6))
    y += 16
    chain = [("Crell", "1631"), ("Wissowatius", "1665, lettre à Boineburg"), ("Mullins", "2013, 2017"),
             ("Craig", "2019 : concède la prémisse"), ("Brancatella", "2022"), ("Hijab", "2024, débat avec Craig")]
    bw, gap = 88, 14.4
    for i, (nm, d) in enumerate(chain):
        x = 20 + i * (bw + gap)
        s_, hc = block(x, y, bw, [("¤" + nm + "¤", 10, C), (d, 8.6, GC)], pad=4, minh=44,
                       fill="#ffffff", stroke=RULE)
        b.append(s_)
        if i:
            b.append(line(x - gap + 1, y + 22, x - 2, y + 22, marker=f"{n}-a", stroke=GREY))
    y += 44 + 10
    s_, h = source(y, "Les flèches rouges indiquent la prémisse que chaque élément de réponse distingue ou nie. "
                      "Voir ch. 5.")
    b.append(s_)
    H = y + h + 8
    return n, H, "\n".join(b), ("L'argument d'aséité et la réponse",
                               "Le Fils reçoit l'être, donc n'est pas a se, donc n'est pas Dieu : prémisses, "
                               "réponses (aséité de l'essence, principe non cause, Latran IV) et filiation de "
                               "l'argument de Wissowatius à Hijab.")


# ---------------------------------------------------------------- règles exégétiques
def regles_exegetiques():
    """Note 12, famille 12 (Takeaway ; table 12.13 ; inférences), 12.29 (Hilaire IX, 34),
    12.11 (Calvin, Inst. I, 13, 26)."""
    n = "regles_exegetiques"
    b = []
    rules = [
        ("Règle 1", "*forma Dei / forma servi*",
         "Est dit du Christ « moindre » ce qui lui revient selon la nature assumée, au point qu'il est "
         "moindre que lui-même et que le Saint-Esprit.",
         "Augustin, *De Trin.* I, 7, 14 ; I, 11, 22 ; II, 1, 2",
         "Jn 14, 28 ; Jn 20, 17 ; 1 Co 15, 28 ; 1 Tm 2, 5"),
        ("Règle 2", "*non inaequalitas sed nativitas*",
         "Certains textes ne disent ni l'égalité ni l'infériorité, mais seulement *de qui est* le Fils ; "
         "Augustin refuse de les verser au compte de l'humanité.",
         "Augustin, *De Trin.* II, 1, 2-3 ; Maldonat",
         "Jn 5, 19 ; Jn 5, 26"),
        ("Règle 3", "l'exclusive *solus*",
         "« Seul » exclut les faux dieux ou les créatures, non les personnes consubstantielles ; *solum* "
         "porte sur le prédicat.",
         "Grégoire de Nazianze ; Hilaire, *De Trin.* IX, 34 ; Maldonat ; Estius ; S. Thomas, *ST* I, q. 31, a. 4",
         "Jn 17, 3 ; 1 Co 8, 6"),
        ("Règle 4", "l'office ou l'appropriation",
         "Ce qui est dit du Père seul l'est à titre de principe sans principe.",
         "Maldonat sur Mt 24, 36 ; Estius sur 1 Co 15, 28 ; Calvin, *Inst.* I, 13, 26 (*ratione ordinis*)",
         "Mc 13, 32 ; Mt 24, 36 ; 1 Co 15, 28"),
    ]
    boxes = []
    for num, name, desc, src, vv in rules:
        boxes.append([("~^" + num + "^~ — ¤" + name + "¤", 11.5), (desc, 10),
                      ("¤Sources¤ : " + src, 9.2, G), ("¤Versets types¤ : " + vv, 9.4)])
    hs = [block(0, 0, 293, bx)[1] for bx in boxes]
    y = 12
    for r in range(2):
        rh = max(hs[2 * r], hs[2 * r + 1])
        for c in range(2):
            s_, _ = block(20 + c * 307, y, 293, boxes[2 * r + c], minh=rh, fill="#ffffff", gap=4)
            b.append(s_)
        y += rh + 14
    s_, h = block(20, y, 600, [
        ("¤Résidus avoués par les sources¤ : Mc 13, 32 (trois explications concurrentes, la plus reçue "
         "réfutée par Maldonat) ; Pr 8, 22 (quatre versions anciennes lisent « créer ») ; 1 Co 15, 28 "
         "(« le Fils lui-même »).", 9.8)], fill=ROSE, stroke=RED)
    b.append(s_)
    y += h + 8
    s_, h2 = source(y, "La règle 2 répond à l'accusation de solution *ad hoc* : elle vient du même auteur que la "
                       "première et refuse de verser Jn 5, 19 au compte de l'humanité. Voir ch. 8.")
    b.append(s_)
    H = y + h2 + 8
    return n, H, "\n".join(b), ("Les quatre règles de lecture des textes de subordination",
                               "Règles forma servi, nativitas, exclusive solus, office du Père, avec leurs sources et "
                               "versets types, et les résidus avoués.")


# ---------------------------------------------------------------- Guérard des Lauriers : étant ternaire
def gdl_ternaire():
    """Commentaire SCHEMA gdl_ternaire de ch9.md ; note 19, § P.1 (schéma I de « La struttura
    ternaria dell'ente creato », Renovatio 9, 1974, p. 455, lu sur image ; gloses françaises
    de A.2 (7)) ; ST pp. 470, 471, 474 ; Le péché et la durée de l'Ange, p. 5."""
    n = "gdl_ternaire"
    b = []
    x0, cw0, cw = 20, 132, 156          # colonne des constituants, puis trois fonctions
    cols = [("*essere posto*", "être posé"), ("*essere misurato*", "être mesuré"),
            ("*essere terminato*", "être terminé")]
    rows = [("*Supposto*", "ce qui est posé — suppôt"),
            ("*Essenza misurante*", "ce qui mesure — essence"),
            ("*Essere*", "ce qui termine — être")]
    cells = [
        [None, ("*Sostanza* (*ousia*)", "substance"), ("*Ente* (*on*), *ciò che ha l'essere*", "ce qui a l'être")],
        [("*Essenza sussistente*", "essence subsistante"), None, ("*essenza misurata*", "essence mesurée")],
        [("*Singolarità individuale*", "singularité individuelle"),
         ("*Forma ultima*, *forma formarum*", "forme ultime"), None],
    ]
    diag = ["*Ciò che è posto « di per sé »*", "*Ciò che misura « di per sé »*",
            "*Ciò che termina « di per sé »*"]
    # en-tête
    b.append(label(x0 + cw0 / 2, 20, "constituants", 9.2, fill=GREY))
    b.append(label(x0 + cw0 / 2, 31, "(*ternarietà costituente*)", 8.6, fill=GREY))
    b.append(text(x0 + cw0 + 1.5 * cw, 14, "~^Les trois fonctions de l'acte^~", 10.5, "middle"))
    hy = 22
    for j, (it, fr) in enumerate(cols):
        cx = x0 + cw0 + j * cw + cw / 2
        b.append(text(cx, hy + 12, it, 11, "middle"))
        b.append(text(cx, hy + 24, fr, 9, "middle", GREY))
    top = hy + 32
    b.append(line(x0, top, x0 + cw0 + 3 * cw, top, stroke=RED, sw=0.8))
    rh = 58
    for i, (it, fr) in enumerate(rows):
        y = top + i * rh
        s_, _ = block(x0, y + 4, cw0 - 6, [(it, 11.5), (fr, 9, G)], fill="#ffffff", stroke=RULE,
                      minh=rh - 8)
        b.append(s_)
        for j in range(3):
            x = x0 + cw0 + j * cw
            if i == j:
                s_, _ = block(x + 3, y + 4, cw - 6, [(diag[i], 10.2, C), ("~¤(*Atto*)¤~", 10, C)],
                              fill=ROSE, stroke=RED, minh=rh - 8)
            else:
                it2, fr2 = cells[i][j]
                s_, _ = block(x + 3, y + 4, cw - 6, [(it2, 10.2, C), (fr2, 9, GC)], fill="#ffffff",
                              stroke=RULE, minh=rh - 8)
            b.append(s_)
    bot = top + 3 * rh + 2
    b.append(label(x0 + cw0 + 1.5 * cw, bot + 12,
                   "diagonale : attribution « formelle » ; hors diagonale : désignations usuelles "
                   "(attribution « non formelle »)", 8.8, fill=GREY))
    # les deux flèches de marge
    y = bot + 34
    bw = 290
    s_l, hl = block(20, y, bw, [
        ("~*Ipsum Esse*~", 12, C),
        ("l'Un ouvert au Distinct : *Uno-Distinto*, *Semplicità*", 10, C),
        ("« Struttura ternaria », p. 470 ; *Le péché et la durée de l'Ange*, p. 5", 8.8, GC)],
        fill=ROSE, stroke=RED)
    s_r, hr = block(330, y, bw, [
        ("^Étant créé^", 11.5, C),
        ("l'unité résout en elle la distinction ; trois distinctions réelles (potentielle, constituante, "
         "fonctionnelle), qui n'existent pas dans l'Acte pur", 10, C),
        ("« Struttura ternaria », pp. 471, 474", 8.8, GC)], fill="#ffffff")
    hh = max(hl, hr)
    s_l, _ = block(20, y, bw, [
        ("~*Ipsum Esse*~", 12, C),
        ("l'Un ouvert au Distinct : *Uno-Distinto*, *Semplicità*", 10, C),
        ("« Struttura ternaria », p. 470 ; *Le péché et la durée de l'Ange*, p. 5", 8.8, GC)],
        fill=ROSE, stroke=RED, minh=hh)
    s_r, _ = block(330, y, bw, [
        ("^Étant créé^", 11.5, C),
        ("l'unité résout en elle la distinction ; trois distinctions réelles (potentielle, constituante, "
         "fonctionnelle), qui n'existent pas dans l'Acte pur", 10, C),
        ("« Struttura ternaria », pp. 471, 474", 8.8, GC)], fill="#ffffff", minh=hh)
    b += [s_l, s_r]
    b.append(path(f"M165,{y} L165,{bot + 20}", stroke=RED, marker=f"{n}-r"))
    b.append(path(f"M475,{y} L475,{bot + 20}", marker=f"{n}-a"))
    y += hh + 12
    s_, hv = block(20, y, 600, [
        ("¤Vestige, non image adéquate¤ : l'application à la Trinité n'est pas faite par l'auteur "
         "dans les textes lus.", 10, C)], fill=PAPER, stroke=RED, dash="3 2")
    b.append(s_)
    y += hv + 10
    s_, h = source(y, "Schéma I de « La struttura ternaria dell'ente creato », *Renovatio* 9 (1974), p. 455 "
                      "(trad. ital. M. Caselli, lu sur image) ; gloses françaises de l'étude. Voir ch. 9, § 9.3.")
    b.append(s_)
    H = y + h + 8
    return n, H, "\n".join(b), ("La structure ternaire de l'étant créé (Guérard des Lauriers, schéma I)",
                               "Tableau trois sur trois : constituants (suppôt, essence mesurante, être) "
                               "croisés avec les fonctions de l'acte (être posé, mesuré, terminé) ; en "
                               "regard, l'Ipsum Esse, Un ouvert au Distinct, et l'étant créé, où l'unité "
                               "résout la distinction. Vestige, non image adéquate.")


# ---------------------------------------------------------------- Guérard des Lauriers : sacrifice
def gdl_sacrifice():
    """Commentaire SCHEMA gdl_sacrifice de ch9.md (§ 9.6) ; note 20. Sigles du commentaire :
    S1 = « L'Offertoire de la Messe et le Nouvel Ordo Missæ » ; S3 = Breve esame critico (1969) ;
    S4 = « Marie est co-Rédemptrice », La Pensée catholique 152 (1974) ; S6 = Analyse du nouveau
    rite de la messe de 1969 (« L'Ordo Missae », La Pensée catholique 122) ; RT 1955 = « L'Immaculée-Conception, clé des privilèges
    de Marie », Revue thomiste 55 (1955) ; Réflexions = Réflexions sur le nouvel ordo missæ (1977)."""
    n = "gdl_sacrifice"
    b = []
    L, M, R = (20, 132), (170, 300), (488, 132)   # colonnes : x, largeur
    mx = M[0] + M[1] / 2
    # haut : Deo
    y = 12
    s_, hd = block(M[0], y, M[1], [
        ("~*Deo*~ : ¤toute la Trinité¤, destinataire", 12, C),
        ("*Suscipe, Sancta Trinitas* / *Placeat tibi, Sancta Trinitas*", 10, C),
        ("RT 1955, pp. 503-504 ; *Breve esame*, III, pp. 17-18", 8.6, GC)], fill=ROSE, stroke=RED)
    b.append(s_)
    s_, hs = block(R[0], y, R[1], [
        ("¤Satisfaction¤ = fruition d'une proportion, reflet de l'Égal intime à Toute Trinité "
         "(appropriation)", 9.4, C),
        ("Co-Réd., [21] 3", 8.4, GC)], fill="#ffffff", stroke=RULE)
    b.append(s_)
    b.append(line(R[0], y + hs / 2, M[0] + M[1] + 2, y + hs / 2, stroke=RULE, dash="2 2"))
    c1, h1 = block(L[0], y, L[1], [("« référé au Père, parce qu'il est Fils »", 9.4, C),
                                    ("RT 1955", 8.4, GC)], fill="#ffffff", stroke=RED, dash="3 2")
    c2, h2 = block(L[0], y + h1 + 8, L[1], [("agrément *ratione Personae* : Complaisance du Père", 9.4, C),
                                             ("Co-Réd., [233] 1", 8.4, GC)], fill="#ffffff", stroke=RED,
                   dash="3 2")
    b += [c1, c2]
    for cy in (y + h1 / 2, y + h1 + 8 + h2 / 2):
        b.append(line(L[0] + L[1], cy, M[0] - 2, min(cy, y + hd - 6), stroke=RED, sw=0.6, dash="2 2"))
    top_bottom = max(y + hd, y + h1 + 8 + h2, y + hs)
    # centre : le Christ
    cy0 = top_bottom + 58
    s_, hc = block(M[0], cy0, M[1], [
        ("^Le Christ^ offrant = oblat (He 9, 14)", 12, C),
        ("Anaphore (*ex parte offerentis*, cause formelle) ; immolation (Humanité seule) ; "
         "*terminatio* par le Verbe", 10, C),
        ("Co-Réd., [33] 1, [322]", 8.6, GC)], fill="#ffffff", stroke=INK, sw=1)
    b.append(s_)
    b.append(line(mx, cy0 - 2, mx, top_bottom + 2, stroke=RED, marker=f"{n}-r", sw=1.1))
    b.append(label(mx + 8, top_bottom + 25, "~*per Spiritum Sanctum*~", 11, "start"))
    b.append(label(mx + 8, top_bottom + 38, "*Breve esame*, V, p. 23 ; He 9, 14", 8.6, "start", GREY))
    # côtés
    e1, he1 = block(L[0], cy0, L[1], [("¤efficience¤ : Père, Fils, Esprit (commune)", 9.6, C),
                                       ("RT 1955", 8.4, GC)], fill=PAPER, stroke=RULE)
    e2, he2 = block(R[0], cy0, R[1], [("¤cause formelle et exemplaire¤ : le Verbe distinctement", 9.6, C),
                                       ("RT 1955", 8.4, GC)], fill=PAPER, stroke=RULE)
    b += [e1, e2]
    b.append(line(L[0] + L[1], cy0 + he1 / 2, M[0] - 2, cy0 + he1 / 2, stroke=RULE, dash="2 2"))
    b.append(line(R[0], cy0 + he2 / 2, M[0] + M[1] + 2, cy0 + he2 / 2, stroke=RULE, dash="2 2"))
    # bas : l'homme
    hy = cy0 + max(hc, he1, he2) + 58
    s_, hh = block(M[0], hy, M[1], [
        ("^L'homme^ : sacrifice de la religion naturelle (*sacrum facere*)", 11, C),
        ("offrande du pain et du vin", 10, C),
        ("Offertoire, I, 1-4", 8.6, GC)], fill="#ffffff")
    b.append(s_)
    b.append(line(mx, hy - 2, mx, cy0 + hc + 2, marker=f"{n}-a", sw=1.1))
    b.append(label(mx + 8, cy0 + hc + 30, "conversion / assomption", 10.5, "start"))
    s_, hm = block(R[0], hy + 4, R[1], [("Marie : oblation propre, en vertu de sa relation au Verbe", 8.8, C),
                                         ("Réflexions, 1977 ; Co-Réd., [331]", 8, GC)],
                   fill="#ffffff", stroke=RULE, dash="2 2", pad=5)
    b.append(s_)
    y = max(hy + hh, hy + 4 + hm) + 12
    s_, hv = block(20, y, 600, [("« va de Dieu à Dieu en passant par l'homme »", 10.5, C),
                                ("« L'Ordo Missae », *La Pensée catholique* 122 (1969)", 8.6, GC)],
                   fill=PAPER, stroke=RULE)
    b.append(s_)
    y += hv + 10
    s_, h = source(y, "Offertoire = « L'Offertoire de la Messe et le Nouvel Ordo Missæ » ; Co-Réd. = « Marie est "
                      "co-Rédemptrice », *La Pensée catholique* 152 (1974) ; *Breve esame critico del Novus Ordo "
                      "Missae* (1969) ; RT 1955 = « L'Immaculée-Conception, clé des privilèges de Marie », *Revue "
                      "thomiste* 55 ; Réflexions = *Réflexions sur le nouvel ordo missæ*. Voir ch. 9, § 9.6.")
    b.append(s_)
    H = y + h + 8
    return n, H, "\n".join(b), ("Le sacrifice offert à la Trinité (Guérard des Lauriers)",
                               "De l'homme au Christ offrant et oblat, puis, par l'Esprit Saint, à Dieu, "
                               "toute la Trinité, destinataire ; référé au Père parce qu'il est Fils.")


SCHEMAS = {f.__name__: f for f in (processions, distinctions, axiome, triangle, perfection, auriol,
                                       objections, ecoles, aseite, regles_exegetiques,
                                       gdl_ternaire, gdl_sacrifice,
                                       formalisation_structure, formalisation_logique)}


def main(names):
    os.makedirs(OUT, exist_ok=True)
    for nm in names or list(SCHEMAS):
        n, H, body, (title, desc) = SCHEMAS[nm]()
        with open(os.path.join(OUT, n + ".svg"), "w", encoding="utf-8") as fh:
            fh.write(svg(n, W, round(H), body, title, desc))
        print("schéma écrit :", n, f"({W}×{round(H)})")


if __name__ == "__main__":
    main(sys.argv[1:])
