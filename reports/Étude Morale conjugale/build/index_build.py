"""Liste des sigles, index (auteurs, références, notions) et table de l'annexe.

Tout est calculé au build à partir des fichiers de parties/ tels qu'ils sont : rien n'est
recopié en dur hormis les règles de normalisation (formes canoniques des noms, motifs de
détection, liste fermée des notions).

Principe des index (mode paged seulement) :
  * le corps (entre les repères debut-corps et fin-corps, notes de bas de page comprises,
    hors titres de chapitre et figures SVG) est lu comme texte brut, avec une table de
    correspondance vers les positions HTML ;
  * chaque occurrence reconnue reçoit une ancre vide <span class="ix" id="ixN"> ;
  * chaque entrée d'index porte <span class="ix-p" data-refs="ixA ixB …"> ; le gestionnaire
    paged.js index_pages.js remplace, au moment où la mise en page atteint l'index (toutes
    les pages du corps sont alors composées), la liste des ancres par la liste des folios,
    dédoublonnée et compactée (12, 14-16).
La table de l'annexe utilise target-counter (comme la table des matières).
"""
import html as htmlmod
import re
import unicodedata

NBSP, NNBSP = "\u00a0", "\u202f"
SP = r"[ \u00a0\u202f]"          # espace quelconque (le texte est passé par typo_fr)
AP = r"[’']"                     # apostrophe


# ====================================================================== utilitaires
def sans_accents(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def cle_tri(s):
    s = re.sub(r"<[^>]+>", "", s)
    s = sans_accents(htmlmod.unescape(s)).lower()
    s = re.sub(r"^(al-|ʿ|ʾ)", "", s)
    s = s.replace("ʿ", "").replace("ʾ", "")
    return re.sub(r"[^a-z0-9 ]", " ", s).strip()


def md_inline(s):
    """Rendu minimal d'un fragment markdown en ligne (italiques, guillemets)."""
    s = htmlmod.escape(s, quote=False)
    s = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", s)
    return s


def roman(s):
    v = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100}
    s = s.upper()
    tot = 0
    for i, c in enumerate(s):
        if c not in v:
            return None
        n = v[c]
        tot += -n if i + 1 < len(s) and v.get(s[i + 1], 0) > n else n
    return tot


# ====================================================================== sigles
SIGLES_GENERAUX = [
    # (sigle affiché, motif de détection dans le corps, développement)
    ("DS", r"\bDS" + SP + r"\d", "Denzinger-Schönmetzer, <em>Enchiridion symbolorum</em> (numérotation DS)"),
    ("DB", r"\bDB" + SP + r"\d", "Denzinger-Bannwart, <em>Enchiridion symbolorum</em> (numérotation ancienne)"),
    ("Denz., D", r"\b(?:Denz\.|D)" + SP + r"\d{3}", "Denzinger, <em>Enchiridion symbolorum</em>, numérotation indiquée au lieu cité"),
    ("PG", r"\bPG" + SP + r"\d", "Migne, <em>Patrologia graeca</em> (tome, colonne)"),
    ("PL", r"\bPL" + SP + r"\d", "Migne, <em>Patrologia latina</em> (tome, colonne)"),
    ("<em>ST</em>", r"<em>ST</em>|\bST" + SP + r"(?:I|II|III|I-II|II-II)\b",
     "saint Thomas d’Aquin, <em>Summa theologiae</em> (I, I-II, II-II, III = parties)"),
    ("<em>CG</em>", r"\bCG\b", "saint Thomas d’Aquin, <em>Summa contra Gentiles</em>"),
    ("<em>De pot.</em>", r"De pot\.", "saint Thomas d’Aquin, <em>Quaestiones disputatae de potentia</em>"),
    ("<em>De ver.</em>", r"De ver\.", "saint Thomas d’Aquin, <em>Quaestiones disputatae de veritate</em>"),
    ("<em>Sent.</em>", r"\bSent\.", "<em>Scriptum super Sententiis</em> (saint Thomas) ; <em>In I Sent.</em> = sur le livre I"),
    ("<em>In Iam</em>", r"\bIn" + SP + r"Iam\b", "commentaire sur la <em>Prima pars</em> de la <em>Somme</em>"),
    ("T-…", r"\bT-\d", "pièce de l’annexe des textes intégraux (voir la table en tête de l’annexe)"),
]
ABREVIATIONS = [
    ("q.", r"\bq\." + SP + r"?\d", "<em>quaestio</em>"),
    ("a.", r"\ba\." + SP + r"?\d", "<em>articulus</em>"),
    ("ad", r"\bad" + SP + r"\d", "réponse à l’objection (<em>ad 1</em> …)"),
    ("co.", r"\bco\.", "corps de l’article (<em>corpus</em>)"),
    ("arg.", r"\barg\.", "argument (objection)"),
    ("obj.", r"\bobj\.", "objection"),
    ("d.", r"\bd\." + SP + r"?\d", "<em>distinctio</em>"),
    ("disp.", r"\bdisp\.", "<em>disputatio</em>"),
    ("diss.", r"\bdiss\.", "<em>dissertatio</em>"),
    ("dub.", r"\bdub\.", "<em>dubium</em>"),
    ("sect.", r"\bsect\.", "<em>sectio</em>"),
    ("tract.", r"\btract\.", "<em>tractatus</em>"),
    ("th.", r"\bth\." + SP + r"?[IVXL\d]", "<em>thesis</em>"),
    ("c.", r"\bc\." + SP + r"?[IVXL\d]", "<em>caput</em>, chapitre"),
    ("l.", r"\bl\." + SP + r"?[IVXL\d]", "<em>liber</em>, livre"),
    ("lect.", r"\blect\.", "<em>lectio</em>"),
    ("n., nn.", r"\bnn?\." + SP + r"?[IVXL\d]", "numéro(s)"),
    ("t.", r"\bt\." + SP + r"?[IVXL\d]", "tome"),
    ("col.", r"\bcol\." + SP + r"?\d", "colonne(s)"),
    ("éd.", r"\béd\.", "édition, éditeur"),
    ("trad.", r"\btrad\.", "traduction"),
]


