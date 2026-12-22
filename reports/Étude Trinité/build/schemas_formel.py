"""Planches de formalisation de la thèse (ch. 10, § 10.1.6).

Instrument de lecture propre à l'étude : les symboles ne sont pas ceux des auteurs.
Chaque axiome renvoie au texte du magistère ou de saint Thomas déjà lu et cité dans
l'étude (Annexe T-0.1, T-0.3 ; ch. 1, § 1.3-1.5 ; ch. 3, § 3.6-3.8 ; ch. 6, § 6.6 ;
ch. 10, § 10.1-10.3). Les dérivations (orientations, dénombrement, matrice) sont des
gloses de l'étude, signalées comme telles dans les planches.

Sources utilisées (toutes [L] dans l'étude) :
  Tolède XI, DS 525 (« ipse enim a nullo originem ducit ») — Annexe T-0.1 ;
  Latran IV, DS 804-805 (« quaelibet trium personarum est illa res » ; « illa res non
    est generans, neque genita, nec procedens ») — ch. 0, § 0.1 ; ch. 10, § 10.1.2 ;
  Florence, DS 1300 (« tamquam ab uno principio et unica spiratione ») — Annexe T-0.3 ;
    DS 1330 (« omniaque sunt unum, ubi non obviat relationis oppositio ») ;
    DS 1331 (« principium sine principio » ; « Filius quidquid est aut habet, habet a
    Patre ») ; DS 1332 (« ipsarum distinctionem realem ») ;
  Vatican I, DS 3015-3017, 3041 — Annexe T-0.4 ; ch. 10, § 10.3 ;
  S. Thomas, I, q. 27, a. 5 et ad 3 (T-6.1) ; q. 28, a. 2 ; q. 28, a. 3, ad 1 (T-1.x) ;
    q. 30, a. 3, ad 2 ; q. 32, a. 1, ad 2 ; q. 41, a. 2 ;
  Capréolus (§ 3.7), Billot (§ 3.6), Frassen (§ 0.2.2), Billuart (§ 10.3), Valentia
    (T-1.8), Vázquez (T-1.10), Habert (schéma « processions »), Guérard des Lauriers
    (ch. 2, § 2.5 : « opposition dans l'identité »).
"""
from svglib import (GREY, INK, PAPER, RED, ROSE, RULE, block, label, line, para, path,
                    rect, text, width)

W = 640
C = {"anchor": "middle"}
G = {"fill": GREY}
GC = {"fill": GREY, "anchor": "middle"}


def titre(b, y, s):
    b.append(text(20, y, f"~^{s}^~", 11))
    b.append(line(20, y + 5, 620, y + 5, stroke=RED, sw=0.6))
    return y + 14


def table(b, y, rows, cols, sizes, sep=True, pad=4):
    """rows : listes de chaînes ; cols : [(x, largeur)] ; renvoie y final."""
    for r in rows:
        hs, svgs = [], []
        for (x, w), s, sz in zip(cols, r, sizes):
            sv, h = para(x, y + pad, w, s, sz)
            svgs.append(sv)
            hs.append(h)
        b.extend(svgs)
        y += max(hs) + 2 * pad
        if sep:
            b.append(line(20, y, 620, y, stroke=RULE, sw=0.4))
    return y


def noeud(b, x, y, s, r=17, hot=False):
    b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{ROSE if hot else "#ffffff"}" '
             f'stroke="{RED if hot else INK}" stroke-width="0.9"/>')
    b.append(text(x, y + 5, f"^{s}^", 14, "middle"))


def fleche(b, x1, y1, x2, y2, r1=17, r2=17, **kw):
    import math
    d = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / d, (y2 - y1) / d
    b.append(line(x1 + ux * r1, y1 + uy * r1, x2 - ux * (r2 + 1), y2 - uy * (r2 + 1), **kw))


