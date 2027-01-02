/**
 * La journée calculée, tenue à jour dans un composant : programme livré, jour liturgique, pratiques, réglages de
 * l'utilisateur et textes (pour couper les pages hôtes et estimer les durées). À appeler pendant l'initialisation.
 */
import { fromStore } from 'svelte/store';
import { jourDu, type Jour } from '../calendrier.ts';
import { franceActive } from '../propre-de-france.ts';
import { db } from '../db.ts';
import type { FetePerso, Pratique, Texte } from '../types.ts';
import { vivantSelon } from '../vivant.svelte.ts';
import { dimensionsEffectives } from '../dimensions.ts';
import { chargerProgramme } from './charger.ts';
import { chargerClassements, chargerCycles, chargerVocabulaire } from './dimensions.ts';
import { journee } from './journee.ts';
import { datesDuProfil } from './quand.ts';
import { combatDuJour, type CombatExamen } from '../examen/carnet.ts';
import { lirePratiques } from '../jardin.ts';
import { duDepart, lireReponses, reponsesDuJour, type ProfilReponses } from '../reponses.ts';
import type { ClassementTexte, Cycles, Journee, Programme, ReglageProgramme, Vocabulaire } from './types.ts';

/** Le jour liturgique d'une date qui change (rien tant qu'elle est nulle). */
function jourVivant(date: () => string | null): { readonly v: Jour | undefined; readonly absent: boolean } {
	let jour = $state.raw<Jour | undefined>();
	let absent = $state<string | null>(null);
	const france = fromStore(franceActive);
	$effect(() => {
		void france.current;
		const d = date();
		if (d)
			jourDu(d).then((j) => {
				if (date() !== d) return;
				jour = j;
				absent = j ? null : d;
			});
	});
	return {
		get v() {
			return jour?.date === date() ? jour : undefined;
		},
		get absent() {
			return absent !== null && absent === date();
		}
	};
}

/**
 * `autreDate` : une seconde journée à montrer à côté (les autres mystères du chapelet), calculée seulement si elle est
 * demandée, sur les mêmes textes et réglages (`jrAutre`).
 */
export function journeeVivante(date: () => string, autreDate: () => string | null = () => null) {
	let programme = $state.raw<Programme | null>(null);
	chargerProgramme().then((p) => (programme = p));
	// lot « Dimensions » : de quoi décrire la journée (contexte, couverture), sans rien y changer
	let cycles = $state.raw<Cycles | null>(null);
	let vocabulaire = $state.raw<Vocabulaire | null>(null);
	let classements = $state.raw<Record<string, ClassementTexte> | null>(null);
	chargerCycles().then((c) => (cycles = c));
	chargerVocabulaire().then((v) => (vocabulaire = v));
	chargerClassements().then((c) => (classements = c));
	const jour = jourVivant(date);
	const autreJour = jourVivant(autreDate);
	const pratiques = vivantSelon(() => lirePratiques, [] as Pratique[]);
	const reglages = vivantSelon(() => () => db.programme.toArray(), [] as ReglageProgramme[]);
	const textes = vivantSelon(() => () => db.textes.toArray(), [] as Texte[]);
	// dates du profil spirituel (baptême…) : ancres `{ profil }` des dévotions à jours comptés
	const fetes = vivantSelon(() => () => db.fetes.toArray(), [] as FetePerso[]);
	const profil = $derived(datesDuProfil(fetes.v));
	// examen particulier : ses insertions n'entrent dans la journée que si un combat est en cours ce jour-là
	const examens = vivantSelon(() => () => db.examens.toArray(), [] as CombatExamen[]);
	// « Vos réponses » : chacune ne vaut qu'à partir de son jour (`Quand.reponses`)
	const reponses = vivantSelon(() => lireReponses, undefined as ProfilReponses | undefined);
	const parId = $derived(new Map(textes.v.filter((t) => !t.supprimeLe).map((t) => [t.id, t])));
	const corps = (id: string) => parId.get(id)?.corps;
	const dimensions = (id: string) => {
		const t = parId.get(id);
		return t ? dimensionsEffectives(t, classements?.[id]).valeurs : undefined;
	};
	const calculer = (d: string, j: Jour | undefined, dites = reponsesDuJour(reponses.v, d)): Journee | null => {
		if (!programme || !textes.v.length) return null;
		const examenActif = !!combatDuJour(examens.v, d);
		return journee(programme, {
			jour: j ?? { date: d },
			pratiques: pratiques.v,
			corps,
			reglages: reglages.v,
			cycles,
			dimensions,
			vocabulaire,
			profil,
			examenActif,
			reponses: dites
		});
	};
	const jr = $derived(calculer(date(), jour.v));
	const jrAutre = $derived.by(() => {
		const d = autreDate();
		// les réponses du jour qu'on prie, même si l'on montre les mystères d'un autre jour
		return d ? calculer(d, autreJour.v, reponsesDuJour(reponses.v, date())) : null;
	});
	return {
		get jr() {
			return jr;
		},
		/** La même journée avec d'autres réponses : la durée d'un temps ou d'une prière avant de la choisir (choix.ts). */
		selon: (r: Record<string, string>) => calculer(date(), jour.v, r),
		get reglages() {
			return reglages.v;
		},
		/** « Vos réponses » telles qu'elles valent ce jour-là. */
		get reponses() {
			return reponsesDuJour(reponses.v, date());
		},
		/** Ce que vaut une app neuve sans temps choisi (reponses.ts). */
		get depart() {
			return duDepart(reponses.v, date());
		},
		/** Journée de `autreDate`, ou null si aucune n'est demandée. */
		get jrAutre() {
			return jrAutre;
		},
		/** Jour liturgique de la date affichée (undefined pendant le chargement, ou hors des années calculées). */
		get jour() {
			return jour.v;
		},
		/** Le calendrier a été cherché, et n'a pas ce jour : hors des années livrées, ou pas encore téléchargé. */
		get sansJour() {
			return jour.absent;
		},
		get programme() {
			return programme;
		},
		get pratiques() {
			return pratiques.v;
		},
		get textes() {
			return parId;
		},
		get vocabulaire() {
			return vocabulaire;
		},
		get classements() {
			return classements;
		},
		dimensions,
		corps
	};
}