def sigles_gdl(textes_corps):
    """Cherche dans les notes du corps la note « Sigles employés … : A = … ; B = … »."""
    for stem, t in textes_corps:
        m = re.search(r"^\[\^[^\]]+\]:[ \t]*Sigles employés[^:\n]*:[ \t]*(.+)$", t, flags=re.M)
        if not m:
            continue
        items = []
        for morceau in re.split(r"\s+;\s+", m.group(1)):
            mm = re.match(r"^([A-Za-z]{1,6})\s*=\s*(.+)$", morceau.strip())
            if not mm:
                break                       # fin de la ligne de sigles
            desc = mm.group(2)
            fin = re.search(r"(?<=[)»*])\.\s+[A-ZÉ]", desc)   # « … (1981). Corpus et statuts … »
            items.append((mm.group(1), desc[:fin.start()] if fin else desc.rstrip(".")))
            if fin:
                break
        if items:
            return stem, items
    return None, []


def statuts_apparat(apparat):
    m = re.search(r"^Statuts\s*:\s*(.+)$", apparat or "", flags=re.M)
    if not m:
        return []
    return [(f"[{a}]", d.strip()) for a, d in re.findall(r"\[([A-Z])\]\s*([^;\[]+?)\s*(?=;|\.\s|\.$|$)", m.group(1))]


def html_sigles(textes_corps, apparat, corps_html):
    plain = corps_html
    stem, gdl = sigles_gdl(textes_corps)
    out = ['<section id="liste-des-sigles" class="level1 liminaire sigles">',
           '<h1 class="sigles-titre" data-court="Sigles et abréviations">Sigles et abréviations</h1>',
           '<div class="repere" id="debut-sigles"></div>']

    def bloc(titre, lignes, note=""):
        if not lignes:
            return
        out.append(f'<h2 class="sigles-h">{titre}</h2>')
        if note:
            out.append(f'<p class="sigles-note">{note}</p>')
        out.append('<dl class="sigles-dl">')
        for s, d in lignes:
            out.append(f"<dt>{s}</dt><dd>{d}</dd>")
        out.append("</dl>")

    gen = [(s, d) for s, motif, d in SIGLES_GENERAUX if re.search(motif, plain)]
    bloc("Sources et œuvres de référence", gen)
    if gdl:
        sig_gen = {re.sub(r"<[^>]+>", "", s) for s, _ in gen}
        lignes = []
        for s, d in gdl:
            d = md_inline(d)
            if s in sig_gen:
                d += f" <span class=\"sigles-amb\">(en romain ; en italique, <em>{s}</em> désigne l’œuvre ci-dessus)</span>"
            lignes.append((s, d))
        num = re.sub(r"\D", "", stem or "")
        bloc("Œuvres du P. Guérard des Lauriers", lignes,
             f"Sigles employés dans les notes{' du chapitre ' + num if num else ''} et repris dans l’appareil.")
    st = statuts_apparat(apparat)
    if st and re.search(r"\[[LPIA]\]", plain):
        bloc("Statuts de lecture", [(s, md_inline(d)) for s, d in st],
             "Portés après chaque référence (voir l’introduction de l’appareil).")
    abr = [(s, d) for s, motif, d in ABREVIATIONS if re.search(motif, plain)]
    bloc("Abréviations des références", abr)
    out.append("</section>")
    return "\n".join(out)


