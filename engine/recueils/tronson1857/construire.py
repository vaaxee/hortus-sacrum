"""Tronson, *Examens particuliers sur divers sujets*, dans *Œuvres complètes de M. Tronson*, t. II, Paris, Migne,
1857 (archive.org uvrescompltesd02tron). Transcription en double lecture (OCR archive.org + Tesseract), chaque écart
tranché sur l'image : decisions_*.txt. Inventaire : docs/audits/TRONSON_INVENTAIRE_2026-12-11.md.
Conception : docs/conception/EXAMEN_PARTICULIER_2026-12-11.md (§ 4.1).

Usage : python3 -I engine/recueils/tronson1857/construire.py
Lit texte/*.txt et écrit data/examens/tronson.json.

Balisage de texte/<N>.txt (une ligne par paragraphe imprimé, texte mot pour mot, italique entre *…*,
appels de note [n]) :
  #id #col #serie #titre   en-tête (numéro, colonnes de Migne, sous-titre de série, titre)
  @P1                       premier point (adoration)
  @P2                       entrée du deuxième point ; @P2+ : phrase imprimée après les questions
  @Q                        paragraphe de questions ; s'il commence par « n. », il ouvre le numéro n du livre
  @Q+                       paragraphe qui continue la question précédente (même numéro)
  @P3                       troisième point (résolution)
  @N n                      note n du bas de colonne
Un deuxième point sans numéros garde un élément par paragraphe imprimé : on ne découpe jamais au sens.
Un dernier paragraphe imprimé sans numéro après des articles numérotés (« Enfin… ») prend le rang suivant, marqué
sans_numero (le numéro n'est pas affiché). Des vers imprimés ligne à ligne s'écrivent dans un même paragraphe,
séparés par « \\n » (retour à la ligne au rendu). Un appel peut porter l'astérisque de l'édition : [142*], @N 142*.
Les examens du Supplément (numérotation propre, I à XXXIX) s'écrivent texte/S-<N>.txt : numéro « <N> du
Supplément », rangés après la suite principale.
"""
import json, pathlib, re

ICI = pathlib.Path(__file__).resolve().parent
SORTIE = ICI.parents[2] / 'data/examens/tronson.json'

# ordre du livre, identifiant stable, série
EXAMENS = [
    ('CIII', 'paix-confiance-en-dieu'),
    ('CIV', 'dieu-charite'),
    ('CV', 'dieu-complaisance'),
    ('CVI', 'dieu-bienveillance'),
    ('CX', 'charite-comme-soi-meme'),
    ('CXI', 'charite-amour-pur'),
    ('CXII', 'charite-amour-tendre'),
    ('CXIII', 'charite-amour-fort'),
    ('CXIV', 'charite-supporter-defauts'),
    ('CXV', 'charite-union-chretiens'),
    ('CXVI', 'charite-entretenir-union'),
    ('CXVII', 'charite-marques'),
    ('CXVIII', 'charite-defauts'),
    ('CXIX', 'charite-amour-ennemis'),
    ('CXXIII', 'sagesse-prudence'),
    ('CXXV', 'humilite-en-general'),
    ('CXXVI', 'humilite-estime-amour'),
    ('CXXVII', 'humilite-connaissance-de-soi'),
    ('CXXVIII', 'humilite-s-estimer-peu'),
    ('CXXIX', 'humilite-aimer-son-abjection'),
    ('CXXX', 'humilite-se-traiter-avec-mepris'),
    ('CXXXI', 'humilite-abjection-connue'),
    ('CXXXII', 'humilite-se-plaire-au-mepris'),
    ('CXXXIII', 'orgueil-en-general'),
    ('CXXXIV', 'orgueil-sentiments-du-chretien'),
    ('CXXXV', 'orgueil-vanite-1'),
    ('CXXXVI', 'orgueil-vanite-2'),
    ('CXXXVII', 'orgueil-ambition'),
    ('CXXXVIII', 'orgueil-presomption'),
    ('CLIX', 'mortification-propre-jugement'),
    ('CLX', 'mortification-propre-volonte'),
    ('CLXI', 'mortification-amour-propre-1'),
    ('CLXII', 'mortification-amour-propre-2'),
    ('CLXIII', 'mortification-imagination'),
    ('CLXV', 'mortification-vue'),
    ('CLXVI', 'mortification-ouie'),
    ('CLXVII', 'mortification-odorat'),
    ('CLXVIII', 'mortification-gout'),
    ('CLXIX', 'mortification-toucher'),
    ('CXCV', 'patience-en-general'),
    ('CXCVI', 'patience-en-particulier'),
    ('CC', 'paresse-oisivete'),
    ('CCIII', 'paresse-emploi-du-temps'),
    ('CCIV', 'paix-interieure'),
    ('CCV', 'patience-douceur'),
    ('CCVI', 'paresse-tiedeur'),
    # Supplément aux examens particuliers (numérotation propre, I à XXXIX) : « S- » devant le numéro
    ('S-XXXVI', 'charite-medisance'),
]
GROUPES = {'dieu': 'Charité envers Dieu', 'charite': 'Charité envers le prochain', 'humilite': 'Humilité', 'orgueil': 'Orgueil',
           'paresse': 'Oisiveté et tiédeur', 'paix': 'Confiance et paix intérieure',
           'mortification': 'Mortification', 'sagesse': 'Sagesse chrétienne', 'patience': 'Patience et douceur'}
