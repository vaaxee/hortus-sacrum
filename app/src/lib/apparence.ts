/** Apparence choisie par l'utilisateur : thème (jour, nuit, automatique) et direction artistique. */
import { get, writable } from 'svelte/store';
import { MATIN, SOIR, choixTient, delai, themeEnVigueur, type BasculeHoraire, type Theme } from './theme-heure.ts';

export type { Theme };
/** Les directions artistiques, la première d'office. Le type, la lecture du réglage et les réglages en dérivent. */
export const DIRECTIONS = ['latine', 'grecque', 'francaise'] as const;
export type Direction = (typeof DIRECTIONS)[number];
/** Le réglage gardé, ou reçu du compte : une valeur inconnue (écrite par une version plus récente) donne la latine. */
export const lireDirection = (v: string | null | undefined): Direction => DIRECTIONS.find((d) => d === v) ?? 'latine';

export const theme = writable<Theme>('auto');
export const direction = writable<Direction>('latine');
/**
 * Clair ou sombre selon l'heure (theme-heure.ts) : allumée d'office, sombre à 17 h, clair à 7 h. Le thème gardé
 * (`hs-theme`) n'est jamais réécrit par la bascule : elle ne pose que l'habillage de la page.
 */
export const basculeHoraire = writable<BasculeHoraire>({ actif: true, soir: SOIR, matin: MATIN });
/** Ce que montrent les réglages : le thème choisi à la main s'il tient encore, sinon « auto » (l'heure décide). */
export const choixEnVigueur = writable<Theme>('auto');
/**
 * Mode église (décision du 22 nov.) : grand corps de texte et écran qui reste allumé, pour prier à l'église. Le choix
 * est gardé sur l'appareil ; il ne s'applique que sur les pages qui le proposent (pratique, office), par ModeEglise.svelte.
 */
export const eglise = writable(false);

/** L'appareil peut refuser le stockage (navigation privée, données bloquées) : l'app marche alors sans mémoire. */
function lire(cle: string): string | null {
	try {
		return localStorage.getItem(cle);
	} catch {
		return null;
	}
}
function garder(cle: string, valeur: string) {
	try {
		localStorage.setItem(cle, valeur);
	} catch {
		/* rien à garder */
	}
}

function appliquer(t: Theme, d: Direction) {
	const html = document.documentElement;
	if (t === 'auto') delete html.dataset.theme;
	else html.dataset.theme = t;
	html.dataset.da = d;
	html.dataset.clarte = clarte();
	couleurDeLApp();
}

/** Le thème résolu : celui qui est posé, sinon celui de l'appareil. La direction française n'écrit ses règles qu'une fois. */
const sombre = () => matchMedia('(prefers-color-scheme: dark)');
const clarte = () => document.documentElement.dataset.theme ?? (sombre().matches ? 'nuit' : 'jour');

/**
 * Couleur de l'app installée (barre d'état, écran du lancement) : celle du fond de la direction et du thème choisis
 * (décision du 22 nov.). Une seule balise theme-color, recalculée à chaque changement.
 */
export function couleurDeLApp() {
	const fond = getComputedStyle(document.body).backgroundColor;
	if (!fond) return;
	const metas = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')];
	const m = metas.shift() ?? document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'theme-color' }));
	for (const x of metas) x.remove();
	m.removeAttribute('media');
	m.content = fond;
}

/** Thème choisi à la main dans les réglages : daté, il vaut jusqu'à la bascule suivante. */
export function choisirTheme(t: Theme) {
	choisiIci = new Date().toISOString();
	garder('hs-theme-choisi', choisiIci);
	theme.set(t);
	revoirTheme();
}

/** Allume ou éteint la bascule, ou change ses heures ; une heure vidée revient à celle d'office. */
export function reglerBascule(b: Partial<BasculeHoraire>) {
	basculeHoraire.update((x) => ({ actif: b.actif ?? x.actif, soir: (b.soir ?? x.soir) || SOIR, matin: (b.matin ?? x.matin) || MATIN }));
}

/** Le dernier choix fait ici, pour l'appareil qui refuse le stockage. */
let choisiIci: string | null = null;
let minuterie: ReturnType<typeof setTimeout> | undefined;
let direct = false;

/**
 * Repose le thème d'après l'heure et les choix gardés, puis vise la prochaine bascule. Appelée au démarrage, à chaque
 * changement de réglage (d'ici ou du compte), à la bascule quand la page reste ouverte, et au retour au premier plan.
 */
export function revoirTheme() {
	if (!direct) return;
	clearTimeout(minuterie);
	const b = get(basculeHoraire);
	const t = get(theme);
	const maintenant = new Date();
	const choisiLe = lire('hs-theme-choisi') ?? choisiIci;
	choixEnVigueur.set(b.actif && !(t !== 'auto' && choixTient(choisiLe, maintenant, b)) ? 'auto' : t);
	appliquer(themeEnVigueur(t, choisiLe, maintenant, b), get(direction));
	if (b.actif) minuterie = setTimeout(revoirTheme, delai(maintenant, b));
}

/** À appeler une fois au démarrage : relit les choix gardés sur l'appareil et les applique. */
export function initialiserApparence() {
	theme.set((lire('hs-theme') as Theme) ?? 'auto');
	direction.set(lireDirection(lire('hs-da')));
	basculeHoraire.set({
		actif: lire('hs-theme-heure') !== 'non',
		soir: lire('hs-theme-soir') ?? SOIR,
		matin: lire('hs-theme-matin') ?? MATIN
	});
	eglise.set(lire('hs-eglise') === 'oui');
	eglise.subscribe((v) => garder('hs-eglise', v ? 'oui' : 'non'));
	direct = true;
	theme.subscribe((v) => {
		garder('hs-theme', v);
		revoirTheme();
	});
	direction.subscribe((v) => {
		garder('hs-da', v);
		revoirTheme();
	});
	basculeHoraire.subscribe((b) => {
		garder('hs-theme-heure', b.actif ? 'oui' : 'non');
		garder('hs-theme-soir', b.soir);
		garder('hs-theme-matin', b.matin);
		revoirTheme();
	});
	// thème automatique : la couleur suit aussi le passage jour / nuit du système
	sombre().addEventListener('change', () => {
		document.documentElement.dataset.clarte = clarte();
		couleurDeLApp();
	});
	// retour au premier plan (onglet, app installée, page rendue par le cache du navigateur) : l'heure a pu passer
	document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && revoirTheme());
	addEventListener('pageshow', revoirTheme);
	addEventListener('focus', revoirTheme);
}