# ====================================================================== auteurs
# (forme canonique affichée, motif de recherche dans le corps et dans la bibliographie)
AUTEURS = [
    ("Thomas d’Aquin (saint)",
     r"(?<![-\w])(?<!Saint-)(?<!D\.\s)(?<!D\.\u00a0)(?<!éd\.\s)(?<!David\s)(?:(?:saint|Saint|S\.|s\.)"
     + SP + r")?Thomas(?:" + SP + r"d" + AP + r"Aquin)?(?!" + SP + r"(?:de" + SP + r"Vio|Pègues))(?![\w-])|\bAquinas\b"),
    ("Thomas, David", r"\bD\." + SP + r"Thomas\b|\bDavid" + SP + r"Thomas\b|\béd\." + SP + r"Thomas\b"),
    ("Augustin (saint)", r"\bAugustin\b"),
    ("Hilaire de Poitiers (saint)", r"\bHilaire\b"),
    ("Grégoire de Nazianze (saint)", r"(?:Grégoire" + SP + r"de" + SP + r")?Nazianz(?:e|ène)\b"),
    ("Irénée (saint)", r"\bIrénée\b"),
    ("Bonaventure (saint)", r"\bBonaventure\b"),
    ("Capréolus, Jean", r"\bCapr[ée]olus\b"),
    ("Cajetan (Thomas de Vio)", r"\bCa[jï]etan(?:us)?\b|\bCaietan\w*|Thomas" + SP + r"de" + SP + r"Vio\b"),
    ("Silvestri de Ferrare, François", r"\bSilvestri\b|\bS[iy]lvestre" + SP + r"de" + SP + r"Ferrare\b|\bFerrariensis\b"),
    ("Báñez, Domingo", r"\bB[áa][ñn]ez\b"),
    ("Ledesma, Pedro de", r"\bLedesma\b"),
    ("Jean de Saint-Thomas", r"\bJean" + SP + r"de" + SP + r"(?:Saint-|S\." + SP + r"?)Thomas\b|\bJoannes" + SP + r"a" + SP + r"S(?:ancto|\.)" + SP + r"Thoma\b|\bPoinsot\b"),
    ("Gonet, Jean-Baptiste", r"\bGonet\b"),
    ("Godoy, Pedro de", r"\bGodoy\b"),
    ("Contenson, Vincent", r"\bContenson\b"),
    ("Salmanticenses", r"\bSalmanticens\w*|\bCarmes" + SP + r"de" + SP + r"Salamanque\b"),
    ("Billuart, Charles-René", r"\bBilluart\b"),
    ("Grégoire de Valence", r"\bGrégoire" + SP + r"de" + SP + r"Valence\b|\bValentia\b"),
    ("Vázquez, Gabriel", r"\bV[áa][sz]quez\b"),
    ("Bellarmin, Robert (saint)", r"\bBellarmin\w*"),
    ("Suárez, Francisco", r"\bSu[áa]rez\b"),
    ("Becanus, Martin", r"\bBecanus\b"),
    ("Ruiz de Montoya, Diego", r"\bRuiz(?:" + SP + r"de" + SP + r"Montoya)?\b"),
    ("Lugo, Francisco de", r"\bLugo\b"),
    ("Arriaga, Rodrigo de", r"\bArriaga\b"),
    ("Pétau, Denis", r"\bP[ée]tau\b|\bPetavius\b"),
    ("Platel, Jacques", r"\bPlatel\b"),
    ("Viva, Domenico", r"\bViva\b"),
    ("Duns Scot, Jean", r"\bDuns" + SP + r"Scot\b|\bScot\b|\bScotus\b(?!" + SP + r"Academicus)"),
    ("Frassen, Claude", r"\bFrassen\b"),
    ("Henno, Franciscus", r"\bHenno\b"),
    ("Auriol, Pierre", r"\bAuriol\b|\bAureol(?:us|i)\b"),
    ("Durand de Saint-Pourçain", r"\bDurand\b"),
    ("Torres, Bartolomé de", r"\bTorres\b"),
    ("Habert, Louis", r"\bHabert\b"),
    ("Tournely, Honoré", r"\bTournely\b"),
    ("Kleutgen, Joseph", r"\bKleutgen\b"),
    ("Franzelin, Jean-Baptiste", r"\bFranzelin\b"),
    ("Scheeben, Matthias Joseph", r"\bScheeben\b"),
    ("Hurter, Hugo", r"\bHurter\b"),
    ("Janssens, Laurent", r"\bJanssens\b"),
    ("Régnon, Théodore de", r"\bR[ée]gnon\b"),
    ("Froget, Barthélemy", r"\bFroget\b"),
    ("Pègues, Thomas", r"\bP[èe]gues\b"),
    ("Billot, Louis", r"\bBillot\b"),
    ("Hugon, Édouard", r"\bHugon\b"),
    ("Pesch, Christian", r"\bPesch\b"),
    ("Garrigou-Lagrange, Réginald", r"\bGarrigou(?:-Lagrange)?\b"),
    ("Ciappi, Luigi", r"\bCiappi\b"),
    ("Dalmau, José", r"\bDalmau\b"),
    ("Doronzo, Emmanuel", r"\bDoronzo\b"),
    ("Maldonat, Jean (Juan Maldonado)", r"\bMaldona(?:t|do|tus)\b"),
    ("Cornelius a Lapide", r"(?:\bCornelius" + SP + r")?\ba" + SP + r"Lapide\b"),
    ("Estius, Guillaume", r"\bEstius\b"),
    ("Knabenbauer, Joseph", r"\bKnabenbauer\b"),
    ("Cornely, Rudolf", r"\bCornely\b"),
    ("Crell, Johann (Crellius)", r"\bCrell(?:ius)?\b"),
    ("Wissowatius, Andreas", r"\bWissowatius\b"),
    ("Calvin, Jean", r"\bCalvin\b"),
    ("Leibniz, Gottfried Wilhelm", r"\bLeibniz\b"),
    ("Bayle, Pierre", r"\bBayle\b"),
    ("Kant, Immanuel", r"\bKant\b"),
    ("al-Warrāq, Abū ʿĪsā", r"\b[Aa]l-Warr[āa]q\b|\bWarr[āa]q\b"),
    ("al-Kindī", r"\b[Aa]l-Kind[īi]\b"),
    ("al-Nāshiʾ", r"\b[Aa]l-N[āa]shi"),
    ("al-Bāqillānī", r"\b[Aa]l-B[āa]qill[āa]n[īi]\b"),
    ("ʿAbd al-Jabbār", r"\bal-Jabb[āa]r\b"),
    ("Ibn Taymiyya", r"\bIbn" + SP + r"Taymiyy?a\b"),
    ("al-Jaʿfarī, Ṣāliḥ b. al-Ḥusayn", r"\bal-Ja.far[īi]\b"),
    ("Hijab, Mohammed", r"\bHijab\b"),
    ("Brancatella, Jake", r"\bBrancatella\b"),
    ("Saadia Gaon", r"\bSaadia\b|\bSa.adya\b"),
    ("Crescas, Ḥasdai", r"\bCrescas\b"),
    ("Cartwright, Richard", r"\bCartwright\b"),
    ("Hughes, Christopher", r"\bHughes\b"),
    ("Craig, William Lane", r"\bCraig\b"),
    ("Moreland, J. P.", r"\bMoreland\b"),
    ("Tuggy, Dale", r"\bTuggy\b"),
    ("Leftow, Brian", r"\bLeftow\b"),
    ("Hasker, William", r"\bHasker\b"),
    ("Mullins, R. T.", r"\bMullins\b"),
    ("Miravalle, John-Mark L.", r"\bMiravalle\b"),
    ("Wagner, Christian B.", r"\bWagner\b"),
    ("Husseini, Samir", r"\bHusseini\b"),
    ("Guérard des Lauriers, Michel-Louis", r"\bGuérard(?:" + SP + r"des" + SP + r"Lauriers)?\b"),
    ("Blignières, Louis-Marie de", r"\bBlignières\b"),
    ("Vijgen, Jörgen", r"\bVijgen\b"),
    ("Lasker, Daniel J.", r"\bLasker\b"),
    ("Murro, Giuseppe", r"\bMurro\b"),
]
SUFFIXES_RELIGIEUX = r"\s+(?:O\.\s?P\.|S\.\s?J\.|O\.\s?F\.\s?M\.(?:\s?Rec\.)?|O\.\s?S\.\s?B\.|O\.\s?M\.\s?I\.|C\.\s?Ss\.\s?R\.)"
PARTICULES = {"de", "des", "du", "d'", "d’", "a", "von", "van", "al", "b.", "ibn", "la", "le"}


def corpus_bibliographique(textes_corps, apparat):
    blocs = []
    for _, t in textes_corps:
        blocs += re.findall(r"<!--\s*BIBLIO:(.*?)-->", t, flags=re.S)
    biblio_a = ""
    if apparat:
        m = re.search(r"^## A\..*?(?=^## B\.|\Z)", apparat, flags=re.M | re.S)
        biblio_a = m.group(0) if m else apparat
    return "\n".join(blocs), biblio_a


