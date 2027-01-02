"""Sépare les notes de travail de ce qui se lit au-dessus d'une prière (défaut relevé sur l'app publiée, déc. 2026).

    python3 engine/contenu/notes_internes.py            # récrit data/ et docs/audits/NOTES_INTERNES_2026-12-29.md
    python3 engine/contenu/notes_internes.py --essai    # affiche seulement ce qui changerait

Aucun mot d'une prière n'est touché : le script ne lit et n'écrit que `titre`, `usage` et `indulgence` (sources.json),
`note`, `ref` et `sans_compte` (indulgences.json), et `provenance` (recueils). Une phrase de travail (coquille gardée, notes déplacées, scan) passe,
telle quelle, dans `note_interne`, que l'app ne montre pas ; une phrase utile écrite pour nous est dite en mots simples, et
l'ancienne est gardée dans `note_interne`. Un doute réel (indulgence non confirmée, lettres perdues) reste affiché.
Chaque texte changé incrémente `revision`. Relancé, le script ne change plus rien.
"""
import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
SOURCES = RACINE / 'data/prieres/sources.json'
INDULGENCES = RACINE / 'data/prieres/indulgences.json'
RELEVE = RACINE / 'docs/audits/NOTES_INTERNES_2026-12-29.md'

RECUEILS = RACINE / 'data/recueils'
OCR = 'texte lu à la machine sur les images du livre : des fautes de lecture sont possibles'
# provenance d'un recueil : la même chose, sans nos outils ; l'ancienne passe dans `provenance_interne`
PROVENANCES = {
    'gueranger/index.json': '251 lectures sur 528 suivent les transcriptions de domgueranger.net (Avent → temps pascal) et '
                            'd’abbe-pivert.com, qui omettent les pièces latines ; les autres sont lues à la machine sur les images '
                            'du livre (archive.org, lanneliturgiqu01gu … lanneliturgiqu15gu) : des fautes de lecture sont possibles',
    'hamon.json': 'Google Livres ; texte comparé aux images du livre ; « … » à la place de ce qui y est illisible',
    'liguori-visites.json': 'bibliotheque-catholique.com ; texte relu',
    'mois-precieux-sang.json': 'Saint-Hyacinthe, 1882 (imprimatur du 30 mai 1882), archive.org cihm_41458 ; recopié page par page '
                               'sur les images du livre, orthographe gardée',
    'mois-purgatoire-palatin.json': 'archive.org, cihm_04756 ; texte comparé aux images du livre, orthographe gardée ; quelques '
                                    'fautes de lecture peuvent rester',
    'mois-purgatoire.json': 'archive.org, moisdesamesdupur00berl ; texte comparé aux images du livre, fautes évidentes '
                            'd’impression corrigées ; quelques fautes de lecture peuvent rester',
}

ABREVIATIONS = re.compile(
    r'(?:^|[\s(«’\'])(?:n|p|t|S|St|SS|Mgr|ind|ch|chap|col|Ench|janv|févr|avr|juill|sept|oct|nov|déc|Pén|Ap|vol|éd|cf|Cf|c|q|art|Ps|Racc|Coll|'
    r'Lc|Matth?|Is|Jn|Joan|Rom|Cor|Hebr|Apoc|Bienh|vén|trad|etc|[A-Z]|[A-Z][a-z]?h?|P\. [A-Z])\.$')


def phrases(u: str) -> list[str]:
    """Les phrases d'une note, sans couper dans des guillemets, une parenthèse ou une abréviation."""
    out, debut, guill, par = [], 0, 0, 0
    for i, c in enumerate(u):
        guill += (c == '«') - (c == '»')
        par += (c == '(') - (c == ')')
        guill, par = max(guill, 0), max(par, 0)
        if guill or par or i + 2 >= len(u) or u[i + 1] != ' ':
            continue
        avant = u[debut:i + 1]
        fin = c in '.!?' or (c in '»)' and re.search(r'[.!?]\s?[»)]$', avant))
        if not fin or not re.match(r'[A-ZÀÂÉÈÊÎÔ«(0-9]', u[i + 2]):
            continue
        if c == '.' and ABREVIATIONS.search(avant):
            continue
        out.append(avant.strip())
        debut = i + 1
    reste = u[debut:].strip()
    return out + ([reste] if reste else [])


