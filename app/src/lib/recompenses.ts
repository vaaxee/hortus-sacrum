/**
 * Ce qu'il faut pour dessiner une couronne dans sa forme (design/Recompense.svelte) : monture, cadrage du tableau, verset
 * présentable. Fonctions pures. Les cadres sont des fichiers de static/recompenses, dessinés par calcul pour l'app
 * (docs/conception/COURONNES_2027-01.md, § 5) ; les tableaux sont ceux de data/programme/illustrations.json.
 */
import type { Couronne, Forme } from './couronnes.ts';
import { cadrage, type Oeuvre } from './illustrations.ts';

/** L'ordre des rangées de « Mes couronnes », toujours le même. */
export const FORMES: [forme: Forme, nom: string][] = [
	['medaille', 'Médailles'],
	['retable', 'Retables'],
	['image', 'Images'],
	['enluminure', 'Enluminures'],
	['couronne', 'Couronnes des mois']
];

/** Médaillons : centre et côté du carré montré, en fractions de la largeur de l'œuvre (le centre en hauteur : de sa hauteur). */
type Carre = [x: number, y: number, cote: number];
const COMMUN: Carre = [0.5, 0.34, 0.8];
const MEDAILLONS: Record<string, Carre> = {
	'bon-pasteur-murillo': [0.5, 0.36, 0.8],
	'annonciation-murillo': [0.5, 0.62, 0.86],
	'rosaire-murillo': [0.52, 0.31, 0.76],
	'vierge-bouguereau': [0.51, 0.27, 0.62],
	'michel-reni': [0.55, 0.3, 0.8],
	'resurrection-seghers': [0.5, 0.3, 0.62],
	'emmaus-velazquez': [0.3, 0.37, 0.58],
	'jean-baptiste-murillo': [0.5, 0.35, 0.8],
	'presentation-champaigne': [0.5, 0.45, 0.8],
	'couronnement-velazquez': [0.5, 0.36, 1],
	'benoit-zurbaran': [0.5, 0.2, 0.9],
	'dormition-saraceni': [0.5, 0.5, 0.7]
};
/** Au milieu des fleurs : aucune tête sous le feuillage, vérifié mois par mois sur l'image. */
const DANS_LES_FLEURS: Record<string, Carre> = {
	'bergers-mengs': [0.5, 0.62, 0.86],
	'famille-murillo': [0.5, 0.66, 0.95],
	'joseph-reni': [0.5, 0.44, 1],
	'hostie-ingres': [0.5, 0.4, 0.98],
	'vierge-bouguereau': [0.51, 0.31, 0.82],
	'bon-pasteur-murillo': [0.5, 0.4, 1],
	'crucifixion-velazquez': [0.5, 0.27, 0.86],
	'vierge-sassoferrato': [0.5, 0.42, 1],
	'pieta-bouguereau': [0.5, 0.33, 0.8],
	'rosaire-murillo': [0.52, 0.35, 0.9],
	'carmel-aguilera': [0.5, 0.34, 1],
	'immaculee-murillo-prado': [0.5, 0.27, 0.9],
	'joseph-kupelwieser': [0.5, 0.42, 1],
	'couronnement-velazquez': [0.5, 0.36, 1]
};

/** Dans un cadre haut et étroit, quand le centre ordinaire de l'œuvre couperait l'essentiel : ici, l'étendard. */
const DANS_LE_CADRE: Record<string, string> = { 'jeanne-matejko': '88% 55%' };
export const place = (o: Oeuvre) => DANS_LE_CADRE[o.id] ?? cadrage(o);

/** Place de l'image dans son rond, en % du rond : largeur, gauche, haut. L'œuvre le remplit toujours. */
export function rond(o: Pick<Oeuvre, 'id' | 'l' | 'h'>, forme: 'medaille' | 'couronne'): { largeur: number; gauche: number; haut: number } {
	const [x, y, c] = (forme === 'couronne' ? DANS_LES_FLEURS : MEDAILLONS)[o.id] ?? COMMUN;
	const cote = Math.min(c * o.l, o.l, o.h);
	const a = Math.max(0, Math.min(o.l - cote, x * o.l - cote / 2));
	const b = Math.max(0, Math.min(o.h - cote, y * o.h - cote / 2));
	const pc = (n: number) => Math.round((n / cote) * 10000) / 100;
	return { largeur: pc(o.l), gauche: -pc(a) || 0, haut: -pc(b) || 0 };
}

/** La monture de la médaille s'enrichit avec le palier : perles, laurier, rayons, pierres. */
const MONTURES = ['perlee', 'laurier', 'rayons', 'gemmes'] as const;
export const monture = (c: Pick<Couronne, 'id' | 'niveau'>) => MONTURES[(c.niveau ?? (/:365:/.test(c.id) ? 2 : 1)) - 1];
/** Émail de la médaille : lapis pour Notre-Dame, vert pour les saints et le soir, violet pour les défunts, rubis ailleurs. */
export const email = (c: Pick<Couronne, 'id' | 'objet' | 'email'>) =>
	c.email ??
	(c.objet ? 'rubis' : /angelus|chapelet|petite-couronne/.test(c.id) ? 'lapis' : /priere-du-(matin|soir)/.test(c.id) ? 'vert' : 'rubis');
/** La marge de l'enluminure se remplit de même : un côté, deux, puis la page entière. Un livre lu en entier l'a toute. */
export const marge = (c: Pick<Couronne, 'niveau'>) => (c.niveau && c.niveau < 3 ? `marge-${c.niveau}` : 'marge');
/** Papier dentelle : doré pour une image cachée. */
export const dentelle = (c: Pick<Couronne, 'cachee'>) => (c.cachee ? 'dentelle-or' : 'dentelle');
/** Les fleurs d'une couronne : celles de son mois ; les douze pour l'année entière. */
export const fleurs = (c: Pick<Couronne, 'date' | 'objet'>) => (c.objet === 'medaille:annee' ? 'couronne-annee' : `couronne-${moisDe(c)}`);
/** Le mois d'une couronne de mois (« mois:2026-12 »). */
export const moisDe = (c: Pick<Couronne, 'date'>) => Number(c.date.slice(5, 7));

/**
 * Le verset tel qu'on le montre en exergue : mot pour mot, sans guillemet dépareillé quand la parole commence ou finit hors du
 * passage. Une parole ouverte et non refermée se donne seule, sans « Puis il leur dit : ».
 */
export function enExergue(verset: string): string {
	const t = verset.trim();
	const ouvre = t.lastIndexOf('«');
	if (ouvre > t.lastIndexOf('»')) return t.slice(ouvre + 1).trim();
	const ferme = t.indexOf('»');
	const premier = t.indexOf('«');
	if (ferme >= 0 && (premier < 0 || ferme < premier)) return (t.slice(0, ferme).trimEnd() + t.slice(ferme + 1)).trim();
	return t;
}
