/** Mémoire de l'appareil pleine : le navigateur refuse d'écrire. Rien de gardé n'est perdu, mais ce qu'on vient de faire l'est. */
import { writable } from 'svelte/store';

/** L'erreur de place, telle quelle ou enveloppée par Dexie (`inner`). */
export function estPleine(e: unknown): boolean {
	for (let x = e as { name?: string; inner?: unknown } | undefined, k = 0; x && k < 5; x = x.inner as typeof x, k++)
		if (x.name === 'QuotaExceededError') return true;
	return false;
}

/** Vrai dès qu'une écriture a été refusée faute de place ; l'avis de +layout.svelte se ferme à la main. */
export const memoirePleine = writable(false);

/** Les écritures des gestes (cocher, régler, ajouter) ne sont pas attendues : leur refus arrive ici. */
export function surveillerLaPlace(): () => void {
	const voir = (ev: PromiseRejectionEvent) => {
		if (estPleine(ev.reason)) memoirePleine.set(true);
	};
	window.addEventListener('unhandledrejection', voir);
	return () => window.removeEventListener('unhandledrejection', voir);
}