def auteurs_index(textes_corps, apparat, avertir=print):
    """Auteurs à indexer : ceux de la bibliographie (blocs BIBLIO + apparat, partie A).
    Les formes canoniques viennent de AUTEURS ; un auteur de l'apparat non couvert reçoit
    une entrée automatique (nom de famille = dernier mot), signalée à la console."""
    blocs, biblio_a = corpus_bibliographique(textes_corps, apparat)
    corpus = blocs + "\n" + biblio_a
    retenus = [(nom, motif) for nom, motif in AUTEURS if re.search(motif, corpus)]
    # auteurs de l'apparat (partie A) : « Prénom Nom O.P., *Titre* … » en tête de paragraphe
    vus = set()
    for par in re.split(r"\n\s*\n", biblio_a):
        par = par.strip()
        if not par or par.startswith(("#", "*", "«", "Les ", "L'", "Statuts")):
            continue
        m = re.match(r"([^*,«(:|\[]+)", par)
        if not m:
            continue
        nom = re.sub(SUFFIXES_RELIGIEUX + r".*$", "", m.group(1)).strip()
        mots = nom.split()
        if not (2 <= len(mots) <= 5) or any(re.search(r"\d", w) for w in mots):
            continue
        if not all(w[0].isupper() or w.lower() in PARTICULES or w[0] in "ʿʾ" for w in mots):
            continue
        if any(re.search(motif, nom) for _, motif in AUTEURS):
            continue
        if re.match(r"(Concile|Saint-Office|Pie|Commentaires|Article|Interview|Sermon|Consultés|Bibliographie|Études)\b", nom):
            continue
        fam = [w for w in mots if w.lower() not in PARTICULES][-1]
        if fam in vus:
            continue
        vus.add(fam)
        prenoms = " ".join(mots[:mots.index(fam)]) if fam in mots else ""
        canon = f"{fam}, {prenoms}" if prenoms else fam
        retenus.append((canon, r"\b" + re.escape(fam) + r"\b"))
        avertir(f"index des auteurs : entrée automatique « {canon} » (absente de la table de normalisation)")
    return retenus


# ====================================================================== références
LIVRES = [  # ordre canonique (Vulgate / Bible de Jérusalem), abréviations françaises
    ("Gn", "Genèse"), ("Ex", "Exode"), ("Lv", "Lévitique"), ("Nb", "Nombres"), ("Dt", "Deutéronome"),
    ("Jos", "Josué"), ("Jg", "Juges"), ("Rt", "Ruth"), ("1 S", "1 Samuel"), ("2 S", "2 Samuel"),
    ("1 R", "1 Rois"), ("2 R", "2 Rois"), ("1 Ch", "1 Chroniques"), ("2 Ch", "2 Chroniques"),
    ("Esd", "Esdras"), ("Ne", "Néhémie"), ("Tb", "Tobie"), ("Jdt", "Judith"), ("Est", "Esther"),
    ("1 M", "1 Maccabées"), ("2 M", "2 Maccabées"), ("Jb", "Job"), ("Ps", "Psaumes"),
    ("Pr", "Proverbes"), ("Qo", "Qohélet"), ("Ct", "Cantique"), ("Sg", "Sagesse"), ("Si", "Siracide"),
    ("Is", "Isaïe"), ("Jr", "Jérémie"), ("Lm", "Lamentations"), ("Ba", "Baruch"), ("Ez", "Ézéchiel"),
    ("Dn", "Daniel"), ("Os", "Osée"), ("Jl", "Joël"), ("Am", "Amos"), ("Ab", "Abdias"), ("Jon", "Jonas"),
    ("Mi", "Michée"), ("Na", "Nahum"), ("Ha", "Habaquq"), ("So", "Sophonie"), ("Ag", "Aggée"),
    ("Za", "Zacharie"), ("Ml", "Malachie"),
    ("Mt", "Matthieu"), ("Mc", "Marc"), ("Lc", "Luc"), ("Jn", "Jean"), ("Ac", "Actes"),
    ("Rm", "Romains"), ("1 Co", "1 Corinthiens"), ("2 Co", "2 Corinthiens"), ("Ga", "Galates"),
    ("Ep", "Éphésiens"), ("Ph", "Philippiens"), ("Col", "Colossiens"), ("1 Th", "1 Thessaloniciens"),
    ("2 Th", "2 Thessaloniciens"), ("1 Tm", "1 Timothée"), ("2 Tm", "2 Timothée"), ("Tt", "Tite"),
    ("Phm", "Philémon"), ("He", "Hébreux"), ("Jc", "Jacques"), ("1 P", "1 Pierre"), ("2 P", "2 Pierre"),
    ("1 Jn", "1 Jean"), ("2 Jn", "2 Jean"), ("3 Jn", "3 Jean"), ("Jude", "Jude"), ("Ap", "Apocalypse"),
]
_ab = sorted((a for a, _ in LIVRES), key=len, reverse=True)
RX_BIBLE = re.compile(
    r"(?<![\w.\-])(" + "|".join(re.escape(a).replace(r"\ ", SP) for a in _ab) + r")" + SP
    + r"(\d{1,3}),"+ SP + r"?(\d{1,3})(?:[-–](\d{1,3}))?(?![\d,]\d)")
RX_DS = re.compile(r"\bDS" + SP + r"(\d{1,4}(?:[-–]\d{1,4})?(?:," + SP + r"\d{1,4}(?:[-–]\d{1,4})?(?!" + SP + r"?[a-zA-Z]))*)")
RX_DENZ = re.compile(r"\b(DB|Denz\.|D)" + SP + r"(\d{2,4}(?:[-–]\d{1,4})?(?:," + SP + r"\d{2,4}(?:[-–]\d{1,4})?(?!" + SP + r"?[a-zA-Z]))*)")
PARS = r"(I-II|II-II|Ia-IIae|IIa-IIae|III|IIIa|Ia|II|I)"
RX_ST = re.compile(
    r"(?<![\w.\-])(?:(?:ST|Summa" + SP + r"theologiae|Somme(?:" + SP + r"théologique)?)" + SP + r"?,?" + SP + r")?"
    + PARS + r",?" + SP + r"q\." + SP + r"?(\d{1,3})(?:,?" + SP + r"a\." + SP + r"?(\d{1,2}))?")
RX_ST_SUITE = re.compile(
    r"(?:" + SP + r"?[;,]" + SP + r"?(?:et" + SP + r")?|" + SP + r"et" + SP + r")q\." + SP + r"?(\d{1,3})(?:,?" + SP + r"a\." + SP + r"?(\d{1,2}))?")
