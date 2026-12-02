"""Petit bréviaire du Sacré-Cœur : adaptation au masculin (décision de l'utilisateur du 2 déc. 2026).

Les pièces `breviaire-sc:*` (Nancy, 1883) sont écrites au féminin, parce qu'elles reprennent les paroles de sainte
Marguerite-Marie et s'adressaient d'abord aux religieuses de la Visitation. L'utilisateur demande que tout ce qui désigne
la personne qui prie soit mis au masculin (« pécheresse » → « pécheur », accords des participes et des adjectifs).

- Ne sont jamais changés : ce qui désigne Marie, une sainte (Marguerite-Marie, « votre fidèle servante »), l'âme
  (« ma pauvre âme … l'a enfantée »), un nom féminin (« cette victime est criminelle », « une chair criminelle »), ni
  les paroles du Christ adressées à sainte Marguerite-Marie (« ma fille », « je t'ai choisie »).
- Les cas douteux (« épouse », maximes « la plus humble … », lettre à une novice) ne sont pas changés : ils sont listés
  pour l'utilisateur dans docs/audits/MASCULIN_BREVIAIRE_SC_2026-12-02.md, avec la liste complète des changements.

Le texte imprimé n'est pas perdu : il est gardé dans `corps_source` (posé une seule fois) ; `corps` reçoit la forme
masculine ; `revision` est incrémentée une fois (seed.ts › reviser : la correction n'écrase pas un texte que
l'utilisateur a modifié) ; `source.edition` reçoit la mention de l'adaptation.

Rejouable : repart toujours de `corps_source`.  Usage : python3 engine/recueils/breviaire_sc/masculin.py [--ecrire]
"""
import json, sys

CHEMIN = 'data/prieres/sources.json'
MENTION = "adapté au masculin à la demande de l'utilisateur (2 déc. 2026)"

