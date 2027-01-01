/**
 * « Mon année de prière », tenue à jour dans un composant. Deux temps : les jours priés paraissent aussitôt, d'après les
 * seules coches ; puis la journée de chacun est relue avec le programme, par petites tranches, sans figer l'écran.
 * À appeler pendant l'initialisation.
 */
import {
	avecLesPriees,
	dansLAnnee,
	gestesParJour,
	lignesDuJour,
	prieresDuJour,
	rallumes,
	textesPries,
	type Annee,
	type Connaissances,
	type Gestes,
	type Priere
} from '../annee-priere.ts';
import { anneeLiturgique } from '../calendrier.ts';
import { db } from '../db.ts';
import { dimensionsEffectives } from '../dimensions.ts';
import { minutesDuTexte } from '../durees.ts';
import { combatDuJour } from '../examen/carnet.ts';
import { lirePratiques, titresDuJardin } from '../jardin.ts';
import { vivant } from '../live.ts';
import { ancienneListe } from '../programme/bascule.ts';
import { chargerProgramme } from '../programme/charger.ts';
import { chargerClassements } from '../programme/dimensions.ts';
import { datesDuProfil } from '../programme/quand.ts';
import { lireReponses, reponsesDuJour } from '../reponses.ts';
import { fromStore } from 'svelte/store';

/** Rend la main à l'écran dès qu'une tranche de calcul a pris ce temps (ms). */
const TRANCHE = 12;
const souffler = () => new Promise<void>((r) => setTimeout(r));

const lirePrie = async () => {
	const [coches, faits, programme, ancienne, pratiques] = await Promise.all([
		db.coches.toArray(),
		db.faits.toArray(),
		chargerProgramme(),
		ancienneListe(),
		db.pratiques.toArray()
	]);
	const personnels = new Set(ancienne.filter((e) => e.origine === 'personnel').map((e) => e.id));
	const titres = new Map([...ancienne.map((e): [string, string] => [e.id, e.titre]), ...titresDuJardin(pratiques)]);
	return { jours: gestesParJour(coches, faits, programme, personnels), programme, titres };
};

const lireContexte = async () => {
	const [pratiques, reglages, fetes, examens, reponses] = await Promise.all([
		lirePratiques(),
		db.programme.toArray(),
		db.fetes.toArray(),
		db.examens.toArray(),
		lireReponses()
	]);
	return { pratiques, reglages: rallumes(reglages), profil: datesDuProfil(fetes), examens, reponses };
};

export function anneeVivante(annee: () => Annee) {
	const prie = fromStore(vivant<Awaited<ReturnType<typeof lirePrie>> | null>(lirePrie, null));
	const contexte = fromStore(vivant<Awaited<ReturnType<typeof lireContexte>> | null>(lireContexte, null));
	let prieres = $state.raw<Map<string, Priere[]> | null>(null);

	async function relire(a: Annee, perime: () => boolean): Promise<Map<string, Priere[]> | null> {
		const p = prie.current;
		const c = contexte.current;
		if (!p?.programme || !c) return null;
		const jours = [...p.jours].filter(([d]) => dansLAnnee(d, a)).sort((x, y) => x[0].localeCompare(y[0]));
		const [liturgie, classements] = await Promise.all([anneeLiturgique(Number(a.debut.slice(0, 4))), chargerClassements()]);
		if (perime()) return null;
		const parDate = new Map(liturgie?.map((j) => [j.date, j]));
		let depuis = performance.now();
		const pause = async () => {
			if (performance.now() - depuis < TRANCHE) return;
			await souffler();
			depuis = performance.now();
		};
		const savoir: Connaissances = {
			programme: p.programme,
			pratiques: c.pratiques,
			reglages: c.reglages,
			titres: p.titres,
			corps: () => undefined,
			dimensions: () => undefined
		};
		const lus: [string, Gestes, ReturnType<typeof lignesDuJour>][] = [];
		const ids = new Set<string>();
		for (const [d, gestes] of jours) {
			const alors = avecLesPriees({ reglages: c.reglages, reponses: reponsesDuJour(c.reponses, d) }, gestes);
			const jr = lignesDuJour(
				{ ...savoir, reglages: alors.reglages },
				{
					jour: parDate.get(d) ?? { date: d },
					profil: c.profil,
					examenActif: !!combatDuJour(c.examens, d),
					reponses: alors.reponses
				}
			);
			lus.push([d, gestes, jr]);
			for (const t of textesPries(jr.lignes, gestes)) ids.add(t);
			await pause();
			if (perime()) return null;
		}
		const textes = new Map((await db.textes.bulkGet([...ids])).flatMap((t) => (t ? [[t.id, t] as const] : [])));
		savoir.corps = (id) => textes.get(id)?.corps;
		const classees = new Map<string, ReturnType<typeof dimensionsEffectives>['valeurs'] | undefined>();
		savoir.dimensions = (id) => {
			if (!classees.has(id)) {
				const t = textes.get(id);
				classees.set(id, t && dimensionsEffectives(t, classements?.[id]).valeurs);
			}
			return classees.get(id);
		};
		const mesures = new Map<string, number>();
		const duree = (corps: string) => {
			let m = mesures.get(corps);
			if (m === undefined) mesures.set(corps, (m = minutesDuTexte(corps)));
			return m;
		};
		const out = new Map<string, Priere[]>();
		for (const [d, gestes, jr] of lus) {
			out.set(d, prieresDuJour(gestes, jr, savoir, duree));
			await pause();
			if (perime()) return null;
		}
		return out;
	}

	$effect(() => {
		const a = annee();
		let courant = true;
		relire(a, () => !courant).then(
			(m) => courant && (prieres = m),
			(e) => console.error('année de prière', e)
		);
		return () => (courant = false);
	});
	return {
		/** Tous les jours priés, toutes années ; null tant que la base n'est pas lue. */
		get jours() {
			return prie.current?.jours ?? null;
		},
		/** Jour de l'année demandée → ses prières ; null tant que le calcul n'est pas fini. */
		get prieres() {
			return prieres;
		}
	};
}
