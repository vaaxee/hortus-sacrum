/**
 * Les cases de « Choisir mes prières », tenues à jour dans un composant : ce qui est coché, le temps choisi, et les durées
 * d'aujourd'hui tirées de la journée calculée (jamais un nombre écrit d'avance). La case touchée répond aussitôt ; l'écriture suit.
 */
import { basculer, CHOIX, cleDuChoix, estUnChoix, niveauDuRang, pris, rangDuNiveau, reponsesDuNiveau } from './choix.ts';
import type { Choix, Niveau, Reponses } from './choix.ts';
import { choisirNiveau, cocher } from './choisir.ts';
import { enMinutes } from './durees.ts';
import { minutesDeLaLigne } from './programme/bilan.ts';
import { lignesAuRang } from './programme/compte.ts';
import type { Journee } from './programme/types.ts';
import type { journeeVivante } from './programme/vivant.svelte.ts';
import { duDepart } from './reponses.ts';
import { seuilHabituel, seuilSansChoixDuJour } from './seuil.ts';
import type { Rang } from './types.ts';

const seulementLesChoix = (r: Reponses | undefined) =>
	JSON.stringify(
		Object.entries(r ?? {})
			.filter(([k]) => estUnChoix(k))
			.sort()
	);

export function choixVivants(vie: ReturnType<typeof journeeVivante>) {
	let habituel = $state(seuilHabituel());
	/** Ce que le dernier geste va écrire, le temps que la base le rende. */
	let prevu = $state.raw<Reponses | null>(null);
	let ecrit = $state(true);
	$effect(() => {
		if (prevu && ecrit && seulementLesChoix(prevu) === seulementLesChoix(vie.reponses)) prevu = null;
	});
	const reponses = $derived(prevu ?? vie.reponses);
	const seuil = $derived<Rang>(habituel ?? (void vie.reponses, seuilSansChoixDuJour()));
	const etat = $derived(vie.programme && { programme: vie.programme, reglages: vie.reglages, reponses, seuil });
	const cochees = $derived(etat ? pris(etat) : new Set<string>());
	const journee = $derived(prevu ? vie.selon(prevu) : vie.jr);

	const total = (jr: Journee | null, rang: Rang) =>
		lignesAuRang(jr, vie.pratiques, rang).reduce((n, l) => n + minutesDeLaLigne(l, vie.corps), 0);

	// les durées de chaque case ne dépendent pas des autres cases : une seule fois par jour, non à chaque geste
	const ailleurs = $derived(JSON.stringify(Object.entries(vie.reponses ?? {}).filter(([k]) => !estUnChoix(k))));
	const ajouts = $derived.by(() => {
		const sans = Object.fromEntries(JSON.parse(ailleurs)) as Reponses;
		const tout = total(vie.selon(sans), 'supererogatoria');
		return new Map(
			CHOIX.filter((c) => !c.lecture).map((c) => [
				c.id,
				Math.round(tout - total(vie.selon({ ...sans, [cleDuChoix(c.id)]: 'non' }), 'supererogatoria'))
			])
		);
	});

	async function ecrire(suite: Reponses, faire: () => Promise<void>) {
		prevu = suite;
		ecrit = false;
		try {
			await faire();
		} catch (e) {
			console.error(e);
			prevu = null;
		}
		ecrit = true;
	}

	return {
		get pris() {
			return cochees;
		},
		get seuil() {
			return seuil;
		},
		/** Le temps choisi, ou rien tant qu'il n'est pas dit. */
		get niveau() {
			return niveauDuRang(habituel);
		},
		get journee() {
			return journee;
		},
		get minutes() {
			return total(journee, seuil);
		},
		minutesDuNiveau: (n: Niveau) => total(vie.selon(reponsesDuNiveau(n, vie.reponses)), rangDuNiveau(n)),
		dit(c: Choix): string {
			if (c.lecture) return 'lecture';
			const m = ajouts.get(c.id) ?? 0;
			return m > 0 ? enMinutes(m) : (c.quand ?? '');
		},
		choisirNiveau(n: Niveau) {
			habituel = rangDuNiveau(n);
			return ecrire(reponsesDuNiveau(n, reponses), () => choisirNiveau(n));
		},
		cocher(c: Choix, oui: boolean) {
			if (!etat) return;
			const depart = duDepart();
			const { reponse } = basculer(c, oui, etat, depart);
			const { [cleDuChoix(c.id)]: _, ...suite } = reponses ?? {};
			const v = reponse ?? depart[cleDuChoix(c.id)];
			return ecrire({ ...suite, ...(v && { [cleDuChoix(c.id)]: v }) }, () => cocher(c, oui));
		},
		/** Les réponses gardées, sans les cases : ce qu'on a dit de soi. */
		get deSoi() {
			return Object.fromEntries(Object.entries(vie.reponses ?? {}).filter(([k]) => !estUnChoix(k)));
		}
	};
}
