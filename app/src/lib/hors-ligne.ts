import { iso } from './calendrier.ts';

/**
 * Ce que l'appareil garde pour lire sans réseau : quand le service worker s'installe, et où en est le téléchargement.
 */
export interface EtatHorsLigne {
	/** Fichiers déjà sur l'appareil, sur ceux qu'il faut pour tout lire sans réseau. */
	gardes: number;
	total: number;
}

export interface EtatGrandesImages {
	gardees: number;
	total: number;
	/** Arrêté faute de place sur l'appareil. */
	placePleine: boolean;
}

/** Choix propre à l'appareil (LOCAL_APPAREIL, sync-reglages.ts) : éteint tant que la case n'est pas cochée. */
const GRANDES = 'hs-grandes-images';
export function grandesImagesVoulues(): boolean {
	try {
		return localStorage.getItem(GRANDES) === 'oui';
	} catch {
		return false;
	}
}

const dire = (message: string | { quoi: 'tout-garder'; premiers: string[] }) =>
	navigator.serviceWorker.ready.then((r) => r.active?.postMessage(message)).catch(() => undefined);

export function reglerGrandesImages(oui: boolean): void {
	try {
		if (oui) localStorage.setItem(GRANDES, 'oui');
		else localStorage.removeItem(GRANDES);
	} catch {
		/* stockage indisponible : le choix vaut jusqu'à la fermeture */
	}
	dire(oui ? 'grandes-images' : 'grandes-images-arret');
}

/** Demander (de nouveau) les grandes images : sans effet si le téléchargement court déjà. */
export const reprendreGrandesImages = () => dire('grandes-images');

/**
 * À la première visite, le service worker télécharge l'app entière (~34 Mo), puis les recueils : lancé avec la page, il
 * lui prenait la ligne et doublait l'attente. `ouverte` : l'app est à l'écran. Déjà installé, il n'attend rien.
 */
export async function installerHorsLigne(ouverte: Promise<unknown>): Promise<void> {
	if (!('serviceWorker' in navigator)) return;
	if (!navigator.serviceWorker.controller) await ouverte;
	await navigator.serviceWorker.register('/service-worker.js', { type: 'module' });
	const garder = async () => {
		if (!navigator.onLine) return;
		await navigator.serviceWorker.ready;
		// d'abord les livres des messes qui viennent ; le calcul manqué ne retient pas le reste
		const premiers = await import('./messe.ts').then((m) => m.livresAVenir(iso(new Date()))).catch(() => []);
		await dire({ quoi: 'tout-garder', premiers });
		if (grandesImagesVoulues()) reprendreGrandesImages();
	};
	garder();
	// commencé sans réseau, ou coupé en route : on reprend quand il revient
	window.addEventListener('online', garder);
}

/** Une question au service worker ; null s'il n'est pas encore installé ou ne répond pas. */
async function demander<T>(question: string): Promise<T | null> {
	if (!('serviceWorker' in navigator)) return null;
	const actif = (await navigator.serviceWorker.getRegistration())?.active;
	if (!actif) return null;
	return new Promise((rendre) => {
		const { port1, port2 } = new MessageChannel();
		const minuterie = setTimeout(() => rendre(null), 3000);
		port1.onmessage = (e: MessageEvent<T>) => (clearTimeout(minuterie), port1.close(), rendre(e.data));
		actif.postMessage(question, [port2]);
	});
}

/** Où en est le téléchargement de ce qu'il faut pour tout lire sans réseau. */
export const etatHorsLigne = () => demander<EtatHorsLigne>('etat-hors-ligne');
/** Où en sont les grandes images. */
export const etatGrandesImages = () => demander<EtatGrandesImages>('etat-grandes-images');
