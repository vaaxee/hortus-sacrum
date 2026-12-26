import type { Jour } from './calendrier.ts';
import { db } from './db.ts';
import { priereDuSaint } from './gertrude.ts';
import { oraisonDuJour } from './office/breviaire.ts';
import { chargerOraisonsFr } from './office/oraisons-fr.ts';
import { composerPriere, type PriereComposee } from './priere-du-saint.ts';

/** La prière au saint de cet office, chargée puis composée ; null pour un jour sans saint, ou tant que rien n'est lu. */
export function priereDuSaintVivante(date: () => string, jour: () => Jour | undefined): { readonly v: PriereComposee | null } {
	let v = $state.raw<PriereComposee | null>(null);
	$effect(() => {
		const d = date();
		const j = jour();
		const p = j ? priereDuSaint(j.office, j.est_fete_sanctorale) : null;
		v = null;
		if (!p) return;
		let courant = true;
		Promise.all([db.textes.get(p.id), oraisonDuJour(d), chargerOraisonsFr()]).then(([t, latin, francais]) => {
			if (courant) v = composerPriere(t && !t.supprimeLe ? t : null, p.nom, latin, francais);
		});
		return () => {
			courant = false;
		};
	});
	return {
		get v() {
			return v;
		}
	};
}
