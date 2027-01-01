/**
 * Préparer sa confession depuis le carnet d'examen (facultatif). Les notes et le jour de la dernière confession restent sur cet
 * appareil : ni dans le compte, ni dans la sauvegarde (sync-reglages.ts, LOCAL_APPAREIL). L'app ne dresse aucune liste de péchés :
 * elle redonne seulement ce que la personne a noté elle-même. Si un autre compte s'ouvre sur l'appareil, il n'en voit rien.
 */
import { total, type CombatExamen } from './carnet.ts';

const NOTES = 'confession-notes';
const DERNIERE = 'confession-derniere';

const lire = (cle: string) => {
	try {
		return localStorage.getItem(cle) ?? '';
	} catch {
		return '';
	}
};
export const lireNotes = () => lire(NOTES);
/** Jour de la dernière confession dite faite ici, ou vide. */
export const lireDerniere = () => {
	const d = lire(DERNIERE);
	return /^\d{4}-\d\d-\d\d$/.test(d) ? d : '';
};
/** Rend faux si l'appareil refuse d'écrire : la page le dit, au lieu de laisser croire que c'est gardé. */
export function garderNotes(t: string): boolean {
	try {
		if (t.trim()) localStorage.setItem(NOTES, t);
		else localStorage.removeItem(NOTES);
		return true;
	} catch {
		return false;
	}
}
/** Confession faite : les notes disparaissent, le jour reste. */
export function confessionFaite(aujourdhui: string): void {
	garderNotes('');
	try {
		localStorage.setItem(DERNIERE, aujourdhui);
	} catch {
		/* stockage indisponible */
	}
}

const DE_COTE = 'confession-de-cote:';
/** Un autre compte s'ouvre sur l'appareil : notes et date sont mises de côté pour `compte`, à qui elles sont, et ne se voient plus. */
export function mettreDeCote(compte: string): void {
	try {
		const ici = { notes: lireNotes(), derniere: lireDerniere() };
		if (!ici.notes && !ici.derniere) return;
		const la = miseDeCote(compte);
		localStorage.setItem(DE_COTE + compte, JSON.stringify(reunir(la, ici)));
		localStorage.removeItem(NOTES);
		localStorage.removeItem(DERNIERE);
	} catch {
		// mieux vaut perdre des notes que les montrer à quelqu'un d'autre
		confessionOubliee();
	}
}
/** Ce compte revient sur l'appareil : il retrouve ses notes, avec celles écrites ici entre-temps. */
export function reprendreDeCote(compte: string): void {
	const la = miseDeCote(compte);
	if (!la) return;
	try {
		const { notes, derniere } = reunir(la, { notes: lireNotes(), derniere: lireDerniere() });
		if (!garderNotes(notes)) return;
		if (derniere) localStorage.setItem(DERNIERE, derniere);
		localStorage.removeItem(DE_COTE + compte);
	} catch {
		/* stockage indisponible */
	}
}
interface Garde {
	notes: string;
	derniere: string;
}
const miseDeCote = (compte: string): Garde | null => {
	try {
		return JSON.parse(lire(DE_COTE + compte) || 'null') as Garde | null;
	} catch {
		return null;
	}
};
const reunir = (la: Garde | null, ici: Garde): Garde => ({
	notes: [...new Set([la?.notes, ici.notes].filter(Boolean))].join('\n\n'),
	derniere: [la?.derniere ?? '', ici.derniere].sort()[1]
});
function confessionOubliee(): void {
	try {
		localStorage.removeItem(NOTES);
		localStorage.removeItem(DERNIERE);
	} catch {
		/* stockage indisponible */
	}
}

export interface Rappel {
	combat: CombatExamen;
	/** Fois et jours notés depuis la dernière confession (ce jour-là non compris), ou depuis le début du combat. */
	fois: number;
	jours: number;
}
/** Les combats menés depuis la dernière confession, le plus récent d'abord ; sans confession notée, le seul combat en cours. */
export function depuisLaConfession(combats: CombatExamen[], derniere: string, aujourdhui: string): Rappel[] {
	return combats
		.filter((c) => !c.supprimeLe && c.debut <= aujourdhui && (!c.fin || (!!derniere && c.fin > derniere)))
		.sort((a, b) => b.debut.localeCompare(a.debut) || b.creeLe.localeCompare(a.creeLe))
		.map((combat) => {
			const notes = Object.entries(combat.comptes)
				.filter(([j]) => j > derniere && j <= aujourdhui)
				.map(([, c]) => total(c))
				.filter((t) => t !== null);
			return { combat, fois: notes.reduce((s, t) => s + t, 0), jours: notes.length };
		});
}
