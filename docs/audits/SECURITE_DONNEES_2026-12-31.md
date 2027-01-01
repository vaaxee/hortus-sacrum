# Sécurité des données (31 déc. 2026)

Question : une personne peut-elle perdre ses prières, ses réglages ou ses notes ? Essais sur des copies locales et un faux
serveur ; rien n'a été lu ni écrit sur le vrai serveur, aucun compte n'y a été créé.

## Pertes reproduites, puis corrigées

| Situation | Avant | Maintenant |
|---|---|---|
| Même note écrite sur deux appareils hors ligne | un des deux textes disparaissait | les deux textes, l'un sous l'autre |
| Même prière modifiée sur deux appareils | l'autre version disparaissait | la plus récente s'affiche, l'autre est dans l'historique |
| Un autre appareil écrit pendant l'envoi | l'écriture refusée était crue envoyée | elle reste en attente, on relit et on renvoie |
| App fermée juste après une écriture | le compte ne la recevait pas | reprise à l'ouverture suivante |
| Page rechargée à l'instant où l'on quitte une note | la note pouvait se perdre (1 essai sur 4) | reprise à l'ouverture (`brouillons.ts`) |
| Vieux fichier de sauvegarde, « Tout remplacer » | examens et réglages absents du fichier vidés | conservés |
| Vieux fichier, « Tout remplacer », avec un compte | les textes livrés depuis étaient ôtés de tous les appareils | ils restent |
| Horloge d'un appareil en avance | des réglages changés sur l'autre pouvaient ne jamais partir | accordés avec la version du compte, puis renvoyés |
| Combat d'examen terminé sur un appareil, noté sur l'autre | la fin pouvait se perdre | chaque changement est gardé |
| Fichier abîmé | données déjà touchées | refusé avant tout changement |
| « Fusionner » un fichier | coches, historique ou une note pouvaient se perdre | tout est réuni |
| Réglages gardés sur l'appareil (thème, etc.) | absents du fichier | dans le fichier |
| Mémoire pleine | rien n'était dit | l'app le dit, le texte tapé reste à l'écran |
| « Mot de passe oublié » | promettait un courriel qui ne part pas | dit que l'app ne peut pas remplacer un mot de passe oublié |

## Accès

Migrations rejouées sur un PostgreSQL local : un autre compte ne lit, ne modifie et n'efface aucune ligne ; sans connexion, rien
n'est lisible ; une écriture plus ancienne ne remplace pas une plus récente. Les réglages du serveur en ligne n'ont pas été relus.

## Limites

- Sans compte ni fichier de sauvegarde, une app effacée du téléphone perd ses données : le navigateur les efface avec elle.
- Une coche, un réglage simple (thème, heure) changés sur deux appareils : le plus récent l'emporte.
- « Fusionner » ne met rien à la corbeille : ce que le fichier y avait et qui est présent ici reste présent.
- Une version ancienne de l'app encore ouverte garde l'ancien comportement jusqu'à sa mise à jour.
- Non essayé sur un vrai iPhone.
- Mot de passe perdu : aucun secours. L'envoi de courriels est abandonné (décision de l'utilisateur, 1er janv. 2027 ; `supabase/README.md`, point 3).

Essais : `sync.test.ts` (« rien ne se perd », « sauvegarde »), `notes-libres.test.ts`, `place.test.ts`, `e2e/donnees.spec.ts`,
`e2e/compte.spec.ts`.