# --- phrases de travail : déplacées telles quelles
INTERNES = re.compile(
    r"^(?:Orthographe et )?[Ff]autes? (?:de l['’](?:impression|édition)|gardées?)\b|^Orthographe de 1664 gardée"
    r"|^Coquilles?\b|^Graphies\b|^Gardé tel qu['’]imprimé|^Italiques de l['’]édition gardées"
    r"|^Le livre (?:porte|n['’]a pas de ponctuation|ne ferme pas)|^Trois lettres manquent à l['’]impression"
    r"|références de Gautier.* gardées telles qu['’]imprimées, entre parenthèses.*\.$"
    r"|^(?:Les )?[Nn]otes? de bas de page|^Note du traducteur reportée|^Note du livre omise|^Note de vente omise|^La note des éditeurs de 1906"
    r"|^« L['’]Eglise » est rendu|^« cé culte » est rendu|^La marge du scan|^Les vers sont gardés comme dans l['’]édition"
    r"|^Les? chants? (?:est|sont) gardés? en vers|^Les mots de l['’]antienne sont entre guillemets"
    r"|^Dans l['’]édition, « délivrez\. »|^Dans la note de la section V, l['’]édition imprime|^P\. (?:91|278) : "
    r"|^Écartée?s?\b|^\(Le 11 mai de Gautier|sans toucher à la pièce existante"
    r"|^Le manuel français de l['’]archiconfrérie|^Forme courte de la prière|^Autre formule que celle"
    r"|^Texte du soir ; celui du matin|^Le texte imprimé porte « S\."
    r"|^Abréviations de l['’]édition gardées|^Les (?:deux )?notes d(?:es éditeurs|u traducteur) .*ne sont pas reprises(?: dans le texte)?\.$"
    r"|^La notice du traducteur .* n['’]est pas reprise|^Les astérisques qui séparent|^L['’]instruction .*qui précède n['’]est pas reprise"
    r"|^Note de la p\. 327, non reprise|^Première pièce versée|^Absente des Méditations de saint Anselme trad"
    r"|^L['’]édition (?:saute le n°|donne deux fois la rubrique)|^Les renvois aux pages du recueil"
    r"|^Dans la prière [^.]*?(?:l['’]édition imprime|est imprimée ainsi)|^La prière V reprend, plus longue|^Passages communs, gardés|^Une phrase voisine")

