"""Second regard sur toute l'année liturgique (30 décembre 2026) : applique second_regard_annee_30dec.tsv au recueil.

Une ligne : rang dans le recueil, clé, tome, page du livre, texte ancien, texte de l'imprimé, type. « ¶¶ » vaut un changement
d'alinéa. Une coquille corrigée garde sa forme imprimée dans `note_interne`. Déjà appliqué : relancé, le script trouve des lignes
refusées et n'écrit rien. Aucun rang ne change.
"""
import json
from pathlib import Path

ICI = Path(__file__).resolve().parent
RECUEIL = ICI.parents[3] / "data" / "recueils" / "chaignon.json"

brut = RECUEIL.read_text(encoding="utf-8")
recueil = json.loads(brut)
refus = 0
for ligne in (ICI / "second_regard_annee_30dec.tsv").read_text(encoding="utf-8").splitlines():
    rang, cle, tome, page, ancien, nouveau, genre = ligne.split("\t")
    entree = recueil["entrees"][int(rang)]
    ancien, nouveau = (x.replace("¶¶", "\n\n") for x in (ancien, nouveau))
    if entree["cle"] != cle or entree["corps"].count(ancien) != 1:
        print("refusée :", ligne)
        refus += 1
        continue
    entree["corps"] = entree["corps"].replace(ancien, nouveau)
    if genre == "coquille":
        note = f"Coquille de l’imprimé corrigée : « {ancien} » pour « {nouveau} » (t. {'I' * int(tome)}, p. {page})."
        entree["note_interne"] = " ".join(x for x in (entree.get("note_interne"), note) if x)
# Préambule de l'année liturgique (t. II, p. 253), lu sur l'image : ajouté à la fin, aucun rang ne change.
PREAMBULE = {
    "cle": "L:141",
    "titre": "Méditations sur les divers mystères, les différents temps et les fêtes de l’année liturgique",
    "numero": "Préambule",
    "partie": "liturgie",
    "tome": 2,
    "page": 253,
    "corps": "Le cycle de l’année liturgique se partage en trois époques. L’Avent ouvre la première, qui finit à la Purification ; la seconde "
    "se compose du Carême et du temps pascal ; la troisième renferme le reste de l’année, depuis la Pentecôte jusqu’au premier dimanche "
    "de l’Avent. Ces trois époques formeront trois sections dont chacune se divisera en Propre du temps et en Propre des saints.",
}
if not refus and all(e["cle"] != "L:141" for e in recueil["entrees"]):
    recueil["entrees"].append(PREAMBULE)
if not refus:
    fin = "\n" if brut.endswith("\n") else ""
    RECUEIL.write_text(json.dumps(recueil, ensure_ascii=False, indent=1) + fin, encoding="utf-8")
