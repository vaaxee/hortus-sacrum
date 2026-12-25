/**
 * La page qui se déploie (audit du 24 décembre 2026) : de la liste du jour à une prière, la page s'ouvre depuis la ligne
 * touchée et son image grandit jusqu'à sa niche ; au retour, elle se range dans cette ligne. Une seule transition de vue
 * (`document.startViewTransition`), dont le dessin est dans `design/deploiement.css`. Sans elle (navigateur ancien), avec le
 * mouvement réduit, pendant le glissement de retour d'iOS ou si la page tarde, le changement est immédiat, comme avant.
 * Le jour qui tourne passe par le même mécanisme : d'une date à l'autre, la page glisse un peu dans le sens du temps.
 */
import type { onNavigate } from '$app/navigation';
import { jourCourant } from './jour.svelte.ts';

type Navigation = Parameters<Parameters<typeof onNavigate>[0]>[0];

export type Sens = 'aller' | 'retour' | 'lendemain' | 'veille';

/** Une page qui n'est pas prête dans ce délai paraît sans transition : on n'attend jamais pour un effet. */
const PATIENCE = 900;
const PRIERE = '/pratique/[id]';

/** Liste → prière, prière → liste ; tout le reste change sans transition. */
export function sensDe(de?: string | null, vers?: string | null): Sens | null {
	if (de === '/' && vers === PRIERE) return 'aller';
	if (de === PRIERE && vers === '/') return 'retour';
	return null;
}

/** D'un jour à l'autre de la liste : le sens du temps ; null si la date ne change pas. */
export function sensDuTemps(de: string, vers: string): Sens | null {
	return de === vers ? null : de < vers ? 'lendemain' : 'veille';
}

/** Bande de la ligne dans l'écran : ce qui la sépare du haut et du bas, en px. Hors de l'écran, null. */
export function bande(r: { top: number; bottom: number }, hauteur: number): { haut: number; bas: number } | null {
	if (r.bottom <= 0 || r.top >= hauteur) return null;
	return { haut: Math.max(0, Math.round(r.top)), bas: Math.max(0, Math.round(hauteur - r.bottom)) };
}

const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const visible = (e: Element | null): e is HTMLElement => {
	const r = e?.getBoundingClientRect();
	return !!r && r.height > 0 && r.bottom > 0 && r.top < innerHeight;
};
const ligneDe = (id: string | undefined) => (id ? document.getElementById(`ligne-${id}`) : null);
const niche = () => document.querySelector<HTMLElement>('main > .illustration .niche, main > .page-gauche > .illustration .niche');

/** Attend que la page d'arrivée porte `data-prete` et, à l'aller, que son image soit décodée (120 ms au plus) ; faux si elle tarde. */
async function prete(decoder: boolean, date?: string): Promise<boolean> {
	const fin = performance.now() + PATIENCE;
	// une minuterie : pendant la capture, le navigateur ne donne plus d'images à requestAnimationFrame
	while (!document.querySelector(date ? `main[data-prete="${date}"]` : 'main[data-prete]')) {
		if (performance.now() > fin) return false;
		await new Promise((r) => setTimeout(r, 8));
	}
	if (!decoder) return true;
	const images = [...document.querySelectorAll<HTMLImageElement>('main .illustration img')].filter(visible);
	await Promise.race([Promise.allSettled(images.map((i) => i.decode())), new Promise((r) => setTimeout(r, 120))]);
	return true;
}

/** Pose les mesures de la ligne sur <html>, où les pseudo-éléments de la transition les lisent. */
function mesurer(ligne: HTMLElement | null) {
	const s = document.documentElement.style;
	const r = ligne?.getBoundingClientRect();
	const b = (r && bande(r, innerHeight)) ?? { haut: innerHeight / 2, bas: innerHeight / 2 };
	s.setProperty('--ligne-haut', `${b.haut}px`);
	s.setProperty('--ligne-bas', `${b.bas}px`);
	s.setProperty('--ligne-x', `${Math.round(r?.left ?? innerWidth / 2)}px`);
}

let enCours: ViewTransition | null = null;

/** À appeler dans `onNavigate` : rend une promesse quand la navigation doit attendre la capture de l'ancienne page. */
export function deployer(n: Navigation): Promise<void> | void {
	const dateDe = (u?: URL) => u?.searchParams.get('date') ?? jourCourant.date;
	const arrivee = dateDe(n.to?.url);
	const tourne = n.from?.route.id === '/' && n.to?.route.id === '/';
	const sens = tourne ? sensDuTemps(dateDe(n.from?.url), arrivee) : sensDe(n.from?.route.id, n.to?.route.id);
	if (!sens || !document.startViewTransition || calme()) return;
	// iOS a déjà fait glisser la page sous le doigt : ne pas l'animer une seconde fois
	if (n.type === 'popstate' && (n.event as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition) return;
	const html = document.documentElement;
	const id = (sens === 'aller' ? n.to : n.from)?.params?.id;
	let image: HTMLElement | null = null;
	const nommer = (e: HTMLElement | null) => {
		if (image) image.style.viewTransitionName = '';
		image = visible(e) ? e : null;
		if (image) image.style.viewTransitionName = 'oeuvre';
	};
	enCours?.skipTransition();
	html.dataset.deploie = sens;
	if (sens === 'aller') mesurer(ligneDe(id));
	else if (sens === 'retour') nommer(niche());

	return new Promise<void>((suite) => {
		let brin: Animation[] = [];
		const vt = document.startViewTransition(async () => {
			suite();
			await n.complete;
			if (!(await prete(sens === 'aller', tourne ? arrivee : undefined))) return vt.skipTransition();
			// le fondu d'entrée des pages ferait double emploi
			for (const a of document.getAnimations()) if ((a as CSSAnimation).animationName === 'hs-entree') a.finish();
			if (sens === 'aller') nommer(niche());
			else if (sens === 'retour') {
				nommer(null);
				const ligne = ligneDe(id);
				mesurer(ligne);
				// la case cochée attend que la page soit rangée pour dessiner son brin
				brin = ligne?.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation) ?? [];
				for (const a of brin) a.pause();
			}
		});
		enCours = vt;
		const rien = () => undefined;
		vt.updateCallbackDone.catch(rien);
		vt.ready.catch(rien);
		vt.finished.catch(rien).then(() => {
			for (const a of brin) a.play();
			nommer(null);
			if (enCours !== vt) return;
			enCours = null;
			delete html.dataset.deploie;
			for (const v of ['--ligne-haut', '--ligne-bas', '--ligne-x']) html.style.removeProperty(v);
		});
	});
}

/** Vrai pendant une transition : le défilement vers la ligne se fait alors d'un coup, avant la capture. */
export const deploie = () => !!document.documentElement.dataset.deploie;