# (pièce, avant, après) : chaque « avant » doit se trouver au moins une fois dans le texte imprimé (corps_source) ;
# toutes ses occurrences sont remplacées (les « Prions » repris à chaque heure).
REGLES = [
	# Dimanche
	('office-dimanche', 'Ayez pitié de cette pauvre criminelle qui attend son salut de vous.', 'Ayez pitié de ce pauvre criminel qui attend son salut de vous.'),
	('office-dimanche', 'son esclave, sa servante et sa créature', 'son esclave, son serviteur et sa créature'),
	('office-dimanche', "je languis du désir d'être unie à vous", "je languis du désir d'être uni à vous"),
	('office-dimanche', 'je suis pourvue de tous les biens', 'je suis pourvu de tous les biens'),
	('office-dimanche', 'comme une malade désespérée à tout autre', 'comme un malade désespéré à tout autre'),
	('office-dimanche', 'celle que vous aimez est malade', 'celui que vous aimez est malade'),
	# Lundi
	('office-lundi', 'demeurer en silence, anéantie devant vous', 'demeurer en silence, anéanti devant vous'),
	('office-lundi', 'Recevez-moi comme votre esclave, votre sujette,', 'Recevez-moi comme votre esclave, votre sujet,'),
	('office-lundi', "après m'avoir délivrée du misérable amour de moi-même qui me tient enchaînée.", "après m'avoir délivré du misérable amour de moi-même qui me tient enchaîné."),
	('office-lundi', 'Entrons dans ce Coeur sacré comme invitées', 'Entrons dans ce Coeur sacré comme invités'),
	('office-lundi', 'me voir oubliée et méprisée', 'me voir oublié et méprisé'),
	('office-lundi', 'nous rendre humbles et obéissantes', 'nous rendre humbles et obéissants'),
	('office-lundi', "Je ne suis pas venue pour faire ma volonté mais la volonté de celui qui m'a appelée.", "Je ne suis pas venu pour faire ma volonté mais la volonté de celui qui m'a appelé."),
	# Mardi
	('office-mardi', 'je suis prête à tout souffrir, pourvu que je vous aime et que je sois sauvée.', 'je suis prêt à tout souffrir, pourvu que je vous aime et que je sois sauvé.'),
	('office-mardi', 'Mon Seigneur, je suis toute à vous,', 'Mon Seigneur, je suis tout à vous,'),
	('office-mardi', "et je ne suis qu'une criminelle.", "et je ne suis qu'un criminel."),
	('office-mardi', "bien doux à celle qui a mérité mille fois l'enfer.", "bien doux à celui qui a mérité mille fois l'enfer."),
	# Mercredi
	('office-mercredi', 'qui dois vivre pauvre, abjecte, inconnue et méprisée, ne désirant paraître que pour être humiliée.', 'qui dois vivre pauvre, abject, inconnu et méprisé, ne désirant paraître que pour être humilié.'),
	('office-mercredi', 'je me tiendrai, pour vous plaire, cachée sous la cendre', 'je me tiendrai, pour vous plaire, caché sous la cendre'),
	('office-mercredi', "moi, qui ne suis qu'une indigne et misérable pécheresse !", "moi, qui ne suis qu'un indigne et misérable pécheur !"),
	# Jeudi
	('office-jeudi', 'puisque je suis toute à vous, ô mon Dieu', 'puisque je suis tout à vous, ô mon Dieu'),
	('office-jeudi', 'faites que je sois toujours disposée à tout faire', 'faites que je sois toujours disposé à tout faire'),
	('office-jeudi', "faites-moi la grâce d'être sourde à toutes les suggestions", "faites-moi la grâce d'être sourd à toutes les suggestions"),
	('office-jeudi', 'comme un enfant et muette pour me louer', 'comme un enfant et muet pour me louer'),
	# Vendredi
	('office-vendredi', "qui m'avez créée pour être l'objet de vos amours", "qui m'avez créé pour être l'objet de vos amours"),
	('office-vendredi', "espérant qu'étant toute à vous, puisque vous m'avez enfantée sur la croix", "espérant qu'étant tout à vous, puisque vous m'avez enfanté sur la croix"),
	('office-vendredi', 'que cet amour me rende pour jamais toute à vous.', 'que cet amour me rende pour jamais tout à vous.'),
	# Samedi
	('office-samedi', "à une chétive pécheresse dont l'indignité", "à un chétif pécheur dont l'indignité"),
	('office-samedi', 'que nous serions heureuses si nous pouvions', 'que nous serions heureux si nous pouvions'),
	# Exercice pendant la messe
	('exercice-messe', "J'aimerais mieux en être privée que de vous avoir offensé", "J'aimerais mieux en être privé que de vous avoir offensé"),
	('exercice-messe', "Voici cette prodigue, ô Père pitoyable, qui a péché contre vous en dissipant les biens dont vous l'aviez enrichie.", "Voici ce prodigue, ô Père pitoyable, qui a péché contre vous en dissipant les biens dont vous l'aviez enrichi."),
	('exercice-messe', 'me voici humblement prosternée devant vous', 'me voici humblement prosterné devant vous'),
	('exercice-messe', "qui m'ont rendue indigne de vos miséricordes", "qui m'ont rendu indigne de vos miséricordes"),
	('exercice-messe', "à cette pauvre criminelle que voici devant vous, anéantie dans l'abîme", "à ce pauvre criminel que voici devant vous, anéanti dans l'abîme"),
	('exercice-messe', "je ne suis qu'une misérable pécheresse, indigne de regarder le ciel", "je ne suis qu'un misérable pécheur, indigne de regarder le ciel"),
	('exercice-messe', 'et suis tellement marrie,', 'et suis tellement marri,'),
	('exercice-messe', 'ne suis-je pas assez punie', 'ne suis-je pas assez puni'),
	('exercice-messe', 'un seul moment, privée de vous aimer', 'un seul moment, privé de vous aimer'),
	('exercice-messe', 'ayez donc pitié de cette pauvre criminelle qui attend son salut de vous !', 'ayez donc pitié de ce pauvre criminel qui attend son salut de vous !'),
	('exercice-messe', "où ils m'ont déjà précipitée.", "où ils m'ont déjà précipité."),
	('exercice-messe', 'de sauver une si misérable pécheresse.', 'de sauver un si misérable pécheur.'),
	('exercice-messe', "me rendre prompte à l'obéissance", "me rendre prompt à l'obéissance"),
	('exercice-messe', '« mon mien », c\'est d\'être sienne...', '« mon mien », c\'est d\'être sien...'),
	('exercice-messe', 'et ainsi unie, je me présente', 'et ainsi uni, je me présente'),
	('exercice-messe', 'Ne me regardez plus que comme cachée dans ses plaies, couverte de son sang et chargée de ses mérites.', 'Ne me regardez plus que comme caché dans ses plaies, couvert de son sang et chargé de ses mérites.'),
	('exercice-messe', 'que je sois séparée de vous éternellement', 'que je sois séparé de vous éternellement'),
	('exercice-messe', 'Je suis plongée dans', 'Je suis plongé dans'),
	('exercice-messe', 'je suis retombée misérablement', 'je suis retombé misérablement'),
	('exercice-messe', "m'avoir rendue dans le baptême et plus saine et plus sainte que je ne méritais, je me suis, par ma faute, engagée", "m'avoir rendu dans le baptême et plus sain et plus saint que je ne méritais, je me suis, par ma faute, engagé"),
	('exercice-messe', 'à mon malheur et imprudente dans le danger', 'à mon malheur et imprudent dans le danger'),
	('exercice-messe', 'et me transformez toute en vous', 'et me transformez tout en vous'),
	('exercice-messe', 'Je me donne aussi toute à vous', 'Je me donne aussi tout à vous'),
	('exercice-messe', "m'avait cherchée et aimée le premier", "m'avait cherché et aimé le premier"),
	('exercice-messe', 'ni être séparée de vous', 'ni être séparé de vous'),
	('exercice-messe', "d'être toute à lui", "d'être tout à lui"),
	# Souvenez-vous au Sacré-Cœur
	('souvenez-vous', "Remplies de confiance et d'amour, nous venons", "Remplis de confiance et d'amour, nous venons"),
]


def main():
	ecrire = '--ecrire' in sys.argv
	doc = json.load(open(CHEMIN, encoding='utf-8'))
	pieces = {p['id']: p for p in doc['pieces'] if p['id'].startswith('breviaire-sc:')}
	nouveaux = {}
	for nom in sorted({r[0] for r in REGLES}):
		p = pieces['breviaire-sc:' + nom]
		nouveaux[nom] = p.get('corps_source', p['corps'])
	fautes = 0
	for nom, avant, apres in REGLES:
		n = nouveaux[nom].count(avant)
		print(f'{nom:16} ×{n}  {avant}  →  {apres}')
		if n == 0:
			fautes += 1
			print('   !!! introuvable')
		nouveaux[nom] = nouveaux[nom].replace(avant, apres)
	if fautes:
		sys.exit(f'{fautes} règle(s) introuvable(s)')
	if not ecrire:
		return
	for nom, corps in nouveaux.items():
		p = pieces['breviaire-sc:' + nom]
		if 'corps_source' not in p:
			p['corps_source'] = p['corps']
			p['revision'] = p.get('revision', 0) + 1
		p['corps'] = corps
		if MENTION not in p['source']['edition']:
			p['source']['edition'] += ' ; ' + MENTION
	with open(CHEMIN, 'w', encoding='utf-8') as f:
		f.write(json.dumps(doc, indent=1, ensure_ascii=False) + '\n')


main()