# ------------------------------------------------------------------ planche I
def formalisation_structure():
    n = "formalisation_structure"
    b = []
    s, h = block(20, 10, 600, [
        ("^Planche I — Des articles de foi au nombre trois^", 13.5, C),
        ("Formalisation de l'étude : les symboles sont un instrument de lecture, non une thèse des auteurs ; "
         "chaque axiome est un texte déjà cité, chaque dérivation une glose de l'étude.", 9.4, GC)],
        fill=ROSE, stroke=RED)
    b.append(s)
    y = titre(b, 10 + h + 20, "I. Langage et axiomes")
    y = table(b, y, [[
        "¤Langage¤",
        "*E* : l'essence (*illa res*) ; P, F, S : les Personnes ; *x* ≐ *y* : identité réelle (*secundum rem*) ; "
        "*x* ≡ *y* : identité adéquate (*re et ratione*) ; *x* → *y* : « *y* procède de *x* » ; "
        "Opp(*x*, *y*) ⇔ *x* → *y* ∨ *y* → *x* (opposition relative d'origine)."]],
        [(20, 70), (95, 525)], [10, 10])
    ax = [
        ("A0", "P ≠ F ∧ F ≠ S ∧ P ≠ S",
         "Florence, DS 1332 : Sabellius condamné pour avoir supprimé « *ipsarum distinctionem realem* »."),
        ("A1", "∀*x* ∈ {P, F, S} : *x* ≐ *E*",
         "Latran IV, DS 804 : « *quaelibet trium personarum est illa res* »."),
        ("A2", "¬(*E* → *x*) ∧ ¬(*x* → *E*)",
         "Latran IV, DS 804-805 : « *illa res non est generans, neque genita, nec procedens* »."),
        ("A3", "¬Opp(*x*, *y*) ⇒ *x* = *y*",
         "Florence, DS 1330 : « *omniaque sunt unum, ubi non obviat relationis oppositio* » "
         "(règle de foi ; contraposée : toute distinction est une opposition d'origine)."),
        ("A4", "¬(*y* → P) ; F reçoit de P seul",
         "Tolède XI, DS 525 : « *ipse enim a nullo originem ducit* » ; Florence, DS 1331 : P "
         "« *principium sine principio* », « *Filius quidquid est aut habet, habet a Patre* »."),
        ("A5", "deux processions, un terme chacune",
         "*ST* I, q. 27, a. 5 : « *non sunt nisi duae, scilicet intelligere et velle* » ; "
         "ad 3 : « *unum verbum perfectum, et unus amor perfectus* »."),
        ("A6", "P → S et F → S par une seule spiration",
         "Florence, DS 1300 : « *tamquam ab uno principio et unica spiratione* »."),
    ]
    y = table(b, y, [[f"~¤{a}¤~", f, s_] for a, f, s_ in ax],
              [(20, 34), (58, 180), (246, 374)], [10.5, 10.5, 9.4], pad=3)

    # ---------------------------------------------------------- II. théorème
    y = titre(b, y + 22, "II. Le graphe d'origine : dérivation")
    s, h = block(20, y, 600, [
        ("¤Théorème¤ (*ex suppositione fidei*). Sous A0-A6, l'origine est l'ordre total P → F → S ; "
         "il y a 1 + 2 = 3 Personnes, 4 relations réelles, 5 notions, et ni plus ni moins.", 10.6)],
        fill="#ffffff", stroke=RED, sw=0.9)
    b.append(s)
    y += h + 12
    top = y
    # grille des 8 orientations de K3
    PF, PS, FS = 0, 1, 2
    cell_w, cell_h = 62, 54
    for k in range(8):
        o = [(k >> i) & 1 for i in range(3)]  # 1 = sens « naturel » (P→F, P→S, F→S)
        cx = 22 + (k % 4) * cell_w
        cy = top + (k // 4) * cell_h
        Pp, Fp, Sp = (cx + 29, cy + 9), (cx + 9, cy + 38), (cx + 49, cy + 38)
        edges = [((Pp, Fp) if o[PF] else (Fp, Pp)), ((Pp, Sp) if o[PS] else (Sp, Pp)),
                 ((Fp, Sp) if o[FS] else (Sp, Fp))]
        into = {"P": 0, "F": 0, "S": 0}
        nm = {Pp: "P", Fp: "F", Sp: "S"}
        for a_, z in edges:
            into[nm[z]] += 1
        cyc = sorted(into.values()) == [1, 1, 1]
        src_p = into["P"] == 0
        final = o == [1, 1, 1]
        fill = ROSE if final else ("#ffffff" if not src_p else PAPER)
        b.append(rect(cx, cy, cell_w - 4, cell_h - 6, fill=fill, stroke=RED if final else RULE,
                      sw=0.9 if final else 0.5))
        for (x1, y1), (x2, y2) in edges:
            fleche(b, x1, y1, x2, y2, r1=5, r2=5, stroke=GREY if not final else INK, sw=0.7,
                   marker=f"{n}-a")
        for (px, py), lt in ((Pp, "P"), (Fp, "F"), (Sp, "S")):
            b.append(text(px, py + 3.2, lt, 8.5, "middle"))
        if cyc:
            b.append(line(cx + 3, cy + 3, cx + cell_w - 7, cy + cell_h - 9, stroke=RED, sw=1.1))
            b.append(line(cx + cell_w - 7, cy + 3, cx + 3, cy + cell_h - 9, stroke=RED, sw=1.1))
    gy = top + 2 * cell_h + 2
    proof = [
        "~(1)~ A0 et A3 : deux Personnes distinctes sont toujours reliées par une origine ; le graphe est "
        "une orientation complète de trois sommets : 2³ = 8 cas.",
        "~(2)~ A4 (*a nullo*) : P est source. Les 2 orientations cycliques (barrées) n'ont pas de source ; "
        "des 6 ordres totaux, 2 ont P pour source (fond crème).",
        "~(3)~ A4 (*habet a Patre*) exclut S → F ; A3 exige une origine entre F et S : donc F → S "
        "(case rouge). Le *Filioque*, que Florence définit (DS 1300), est ici la seule issue (glose de l'étude).",
        "~(4)~ A5 : un principe sans principe et un terme par procession ; un quatrième sommet n'aurait "
        "aucune procession dont il soit le terme : |{P, F, S}| = 1 + 2 = 3.",
    ]
    py = gy + 2
    for p_ in proof:
        sv, hh = para(22, py, 244, p_, 9.2)
        b.append(sv)
        py += hh + 3
    left_bottom = py

    # grand graphe
    Px, Py = 455, top + 24
    Fx, Fy = 318, top + 178
    Sx, Sy = 590, top + 178
    Jx, Jy = 488, top + 136
    noeud(b, Px, Py, "P")
    noeud(b, Fx, Fy, "F")
    noeud(b, Sx, Sy, "S")
    fleche(b, Px, Py, Fx, Fy, marker=f"{n}-a", sw=1)
    # spiration : un seul principe
    fleche(b, Px, Py, Jx, Jy, r2=0, sw=1)
    fleche(b, Fx, Fy, Jx, Jy, r2=0, sw=1)
    fleche(b, Jx, Jy, Sx, Sy, r1=0, marker=f"{n}-r", stroke=RED, sw=1.1)
    b.append(f'<circle cx="{Jx}" cy="{Jy}" r="3.4" fill="{RED}"/>')
    b.append(label(372, top + 92, "génération", 10, "end"))
    b.append(label(372, top + 104, "(intellect)", 9, "end", GREY))
    b.append(label(Jx + 8, Jy - 10, "~*spa*~ : une seule (A6)", 9.5, "start"))
    b.append(label(Jx + 8, Jy + 3, "spiration (volonté)", 9.2, "start", GREY))
    # relations aux extrémités
    b.append(label(Px - 40, Py + 32, "*pat*", 10.5))
    b.append(label(Fx + 2, Fy - 30, "*fil*", 10.5))
    b.append(label(Sx - 6, Sy - 30, "*spp*", 10.5))
    # degrés
    b.append(label(Px + 24, Py - 4, "in(P) = ∅ ⇒ *innascibilitas*", 9.2, "start"))
    b.append(label(Px + 24, Py + 9, "out(P) = {F, S}", 9.2, "start", GREY))
    b.append(label(Fx - 16, Fy + 32, "in(F) = {P}, out(F) = {S}", 9.2, "start", GREY))
    b.append(label(Sx - 8, Sy + 32, "in(S) = {P, F} ≐ un principe", 9.2, "end", GREY))
    b.append(label(Sx - 8, Sy + 44, "out(S) = ∅", 9.2, "end", GREY))
    right_bottom = Sy + 50
    y = max(left_bottom, right_bottom) + 8
    # chaîne de dénombrement
    chain = [
        [("¤3 arêtes¤", 10.5, C), ("P → F, P → S, F → S", 9, GC)],
        [("¤3 couples opposés¤", 10.5, C), ("actif / passif à chaque arête", 9, GC)],
        [("¤4 relations réelles¤", 10.5, C), ("*pat*, *fil*, *spa*, *spp* : A6 fond les deux *spa*", 9, GC)],
        [("¤5 notions¤", 10.5, C), ("+ *innascibilitas* : in(P) = ∅, notion négative", 9, GC)],
        [("¤3 Personnes¤", 10.5, C), ("*spa*, commune à P et F, n'oppose ni l'un ni l'autre", 9, GC)],
    ]
    bw = 108
    hh = max(block(0, 0, bw, c)[1] for c in chain)
    for i, c in enumerate(chain):
        x = 20 + i * (bw + 15)
        s, _ = block(x, y, bw, c, minh=hh, fill=ROSE if i == 4 else "#ffffff",
                     stroke=RED if i == 4 else RULE, pad=5)
        b.append(s)
        if i:
            b.append(line(x - 14, y + hh / 2, x - 2, y + hh / 2, marker=f"{n}-a", sw=0.8))
    y += hh + 18

    # ---------------------------------------------------------- III. matrice
    y = titre(b, y, "III. Identité et distinction : la matrice")
    keys = ["*E*", "P", "F", "S", "*spa*"]
    # 0 = ≡ ; 1 = ≐ (raison distincte) ; 2 = ≠ par opposition
    M = {
        (0, 1): (1, ""), (0, 2): (1, ""), (0, 3): (1, ""), (0, 4): (1, ""),
        (1, 2): (2, "*pat*/*fil*"), (1, 3): (2, "*spa*/*spp*"), (2, 3): (2, "*spa*/*spp*"),
        (1, 4): (1, ""), (2, 4): (1, ""), (3, 4): (2, "*spa*/*spp*"),
    }
    cw, ch_ = 50, 27
    mx, my = 66, y + 22
    for j, k in enumerate(keys):
        b.append(text(mx + j * cw + cw / 2, my - 7, k, 11, "middle"))
        b.append(text(mx - 8, my + j * ch_ + ch_ / 2 + 4, k, 11, "end"))
    for i in range(5):
        for j in range(5):
            if i == j:
                kind, lab = 0, ""
            else:
                kind, lab = M[(min(i, j), max(i, j))]
            x, yy = mx + j * cw, my + i * ch_
            fill = {0: PAPER, 1: "#ffffff", 2: ROSE}[kind]
            b.append(rect(x, yy, cw, ch_, fill=fill, stroke=RULE, sw=0.5, rx=0))
            sym = {0: "≡", 1: "≐", 2: "~≠~"}[kind]
            b.append(text(x + cw / 2, yy + (12 if lab else 18), sym, 13 if not lab else 11, "middle"))
            if lab:
                b.append(text(x + cw / 2, yy + 23, lab, 8, "middle", GREY))
    mb = my + 5 * ch_
    leg = [
        "¤≡¤ identité adéquate : une équivalence, mais réduite à la diagonale.",
        "¤≐¤ identité réelle, raisons distinctes (distinction virtuelle des thomistes, formelle "
        "des scotistes, « *ratione tantum* » de Bellarmin : ch. 3, § 3.8). Réflexive, symétrique, "
        "~mais non transitive~ : *E* ≐ P et *E* ≐ F, et pourtant P ≠ F ; de même *spa* ≐ P, *spa* ≐ F "
        "(Habert : la spiration active ne se distingue que virtuellement de la paternité et de la filiation).",
        "~¤≠¤~ distinction réelle : elle ne naît que d'un couple opposé (A3), indiqué dans la case. "
        "Les deux colonnes *E* et *spa* ont la même forme : ce qui n'est opposé à rien est réellement "
        "identique à tout.",
        "C'est, en figure, la « relation, opposition dans l'identité » de Guérard des Lauriers "
        "(ch. 2, § 2.5), et toute la matière de l'axiome *quae sunt eadem uni tertio* (Planche II).",
    ]
    ly = y + 4
    for s_ in leg:
        sv, hh2 = para(330, ly, 290, s_, 9.3)
        b.append(sv)
        ly += hh2 + 5
    y = max(mb, ly) + 10
    s, h2 = para(20, y, 600, "Sources : Tolède XI, DS 525 ; Latran IV, DS 804-805 ; Florence, DS 1300, 1330-1332 ; "
                 "S. Thomas, *ST* I, q. 27, a. 5 ; q. 32, a. 1, ad 2 ; Habert, *De Deo Trino*, cap. IX. "
                 "Les étapes (1)-(4), le compte des orientations et la matrice sont de l'étude.", 8.8, fill=GREY)
    b.append(s)
    H = y + h2 + 10
    return n, H, "\n".join(b), (
        "Planche I — Des articles de foi au nombre trois",
        "Formalisation : langage et axiomes tirés du magistère ; dérivation du graphe d'origine "
        "P → F → S parmi les huit orientations possibles ; dénombrement des relations, notions et "
        "Personnes ; matrice d'identité et de distinction.")


# ------------------------------------------------------------------ planche II
def formalisation_logique():
    n = "formalisation_logique"
    b = []
    s, h = block(20, 10, 600, [
        ("^Planche II — Pourquoi aucune objection ne conclut^", 13.5, C),
        ("Toute objection prétend une dérivation Φ ∪ Π ⊢ ⊥ : les articles de foi Φ (A0-A6, Planche I) "
         "et des principes de raison Π mènent à la contradiction. L'analyse cherche dans Π la prémisse qui "
         "ne vaut de Dieu que prise univoquement.", 9.6, GC)],
        fill=ROSE, stroke=RED)
    b.append(s)
    y = titre(b, 10 + h + 20, "IV. L'axiome d'identité comparée, en forme")
    # le syllogisme
    sx = 20
    rows = [
        ("Majeure", "P ≐ *E*", "« le Père est cette réalité »"),
        ("Mineure", "F ≐ *E*", "« le Fils est cette même réalité »"),
        ("Conclusion visée", "P = F", "« donc le Père est le Fils » (Auriol, Crell)"),
    ]
    yy = y + 2
    for a, f, g in rows:
        b.append(text(sx, yy + 12, f"¤{a}¤", 10))
        b.append(text(sx + 108, yy + 12, f, 12))
        b.append(text(sx + 170, yy + 12, g, 9.4, fill=GREY))
        yy += 19
    b.append(line(sx + 100, yy - 21, sx + 160, yy - 21, sw=0.6))
    # schéma de transitivité
    tx = 360
    s, h1 = block(tx, y, 260, [
        ("Schéma T : *x* R *z*, *y* R *z* ⊢ *x* R *y*", 10.5, C),
        ("valide si et seulement si R est une équivalence", 9.2, GC),
        ("pour R = ≡ : valide ; pour R = ≐ : la matrice (Planche I) en est le contre-exemple", 9.2, GC)],
        fill="#ffffff", stroke=RULE)
    b.append(s)
    y = max(yy, y + h1) + 12
    pos = [
        [("~¤(i)¤~ ¤Restreindre R à ≡¤", 10.5),
         ("T vaut des identiques *re et ratione* ; P et F ne sont identiques à *E* que *re*. "
          "Exemple de la *Physique* : *actio* ≐ *motus* ≐ *passio*, et *actio* ≠ *passio* "
          "(*ST* I, q. 28, a. 3, ad 1).", 9.3),
         ("Valentia : l'exemple ne suffit pas, l'action et la passion étant réellement une (T-1.8).", 8.9, G)],
        [("~¤(ii)¤~ ¤Restreindre *z*¤", 10.5),
         ("T, pris de l'identité réelle, « n'est pas universellement vrai » : il ne répugne pas, dans "
          "l'*ens infinitum*, que des termes identiques à un tiers diffèrent réellement entre eux.", 9.3),
         ("Vázquez (T-1.10) ; Valentia, Suárez (*esse falsum*). Prise seule : *contourne* (§ 1.5).", 8.9, G)],
        [("~¤(iii)¤~ ¤Garder T, lire la conclusion¤", 10.5),
         ("De P ≐ *E* et F ≐ *E* suit P ≐ F : ¤la même réalité¤, ce que la foi confesse. Le pas de "
          "P ≐ F à P = F (le même quelqu'un) est la fallacie de l'accident ; le moyen *E*, singulier mais "
          "commun, n'est pas distribué.", 9.3),
         ("Cajetan, Scot, Billot ; § 1.3.2, § 1.3.6 : *résout*.", 8.9, G)],
    ]
    hs = [block(0, 0, 192, p_)[1] for p_ in pos]
    for i, p_ in enumerate(pos):
        s, _ = block(20 + i * 204, y, 192, p_, minh=max(hs), fill=ROSE if i == 2 else "#ffffff",
                     stroke=RED if i == 2 else RULE)
        b.append(s)
    y += max(hs) + 24

    # ---------------------------------------------------------- V. table
    y = titre(b, y, "V. Les prémisses de Π : forme valide et application univoque")
    cols = [(20, 132), (160, 160), (328, 170), (506, 114)]
    y = table(b, y, [["¤Prémisse de l'objection¤", "¤Ce qui vaut (raison formelle)¤",
                      "¤Ce que l'objection y ajoute¤", "¤Familles, verdict¤"]],
              cols, [9.5, 9.5, 9.5, 9.5])
    rows = [
        ["Substitution : ψ(*x*) ∧ *x* ≐ *y* ⇒ ψ(*y*)",
         "pour un prédicat absolu (*omnipotens*, *aeternus*) : vaut de *E*, P, F, S",
         "pour un prédicat relatif : P *generat*, P ≐ *E*, et « *illa res non est generans* » (DS 804)",
         "1, 5 ; contradictoires : *résout* quant à la forme"],
        ["Dénombrement : #{*x* : *x* est Dieu} = 3 ⇒ trois dieux",
         "le substantif se nombre par la forme : #divinité = 1 ; « trois » = *x* ≠ *y* ∧ *y* ≠ *z* ∧ *x* ≠ *z*, "
         "multitude transcendantale (q. 30, a. 3, ad 2)",
         "compter comme des individus d'une espèce ; poser *E* ≠ P pour faire quatre, contre A1",
         "2, 3 : *résout*"],
        ["Distinction : *x* ≠ *y* ⇒ autre chose ⇒ composition",
         "l'*esse in* de la relation est l'être de l'essence (q. 28, a. 2) ; rien ne compose « *secundum "
         "rationem* » (Capréolus)",
         "la distinction réelle prise partout comme distinction de choses",
         "4 : *déplace* ; 5, 6 : *résout*"],
        ["Origine : *x* → *y* ⇒ *y* dépend de *x*",
         "*principium*, non *causa* : « *persona producta non est aliud a producente* » (Suárez) ; "
         "génération « *natura* », non « *voluntate* » (q. 41, a. 2)",
         "l'origine pensée comme causalité ou comme choix",
         "7-9 : *résout*"],
        ["Agir : une action commune n'a pas de terme propre",
         "une seule opération *ad extra* (DS 1331) ; appropriation ; terminaison propre (III, q. 3, a. 4)",
         "l'action et son terme confondus",
         "10, 11 : *résout* pour l'essentiel"],
    ]
    y = table(b, y, rows, cols, [9.3, 9.1, 9.1, 9.1])
    y += 22

    # ---------------------------------------------------------- VI. méta
    y = titre(b, y, "VI. Ce que la raison prouve, et ce qu'elle ne prouve pas")
    meta = [
        [("¤Elle ne démontre pas Φ¤", 10.5, C), ("Π ⊬ Φ", 13, C),
         ("mystères « *vera et proprie dicta* » (DS 3041) ; raisons de convenance « *Trinitate posita* », "
          "comme les épicycles (q. 32, a. 1, ad 2)", 9, GC)],
        [("¤Ni l'impossibilité¤", 10.5, C), ("Φ ∪ Π ⊬ ⊥", 13, C),
         ("« *nec demonstrari potest illius impossibilitas* » (Frassen) : une prémisse sur les termes "
          "serait univoque, ou ne conclurait pas", 9, GC)],
        [("¤Ni la possibilité positive¤", 10.5, C), ("aucun modèle", 13, C),
         ("il faudrait concevoir les termes : des relations divines, « *nullum proprium conceptum* » "
          "(Billot, § 3.6)", 9, GC)],
        [("¤Elle défend¤", 10.5, C), ("*d* : Φ ∪ Π ⊢ ⊥ ?", 12, C),
         ("pour chaque *d* proposée, on montre la prémisse univoque ou équivoque : défense « *negative et probabiliter* » "
          "(Billuart) ; pas de « *vera dissensio* » (DS 3017)", 9, GC)],
    ]
    bw = 141
    hh = max(block(0, 0, bw, c)[1] for c in meta)
    for i, c in enumerate(meta):
        x = 20 + i * (bw + 12)
        s, _ = block(x, y, bw, c, minh=hh, fill=ROSE if i == 3 else "#ffffff",
                     stroke=RED if i == 3 else RULE, pad=6)
        b.append(s)
    y += hh + 16
    # échelle
    sc = [("résout", "la prémisse fautive est montrée"),
          ("au sens probable", "par une thèse d'école ou de l'étude"),
          ("contourne", "prémisse restreinte, univocité non montrée"),
          ("déplace", "renvoyée à une autre question"),
          ("difficulté résiduelle", "pas de prémisse fautive, mais pas de modèle")]
    sw_ = 112
    for i, (a, d) in enumerate(sc):
        x = 20 + i * (sw_ + 10)
        s, h3 = block(x, y, sw_, [(f"*{a}*", 10.5, C), (d, 8.8, GC)], pad=5, minh=46,
                      fill=ROSE if i == 4 else "#ffffff", stroke=RED if i == 4 else RULE)
        b.append(s)
        if i:
            b.append(line(x - 9, y + 23, x - 1, y + 23, marker=f"{n}-a", sw=0.7))
    y += 46 + 10
    s, h4 = block(20, y, 600, [
        ("¤Le résidu¤ : l'instance d'Auriol ne dérive pas ⊥ ; elle demande un modèle, le *comment* : "
         "« comment une *res* très simple est-elle identique à des termes réellement opposés ? » (§ 10.3). "
         "C'est le mystère au sens strict ; la raison y garde la non-contradiction, non l'intelligence.", 9.6)],
        fill=PAPER, stroke=RED, sw=0.8)
    b.append(s)
    y += h4 + 8
    s, h5 = para(20, y, 600, "Les familles sont numérotées comme au ch. 10, § 10.2, dont le tableau donne le "
                 "détail des verdicts. Sources : Vatican I, DS 3015-3017, 3041 ; Latran IV, DS 804 ; Florence, "
                 "DS 1331 ; S. Thomas, *ST* I, q. 28, a. 2 et a. 3, ad 1 ; q. 30, a. 3, ad 2 ; q. 32, a. 1, ad 2 ; "
                 "q. 41, a. 2 ; III, q. 3, a. 4. La notation est de l'étude.", 8.8, fill=GREY)
    b.append(s)
    H = y + h5 + 10
    return n, H, "\n".join(b), (
        "Planche II — Pourquoi aucune objection ne conclut",
        "L'axiome d'identité comparée mis en forme ; les prémisses rationnelles des objections, leur "
        "forme valide et leur application univoque ; le statut épistémique de la défense et l'échelle des verdicts.")