# --- phrases utiles, écrites pour nous : dites en mots simples (motif, remplacement)
SIMPLES = [
    (re.compile(r"Traduction de travail littérale ; l['’]original anglais est gardé dans le champ « anglais »"),
     'Traduction littérale de l’anglais, faite pour l’app (non approuvée)'),
    (re.compile(r"Traduction de travail littérale de l['’]anglais \(aucune édition française ancienne trouvée(?: ; Allibert 1838 introuvable)?\) ; "
                r"l['’]original anglais, recopié sur l['’]image, est gardé dans le champ « anglais »"),
     'Traduction littérale de l’anglais, faite pour l’app (non approuvée) : aucune édition française ancienne n’a été trouvée'),
    (re.compile(r"Traduction de travail \(non approuvée\), à relire : le latin de l['’]édition est donné en regard"),
     'Traduction faite pour l’app (non approuvée) ; le latin de l’édition est en regard'),
    (re.compile(r"\(traduction de travail, non approuvée, à relire\)"), '(traduction non approuvée)'),
    (re.compile(r"figure déjà en traduction de travail \(non approuvée\) dans liberprecum1857:salve-regina ; "
                r"cette traduction de 1861, approuvée, est ajoutée sans toucher à la pièce existante"),
     'est aussi dans la bibliothèque, en latin, avec une traduction non approuvée ; celle-ci, de 1861, est approuvée'),
    (re.compile(r"mis au masculin pour l['’]app, le texte imprimé reste dans le texte source"), 'mis ici au masculin'),
    (re.compile(r" : il est mis au masculin, l['’]imprimé reste dans le texte source"), ' : il est mis ici au masculin'),
    (re.compile(r"Station IV : le mot avant « larmes » est caché sur le scan par une surcharge à la main ; "
                r"« ces » est la lecture la plus probable \(voir A_FOURNIR\.md\)"),
     'Station IV : le mot avant « larmes » est caché dans l’exemplaire lu ; « ces » est la lecture la plus probable'),
    (re.compile(r"(Page \d+ : )(?:le scan rogne la marge gauche des six premières lignes|la marge gauche des huit premières lignes est perdue "
                r"dans le pli du scan) ; les lettres perdues sont marquées \[…\] \(voir A_FOURNIR\.md\)"),
     r'\1quelques lettres du livre sont perdues ; elles sont marquées […]'),
    (re.compile(r"17e jour : quatre fins de ligne cachées par une tache blanche du microfilm, marquées \[…\] \(A_FOURNIR\)"),
     '17e jour : quatre fins de ligne du livre sont illisibles ; elles sont marquées […]'),
    (re.compile(r"(la forme répandue depuis .*?)n['’]a pas encore été trouvée dans une édition ancienne lisible"),
     r'\1n’a pas encore été trouvée dans une édition ancienne'),
    (re.compile(r" est gardée dans la bibliothèque \(castelbranco1943:o-mon-jesus-fatima\)"), ' est aussi dans la bibliothèque'),
    (re.compile(r", déjà dans l['’]app \(lefebvre1870:protestation-pour-bien-mourir\)"), ', qui est aussi dans la bibliothèque'),
    (re.compile(r", déjà dans l['’]app sous une autre traduction \(`gertrude:trois-ave-bonne-mort`\)"),
     ', qui est aussi dans la bibliothèque sous une autre traduction'),
    (re.compile(r", déjà dans l['’]app \(`anselme1848:t2-meditation-56-fete-de-la-nativite-de-marie`\)"), ', qui est aussi dans la bibliothèque'),
    (re.compile(r"(p\. 238) : `precieuxsang1890 : priere-delivrance-ames-purgatoire`"), r'\1'),
    (re.compile(r", non reprise : voir `boylesve1882 : petit-chapelet-precieux-sang`"),
     ', non reprise ici : voir le petit chapelet du Précieux Sang'),
    (re.compile(r"(fête du mariage de la Vierge et de saint Joseph \(même édition, III, 864) : dernier chiffre abîmé sur le scan, lu 4\)"), r'\1)'),
    (re.compile(r"(précède l['’]anniversaire du baptême|précèdent l['’]anniversaire du baptême) \(dates choisies pour l['’]app\)"),
     r'\1 (un choix de l’app)'),
    (re.compile(r"(Le renvoi|Coquille) « grandenr »[^.]*"), r'\1'),
    (re.compile(r" ; ses références sont gardées telles qu['’]imprimées, entre parenthèses"), ''),
    (re.compile(r" ; abréviations de l['’]édition gardées"), ''),
    (re.compile(r" : (?:texte )?gardé tel quel"), ''),
    (re.compile(r"^Vers gardés au féminin, tels qu['’]imprimés"), 'Vers laissés au féminin'),
    (re.compile(r"un mot manque à l['’]impression"), 'un mot manque dans le livre'),
    (re.compile(r"\(mots omis à l['’]impression\)"), '(des mots manquent dans le livre)'),
    (re.compile(r"^Crochets \[ \] et notes de l['’]éditeur de 1876 gardés"), 'Les crochets [ ] et les notes sont de l’éditeur de 1876'),
    (re.compile(r"^Aucune version française ancienne trouvée \([^)]*\)"), 'Aucune version française ancienne n’a été trouvée'),
    (re.compile(r" : pièces bonaventure1846:psautier-\*"), ' : dans les pièces suivantes'),
    (re.compile(r"\(p\. 60 ; la couche texte lit « 800 », l['’]image porte « 300 »\.\)"), '(p. 60.)'),
    # indulgences : le doute reste dit, en mots simples
    (re.compile(r" ; numéro et teneur lus sur l['’]OCR, à vérifier sur le scan avant tout compte\.\)"), ' ; à confirmer, donc non comptée.)'),
    (re.compile(r" ; teneur lue sur l['’]OCR, à vérifier sur le scan avant tout compte\.\)"), ' ; à confirmer, donc non comptée.)'),
    (re.compile(r"Non comptée ici : à vérifier dans l['’]Enchiridion de 1952 avant tout compte"),
     'Sa place dans l’Enchiridion de 1952 n’est pas confirmée : non comptée'),
    (re.compile(r" \(vu sur (?:l['’]image|le texte de l['’]Enchiridion), (p\. [\d-]+)\)"), r' (\1)'),
    (re.compile(r", vu sur l['’]image \((p\. \d+)\)"), r', \1'),
    (re.compile(r" \(la jaculatoire seule l['’]est : `thesaurisons : jac-33`\)"), ' (la jaculatoire seule l’est)'),
    # indulgences.json
    (re.compile(r", vus? sur l['’]image \((p\. [\d -]+(?:et [\d-]+)?), scan [^)]*\)"), r', \1'),
    (re.compile(r"Vérifié le 27 nov\. 2026 : (\w)"), lambda m: m[1].upper()),
    (re.compile(r"\(p\. 239, vu sur l['’]image\)"), '(p. 239)'),
    (re.compile(r", vus? sur l['’]image\)"), ')'),
    (re.compile(r" ; `thesaurisons : jac-33`\)"), ')'),
    (re.compile(r"\*Te ergo\*"), '« Te ergo »'),
    (re.compile(r"Indulgence plénière une fois le jour, seulement \((.*?)\) : les plénières ne sont pas comptées"),
     r'Indulgence plénière, une fois le jour (\1) ; l’app n’additionne que les indulgences partielles'),
    (re.compile(r"^Vu sur l['’]image \(Ench\. 1952, p\. 156-157\) : .*?seule comptée ici\. Les autres neuvaines"),
     'L’indulgence vaut pour deux neuvaines par an : celle qui précède la fête du Sacré-Cœur, et une autre dans l’année (Ench. 1952, '
     'p. 156-157). L’app compte la première sur la neuvaine de saint Alphonse au Sacré-Cœur, et la seconde ici, avant le premier vendredi de '
     'décembre. Les autres neuvaines'),
]