RX_ST_EXCLU = re.compile(r"(?:\b(?:disp|dub|tract|diss|sect|lib|l|t|c|cap|n|nn|art|punct|p|th|vol|Sent|d)\.|\bIn|\bin" + r")" + SP + r"*$")
OEUVRES_THOMAS = [
    # (titre affiché, motif ; groupes : numéros) — numérotation normalisée à l'affichage
    ("<em>Summa contra Gentiles</em>",
     re.compile(r"(?:Summa" + SP + r"contra" + SP + r"Gentiles|Contra" + SP + r"Gentiles|\bS?CG)" + SP + r"(I{1,3}|IV)\b,?"
                + SP + r"(?:c(?:ap)?\." + SP + r"?)?(\d{1,3})"),
     lambda m: (roman(m.group(1)), int(m.group(2))), lambda k: f"{_rom(k[0])}, c. {k[1]}"),
    ("<em>De potentia</em>",
     re.compile(r"De" + SP + r"pot(?:entia|\.)" + SP + r"?,?" + SP + r"?(?:q\." + SP + r"?(\d{1,2}),?" + SP + r"a\." + SP + r"?(\d{1,2})|([IVX]+),"
                + SP + r"(\d{1,2}))"),
     lambda m: (int(m.group(1)) if m.group(1) else roman(m.group(3)), int(m.group(2) or m.group(4))),
     lambda k: f"q. {k[0]}, a. {k[1]}"),
    ("<em>De veritate</em>",
     re.compile(r"De" + SP + r"ver(?:itate|\.)" + SP + r"?,?" + SP + r"?(?:q\." + SP + r"?(\d{1,2}),?" + SP + r"a\." + SP + r"?(\d{1,2})|([IVX]+),"
                + SP + r"(\d{1,2}))"),
     lambda m: (int(m.group(1)) if m.group(1) else roman(m.group(3)), int(m.group(2) or m.group(4))),
     lambda k: f"q. {k[0]}, a. {k[1]}"),
    ("<em>Scriptum super Sententiis</em>",
     re.compile(r"(?:\bIn" + SP + r")?(I{1,3}|IV)" + SP + r"Sent\.,?" + SP + r"?d\." + SP + r"?(\d{1,2})|Scriptum" + SP + r"super" + SP
                + r"Sententiis" + SP + r"(I{1,3}|IV),?" + SP + r"d\." + SP + r"?(\d{1,2})"),
     lambda m: (roman(m.group(1) or m.group(3)), int(m.group(2) or m.group(4))),
     lambda k: f"{_rom(k[0])}, d. {k[1]}"),
    ("<em>Super Ioannem</em>",
     re.compile(r"Super" + SP + r"Ioannem,?" + SP + r"(?:cap\." + SP + r"?)?(\d{1,2})"),
     lambda m: (int(m.group(1)),), lambda k: f"c. {k[0]}"),
    ("<em>Super epistolas S. Pauli</em>",
     re.compile(r"Super" + SP + r"(?:I" + SP + r"ad" + SP + r"Corinthios|ad" + SP + r"(?:Philippenses|Colossenses|Hebraeos)|I" + SP + r"Cor\.|Phil\.|Col\.|Heb\.)"),
     lambda m: (m.group(0).split(None, 1)[1].replace(NBSP, " "),), lambda k: k[0]),
]


def _rom(n):
    return {1: "I", 2: "II", 3: "III", 4: "IV"}.get(n, str(n))


# ====================================================================== notions (liste fermée)
NOTIONS = [
    ("Relation subsistante", r"(?i:relations?" + SP + r"subsistantes?)"),
    ("Relation réelle", r"(?i:relations?" + SP + r"réelles?)"),
    ("Relation de raison", r"(?i:relations?" + SP + r"de" + SP + r"raison)"),
    ("Opposition relative", r"(?i:oppositions?" + SP + r"(?:relatives?|de" + SP + r"relations?)|relationis" + SP + r"oppositio|oppositio" + SP + r"relationis)"),
    ("Procession", r"(?i:\bprocessions?\b)"),
    ("Génération", r"(?i:\bgénérations?\b)"),
    ("Spiration", r"(?i:\bspirations?\b)"),
    ("Paternité", r"(?i:\bpaternité\b)"),
    ("Filiation", r"(?i:\bfiliation\b)"),
    ("Innascibilité", r"(?i:\binn?ascibilit[ée]\b)"),
    ("Notions, actes notionnels", r"(?i:\bnotions?" + SP + r"(?:divines?|personnelles?)\b|\bnotionnel(?:le)?s?\b|cinq" + SP + r"notions)"),
    ("Propriétés personnelles", r"(?i:propriétés?" + SP + r"personnelles?)"),
    ("Appropriation", r"(?i:\bappropri(?:ation|ations|é|ée|és|ées)\b)"),
    ("Mission", r"(?i:\bmissions?\b)"),
    ("Inhabitation", r"(?i:\binhabitation\b)"),
    ("Simplicité divine", r"(?i:\bsimplicité\b)"),
    ("Distinction réelle", r"(?i:distinctions?" + SP + r"réelles?|distinctio" + SP + r"realis)"),
    ("Distinction de raison", r"(?i:distinctions?" + SP + r"de" + SP + r"raison)"),
    ("Distinction formelle", r"(?i:distinctions?" + SP + r"formelles?|non-identité" + SP + r"formelle|distinctio" + SP + r"formalis)"),
    ("Distinction virtuelle", r"(?i:distinctions?" + SP + r"virtuelles?|distinctio" + SP + r"virtualis)"),
    ("Identité comparée (axiome)", r"(?i:identité" + SP + r"comparée|quae" + SP + r"sunt" + SP + r"eadem|axiome" + SP + r"d" + AP + r"identité)"),
    ("Consubstantiel", r"(?i:\bconsubstanti\w+|homoousi\w+)"),
    ("Aséité", r"(?i:\baséité\b|\bautotheos\b)|\ba" + SP + r"se\b"),
    ("Périchorèse, circumincession", r"(?i:périchorèse|circumin[cs]ession|circuminsession|perichoresis)"),
    ("Personne divine", r"(?i:\bpersonnes?" + SP + r"divines?\b)"),
    ("Suppôt", r"(?i:\bsuppôts?\b|\bsupposit(?:um|a)\b)"),
    ("Hypostase", r"(?i:\bhypostases?\b)"),
    ("Subsistance", r"(?i:\bsubsistances?\b)"),
    ("Essence divine", r"(?i:essence" + SP + r"divine)"),
    ("Nature divine", r"(?i:nature" + SP + r"divine)"),
    ("Un et Distinct (Guérard des Lauriers)", r"l" + AP + r"Un" + SP + r"et" + SP + r"le" + SP + r"Distinct|Un-Distinct|\bUn" + SP + r"et" + SP + r"Distinct"),
    ("Ordre (Dieu est Ordre ; unité d’ordre)", r"\bOrdre\b|(?i:unité" + SP + r"d" + AP + r"ordre)"),
    ("Nombre en Dieu", r"(?i:nombre" + SP + r"(?:de|en)" + SP + r"Dieu|ratio" + SP + r"numeri)"),
    ("Quaternité", r"(?i:\bquaternit[ée]\b)"),
    ("Trithéisme", r"(?i:\btrithéis\w+)"),
    ("Modalisme, sabellianisme", r"(?i:\bmodalis\w+|\bsabellian\w+|\bSabellius\b)"),
    ("Subordinatianisme", r"(?i:\bsubordinatian\w+)"),
    ("Filioque", r"\bFilioque\b"),
    ("Monarchie du Père", r"(?i:monarchie" + SP + r"du" + SP + r"Père)"),
    ("Unité d’opération ad extra", r"(?i:unité" + SP + r"d" + AP + r"opération|opera" + SP + r"ad" + SP + r"extra)"),
    ("Union hypostatique", r"(?i:union" + SP + r"hypostatique)"),
    ("Perfection relative", r"(?i:perfections?" + SP + r"relatives?)"),
    ("<em>Esse in</em>, <em>esse ad</em>", r"(?i:\besse" + SP + r"(?:in|ad)\b)"),
    ("Vestige, image de la Trinité", r"(?i:\bvestiges?\b)"),
    ("Convenance (raisons de)", r"(?i:\bconvenances?\b)"),
]


