#!/usr/bin/env python3
"""Génère les schémas SVG de l'étude dans ../schemas/NOM.svg.

Le contenu doctrinal de chaque schéma est tiré des notes de recherche
(research_notes/Morale conjugale corpus scolastique 1/ 01-14) ; les renvois figurent dans
les commentaires de chaque fonction. Aucun contenu n'est à compléter de mémoire :
toute modification doctrinale doit être reportée depuis les notes.

Usage : python3 schemas.py [nom …]   (sans argument : tous les schémas)
"""
import os
import sys

from svglib import (GREY, INK, PAPER, RED, ROSE, RULE, block, label, line, para, path,
                    rect, svg, text, width)

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "schemas")
W = 640
C = {"anchor": "middle"}
G = {"fill": GREY}
GC = {"fill": GREY, "anchor": "middle"}


def source(y, s, size=8.8):
    svg_, h = para(20, y, W - 40, s, size, fill=GREY)
    return svg_, h




# ---------------------------------------------------------------- utilitaires
def arbre(rows, titre, y0=42, right=310):
    """Arbre à gauche, gloses à droite (gabarit de la figure des distinctions de l'étude Trinité).
    rows : (niveau, nœud, glose ou None, en rouge ?)."""
    b = [text(330, 26, "~^" + titre + "^~", 10.5), line(330, 32, 620, 32, stroke=RED, sw=0.6)]
    y = y0
    xs = {0: 20, 1: 42, 2: 70, 3: 98}
    stack = {}
    for lvl, node, note, hot in rows:
        x = xs[lvl]
        nb, nh = block(x, y, right - x, [(node, 12 if lvl == 0 else 10.2)], pad=6,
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
        if lvl > 0:
            px, py = stack[lvl - 1]
            b.append(path(f"M{px},{py} V{y + nh / 2} H{x}", stroke=GREY, sw=0.7))
        stack[lvl] = (x + 10, y + nh)
        y += hh + 10
    return b, y


def tableau(cols, heads, rows, y=12, hot=None):
    """Tableau à lignes alternées. rows : listes de cellules [(texte, taille[, style]) …].
    hot : indices de lignes à marquer en rouge (filet gauche)."""
    b = [rect(20, y, 600, 24, fill=RED, stroke=RED, rx=2)]
    for (x, w), hd in zip(cols, heads):
        b.append(text(x + 6, y + 16, "^" + hd + "^", 10.2, fill="#ffffff"))
    top = y
    y += 24
    for i, cells in enumerate(rows):
        rh = max(block(x, y, w, c, pad=5, gap=1)[1] for (x, w), c in zip(cols, cells))
        b.append(rect(20, y, 600, rh, fill=PAPER if i % 2 == 0 else "#ffffff", stroke="none", rx=0))
        if hot and i in hot:
            b.append(line(21, y + 2, 21, y + rh - 2, stroke=RED, sw=2.4))
        for (x, w), c in zip(cols, cells):
            b.append(block(x, y, w, c, pad=5, gap=1, fill="none", stroke="none")[0])
        b.append(line(20, y + rh, 620, y + rh, stroke=RULE, sw=0.5))
        y += rh
    for x, _ in cols[1:]:
        b.append(line(x - 3, top + 24, x - 3, y, stroke=RULE, sw=0.5))
    b.append(rect(20, top, 600, y - top, fill="none", stroke=INK, sw=0.8, rx=2))
    return b, y


# ---------------------------------------------------------------- fins
def fins():
    """Note 04 (Thomas, Sent. IV d. 31 ; d. 33 q. 1 a. 1 : « principalem ejus finem, qui est bonum
    prolis » / « secundarium finem […] mutuum obsequium » ; triplex bonum) ; note 01 D2, D3, D6
    (Casti connubii, AAS 22, 543-549 et 561 : « secundarii fines, ut sunt mutuum adiutorium mutuusque
    fovendus amor et concupiscentiae sedatio […] dummodo salva semper sit intrinseca illius actus natura
    ideoque eius ad primarium finem debita ordinatio ») ; E5 (Saint-Office, 1er avril 1944, DS 3838) ;
    CIC 1917 can. 1013 § 1 (note 01) ; note 02 B1 (Pie XII, 29 oct. 1951)."""
    n = "fins"
    b = []
    s, h = block(170, 12, 300, [
        ("^Le mariage^ et l'usage du droit conjugal", 12.5, C),
        ("ordonnés par nature, *ex institutione divina*", 9.6, GC)], fill=PAPER)
    b.append(s)
    top = 12 + h + 40
    p, hp = block(20, top, 270, [
        ("~^Fin primaire^~", 12.5, C),
        ("*procreatio atque educatio prolis*", 10.8, C),
        ("(CIC 1917, can. 1013 § 1)", 9, GC),
        ("Thomas : *principalis finis, qui est bonum prolis*", 9.4, GC)], fill=ROSE, stroke=RED, sw=1.1)
    sec, hs = block(350, top, 270, [
        ("^Fins secondaires^", 12.5, C),
        ("*mutuum adiutorium*", 10.4, C),
        ("*mutuusque fovendus amor*", 10.4, C),
        ("*remedium concupiscentiae* / *concupiscentiae sedatio*", 10, C),
        ("Thomas : *secundarius finis […] mutuum obsequium*", 9.4, GC)], minh=hp)
    b += [p, sec]
    b.append(line(320, 12 + h, 320, top - 14, stroke=GREY, sw=0.8))
    b.append(path(f"M155,{top - 1} V{top - 14} H485 V{top - 1}", stroke=GREY, sw=0.8))
    ay = top + max(hp, hs) / 2
    b.append(line(348, ay, 292, ay, stroke=RED, sw=1.1, marker=f"{n}-r"))
    b.append(label(320, ay - 8, "~subordonnées~", 9.4))
    b.append(label(320, ay + 14, "*essentialiter*", 9, fill=GREY))
    y = top + max(hp, hs) + 18
    s, h2 = block(20, y, 600, [
        ("¤Casti connubii¤ (1930) : les époux peuvent *intendere* les fins secondaires, « *dummodo salva semper sit "
         "intrinseca illius actus natura ideoque eius ad primarium finem debita ordinatio* » (AAS 22, 561 ; DS 3718).",
         9.8),
        ("¤Saint-Office¤, 1er avril 1944 (DS 3838) : rejet de la thèse qui nie que la fin primaire soit la génération "
         "et l'éducation, ou qui tient les fins secondaires pour « *aeque principales et independentes* » — "
         "*Negative*.", 9.8)], fill="#ffffff", stroke=RULE)
    b.append(s)
    y += h2 + 10
    s, h3 = block(20, y, 600, [
        ("¤Les trois biens¤ (Augustin, repris par Thomas et *Casti connubii*) : ~*proles*~, *fides*, *sacramentum* — "
         "le *bonum prolis* tient le premier rang. Les biens sont des perfections du mariage ; les fins, ce à quoi "
         "il est ordonné : les deux listes ne se recouvrent pas terme à terme.", 9.6)], fill=PAPER, stroke=RULE)
    b.append(s)
    y += h3 + 8
    s_, hs_ = source(y, "Voir ch. 1. La fin primaire est dite de l'œuvre (*finis operis*) : elle ne requiert pas que chaque "
                        "acte soit fécond, mais qu'il ne soit pas privé de son ordination (Casti connubii, *ibid.*).")
    b.append(s_)
    return n, y + hs_ + 10, "\n".join(b), ("Les fins du mariage et leur hiérarchie",
                                           "Fin primaire (génération et éducation), fins secondaires subordonnées, "
                                           "selon Thomas, Casti connubii (1930) et le décret du Saint-Office (1944).")


# ---------------------------------------------------------------- sources de la moralité
def sources_moralite():
    """ST I-II q. 18 a. 2 (objet), a. 3 (circonstances), a. 4 et 6 (fin) ; adage
    « bonum ex integra causa, malum ex quocumque defectu » (q. 18 a. 4 ad 3 ; q. 19 a. 6 ad 1) ;
    application conjugale : note 01 D5 (Casti connubii, AAS 22, 559 : « actus ex interiore natura
    sua malos ») ; note 02 B1 (Pie XII 1951 : péché quant aux circonstances « salva substantia
    actus ») ; note 05 (Alphonse, l. 6 n. 912 : quatre fins de l'acte conjugal) ; note 04
    (Thomas, Sent. IV d. 26 q. 1 a. 3 ; d. 31 q. 2 a. 2)."""
    n = "sources_moralite"
    b = []
    cols = [(20, 120), (143, 215), (361, 259)]
    heads = ["Source", "Ce qu'elle est", "Application à l'acte conjugal"]
    rows = [
        [[("¤Objet¤", 11), ("*finis operis*", 9, G)],
         [("ce sur quoi porte l'acte par lui-même ; donne l'espèce morale première (I-II q. 18 a. 2)", 9.4)],
         [("acte *per se aptus ad generationem*, accompli *debito modo* : bon par son objet. Frustré "
           "(onanisme, instrument) : mauvais *ex interiore natura sua* (Casti connubii) — aucune fin ni "
           "circonstance ne le rend bon.", 9.4)]],
        [[("¤Fin¤", 11), ("*finis operantis*", 9, G)],
         [("ce que l'agent se propose ; peut ajouter une bonté ou une malice nouvelle (a. 4 et 6)", 9.4)],
         [("procréer, rendre le dû, se garder de l'incontinence : bons. Le seul plaisir, recherché sans "
           "exclure positivement la fin de l'œuvre : défaut véniel selon le commun des auteurs (Alphonse, "
           "n. 912 ; Innocent XI, prop. 9 condamnée).", 9.4)]],
        [[("¤Circonstances¤", 11), ("*quis, ubi, quando, quomodo…*", 9, G)],
         [("accidents qui aggravent, atténuent ou changent l'espèce (a. 3)", 9.4)],
         [("temps (maladie, grossesse), lieu, danger, scandale, excès : on peut pécher « *salva substantia "
           "actus* » (Pie XII, 1951) sans que l'acte change de nature.", 9.4)]],
    ]
    b2, y = tableau(cols, heads, rows, hot=[0])
    b += b2
    y += 12
    s, h = block(120, y, 400, [
        ("« *Bonum ex integra causa, malum ex quocumque defectu* »", 11, C),
        ("l'acte n'est bon que si objet, fin et circonstances le sont ensemble (I-II q. 18 a. 4 ad 3)", 9.2, GC)],
        fill=ROSE, stroke=RED)
    b.append(s)
    y += h + 10
    s_, hs = source(y, "Le filet rouge marque la source dont dépend la malice intrinsèque (ch. 4, 6). Voir ch. 0 et ch. 3.")
    b.append(s_)
    return n, y + hs + 10, "\n".join(b), ("Les sources de la moralité",
                                         "Objet, fin et circonstances, et leur application à l'acte conjugal.")


# ---------------------------------------------------------------- coopération
def cooperation():
    """Note 07 C5 (Prümmer, Manuale III, nn. 699-702, pp. 509-512 : quatre conditions ; « communis
    et vera » ; résistance aux instruments « communissime ») ; Merkelbach, Quaestiones (causa
    « mediocriter gravis ») ; note 02 A6 (Saint-Office 1851), A8 (6 avril 1853, DS 2795), A11
    (3 avril 1916, DS 3634), A12 (3 juin 1916, DS 3638-3640) ; note 01 D6 (Casti connubii,
    AAS 22, 561 : « pati potius quam patrare peccatum […] ob gravem omnino causam »)."""
    n = "cooperation"
    rows = [
        (0, "^Le conjoint innocent^ devant l'abus de l'autre", None, False),
        (1, "¤Coopération formelle¤ : il consent au péché, le veut ou s'y complaît",
         "« *Numquam licita* » (Prümmer, n. 701, 2) : c'est faire sien le péché d'autrui.", True),
        (1, "¤Coopération matérielle¤ : il pose un acte bon en soi dont l'autre abuse", None, False),
        (2, "¤Retrait¤ (*onanismus stricte dictus*) : l'acte posé par l'innocent reste naturel",
         "Licite à quatre conditions (Prümmer, n. 702) : 1. cause *proportionate gravis* (Merkelbach : "
         "*mediocriter gravis*) ; 2. attitude passive ; 3. effort pour détourner le conjoint ; 4. refus de "
         "toute complaisance intérieure. « *Communis et vera* », Pénitencerie 1916 (DS 3634) ; Casti "
         "connubii : « *pati potius quam patrare* ».", False),
        (2, "¤Instrument¤ (*congressus praeservativus*) : l'acte est vicié dès son début",
         "Jamais licite ; résistance positive, « *non sufficere resistentiam mere passivam* » "
         "(Prümmer, n. 701, sentence *communissime*). Saint-Office 1853 (DS 2795) ; Pénitencerie, "
         "3 juin 1916 (DS 3638-3640).", True),
        (2, "¤Usage contre nature¤ (*sodomia*)",
         "Refus absolu (Pénitencerie, 3 avril 1916, DS 3634).", True),
    ]
    b, y = arbre(rows, "Formelle ou matérielle ; nature de l'acte posé")
    s, h = source(y + 4, "En rouge : coopération toujours illicite. La différence entre retrait et instrument tient à "
                         "l'acte que pose l'innocent lui-même, non à l'intention de l'autre. Voir ch. 5.")
    b.append(s)
    return n, y + h + 14, "\n".join(b), ("La coopération du conjoint innocent",
                                        "Coopération formelle et matérielle à l'onanisme : retrait, instrument, "
                                        "usage contre nature, et les quatre conditions de Prümmer.")


# ---------------------------------------------------------------- continence périodique
def continence():
    """Note 02 A7 (Pénitencerie, 2 mars 1853, Matharan n. 481 : « dummodo nihil agant per quod
    conceptio impediatur »), A10 (16 juin 1880, DS 3148 : « inquietandos non esse » ; « caute »),
    A13 (20 juillet 1932, DS 3748 : « Provisum est »), B1 (Pie XII, 29 oct. 1951, AAS 43, 845-846 :
    « seri motivi […] indicazione medica, eugenica, economica e sociale »), B2 (26 nov. 1951) ;
    note 01 D6 (Casti connubii, AAS 22, 561 : temps inféconds) ; note 11 (Capellmann ; débat de 1873 ;
    rigoristes des années 1930 ; Griese)."""
    n = "continence"
    b = []
    ev = [
        ("1853", "Pénitencerie (à l'évêque d'Amiens)",
         "ne pas inquiéter ceux qui n'usent du mariage qu'aux jours inféconds, « *dummodo nihil agant per quod "
         "conceptio impediatur* »"),
        ("1880", "Pénitencerie, DS 3148",
         "« *inquietandos non esse* » ; le confesseur peut, *caute*, insinuer cette pratique à ceux qu'il n'a pu "
         "autrement détourner de l'onanisme"),
        ("1930", "*Casti connubii*",
         "n'agissent pas contre l'ordre de la nature ceux qui usent de leur droit « *etsi ob naturales sive temporis "
         "[…] causas nova inde vita oriri non possit* »"),
        ("1932", "Pénitencerie, DS 3748 (Ogino-Knaus)", "« *Provisum est* » par la réponse de 1880"),
        ("1951", "Pie XII aux sages-femmes (29 oct.)",
         "licite si de « *seri motivi* » — indication médicale, eugénique, économique et sociale — exemptent de la "
         "prestation positive ; sans eux, la volonté d'éviter habituellement la fécondité « *non può derivare che da "
         "un falso apprezzamento della vita* »"),
        ("1951", "Pie XII (26 nov.)", "espoir que la science médicale donne à cette méthode « *una base sufficientemente sicura* »"),
    ]
    b.append(text(20, 24, "~^Les réponses romaines^~", 10.5))
    b.append(line(20, 30, 620, 30, stroke=RED, sw=0.6))
    y = 40
    xL = 78
    for yr, who, what in ev:
        s1, h1 = para(xL + 16, y, 526, "¤" + who + "¤ — " + what, 9.6)
        b.append(f'<circle cx="{xL}" cy="{y + 6}" r="3.4" fill="{RED}"/>')
        b.append(text(24, y + 10, "^" + yr + "^", 11))
        b.append(s1)
        y += max(h1, 14) + 9
    b.append(line(xL, 44, xL, y - 12, stroke=RED, sw=0.7))
    y += 4
    cols = [(20, 196), (222, 196), (424, 196)]
    heads = ["Ce qui est jugé", "Condition", "Si elle manque"]
    rows = [
        [[("l'acte accompli aux jours inféconds", 9.6)],
         [("acte naturel, *debito modo* : rien n'empêche la conception", 9.6)],
         [("ce n'est plus la continence périodique, mais l'onanisme", 9.6, {"fill": RED})]],
        [[("le propos d'éviter l'enfant", 9.6)],
         [("motif grave et proportionné (Pie XII) ; durée selon la cause", 9.6)],
         [("péché contre la fin de l'état (gravité discutée par les auteurs)", 9.6)]],
        [[("les circonstances", 9.6)],
         [("accord des deux ; pas de danger d'incontinence", 9.6)],
         [("injustice envers le conjoint ; péché du fait du danger", 9.6)]],
    ]
    b2, y = tableau(cols, heads, rows, y=y)
    b += b2
    s_, hs = source(y + 8, "Voir ch. 7. Les conditions du tableau sont celles de Pie XII (1951) et des manuels ; la "
                           "question de 1932 les formulait (« *iustas et graves causas* », « *mutuo consensu* »), "
                           "la réponse se borne à renvoyer à 1880.")
    b.append(s_)
    return n, y + 8 + hs + 10, "\n".join(b), ("La continence périodique",
                                             "Les réponses romaines de 1853 à 1951 et les conditions de licéité.")



# ---------------------------------------------------------------- écoles
def ecoles():
    """Placement par siècle d'activité ; années = dates d'œuvres données par LEXIQUE_REF II
    (fiches des auteurs, d'après les notes 03-14) : Decretum v. 1140 ; Sanchez 1602 ; Busenbaum 1650 ;
    Concina 1751 ; Malthus 1798 ; Knowlton 1832 ; Capellmann 1877 ; Besant 1877 ; Bebel 1879 ;
    Engels 1884 ; Lehmkuhl 1902 ; Sanger 1920 ; Prümmer 1928 ; Russell 1929 ; Hildebrand 1929 ;
    Lambeth 1930 ; Doms 1935 ; Merkelbach 1936 ; Griese 1942 ; Beauvoir 1949 ; GdL 1952."""
    n = "ecoles"
    b = []
    lanes = [("Pères et scolastiques", 98, 108), ("Casuistes et saint Alphonse", 212, 110),
             ("Rigoristes", 328, 92), ("Manuels et moralistes", 426, 100), ("Adversaires", 532, 88)]
    pe, ca, ri, ma, ad = range(5)
    rows = [
        ("IVᵉ-Vᵉ s.", {pe: ["Augustin", "Jérôme"], ad: ["Jovinien", "manichéens"]}),
        ("VIᵉ-XIIᵉ s.", {pe: ["Grégoire le Grand"], ri: ["Gratien (v. 1140)", "Huguccio"]}),
        ("XIIIᵉ s.", {pe: ["Thomas d'Aquin", "Albert", "Bonaventure"]}),
        ("XVIᵉ s.", {ca: ["Sanchez (1602)"], ad: ["Luther", "Calvin"]}),
        ("XVIIᵉ s.", {ca: ["Busenbaum (1650)", "Lessius", "Salmanticenses"], ri: ["Habert"]}),
        ("XVIIIᵉ s.", {ca: ["Alphonse de Liguori"], ri: ["Concina (1751)"], ad: ["Malthus (1798)"]}),
        ("XIXᵉ s.", {ma: ["Gury", "Capellmann (1877)¹", "Génicot", "Noldin"],
                     ad: ["Knowlton (1832)", "Mill", "Besant (1877)", "Bebel (1879)", "Engels (1884)"]}),
        ("1900-1958", {ma: ["Lehmkuhl (1902)", "Vermeersch", "Prümmer (1928)", "Merkelbach (1936)",
                            "Griese (1942)", "Ford, Kelly", "Guérard des Lauriers²"],
                       ad: ["Sanger (1920)", "Stopes", "Russell (1929)", "Hildebrand (1929)³",
                            "Lambeth (1930)", "Doms (1935)³", "Beauvoir (1949)"]}),
    ]
    y = 14
    for name, x, w in lanes:
        s_, h = para(x, y, w, "~^" + name + "^~", 10, anchor="middle")
        b.append(s_)
    y = 50
    b.append(line(20, y - 4, 620, y - 4, stroke=RED, sw=0.8))
    lh = 15
    for i, (cent, cells) in enumerate(rows):
        rh = max(len(v) for v in cells.values()) * lh + 12
        if i % 2 == 0:
            b.append(rect(20, y, 600, rh, fill=PAPER, stroke="none", rx=0))
        b.append(text(26, y + 15, "~" + cent + "~", 10))
        for k, names in cells.items():
            _, x, w = lanes[k]
            for j, nm in enumerate(names):
                ty = y + 15 + j * lh
                b.append(f'<circle cx="{x + 3}" cy="{ty - 3.5}" r="1.8" fill="{RED if k == ad else INK}"/>')
                b.append(text(x + 9, ty, nm, 9.6))
        y += rh
    for _, x, _w in lanes:
        b.append(line(x - 6, 46, x - 6, y, stroke=RULE, sw=0.5))
    b.append(line(20, y, 620, y, stroke=RED, sw=0.8))
    s_, h = source(y + 8, "Placement indicatif ; les années sont celles d'œuvres citées dans l'étude. Rien après 1958. "
                          "¹ Médecin, non moraliste. ² *Dimensions de la foi* (1952), sur la virginité seulement. "
                          "³ Catholiques personnalistes, rangés parmi les adversaires pour la seule thèse des fins.")
    b.append(s_)
    return n, y + 8 + h + 8, "\n".join(b), ("Frise des auteurs et des écoles",
                                           "Pères, scolastiques, casuistes, rigoristes, manuels et adversaires, "
                                           "du IVe siècle à 1958.")


# ---------------------------------------------------------------- pratique
def pratique():
    """Synthèse du tableau du ch. 9, § 9.7 (lui-même tiré des notes 05, 06, 07, 08 : Alphonse
    l. 6 nn. 900-954 ; Sanchez disp. 11, 16, 17, 44 ; Lehmkuhl ; Génicot ; Merkelbach 1936 ;
    Prümmer ; Noldin-Heinzel ; Pénitencerie 1916 ; monitum 1952). Chaque case renvoie au §."""
    n = "pratique"
    b = []
    cols = [(20, 196, "Licite", INK), (222, 196, "Véniel de soi", INK), (424, 196, "Mortel", RED)]
    items = [
        ["union *per se apta*, avec une fin honnête ou sans exclure la fin primaire (9.1.1)",
         "temps de grossesse, d'allaitement, sauf danger grave (9.2.1)",
         "*situs* changé avec juste cause (9.2.3)",
         "simple désir de ne pas concevoir, sans moyen positif (9.2.5)",
         "baisers, étreintes, actes ordonnés à l'union (9.4.2-3)",
         "union aux temps agénésiques avec motif suffisant (9.6.2)",
         "union des époux stériles ou âgés (9.6.3)",
         "refus à la demande immodérée, de l'*amens*, de l'ivre (9.3.3)"],
        ["union pour le seul plaisir, les autres fins exclues (9.1.3)",
         "union pendant les règles ; relevailles sans cause (9.2.1)",
         "*situs* changé sans cause (9.2.3)",
         "fréquence immodérée (9.2.4)",
         "actes incomplets pour le seul plaisir, sans danger (9.4.3)",
         "refus rare, délai court, demande molle — ou rien (9.3.2)"],
        ["onanisme, par retrait ou instrument (9.5.1)",
         "*situs* rendant la conception impossible (9.2.3)",
         "union in *vas indebitum* (9.5.4)",
         "refus du devoir à une demande sérieuse et pressante (9.3.2)",
         "actes avec danger prochain de pollution, sans cause grave (9.4.4)",
         "union *mente adultera* ; en lieu sacré ou avec scandale (9.2.2, 9.2.5)",
         "se prêter au mari qui use d'un instrument (9.6.1)"],
    ]
    y = 12
    hs = []
    for (x, w, hd, col), lst in zip(cols, items):
        parts = [("~^" + hd + "^~" if col == RED else "^" + hd + "^", 12, C)]
        parts += [("· " + it, 9.4) for it in lst]
        hs.append(block(x, y, w, parts, pad=7, gap=4)[1])
    H0 = max(hs)
    for (x, w, hd, col), lst in zip(cols, items):
        parts = [("~^" + hd + "^~" if col == RED else "^" + hd + "^", 12, C)]
        parts += [("· " + it, 9.4) for it in lst]
        b.append(block(x, y, w, parts, pad=7, gap=4, minh=H0, fill=ROSE if col == RED else PAPER,
                       stroke=col, sw=1 if col == RED else 0.8)[0])
    y += H0 + 12
    s, h = block(20, y, 600, [
        ("^Questions disputées^ (§ 9.7, *disputé*)", 11),
        ("achèvement de l'épouse après l'onanisme du mari (Génicot / Lehmkuhl, Noldin-Heinzel) ; attouchements "
         "sur soi-même, le conjoint absent (Alphonse n. 936 / Sanchez, Génicot) ; *amplexus reservatus* "
         "(disputé en thèse, fermé en pratique par le *monitum* de 1952) ; refus pour la pauvreté et le "
         "nombre des enfants (Alphonse n. 941 / Noldin-Heinzel n. 92).", 9.4)], fill="#ffffff", stroke=RULE)
    b.append(s)
    y += h + 8
    s_, hs_ = source(y, "Qualification *de soi* : une circonstance (danger, scandale, vœu, mépris) peut aggraver. Le "
                        "détail, la certitude et les auteurs de chaque cas sont au tableau du § 9.7.")
    b.append(s_)
    return n, y + hs_ + 10, "\n".join(b), ("La pratique : licite, véniel, mortel",
                                           "Classement par les manuels des principaux cas de la vie conjugale, "
                                           "avec les questions disputées.")


# ---------------------------------------------------------------- objections
def _pastille(cx, cy, v):
    if v == "R":
        return f'<circle cx="{cx}" cy="{cy}" r="4.2" fill="{INK}"/>'
    if v == "P":
        return (f'<circle cx="{cx}" cy="{cy}" r="4.2" fill="#ffffff" stroke="{INK}" stroke-width="0.9"/>'
                f'<path d="M{cx},{cy - 4.2} A4.2,4.2 0 0 1 {cx},{cy + 4.2} z" fill="{INK}"/>')
    if v == "D":
        return f'<circle cx="{cx}" cy="{cy}" r="4" fill="#ffffff" stroke="{GREY}" stroke-width="1.2"/>'
    return f'<circle cx="{cx}" cy="{cy}" r="4.2" fill="#ffffff" stroke="{RED}" stroke-width="1.6"/>'


def objections():
    """Verdicts repris des tableaux « Confrontation et jugement » des ch. 1-12 (§ 1.10, 2.10, 3.9,
    4.9, 5.8, 6.10, 7.10, 8.9, 9.9, 10.8, 11.11, 12.6.4). Un verdict double (« résout ; difficulté
    résiduelle sur … ») est marqué par sa pastille principale suivie d'un point rouge."""
    n = "objections"
    b = []
    cols = [(20, 150), (173, 196), (372, 248)]
    heads = ["Chapitre", "Principaux adversaires", "Verdicts (une pastille par objection)"]
    rows = [
        ("¤1.¤ Fins du mariage", "Doms, Krempel ; Stopes, Key, Russell ; Lambeth 1930",
         "R R R R P R", ""),
        ("¤2.¤ Devoir conjugal", "Wollstonecraft, Mill, Bebel, Engels, Key ; Jérôme",
         "R R R P R+", "charge des enfants comme excuse"),
        ("¤3.¤ Licéité et plaisir", "Huguccio, Habert, Concina ; laxistes (prop. 9) ; Stopes",
         "R P R R P R", ""),
        ("¤4.¤ Onanisme", "Malthus, Knowlton, Besant, Sanger, Stopes ; Lambeth ; Russell",
         "R R+D R P R D R", ""),
        ("¤5.¤ Coopération", "rigoristes ; laxistes ; querelle des causes",
         "R R P R X R", "achèvement de l'épouse"),
        ("¤6.¤ Stérilisation", "eugénistes ; partisans d'une totalité élargie",
         "R R X R R D", "stérilisation pénale"),
        ("¤7.¤ Continence périodique", "Salsmans, Ter Haar, Griese ; Stopes, Besant, Sanger",
         "R P R R R X", "mesure des motifs graves"),
        ("¤8.¤ Actes annexes", "rigoristes ; « tout est permis » ; *amplexus reservatus*",
         "R R X P R P", "*amplexus reservatus* (thèse)"),
        ("¤9.¤ Pratique", "Key, Stopes ; scrupule ; critiques rigoristes",
         "D R P+", "Alphonse n. 916, 936 ; achèvement"),
        ("¤10.¤ Virginité et mariage", "Jovinien ; Luther, Augsbourg, Calvin ; Knowlton, Sanger, Key",
         "R R R R R R R", ""),
        ("¤11.¤ Écriture", "Calvin, Luther ; Russell, Mill, Key, Engels ; lecture du lévirat",
         "R P R P R R R R R R R R P R R", ""),
        ("¤12.¤ Références", "objections contre Alphonse, Merkelbach, Prümmer",
         "P R+ D R", "physiologie d'Alphonse"),
    ]
    b2 = [rect(20, 12, 600, 24, fill=RED, stroke=RED, rx=2)]
    for (x, w), hd in zip(cols, heads):
        b2.append(text(x + 6, 28, "^" + hd + "^", 10, fill="#ffffff"))
    b += b2
    y = 36
    for i, (ch, adv, vs, res) in enumerate(rows):
        c1 = [(ch, 10)]
        c2 = [(adv, 8.9)]
        toks = vs.split()
        per_line = 15
        nlines = (len(toks) + per_line - 1) // per_line
        hres = block(cols[2][0], y, cols[2][1], [(res, 8.6, {"fill": RED})], pad=5)[1] if res else 0
        rh = max(block(cols[0][0], y, cols[0][1], c1, pad=5)[1], block(cols[1][0], y, cols[1][1], c2, pad=5)[1],
                 14 * nlines + 10 + (hres - 6 if res else 0))
        b.append(rect(20, y, 600, rh, fill=PAPER if i % 2 == 0 else "#ffffff", stroke="none", rx=0))
        b.append(block(cols[0][0], y, cols[0][1], c1, pad=5, fill="none", stroke="none")[0])
        b.append(block(cols[1][0], y, cols[1][1], c2, pad=5, fill="none", stroke="none")[0])
        x0 = cols[2][0] + 10
        for k, t in enumerate(toks):
            cx = x0 + (k % per_line) * 15
            cy = y + 11 + (k // per_line) * 14
            mixed = t.endswith("+")
            parts = t.rstrip("+").split("+")
            b.append(_pastille(cx, cy, parts[0]))
            if len(parts) > 1:
                b.append(f'<circle cx="{cx + 6}" cy="{cy - 4}" r="2.2" fill="{GREY}"/>')
            if mixed:
                b.append(f'<circle cx="{cx + 6}" cy="{cy - 4}" r="2.2" fill="{RED}"/>')
        if res:
            b.append(block(cols[2][0], y + 14 * nlines + 2, cols[2][1], [("résidu : " + res, 8.6, {"fill": RED})],
                           pad=5, fill="none", stroke="none")[0])
        b.append(line(20, y + rh, 620, y + rh, stroke=RULE, sw=0.5))
        y += rh
    for x, _ in cols[1:]:
        b.append(line(x - 3, 36, x - 3, y, stroke=RULE, sw=0.5))
    b.append(rect(20, 12, 600, y - 12, fill="none", stroke=INK, sw=0.8, rx=2))
    y += 16
    lx = 20
    for v, lab in (("R", "résout"), ("P", "résout au sens probable"), ("D", "déplace"),
                   ("X", "difficulté résiduelle")):
        b.append(_pastille(lx + 5, y - 3, v))
        b.append(text(lx + 14, y, lab, 9.4))
        lx += 14 + width(lab, 9.4) + 22
    b.append(f'<circle cx="{lx + 4}" cy="{y - 4}" r="2.2" fill="{RED}"/>')
    b.append(text(lx + 11, y, "avec résidu", 9.4))
    s_, h = source(y + 8, "Petit point gris : verdict partagé (ch. 4 : résout pour la santé, déplace pour la liberté). Aucun verdict "
                          "*contourne*. Les verdicts sont ceux des tableaux de chaque chapitre, récapitulés au § 13.2.")
    b.append(s_)
    return n, y + 8 + h + 8, "\n".join(b), ("Matrice des objections",
                                           "Les objections des chapitres 1 à 12, leurs principaux adversaires et "
                                           "les verdicts : résout, résout au sens probable, déplace, difficulté "
                                           "résiduelle.")


SCHEMAS = {f.__name__: f for f in (fins, sources_moralite, cooperation, continence, ecoles, pratique, objections)}


def main(names):
    os.makedirs(OUT, exist_ok=True)
    for nm in names or list(SCHEMAS):
        n, H, body, (title, desc) = SCHEMAS[nm]()
        with open(os.path.join(OUT, n + ".svg"), "w", encoding="utf-8") as fh:
            fh.write(svg(n, W, round(H), body, title, desc))
        print("schéma écrit :", n, f"({W}×{round(H)})")


if __name__ == "__main__":
    main(sys.argv[1:])
