/**
 * Neuvaine à plusieurs, par un simple lien (facultatif) : chacun prie chez soi, les mêmes neuf jours. Le lien porte les prières
 * livrées et le premier jour, rien d'autre : ni titre écrit par la personne, ni intention, ni nom. Tout est après le « # », que le
 * navigateur n'envoie à aucun serveur. Personne ne sait qui suit ; rien n'est compté.
 */
import { occurrences, type Etat } from './pratiques.ts';
import { SOURCE_VIDE, type Pratique, type Texte } from './types.ts';

const JOURS = 9;
/** Plus de prières alourdirait le lien ; une neuvaine en a une ou deux. */
const PRIERES_MAX = 5;

export interface Neuvaine {
	prieres: string[];
	debut: string;
}

const dateVraie = (d: string) => {
	if (!/^20\d\d-\d\d-\d\d$/.test(d)) return false;
	const [a, m, j] = d.split('-').map(Number);
	return new Date(a, m - 1, j, 12).getDate() === j && m >= 1 && m <= 12;
};

/** Ce qui peut s'envoyer : une neuvaine de neuf jours de suite, pas finie, avec au moins une prière livrée. */
export function neuvaineAEnvoyer(p: Pratique, e: Pick<Etat, 'serie' | 'phase'> | undefined, liees: Texte[]): Neuvaine | null {
	if (p.type !== 'neuvaine' || p.supprimeLe || e?.serie.length !== JOURS || e.phase === 'terminee') return null;
	if (!('jourSemaine' in p.regle) || p.regle.jourSemaine !== null) return null;
	const prieres = liees
		.filter((t) => t.origine !== 'personnel' && !t.supprimeLe)
		.map((t) => t.id)
		.slice(0, PRIERES_MAX);
	return prieres.length ? { prieres, debut: e.serie[0].date } : null;
}

export function lienDe(n: Neuvaine, site: string): string {
	const q = new URLSearchParams([['j', n.debut], ...n.prieres.map((id) => ['p', id])]);
	return `${site}/neuvaine#${q}`;
}

/** Lit un lien reçu ou collé (ou ce qui suit son « # ») ; null s'il n'est pas entier. */
export function lireLien(lien: string): Neuvaine | null {
	const q = new URLSearchParams(lien.trim().replace(/^[^#]*#/, ''));
	const debut = q.get('j') ?? '';
	const prieres = [...new Set(q.getAll('p'))].filter((id) => id && id.length <= 120).slice(0, PRIERES_MAX);
	return dateVraie(debut) && prieres.length ? { prieres, debut } : null;
}

/** Une empreinte du lien, et non ce qu'il porte : le même lien donne la même dévotion, et rien d'inconnu ne se garde par là. */
export function identifiant(n: Neuvaine): string {
	let [a, b] = [0x811c9dc5, 0x9e3779b9];
	for (const c of n.prieres.join('\n')) {
		a = Math.imul(a ^ c.codePointAt(0)!, 0x01000193);
		b = Math.imul(b ^ c.codePointAt(0)!, 0x5bd1e995);
		b ^= b >>> 15;
	}
	return `neuvaine:${n.debut}:${[a, b].map((x) => (x >>> 0).toString(36)).join('-')}`;
}

/** Les jours qui restent, celui-ci compris ; vide si elle est finie. */
export const joursRestants = (n: Neuvaine, aujourdhui: string) =>
	occurrences({ genre: 'consecutifs', nombre: JOURS, jourSemaine: null, debut: n.debut }, n.debut, '2100-12-31').filter(
		(o) => o.date >= aujourdhui
	);

/** Les prières livrées, parmi celles d'un lien trouvées ici : jamais un texte personnel, même si son identifiant est le même. */
export const livrees = (textes: (Texte | undefined)[]): Texte[] => textes.filter((t): t is Texte => !!t && t.origine !== 'personnel');

/** La dévotion à garder ici, avec les seules prières livrées trouvées dans la base. Rejointe en chemin, elle part d'aujourd'hui : les jours d'avant ne sont pas dits manqués. */
export function pratiqueDe(n: Neuvaine, trouvees: Texte[], aujourdhui: string): Omit<Pratique, 'creeLe' | 'modifieLe'> | null {
	const reste = joursRestants(n, aujourdhui);
	const textes = livrees(trouvees);
	if (!reste.length || !textes.length) return null;
	return {
		id: identifiant(n),
		origine: 'personnel',
		titre: `Neuvaine : ${textes[0].titre}`,
		type: 'neuvaine',
		regle: { genre: 'consecutifs', nombre: reste.length, jourSemaine: null, debut: reste[0].date },
		textes: textes.map((t) => t.id),
		promesses: '',
		indulgence: '',
		source: { ...SOURCE_VIDE },
		notes: '',
		active: true
	};
}
