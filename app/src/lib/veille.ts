/**
 * L'écran reste allumé pendant qu'on prie (mode église, chapelet grain à grain), par l'API Screen Wake Lock, reprise quand la
 * page redevient visible. Sans l'API, rien ne se passe : l'écran s'éteindra. Rend de quoi relâcher.
 */
export function garderAllume(): () => void {
	let verrou: WakeLockSentinel | null = null;
	let voulu = true;
	async function verrouiller() {
		if ((verrou && !verrou.released) || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
		try {
			const v = await navigator.wakeLock.request('screen');
			// on a pu relâcher pendant la demande
			if (voulu) verrou = v;
			else v.release().catch(() => {});
		} catch {
			// refusé (batterie faible, page en arrière-plan, navigateur)
		}
	}
	const revoir = () => void verrouiller();
	verrouiller();
	document.addEventListener('visibilitychange', revoir);
	return () => {
		voulu = false;
		document.removeEventListener('visibilitychange', revoir);
		verrou?.release().catch(() => {});
		verrou = null;
	};
}