# ====================================================================== texte brut du corps
BLOCS = {"p", "div", "li", "ul", "ol", "td", "th", "tr", "table", "thead", "tbody", "blockquote", "section",
         "h2", "h3", "h4", "h5", "h6", "figcaption", "figure", "dd", "dt", "dl", "br", "hr", "nav"}
SAUTE = {"svg", "h1", "script", "style"}


def texte_brut(h, debut, fin):
    """Texte brut de h[debut:fin] et, pour chaque caractère, sa position dans h."""
    chars, pos = [], []
    i = debut
    saute = None
    rx_tag = re.compile(r"<(/?)([a-zA-Z0-9]+)[^>]*>")
    while i < fin:
        if h[i] == "<":
            m = rx_tag.match(h, i)
            if m:
                ferm, nom = m.group(1), m.group(2).lower()
                if saute:
                    if ferm and nom == saute:
                        saute = None
                elif not ferm and nom in SAUTE:
                    saute = nom
                elif nom in BLOCS or (nom == "span" and 'class="footnote"' in m.group(0)):
                    chars.append("\n")
                    pos.append(i)
                i = m.end()
                continue
        if not saute:
            chars.append(h[i])
            pos.append(i)
        i += 1
    return "".join(chars), pos


def chevauchements(matches):
    """matches : (debut, fin, cle) ; garde, à position égale, la plus longue ; rejette les recouvrements."""
    matches.sort(key=lambda x: (x[0], -(x[1] - x[0])))
    out, fin = [], -1
    for m in matches:
        if m[0] >= fin:
            out.append(m)
            fin = m[1]
    return out


# ====================================================================== construction
class Index:
    def __init__(self):
        self.n = 0
        self.inserts = []                 # (position html, id)
        self.entrees = {"auteurs": {}, "bible": {}, "ds": {}, "denz": {}, "st": {}, "thomas": {}, "notions": {}}

    def ancre(self, pos_html):
        self.n += 1
        aid = f"ix{self.n}"
        self.inserts.append((pos_html, aid))
        return aid

    def ajouter(self, cat, cle, pos_html):
        self.entrees[cat].setdefault(cle, []).append(self.ancre(pos_html))


def indexer(h, textes_corps, apparat, avertir=print):
    """Insère les ancres dans le corps et renvoie (html, index)."""
    d = h.find('id="debut-corps"')
    f = h.find('id="fin-corps"')
    ix = Index()
    if d < 0 or f < 0:
        return h, ix
    d = h.find(">", d) + 1
    f = h.rfind("<", 0, f)
    plain, pos = texte_brut(h, d, f)

    # auteurs
    auteurs = auteurs_index(textes_corps, apparat, avertir)
    ms = []
    for nom, motif in auteurs:
        for m in re.finditer(motif, plain):
            ms.append((m.start(), m.end(), nom))
    for a, b, nom in chevauchements(ms):
        ix.ajouter("auteurs", nom, pos[a])

    # Écriture
    ordre = {ab.replace(" ", ""): i for i, (ab, _) in enumerate(LIVRES)}
    for m in RX_BIBLE.finditer(plain):
        livre = re.sub(SP, "", m.group(1))
        ix.ajouter("bible", (ordre[livre], int(m.group(2)), int(m.group(3)), livre), pos[m.start()])

    # Denzinger
    for rx, cat in ((RX_DS, "ds"), (RX_DENZ, "denz")):
        for m in rx.finditer(plain):
            liste = m.group(m.lastindex)
            pref = m.group(1) if cat == "denz" else "DS"
            for it in re.finditer(r"(\d+)(?:[-–](\d+))?", liste):
                cle = (int(it.group(1)), it.group(0).replace("–", "-"), pref.rstrip("."))
                ix.ajouter(cat, cle, pos[m.start()])

    # Somme théologique (+ suites « ; q. 30, a. 1 »)
    np = {"I": 1, "IA": 1, "I-II": 2, "IA-IIAE": 2, "II-II": 3, "IIA-IIAE": 3, "III": 4, "IIIA": 4, "II": None}
    for m in RX_ST.finditer(plain):
        avant = plain[max(0, m.start() - 12):m.start()]
        explicite = not re.match(PARS, plain[m.start():m.start() + 4]) or plain[m.start():m.start() + 2] == "ST"
        if RX_ST_EXCLU.search(avant) and not explicite:
            continue
        p = np.get(m.group(1).upper())
        if p is None:                     # « II, q. » isolé : ambigu (livre d'un autre ouvrage)
            continue
        ix.ajouter("st", (p, int(m.group(2)), int(m.group(3) or 0)), pos[m.start()])
        j = m.end()
        while True:
            s = RX_ST_SUITE.match(plain, j)
            if not s:
                break
            ix.ajouter("st", (p, int(s.group(1)), int(s.group(2) or 0)), pos[m.start()])
            j = s.end()

    # autres œuvres de saint Thomas
    for titre, rx, cle_f, _ in OEUVRES_THOMAS:
        for m in rx.finditer(plain):
            try:
                cle = cle_f(m)
            except (TypeError, ValueError):
                continue
            if None in cle:
                continue
            ix.ajouter("thomas", (titre, cle), pos[m.start()])

    # notions
    ms = []
    for nom, motif in NOTIONS:
        for m in re.finditer(motif, plain):
            ms.append((m.start(), m.end(), nom))
    for a, b, nom in chevauchements(ms):
        ix.ajouter("notions", nom, pos[a])

    # insertion des ancres (de la fin vers le début)
    morceaux, dernier = [], len(h)
    for p, aid in sorted(ix.inserts, key=lambda x: -x[0]):
        morceaux.append(h[p:dernier])
        morceaux.append(f'<span class="ix" id="{aid}"></span>')
        dernier = p
    morceaux.append(h[:dernier])
    return "".join(reversed(morceaux)), ix


