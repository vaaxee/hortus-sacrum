"""Somme : les parties et la clé d'une question.

Dans pages.json, LA.json, titres_la.json, corrections_la.txt, coquilles_1855.tsv et notes_latin.tsv, une question de la
première partie garde son seul numéro (« 12 ») ; les autres parties le portent après leur nom (« Ia-IIae 1 »).
"""

# dans l'ordre du livre : nom (fichiers, champ « partie ») → forme des références
PARTIES = {'Ia': 'Iª', 'Ia-IIae': 'Iª-IIæ'}


def lire(cle):
    """« 12 » → ('Ia', 12) ; « Ia-IIae 1 » → ('Ia-IIae', 1)."""
    partie, _, n = str(cle).rpartition(' ')
    partie = partie or 'Ia'
    if partie not in PARTIES:
        raise SystemExit(f'partie inconnue : « {cle} »')
    return partie, int(n)


def rang(cle):
    partie, n = lire(cle)
    return list(PARTIES).index(partie), n


def ref(cle):
    partie, n = lire(cle)
    return f'{PARTIES[partie]} q. {n}'


def fichier(cle):
    partie, n = lire(cle)
    return f'{partie}-{n:02d}.json'


def tome(cle):
    """Tome de l'édition de 1880 où la question commence."""
    partie, n = lire(cle)
    if partie == 'Ia-IIae':
        return 4
    return 4 if n >= 106 else 3 if n >= 65 else 2 if n >= 27 else 1