ROMAINS = dict(I=1, V=5, X=10, L=50, C=100, D=500, M=1000)


def romain(s):
    n = 0
    for a, b in zip(s, s[1:] + ' '):
        v = ROMAINS[a]
        n += -v if b != ' ' and ROMAINS[b] > v else v
    return n


def lire(num, slug):
    tete, p1, p2, apres, questions, p3, notes = {}, [], [], [], [], [], {}
    for ligne in (ICI / 'texte' / f'{num}.txt').read_text(encoding='utf-8').splitlines():
        if not ligne.strip():
            continue
        balise, _, reste = ligne.partition(' ')
        reste = reste.replace('\\n', '\n')  # vers : « \n » dans le texte, retour à la ligne
        if balise.startswith('#'):
            tete[balise[1:]] = reste
        elif balise == '@P1':
            p1.append(reste)
        elif balise == '@P2':
            p2.append(reste)
        elif balise == '@P2+':
            apres.append(reste)
        elif balise == '@Q':
            m = re.match(r'(\d+)\. (.*)', reste)
            questions.append({'n': int(m[1]) if m else None, 'corps': m[2] if m else reste})
        elif balise == '@Q+':
            questions[-1]['corps'] += '\n\n' + reste
        elif balise == '@P3':
            p3.append(reste)
        elif balise == '@N':
            n, _, t = reste.partition(' ')
            notes[n] = t
        else:
            raise SystemExit(f'{num} : balise inconnue {balise}')
    assert tete['id'] == num, num
    supplement = num.startswith('S-')
    numerote = any(q['n'] for q in questions)
    if numerote:
        # un paragraphe sans numéro après les articles numérotés (« Enfin… ») prend le rang suivant, non affiché
        for a, b in zip(questions, questions[1:]):
            if b['n'] is None and a['n']:
                b['n'], b['sans_numero'] = a['n'] + 1, True
        assert all(q['n'] for q in questions), f'{num} : numéros mêlés'
        assert [q['n'] for q in questions] == list(range(1, len(questions) + 1)), f'{num} : numérotation'
    else:
        for i, q in enumerate(questions, 1):
            q['n'] = i
    appels = re.findall(r'\[(\d+\*?)\]', ' '.join(p1 + p2 + [q['corps'] for q in questions] + apres + p3))
    assert sorted(appels) == sorted(notes), f'{num} : appels {appels} / notes {list(notes)}'
    ex = {
        'id': f'tronson:{slug}',
        'numero': f'{num[2:]} du Supplément' if supplement else num,
        'rang': 1000 + romain(num[2:]) if supplement else romain(num),
        'titre': tete['titre'],
        'groupe': GROUPES[slug.split('-')[0]],
        'serie': tete['serie'],
        'colonnes': tete['col'],
        'adoration': '\n\n'.join(p1),
        'intro_questions': '\n\n'.join(p2),
        'questions_numerotees': numerote,
        'questions': questions,
        'resolution': '\n\n'.join(p3),
        'notes': notes,
    }
    if apres:
        ex['apres_questions'] = '\n\n'.join(apres)
    return ex


def main():
    d = {
        'source': {
            'auteur': 'Louis Tronson',
            'ouvrage': 'Examens particuliers sur divers sujets',
            'edition': 'Œuvres complètes de M. Tronson, t. II, Paris, Migne, 1857',
            'url': 'https://archive.org/details/uvrescompltesd02tron',
            'methode': 'Double lecture (OCR archive.org, Tesseract), écarts tranchés sur l’image ; '
                       'engine/recueils/tronson1857/decisions_*.txt',
        },
        'examens': [lire(n, s) for n, s in EXAMENS],
    }
    SORTIE.parent.mkdir(parents=True, exist_ok=True)
    SORTIE.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    for e in d['examens']:
        print(e['numero'], e['id'], len(e['questions']), 'questions')


if __name__ == '__main__':
    main()