TITRES: dict[str, str] = {}
IDENTIFIANT = re.compile(r"(?:« ?|`)?\b([a-z]+\d*) ?: ?([a-z0-9]+(?:-[a-z0-9]+)*)\b(?: ?»|`)?")


def nommer(m: re.Match) -> str:
    """Un identifiant de la bibliothèque devient le titre de la pièce."""
    titre = TITRES.get(f'{m[1]}:{m[2]}')
    if not titre:
        return m[0]
    titre = re.sub(r' \((?:traduction [^)]*non approuvée[^)]*)\)', '', titre)
    return '« ' + titre.replace('« ', '“').replace(' »', '”') + ' »'


def propre(texte: str) -> tuple[str, list[str]]:
    """(ce qui s'affiche, ce qui passe en interne)."""
    gardees, internes = [], []
    for p in phrases(texte):
        if INTERNES.search(p):
            internes.append(p)
            continue
        q = p
        for motif, simple in SIMPLES:
            q = motif.sub(simple, q)
        q = IDENTIFIANT.sub(nommer, q)
        if q != p:
            internes.append(p)
        gardees.append(q)
    return ' '.join(gardees), internes


def main() -> None:
    essai = '--essai' in sys.argv
    releve: list[tuple[str, str, str, str]] = []
    brut = SOURCES.read_text('utf-8')
    livre = json.loads(brut)
    TITRES.update({p['id']: p['titre'] for p in livre['pieces']})
    for p in livre['pieces']:
        internes = [p['note_interne']] if p.get('note_interne') else []
        change = False
        for champ in ('titre', 'usage', 'indulgence'):
            avant = p[champ]
            if champ == 'usage' and re.fullmatch(r'Rang \d+ pour le rapport indulgence / longueur\.', avant):
                apres, notes = '', [avant]
            else:
                apres, notes = propre(avant)
                if not notes:
                    continue
            p[champ] = apres
            internes += notes
            change = True
            releve.append((p['id'], champ, avant, apres))
        if change:
            p['note_interne'] = ' '.join(internes)
            p['revision'] = (p.get('revision') or 0) + 1
    ind = json.loads(INDULGENCES.read_text('utf-8'))
    for cle, f in ind['fiches'].items():
        internes = [f['note_interne']] if f.get('note_interne') else []
        for champ in ('ref', 'note'):
            if not f.get(champ):
                continue
            avant = f[champ]
            apres = avant
            for motif, simple in SIMPLES:
                apres = motif.sub(simple, apres)
            if apres != avant:
                f[champ] = apres
                internes.append(avant)
                releve.append((cle, champ, avant, apres))
        if internes:
            f['note_interne'] = ' '.join(internes)
    for cle, avant in ind['sans_compte'].items():
        apres = avant
        for motif, simple in SIMPLES:
            apres = motif.sub(simple, apres)
        if apres != avant:
            ind['sans_compte'][cle] = apres
            ind.setdefault('notes_internes', {})[cle] = avant
            releve.append((cle, 'sans_compte', avant, apres))
    recueils: list[tuple[Path, str]] = []
    for f in sorted(RECUEILS.glob('*.json')) + [RECUEILS / 'gueranger/index.json']:
        nom, texte = str(f.relative_to(RECUEILS)), f.read_text('utf-8')
        avant = json.loads(texte).get('provenance', '')
        apres = PROVENANCES.get(nom, avant.replace('texte reconnu par OCR, coquilles possibles', OCR))
        if apres == avant:
            continue
        # une ligne remplacée dans le fichier, qui garde sa mise en forme
        ligne = '"provenance": ' + json.dumps(avant, ensure_ascii=False)
        assert texte.count(ligne) == 1, nom
        simple, interne = json.dumps(apres, ensure_ascii=False), json.dumps(avant, ensure_ascii=False)
        recueils.append((f, texte.replace(ligne, f'"provenance": {simple}, "provenance_interne": {interne}')))
        releve.append((nom, 'provenance', avant, apres))
    if essai:
        for cle, champ, avant, apres in releve:
            print(f'• {cle} [{champ}]\n   - {avant}\n   + {apres}')
        print(len(releve), 'champs')
        return
    if not releve:
        print('rien à changer')
        return
    SOURCES.write_text(json.dumps(livre, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    INDULGENCES.write_text(json.dumps(ind, ensure_ascii=False, indent=1), 'utf-8')
    for f, texte in recueils:
        f.write_text(texte, 'utf-8')
    lignes = ['# Notes de travail séparées de l’affichage (29 déc. 2026)', '',
              'Écrit par `engine/contenu/notes_internes.py`. Aucun mot d’une prière n’est touché ; l’ancienne note est gardée dans',
              f'`note_interne` (ou `notes_internes`). {len(releve)} champs, avant puis après.', '']
    for cle, champ, avant, apres in releve:
        lignes += [f'- `{cle}` · {champ}', f'  - avant : {avant}', f'  - après : {apres or "(rien)"}']
    RELEVE.write_text('\n'.join(lignes) + '\n', 'utf-8')
    print(len(releve), 'champs changés')


if __name__ == '__main__':
    main()
