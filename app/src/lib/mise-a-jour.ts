/**
 * Prendre la nouvelle version de l'app. Le service worker ouvre l'app depuis l'appareil (hors ligne) ; la nouvelle version
 * s'installe derrière et prend la main, mais la page ouverte reste l'ancienne tant qu'elle n'est pas rechargée. Sur un téléphone,
 * l'app de l'écran d'accueil ne se ferme presque jamais : elle se reprend. La page se renouvelle donc d'elle-même :
 *  - au premier lien touché : l'adresse demandée s'ouvre dans la nouvelle version ;
 *  - au retour dans l'app, si elle est restée sur une page où l'on choisit (jamais sur une prière, une lecture ou un formulaire) ;
 *  - dans les vingt secondes qui suivent l'ouverture ou le retour, ou pendant qu'elle est cachée, aux mêmes pages.
 */
import { version } from '$app/env';
import { db } from './db.ts';

/** Les pages où l'on choisit : les recharger ne coupe ni une prière ni une lecture. */
const SURES = new Set(['/', '/lecture', '/prieres', '/devotions', '/calendrier']);
export const pageSure = (chemin: string) => SURES.has(chemin.replace(/(.)\/$/, '$1'));

const DELAI = 20_000;
/** Une app laissée ouverte sans être quittée (ordinateur) : on revérifie en changeant de page, au plus tous les quarts d'heure. */
const ENTRE_DEUX = 15 * 60_000;
const DEPUIS = 'maj-depuis';

let nouvelle = false;
let verifieA = 0;

/** Une seule tentative depuis chaque version : si elle ramène la même, l'app ne se recharge plus d'elle-même. */
function essayer(): boolean {
	try {
		if (sessionStorage.getItem(DEPUIS) === version) return false;
		sessionStorage.setItem(DEPUIS, version);
		return true;
	} catch {
		return false;
	}
}

/** Rien d'ouvert par-dessus la page (carte de communion, œuvre en grand), rien en cours de saisie. */
const libre = () =>
	pageSure(location.pathname) &&
	!document.querySelector('dialog[open], [aria-modal="true"]') &&
	!document.activeElement?.matches('textarea, input:not([type=checkbox], [type=radio]), select');

/** Le service worker en place n'est plus celui de cette page : il a effacé le cache de sa version. */
const remplacee = async () => !!navigator.serviceWorker.controller && !(await caches.has(`hortus-${version}`));

function verifier() {
	if (!navigator.onLine) return;
	verifieA = Date.now();
	navigator.serviceWorker
		.getRegistration()
		.then((r) => r?.update())
		.catch(() => undefined);
}

/** À l'ouverture de l'app ; `prevenir` : une nouvelle version attend (le bandeau). */
export function suivreLesMisesAJour(prevenir: () => void) {
	if (!('serviceWorker' in navigator)) return;
	let presenceA = Date.now();
	// la toute première installation prend aussi la main : ce n'est pas une nouvelle version
	let premiere = !navigator.serviceWorker.controller;
	const prendre = () => {
		if (libre() && essayer()) location.reload();
		else prevenir();
	};
	navigator.serviceWorker.addEventListener('controllerchange', () => {
		if (premiere) return void (premiere = false);
		nouvelle = true;
		if (document.visibilityState === 'hidden' || Date.now() - presenceA < DELAI) prendre();
		else prevenir();
	});
	document.addEventListener('visibilitychange', async () => {
		if (document.visibilityState !== 'visible') return;
		presenceA = Date.now();
		// iOS peut avoir gelé la page pendant que la nouvelle version prenait la main
		if (!nouvelle && !premiere) nouvelle = await remplacee().catch(() => false);
		if (nouvelle) prendre();
		verifier();
	});
	verifier();
}

/** Les écritures lancées par le geste même (une note enregistrée en quittant son champ) sont finies. */
async function ecrituresFinies() {
	const attente = (async () => {
		// une lecture de toutes les tables passe après les écritures déjà demandées ; plusieurs tours : lire, puis écrire
		for (let i = 0; i < 3; i++) await db.transaction('r', db.tables, () => db.meta.count());
	})();
	await Promise.race([attente.catch(() => undefined), new Promise((r) => setTimeout(r, 1000))]);
}

/** À appeler avant chaque navigation : si une nouvelle version attend, l'adresse demandée s'ouvre dans celle-ci. */
export function changerDePage(n: { type: string; willUnload: boolean; to: { url: URL } | null; cancel: () => void }) {
	if (!('serviceWorker' in navigator)) return;
	if (nouvelle && n.type === 'link' && !n.willUnload && n.to && essayer()) {
		const { href } = n.to.url;
		n.cancel();
		ecrituresFinies().then(() => {
			// une même page, à une ancre près, ne se rechargerait pas
			if (href.split('#')[0] === location.href.split('#')[0]) {
				history.replaceState(history.state, '', href);
				location.reload();
			} else location.assign(href);
		});
	} else if (Date.now() - verifieA > ENTRE_DEUX) verifier();
}