def _p(ids):
    return f'<span class="ix-p" data-refs="{" ".join(ids)}">…</span>'


def html_index(ix):
    E = ix.entrees
    out = []

    # auteurs
    if E["auteurs"]:
        out.append('<section id="index-des-auteurs" class="level1 index">')
        out.append('<h1 data-court="Index des auteurs">Index des auteurs</h1><div class="repere" id="debut-index"></div>')
        out.append('<p class="ix-intro">Auteurs de la bibliographie cités dans le corps de l’étude (chapitres et notes) ; '
                   'les chiffres renvoient aux pages.</p><div class="ix-liste">')
        lettre = None
        for nom in sorted(E["auteurs"], key=cle_tri):
            l0 = cle_tri(nom)[:1].upper()
            if l0 != lettre:
                lettre = l0
                out.append(f'<p class="ix-lettre">{lettre}</p>')
            out.append(f'<p class="ix-e"><span class="ix-k">{nom}</span>, {_p(E["auteurs"][nom])}</p>')
        out.append("</div></section>")

    # références
    if any(E[k] for k in ("bible", "ds", "denz", "st", "thomas")):
        out.append('<section id="index-des-references" class="level1 index">')
        out.append('<h1 data-court="Index des références">Index des références</h1>')
        if not E["auteurs"]:
            out.append('<div class="repere" id="debut-index"></div>')
        out.append('<p class="ix-intro">Lieux de l’Écriture, du <em>Denzinger</em> et de saint Thomas cités dans le corps '
                   'de l’étude (notes comprises).</p>')
        if E["bible"]:
            out.append('<h2 class="ix-h">Écriture sainte</h2><div class="ix-liste">')
            livres = {}
            for k, ids in E["bible"].items():
                livres.setdefault((k[0], k[3]), []).append((k[1], k[2], ids))
            noms = {a.replace(" ", ""): n for a, n in LIVRES}
            for (o, ab), refs in sorted(livres.items()):
                items = " ; ".join(f'<span class="ix-r">{c},{NBSP}{v}</span>{NBSP}: {_p(ids)}'
                                   for c, v, ids in sorted(refs))
                out.append(f'<p class="ix-e"><span class="ix-k">{noms.get(ab, ab)}</span> : {items}.</p>')
            out.append("</div>")
        if E["ds"] or E["denz"]:
            out.append('<h2 class="ix-h">Magistère (<em>Denzinger</em>)</h2><div class="ix-liste">')
            if E["ds"]:
                items = " ; ".join(f'<span class="ix-r">{k[1]}</span>{NBSP}: {_p(ids)}' for k, ids in sorted(E["ds"].items()))
                out.append(f'<p class="ix-e"><span class="ix-k">DS</span> {items}.</p>')
            if E["denz"]:
                for pref in ("DB", "Denz", "D"):
                    sel = sorted((k, ids) for k, ids in E["denz"].items() if k[2] == pref)
                    if sel:
                        lib = {"DB": "DB", "Denz": "Denz.", "D": "D (num. ancienne)"}[pref]
                        items = " ; ".join(f'<span class="ix-r">{k[1]}</span>{NBSP}: {_p(ids)}' for k, ids in sel)
                        out.append(f'<p class="ix-e"><span class="ix-k">{lib}</span> {items}.</p>')
            out.append("</div>")
        if E["st"]:
            out.append('<h2 class="ix-h">Saint Thomas, <em>Somme théologique</em></h2><div class="ix-liste">')
            parts = {1: "I", 2: "I-II", 3: "II-II", 4: "III"}
            par_q = {}
            for (p, q, a), ids in E["st"].items():
                par_q.setdefault((p, q), []).append((a, ids))
            for (p, q), arts in sorted(par_q.items()):
                items = []
                for a, ids in sorted(arts):
                    lib = f"a.{NBSP}{a}" if a else "(sans article)"
                    items.append(f'<span class="ix-r">{lib}</span>{NBSP}: {_p(ids)}')
                out.append(f'<p class="ix-e"><span class="ix-k">{parts[p]}, q.{NBSP}{q}</span> : {" ; ".join(items)}.</p>')
            out.append("</div>")
        if E["thomas"]:
            out.append('<h2 class="ix-h">Saint Thomas, autres œuvres</h2><div class="ix-liste">')
            fmt = {t: f for t, _, _, f in OEUVRES_THOMAS}
            ordre_t = [t for t, _, _, _ in OEUVRES_THOMAS]
            par_oeuvre = {}
            for (titre, cle), ids in E["thomas"].items():
                par_oeuvre.setdefault(titre, []).append((cle, ids))
            for titre in ordre_t:
                if titre not in par_oeuvre:
                    continue
                items = " ; ".join(f'<span class="ix-r">{fmt[titre](cle)}</span>{NBSP}: {_p(ids)}'
                                   for cle, ids in sorted(par_oeuvre[titre]))
                out.append(f'<p class="ix-e"><span class="ix-k">{titre}</span> : {items}.</p>')
            out.append("</div>")
        out.append("</section>")

    # notions
    if E["notions"]:
        out.append('<section id="index-des-notions" class="level1 index">')
        out.append('<h1 data-court="Index des notions">Index des notions</h1>')
        out.append('<p class="ix-intro">Liste fermée de termes techniques, relevés sous leurs formes françaises et latines '
                   'usuelles dans le corps de l’étude (notes comprises).</p><div class="ix-liste">')
        for nom in sorted(E["notions"], key=cle_tri):
            out.append(f'<p class="ix-e"><span class="ix-k">{nom}</span>, {_p(E["notions"][nom])}</p>')
        out.append("</div></section>")
    return "\n".join(out)


