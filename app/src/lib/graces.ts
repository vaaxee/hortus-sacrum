/**
 * Carnet de grâces (facultatif) : ce que la personne a reçu, écrit par elle. Il reste sur l'appareil, jamais dans le compte
 * (LOCAL_APPAREIL), et ne se montre pas à un autre compte ouvert ici (intime.ts) ; mais il doit durer, donc le fichier de sauvegarde
 * le contient (db.ts). Un an après, Aujourd'hui le rappelle d'une ligne, sans redire ce qui est écrit.
 */
export interface Grace {
	date: string;
	texte: string;
}

const estGrace = (g: unknown): g is Grace => {
	const x = g as Grace | null;
	return typeof x?.texte === 'string' && !!x.texte.trim() && /^\d{4}-\d\d-\d\d$/.test(String(x.date));
};
const pareille = (a: Grace, b: Grace) => a.date === b.date && a.texte === b.texte;

/** Les grâces notées ici, la plus récente d'abord. */
export function lireGraces(): Grace[] {
	try {
		const l: unknown = JSON.parse(localStorage.getItem('graces') ?? '[]');
		return Array.isArray(l) ? l.filter(estGrace).sort((a, b) => b.date.localeCompare(a.date)) : [];
	} catch {
		return [];
	}
}
/** Rend faux si l'appareil refuse d'écrire : la page le dit, et rien de ce qui était gardé ne change. */
function ecrire(l: Grace[]): boolean {
	try {
		if (l.length) localStorage.setItem('graces', JSON.stringify(l.map(({ date, texte }) => ({ date, texte }))));
		else localStorage.removeItem('graces');
		return true;
	} catch {
		return false;
	}
}
export function noterGrace(g: Grace): boolean {
	const n = { date: g.date, texte: g.texte.trim() };
	const l = lireGraces();
	return estGrace(n) && (l.some((x) => pareille(x, n)) || ecrire([...l, n]));
}
export const oterGrace = (g: Grace): boolean => ecrire(lireGraces().filter((x) => !pareille(x, g)));

/** D'un fichier de sauvegarde. « remplacer » : celles du fichier ; sinon elles s'ajoutent. Un fichier d'avant le carnet n'y touche pas. */
export function importerGraces(duFichier: unknown, remplacer: boolean): void {
	if (!Array.isArray(duFichier)) return;
	const l = duFichier.filter(estGrace);
	const ici = remplacer ? [] : lireGraces();
	ecrire([...ici, ...l.filter((g) => !ici.some((x) => pareille(x, g)))]);
}
/** Faux si l'appareil a refusé d'écrire le carnet du fichier : il en manque ici, et l'import le dit. */
export function gracesRecues(duFichier: unknown): boolean {
	if (!Array.isArray(duFichier)) return true;
	const ici = lireGraces();
	return duFichier.filter(estGrace).every((g) => ici.some((x) => pareille(x, g)));
}

/** Celles d'il y a un an, jour pour jour ; celles d'un 29 février reviennent le 28. */
export function gracesIlYAUnAn(date: string, l: Grace[] = lireGraces()): Grace[] {
	const jour = `${Number(date.slice(0, 4)) - 1}${date.slice(4)}`;
	return l.filter(
		(g) => g.date === jour || (g.date.endsWith('-02-29') && jour.endsWith('-02-28') && g.date.slice(0, 4) === jour.slice(0, 4))
	);
}
