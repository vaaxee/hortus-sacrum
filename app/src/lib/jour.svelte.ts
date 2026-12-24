/**
 * « Aujourd'hui », source unique et réactive (règles : jour.ts). Les pages demandent leur date à `dateDeLaPage` :
 * une date écrite dans l'adresse (`?date=`) l'emporte toujours et ne bouge pas.
 */
import { goto } from '$app/navigation';
import { page } from '$app/state';
import { ABSENCE, avancer, delai, etatInitial, type EtatJour } from './jour.ts';

const CLE = 'jour-de-priere';
let etat: EtatJour = etatInitial(new Date());
// seules valeurs réactives : chaque geste met `etat` à jour, mais rien ne se recalcule tant que le jour ne change pas
let jour = $state(etat.jour);
let reprise = $state(etat.reprise);
let version = $state(etat.version);

/** Jour gardé par chaque page de prière ouverte (chemin → date) : rendu à un retour en arrière ou à un rechargement. */
let gardees: Record<string, string> = {};
/** La page qui s'ouvre était déjà ouverte (rechargement, bouton retour), et non demandée par un lien. */
let retour = true;
/** Jour de la page de prière affichée, si l'adresse n'en porte pas. */
let affiche: string | null = null;
/**
 * `?date=` posé par l'app elle-même, et non choisi par la personne : en quittant après minuit une page de prière, ou par
 * un rappel (`&rappel=1`). Au retour d'une absence, ce jour-là s'efface devant aujourd'hui.
 */
let veille: string | null = null;
const duRappel = (q: URLSearchParams) => (q.has('rappel') ? q.get('date') : null);
if (typeof location !== 'undefined') veille = duRappel(new URLSearchParams(location.search));

function noter() {
	try {
		sessionStorage.setItem(CLE, JSON.stringify({ vuLe: etat.vuLe, reprise: etat.reprise, gardees }));
	} catch {
		/* stockage indisponible */
	}
}
try {
	const x = JSON.parse(sessionStorage.getItem(CLE) ?? 'null') as { vuLe: number; reprise: string; gardees: Record<string, string> } | null;
	// rechargée en pleine prière : la même présence continue
	if (x && Date.now() - x.vuLe < ABSENCE) {
		gardees = x.gardees;
		etat = { ...etat, reprise: x.reprise };
		reprise = x.reprise;
	}
} catch {
	/* rien de gardé */
}

function verifier(present: boolean) {
	const suivant = avancer(etat, new Date(), present);
	const reprend = suivant.version !== etat.version;
	if (reprend) {
		// une saisie en cours s'enregistre d'abord au jour où elle a été écrite
		const el = document.activeElement;
		if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) el.blur();
		gardees = {};
	}
	etat = suivant;
	({ jour, reprise, version } = suivant);
	if (!reprend) return;
	const q = page.url.searchParams;
	const posee = veille !== null && q.get('date') === veille;
	const quitte = affiche !== null && affiche !== suivant.jour;
	veille = null;
	if (posee || (quitte && q.has('voir'))) goto(page.url.pathname, { replaceState: true }).catch((e) => console.error(e));
	else if (quitte) window.scrollTo(0, 0);
}

export const jourCourant = {
	/** La date locale (AAAA-MM-JJ), à jour à minuit et au retour sur l'app. */
	get date() {
		return jour;
	},
	get version() {
		return version;
	},
	/** À appeler une fois, par la mise en page : écoute les retours sur l'app, les gestes et minuit. */
	suivre(): () => void {
		const fin = new AbortController();
		const o = { signal: fin.signal, passive: true, capture: true };
		const present = () => verifier(true);
		document.addEventListener(
			'visibilitychange',
			() => {
				verifier(true);
				if (document.visibilityState === 'hidden') noter();
			},
			o
		);
		window.addEventListener('pagehide', noter, o);
		for (const g of ['pageshow', 'focus', 'pointerdown', 'keydown', 'wheel', 'touchmove']) window.addEventListener(g, present, o);
		let minuterie: ReturnType<typeof setTimeout>;
		const battre = () => {
			verifier(false);
			minuterie = setTimeout(battre, delai(new Date()));
		};
		battre();
		return () => {
			fin.abort();
			clearTimeout(minuterie);
		};
	},
	/** Avant chaque navigation (mise en page) : `vers`, la requête de l'adresse demandée ; `arriere`, bouton retour. */
	partir(vers: URLSearchParams, arriere: boolean) {
		retour = arriere;
		const d = vers.get('date');
		const gardee = d !== null && (d === veille || (d === affiche && d !== jour));
		veille = gardee ? d : duRappel(vers);
	}
};

/** Le jour où une prière est commencée, gardé jusqu'à la reprise suivante. */
export function jourTenu() {
	let ouvertLe = $state(jour);
	let ouverteA = $state(version);
	return {
		get date() {
			return ouverteA === version ? ouvertLe : reprise;
		},
		/** Commence maintenant, ou au jour donné. */
		commencer(d: string = jour) {
			ouvertLe = d;
			ouverteA = version;
		}
	};
}

/**
 * La date d'une page, à demander pendant l'initialisation du composant. `priere` : page qu'on lit ou qu'on prie ; elle
 * garde le jour où elle a été ouverte jusqu'à ce qu'on revienne d'une absence.
 */
export function dateDeLaPage({ priere = false } = {}) {
	const explicite = $derived(page.url.searchParams.get('date'));
	const tenu = jourTenu();
	const date = $derived(explicite ?? (priere ? tenu.date : jour));
	if (priere) {
		const chemin = page.url.pathname;
		if (retour && gardees[chemin]) tenu.commencer(gardees[chemin]);
		$effect(() => {
			const garde = explicite ? null : tenu.date;
			affiche = garde;
			if (garde) gardees[chemin] = garde;
			noter();
			return () => (affiche = null);
		});
	}
	return {
		get date() {
			return date;
		},
		/** À ajouter aux liens vers une autre page du même jour ; vide quand c'est aujourd'hui. */
		get suffixe() {
			return explicite || date !== jour ? `?date=${date}` : '';
		}
	};
}
