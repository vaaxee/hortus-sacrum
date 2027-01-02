/**
 * Ce que l'app garde de trop intime pour quitter l'appareil (`localStorage` ; clés de LOCAL_APPAREIL) : ni dans le compte, ni dans la
 * sauvegarde (sauf le carnet de grâces, qui doit durer), et jamais montré à un autre compte ouvert sur le même appareil.
 */
type Reunir = (la: string, ici: string) => string;
/** Deux listes JSON : celle mise de côté, et ce qui s'y est ajouté depuis. */
const listes: Reunir = (la, ici) =>
	JSON.stringify([...new Set([...JSON.parse(la), ...JSON.parse(ici)].map((x) => JSON.stringify(x)))].map((x) => JSON.parse(x)));

/** Chaque clé, et comment réunir la valeur mise de côté avec celle écrite ici entre-temps. */
const INTIMES: Record<string, Reunir> = {
	/** « Malade ou en voyage » (treve.ts). */
	treves: listes,
	/** Carnet de grâces (graces.ts). */
	graces: listes,
	/** Dernières prières ouvertes (prieres-vues.ts). */
	'prieres-ouvertes': listes,
	/** Préparer sa confession (examen/confession.ts) : les deux notes l'une après l'autre, la date la plus récente. */
	'confession-notes': (la, ici) => (la === ici ? la : `${la}\n\n${ici}`),
	'confession-derniere': (la, ici) => (la > ici ? la : ici)
};
const DE_COTE = 'intime-de-cote:';
const adresse = (compte: string, cle: string) => `${DE_COTE}${compte}:${cle}`;

function reunies(la: string | null, ici: string | null, reunir: Reunir): string | null {
	if (la === null || ici === null) return la ?? ici;
	try {
		return reunir(la, ici);
	} catch {
		return la;
	}
}

/** Un autre compte s'ouvre sur l'appareil : ce qui est à `compte` est mis de côté pour lui et ne se voit plus. */
export function mettreDeCote(compte: string): void {
	for (const [cle, reunir] of Object.entries(INTIMES)) {
		try {
			const ici = localStorage.getItem(cle);
			if (ici === null) continue;
			const ou = adresse(compte, cle);
			const tout = reunies(localStorage.getItem(ou), ici, reunir)!;
			// retiré d'abord : appareil plein, mieux vaut perdre ces mots que les montrer à quelqu'un d'autre
			localStorage.removeItem(cle);
			localStorage.setItem(ou, tout);
		} catch {
			/* stockage indisponible */
		}
	}
}
/** Ce compte revient sur l'appareil : il retrouve ce qui était à lui. */
export function rendre(compte: string): void {
	for (const [cle, reunir] of Object.entries(INTIMES)) {
		try {
			const ou = adresse(compte, cle);
			const la = localStorage.getItem(ou);
			if (la === null) continue;
			localStorage.setItem(cle, reunies(la, localStorage.getItem(cle), reunir)!);
			localStorage.removeItem(ou);
		} catch {
			/* stockage indisponible : on réessaiera à la prochaine synchronisation */
		}
	}
}
