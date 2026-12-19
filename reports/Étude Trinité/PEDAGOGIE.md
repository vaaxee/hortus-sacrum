# Charte pédagogique

Décision du lecteur, 19 décembre 2026 : « il manque tout l'aspect pédagogique ; les termes complexes ne sont pas présentés mais enchaînés ; les thèses de chacun et le contexte des réponses ne sont pas développés ; il y a peu de glose ; on ne comprend rien en lisant comme ça. »

## 1. Lecteur visé

Un étudiant en théologie. Il connaît les bases (personne, nature, substance, syllogisme simple, les grands conciles), mais pas les termes d'école ni les distinctions fines (suppôt, relation subsistante, *esse in* / *esse ad*, distinction virtuelle, syllogisme expositoire, identité inadéquate, appropriation…), ni le détail des écoles (thomistes, scotistes, nominalistes, jésuites) et de leurs auteurs.

## 2. Chaque objection est exposée comme une leçon

Chaque section qui traite une objection suit ces cinq temps. Ils sont marqués par des intertitres en gras placés en tête de paragraphe, sans nouveau titre numéroté, pour ne pas toucher à la table des matières.

1. **L'objection en clair.** Ce qu'elle soutient, en langage simple, puis sous sa forme exacte (le syllogisme, avec la majeure, la mineure et la conclusion). Ce qu'elle atteindrait si elle concluait.
2. **Les notions.** Chaque terme dont la réponse aura besoin, défini avant d'être employé (voir § 3).
3. **Le contexte.** Qui soulève l'objection, et quand ; qui répond. Chaque auteur est présenté à sa première apparition dans le chapitre : son époque, son ordre ou son école, son œuvre principale, sa position d'ensemble sur la question, et pourquoi il répond comme il le fait (§ 4).
4. **Les réponses.** Chaque position est exposée d'abord en clair, puis citée, puis glosée : le sens, la marche de l'argument, ce qui est concédé et ce qui est nié, ce que cela vaut contre l'objection. Une transition dit le rapport de chaque réponse avec la précédente.
5. **Le bilan.** Ce qui est acquis, ce qui reste, le verdict de l'étude et la raison de ce verdict.

L'ordre actuel des paragraphes peut être changé pour suivre ce plan. Les citations, les notes, les renvois et les verdicts restent intacts (contrôle par `outils/invariants.py`).

## 3. Les termes

- **Où définir.** Tout terme d'école est défini dans la phrase même, à sa première apparition dans le chapitre, avant d'être employé dans un argument. On rappelle ensuite brièvement sa définition s'il revient loin de là. Les définitions suivent `LEXIQUE_REF.md`, pour qu'elles soient les mêmes d'un chapitre à l'autre.
- **Ce que contient une définition.** Ce que le mot signifie, l'exemple pris du créé qui le fait entendre, et ce qui change quand on le dit de Dieu.
- **Pas d'enchaînement de termes.** On ne met pas à la suite plusieurs termes techniques non expliqués. Une phrase qui en contient trois doit être dépliée en plusieurs phrases.
- **Les noms de conciles et de documents.** Ils sont situés à leur première mention : Latran IV (1215) contre Joachim de Flore, *Auctorem fidei* (1794) contre le synode de Pistoie, etc.

## 4. Les auteurs et le contexte

- **Ce qu'on rapporte d'un auteur.** Uniquement des faits établis de l'histoire de la théologie : dates, ordre religieux, école, œuvre principale, adversaire. Ces faits sont pris dans l'apparat (`parties/apparat.md`), les notes de recherche et les notices de l'annexe. Ce qui n'est pas sûr est omis, jamais deviné. Aucune anecdote.
- **La position d'ensemble de l'auteur.** On la dit avant sa réponse particulière : pourquoi Auriol, franciscain, attaque les explications et non la foi ; pourquoi les thomistes tiennent la distinction de raison et les scotistes la distinction formelle.

## 5. Gloses

Elles doivent être abondantes, au nom de l'étude, avec leur degré de certitude (COMMENTAIRE.md § 5).

## 6. Exemple : ch. 1, l'objection de l'axiome, réécrite selon le plan

Le passage actuel enchaîne *summa res*, Latran IV, l'axiome, le « syllogisme expositoire », les « contradictoires », Capréolus, Auriol, l'« inadéquation » et la « distinction formelle » sans en présenter aucun. Selon cette charte, il faut, avant de citer Auriol :

- dire ce qu'est l'axiome « les choses identiques à une même troisième sont identiques entre elles », avec un exemple ;
- dire pourquoi la foi semble le contredire : le Père est l'essence, le Fils est l'essence, et pourtant le Père n'est pas le Fils ;
- présenter le syllogisme expositoire : un syllogisme dont le moyen terme est singulier, « cette réalité-ci » ;
- situer Latran IV et sa formule *summa res* ;
- présenter Capréolus : thomiste du XVe siècle, le « prince des thomistes », dont les *Defensiones* défendent saint Thomas contre ses adversaires ;
- présenter Auriol : franciscain du XIVe siècle, adversaire de Scot comme des thomistes ;
- annoncer les trois explications qu'Auriol va réfuter (distinction de raison, identité inadéquate, distinction formelle), chacune définie en une phrase.

Alors seulement la citation d'Auriol devient intelligible. Elle doit être suivie de sa glose.
