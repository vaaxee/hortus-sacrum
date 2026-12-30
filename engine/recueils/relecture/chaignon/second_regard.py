"""Second regard sur toutes les pages du parcours (29 décembre 2026) : applique second_regard_29dec.tsv au recueil.

Une ligne : méditation (S001 à S106, clés actuelles), page du PDF, texte ancien, texte de l'imprimé, type. « ¶¶ » vaut un changement
d'alinéa. Déjà appliqué : relancé, le script trouve des lignes refusées et n'écrit rien. Aucun rang ne change.
"""
import json
from pathlib import Path

ICI = Path(__file__).resolve().parent
RECUEIL = ICI.parents[3] / "data" / "recueils" / "chaignon.json"

brut = RECUEIL.read_text(encoding="utf-8")
recueil = json.loads(brut)
par_cle = {e["cle"]: e for e in recueil["entrees"]}
refus = 0
for ligne in (ICI / "second_regard_29dec.tsv").read_text(encoding="utf-8").splitlines():
    cle, _page, ancien, nouveau, _type = ligne.split("\t")
    entree = par_cle[f"S:{int(cle[1:])}"]
    ancien, nouveau = (x.replace("¶¶", "\n\n") for x in (ancien, nouveau))
    if entree["corps"].count(ancien) != 1:
        print("refusée :", ligne)
        refus += 1
        continue
    entree["corps"] = entree["corps"].replace(ancien, nouveau)
if not refus:
    fin = "\n" if brut.endswith("\n") else ""
    RECUEIL.write_text(json.dumps(recueil, ensure_ascii=False, indent=1) + fin, encoding="utf-8")
