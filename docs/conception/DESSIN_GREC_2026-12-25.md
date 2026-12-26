# Un dessin propre à la direction grecque : « la pylè » (25 décembre 2026)

Décision de l'utilisateur : parti C, « le manuscrit », choisi parmi trois maquettes (l'icône, le templon, le manuscrit).
Jusqu'ici, la direction grecque reprenait l'arche, la niche et la mise en page latines avec d'autres couleurs. Elle a maintenant
sa propre construction : la page d'un évangéliaire byzantin (Constantinople, v. 1100). La direction latine ne change pas.

## Ce qui est dessiné

| Élément | Latine (inchangée) | Grecque |
| --- | --- | --- |
| Fête du jour | arche en plein cintre, aplat de couleur | **tapis de fleurs** carré autour de l'œuvre ; titre à même la page |
| Tête des pages | titre et fleuron | **pylè** : portique en Π, palmettes aux angles et aux pieds, lignes de base de cinabre |
| Moments de la liste | filets et icône de l'heure | bandeau de quatre-feuilles et de losanges ; l'icône de l'heure reste au centre |
| Case | carré, un brin s'y dessine | **losange**, une fleur à quatre pétales s'y ouvre |
| Onglet actif | niche en plein cintre | palmette sur une ligne de cinabre |
| Œuvres, chapelet, cartes de communion | niches cintrées | miniatures carrées à double trait |
| Titres | Cormorant Garamond | **Caudex** (romain seul ; ℣ et ℟, qu'elle n'a pas, restent dans la police du texte) |

Les œuvres sont celles de l'app, choisies comme avant. Les motifs sont redessinés d'après ce type d'ornement, non copiés d'une
page précise.

## La couleur du jour

Le titre n'est plus sur un aplat ; la couleur liturgique se voit quatre fois : le **fond du tapis**, le **losange** devant le rang,
le **bandeau** en haut de page, et son **nom** écrit dans le rang. La nuit, deux fonds sont montés pour se détacher de l'outremer :
violet `#57427d`, vert `#2c5a38`. Un trait d'or cerne le tapis sombre ; le noir reste ainsi distinct. Le titre des fêtes de 1re classe
est au cinabre, les autres à l'outremer (encre d'ivoire la nuit).

## Comment c'est fait

- `app/src/lib/design/grecque.css` : tout, sous `:root[data-da='grecque']`. Aucune règle latine n'est touchée.
- `app/src/lib/design/grec/*.svg` : huit motifs (3 ko pour le plus grand), posés en `border-image` « round » : les fleurs restent
  entières à toute largeur, sans calcul ni script.
- Accroches dans les composants : classe `pyle` (Arche), `portique` (en-têtes qui n'ont pas `tete-page`), `chapelet-niche`, bande
  `fleurs` et motif `petales` (Ornement), fleur de la case (Case).
- Caudex : `app/static/polices/caudex-400-normal.woff2`, 18 ko, réduite aux signes latins ; licence OFL dans `OFL.txt`.
  Elle est chargée en grec seulement, et gardée hors ligne avec le reste de l'app.
- À l'impression, ni tapis ni portique.
