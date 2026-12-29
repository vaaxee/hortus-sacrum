# Clair ou sombre selon l'heure (28 déc. 2026, branche `claude/theme-selon-heure`)

Décision de l'utilisateur du 28 décembre 2026 : l'app passe d'elle-même au sombre le soir et revient au clair le matin.
**Allumée d'office**, sombre à 17 h, clair à 7 h, heures réglables, option que l'on peut éteindre.

Pure présentation : ni `journee()`, ni le contexte du jour, ni aucun texte ne sont touchés. Aucun CSS nouveau : la bascule
pose `data-theme="jour"` ou `"nuit"` sur `<html>`, ce que la charte (latine et grecque) savait déjà habiller.

## Règle

| Cas | Thème montré |
|---|---|
| Option éteinte | le thème gardé, comme avant : « Selon l'appareil », Jour ou Nuit |
| Option allumée, aucun choix à la main depuis la dernière bascule | celui de l'heure : sombre de 17 h (comprise) à 7 h (exclue) |
| Option allumée, Jour ou Nuit choisi à la main depuis la dernière bascule | ce choix, **jusqu'à la bascule suivante** |

- **Le thème gardé n'est jamais réécrit par la bascule.** `hs-theme` reste ce que l'utilisateur a choisi ; qui avait
  « Jour » ou « Nuit » avant la mise à jour voit la bascule s'appliquer (son choix n'a pas de date, il est donc antérieur
  à la dernière bascule), et le retrouve tel quel en décochant la case.
- Un choix à la main est daté (`hs-theme-choisi`). Il tient tant que sa date est postérieure à la dernière bascule (17 h
  ou 7 h, heure locale). Dans les réglages, le bouton pressé dit ce qui vaut à l'instant : « Selon l'heure » dès que le
  choix a expiré.
- Option allumée, le premier bouton du thème s'appelle « Selon l'heure » (il rend la main à l'heure) ; éteinte, « Selon
  l'appareil ».
- Heures égales : toujours clair. Heure vidée ou illisible : celle d'office.

## Où

- `app/src/lib/theme-heure.ts` : fonctions pures (`themeSelonHeure`, `derniereBascule`, `prochaineBascule`,
  `themeEnVigueur`, `delai`), testées à horloge injectée (`theme-heure.test.ts` : 16 h 59, 17 h, 6 h 59, 7 h, minuit,
  heures réglées, choix à la main, choix d'avant la mise à jour).
- `app/src/lib/apparence.ts` : `basculeHoraire`, `choixEnVigueur`, `choisirTheme()`, `reglerBascule()`, `revoirTheme()`.
  La page restée ouverte bascule par une minuterie qui vise la prochaine bascule et revient au plus tard dans la minute
  (un appareil en veille suspend les minuteries, comme pour `jour.ts`) ; le retour au premier plan (`visibilitychange`,
  `pageshow`, `focus`) revoit l'heure. La couleur de l'app installée (`theme-color`) suit.
- `app/src/app.html` : un court script pose le thème avant le premier affichage (même règle), pour ne pas ouvrir en clair
  le soir. `apparence.ts` le repose au démarrage et fait foi.
- `app/src/lib/Reglages.svelte` (Profil et `/reglages`, « Apparence ») : case « Clair le jour, sombre le soir, selon
  l'heure », deux heures, et la note qui dit qu'un thème choisi à la main vaut jusqu'à la bascule suivante.

## Synchronisation

Quatre clés de `localStorage`, rangées dans `LOCAL_DU_COMPTE` (`sync-reglages.ts`) comme `hs-theme` :
`hs-theme-heure` (`oui` d'office), `hs-theme-soir` (`17:00`), `hs-theme-matin` (`07:00`), `hs-theme-choisi` (instant du
dernier choix à la main : il vaut jusqu'à la même bascule sur tous les appareils). `sync.ts › recevoirLocal` les applique à
l'arrivée.

## Tests

- Les trois projets Playwright **éteignent la bascule** (`storageState` de `playwright.config.ts`) : leur thème reste
  celui de `colorScheme`, quelle que soit l'heure où on les lance.
- `tests/e2e/theme-heure.spec.ts` la laisse comme l'app la livre, horloge simulée : ouverture le soir et le jour (thème
  posé dès avant le démarrage), page restée ouverte à 17 h, retour au premier plan, choix d'avant la mise à jour gardé et
  rendu, choix à la main jusqu'à la bascule suivante, heures réglées.
- `tests/e2e/compte.spec.ts` part aussi de l'app telle qu'elle est livrée : il compte les documents gardés dans le compte,
  et la bascule d'office n'y ajoute rien (seul un réglage changé est envoyé). `sync.test.ts` vérifie que les quatre clés
  passent d'un appareil à l'autre.

## Écarté

- Le coucher du soleil : demande la position de l'appareil.
- Réécrire `hs-theme` à chaque bascule : écraserait le choix de l'utilisateur, et sur tous ses appareils.
