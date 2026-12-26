import { fromStore } from 'svelte/store';
import { direction } from './apparence.ts';
import { jourDu, type Jour } from './calendrier.ts';
import { chargerIllustrations, selonDirection, type DonneesIllustrations, type JourIllustre, type Oeuvre } from './illustrations.ts';

/**
 * L'œuvre d'une page de Lecture, choisie quand les données et le jour liturgique sont là ; `sans` : il n'y en aura pas
 * (données absentes, hors ligne au premier lancement), la page ne garde pas sa place.
 */
export function oeuvreDePage(date: () => string, choisir: (d: DonneesIllustrations, j: JourIllustre) => Oeuvre | null) {
	let donnees = $state.raw<DonneesIllustrations | null>(null);
	let jour = $state.raw<Jour | undefined>();
	let sans = $state(false);
	const da = fromStore(direction);
	chargerIllustrations().then((d) => {
		donnees = d;
		sans = !d;
	});
	$effect(() => {
		const k = date();
		jourDu(k).then((j) => {
			if (k === date()) jour = j;
			if (!j) sans = true;
		});
	});
	const oeuvre = $derived(donnees && jour?.date === date() ? choisir(selonDirection(donnees, da.current), jour) : null);
	return {
		get oeuvre() {
			return oeuvre;
		},
		get sans() {
			return sans;
		}
	};
}
