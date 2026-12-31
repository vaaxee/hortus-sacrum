/**
 * Ce que l'appareil garde pour lire sans réseau : quand le service worker s'installe, et où en est le téléchargement.
 */
export interface EtatHorsLigne {
	/** Fichiers déjà sur l'appareil, sur ceux qu'il faut pour tout lire sans réseau. */
	gardes: number;
	total: number;
}

/**
 * À la première visite, le service worker télécharge l'app entière (~34 Mo), puis les recueils : lancé avec la page, il
 * lui prenait la ligne et doublait l'attente. `ouverte` : l'app est à l'écran. Déjà installé, il n'attend rien.
 */
export async function installerHorsLigne(ouverte: Promise<unknown>): Promise<void> {
	if (!('serviceWorker' in navigator)) return;
	if (!navigator.serviceWorker.controller) await ouverte;
	await navigator.serviceWorker.register('/service-worker.js', { type: 'module' });
	const garder = () => {
		if (navigator.onLine) navigator.serviceWorker.ready.then((r) => r.active?.postMessage('tout-garder')).catch(() => undefined);
	};
	garder();
	// commencé sans réseau, ou coupé en route : on reprend quand il revient
	window.addEventListener('online', garder);
}

/** Où en est le téléchargement, dit par le service worker ; null s'il n'est pas encore installé ou ne répond pas. */
export async function etatHorsLigne(): Promise<EtatHorsLigne | null> {
	if (!('serviceWorker' in navigator)) return null;
	const actif = (await navigator.serviceWorker.getRegistration())?.active;
	if (!actif) return null;
	return new Promise((rendre) => {
		const { port1, port2 } = new MessageChannel();
		const minuterie = setTimeout(() => rendre(null), 3000);
		port1.onmessage = (e: MessageEvent<EtatHorsLigne>) => (clearTimeout(minuterie), port1.close(), rendre(e.data));
		actif.postMessage('etat-hors-ligne', [port2]);
	});
}