# ====================================================================== table de l'annexe
def table_annexe(h, auteurs):
    """Ajoute, au début de l'annexe, la table des pièces T-… (auteur, titre court, page)."""
    d = h.find('<div class="annexes">')
    if d < 0:
        return h, 0
    zone = h[d:]
    lignes, n, groupe_gdl = [], 0, False
    titres = []        # (position dans zone de la fin de la balise ouvrante du titre, id d'ancre)
    rx = re.compile(r'<section id="([^"]+)" class="level(\d)[^"]*">\s*<h\2[^>]*>(.*?)</h\2>', re.S)
    for m in rx.finditer(zone):
        sid, niv, inner = m.group(1), int(m.group(2)), m.group(3)
        # ancre dans le titre lui-même : la section peut commencer en bas de la page
        # précédente alors que le titre (break-after: avoid) passe à la page suivante
        titres.append((m.start(3), "t-" + sid))
        sid = "t-" + sid
        txt = htmlmod.unescape(re.sub(r"<[^>]+>", "", inner)).strip()
        if niv == 1:
            groupe_gdl = bool(re.search(r"Guérard|GdL", txt))
            court = re.split(r"\s*[:—]\s*", txt, maxsplit=1)[0]
            lignes.append(f'<li class="tx-groupe"><a href="#{sid}"><span class="toc-t">{htmlmod.escape(court)}</span>'
                          f'<span class="toc-dots"></span></a></li>')
            continue
        mm = re.match(r"^(T-\d+\.(?:G)?\d+)\.?\s*(?:[—–-]\s*)?", txt)
        if not mm:
            continue
        num = mm.group(1)
        # même découpe sur le HTML : on retire le numéro
        reste = re.sub(r"^\s*T-\d+\.(?:G)?\d+\.?\s*(?:[—–-]\s*)?", "", inner, count=1).strip()
        reste_txt = htmlmod.unescape(re.sub(r"<[^>]+>", "", reste))
        auteur = ""
        # « [Prénoms] Auteur [de Lieu] [(…)] , titre » ou « … : titre »
        sep = re.search(r",\s|\s:\s", reste_txt)
        if sep:
            slot = reste_txt[:sep.start()]
            for nom, motif in auteurs:
                if re.fullmatch(r"(?:[A-ZÉ][\w\-’'.]*\s+){0,3}(?:" + motif + r")(?:\s+de\s+[A-Z][\w\-]+)?(?:\s*\([^)]*\))?",
                                slot.strip()):
                    auteur = nom
                    reste = _couper_html(reste, sep.end())
                    break
        if not auteur and groupe_gdl:
            auteur = "Guérard des Lauriers, Michel-Louis"
        titre = _abreger(reste)
        aff = re.sub(r",.*$", "", auteur.split(" (")[0]) if auteur else ""
        n += 1
        lignes.append(f'<li class="tx"><a href="#{sid}"><span class="tx-n">{num}</span>'
                      f'<span class="toc-t"><span class="tx-a">{htmlmod.escape(aff)}</span>{" — " if aff else ""}{titre}</span>'
                      f'<span class="toc-dots"></span></a></li>')
    if not n:
        return h, 0
    for p_, aid in sorted(titres, reverse=True):
        zone = zone[:p_] + f'<span class="ancre-titre" id="{aid}"></span>' + zone[p_:]
    h = h[:d] + zone
    bloc = ('<section id="table-des-textes-de-lannexe" class="level1 table-annexe">'
            '<h1 data-court="Table des textes de l’annexe">Table des textes de l’annexe</h1>'
            '<div class="repere" id="debut-table-annexe"></div>'
            '<p class="ix-intro">Pièces numérotées par chapitre (T-chapitre.numéro ; G : textes du P. Guérard des Lauriers).</p>'
            '<ul class="tx-liste">' + "\n".join(lignes) + "</ul></section>\n")
    return h[:d] + bloc + h[d:], n


def _couper_html(s, k):
    """Supprime les k premiers caractères de texte de s (balises conservées)."""
    out, i, vu = [], 0, 0
    while i < len(s) and vu < k:
        if s[i] == "<":
            j = s.find(">", i) + 1
            out.append(s[i:j])
            i = j
            continue
        if s[i] == "&":
            j = s.find(";", i)
            i = j + 1 if 0 < j - i < 10 else i + 1
        else:
            i += 1
        vu += 1
    return "".join(out) + s[i:]


def _abreger(s, maxi=110):
    txt = htmlmod.unescape(re.sub(r"<[^>]+>", "", s))
    if len(txt) <= maxi:
        return s
    # coupe à la dernière séparation de premier niveau (hors balises) avant maxi caractères
    meilleur = None
    for m in re.finditer(r" (?:\(|:|;|—)", s):
        avant = s[:m.start()]
        if avant.count("<") != avant.count(">") or re.search(r"<(em|i|strong)>[^<]*$", avant):
            continue
        if len(htmlmod.unescape(re.sub(r"<[^>]+>", "", avant))) <= maxi:
            meilleur = m.start()
    if meilleur and meilleur > 25:
        return s[:meilleur] + "…"
    return s
