# Tomes XII à XIV : pause du 30 décembre 2026, 15 h 37 (UTC)

- Première tranche (tomes I à XI, XV, saint Alban) : PR 304, branche `claude/gueranger-colonnes-melees`.
- `en_cours_t12.txt`, `t13`, `t14` : retouches écrites par la relecture en cours, **inachevée et non contrôlée**. Aucune donnée livrée ne les suit.
- Dernières retouches : t. XII, entrées 36-37 ; t. XIII, entrée 10 ; t. XIV, entrée 8. L'ordre de relecture n'est pas forcément celui du livre.
- À la reprise : finir la relecture ; mettre ces lignes à la place de celles du même tome dans `ret2.txt` (garder les lignes « 12 38 ») ;
  `final.py` sans refus ; contrôles (`sus`, `lettr`, `ces`, `perdu2`, `proto2`) ; échantillon sur l'image ; `TOMES="12 13 14" ecrire.py` ;
  ajouter les tomes à `RELUS` dans l'essai ; audit ; seconde PR.
- T. XIV, Stabat (p. 267-269), page pliée : mots illisibles à porter dans `A_FOURNIR.md`.
- Playwright sur la PR 304, arrêté par la pause : 257 réussis et 12 échecs sur 816, tous en bureau clair, après 5,3 à 5,5 s d'attente, pendant que
  d'autres travaux occupaient la machine. **Cause non établie** : relancer d'abord ces 12 essais seuls, puis la suite entière.
- tests/e2e/laudate-offrandes.spec.ts:11:2 › Angélus : l’offrande suit les récitations cochées, sans déplacer la page
- tests/e2e/lecture-telephone.spec.ts:44:1 › fer à gauche au téléphone, justifié en page large et à l’impression
- tests/e2e/lecture-telephone.spec.ts:63:1 › un paragraphe tout latin d’une méditation est annoncé, et coupé, en latin
- tests/e2e/livre-ouvert.spec.ts:58:1 › deux pages côte à côte, sans débord, de la tablette au grand écran
- tests/e2e/livre-ouvert.spec.ts:96:1 › une seule colonne en fenêtre étroite ou très basse
- tests/e2e/livre-ouvert.spec.ts:127:1 › le mode église et l’impression gardent une colonne ; la ligne lue ne bouge pas
- tests/e2e/livre-ouvert.spec.ts:248:1 › le Bréviaire romain avec les psaumes en français : le latin à gauche, le français à droite
- tests/e2e/meditations-avent.spec.ts:3:1 › méditation de l’Avent dans Lecture › Spirituel
- tests/e2e/meditations-avent.spec.ts:28:1 › méditation de la neuvaine de Noël le 20 décembre
- tests/e2e/prieres-matin-soir.spec.ts:49:1 › prières obligatoires : remplaçants du matin, trois Ave du soir, intentions du Pape au chapelet
- tests/e2e/recueils.spec.ts:61:1 › « Le 30 avril » ouvre le mois de Marie : en tête ce jour-là, et avant le premier jour dans la table
- tests/e2e/saint-du-jour.spec.ts:45:1 › la page du saint : l’oraison de la messe fondue dans la prière de sainte Gertrude
