/** Notes écrites librement (note du jour, intentions d'une prière) : deux versions s'ajoutent, l'une ne chasse pas l'autre. */
export const noteLibre = (id: unknown): boolean => /^(note|intentions):/.test(String(id));

/** Ce que `texte` ajoute avant ou après `base`, si `base` y est restée entière, à des lignes près ; sinon null. */
function autour(texte: string, base: string): [avant: string, apres: string] | null {
	if (texte === base) return ['', ''];
	if (texte.startsWith(`${base}\n`)) return ['', texte.slice(base.length)];
	if (texte.endsWith(`\n${base}`)) return [texte.slice(0, -base.length), ''];
	return null;
}

/** Lignes communes à deux textes, dans l'ordre : pour chaque ligne de `base`, son rang dans `t`, ou -1. */
function reperer(base: string[], t: string[]): number[] {
	const n = base.map(() => new Array<number>(t.length + 1).fill(0));
	n.push(new Array<number>(t.length + 1).fill(0));
	for (let i = base.length - 1; i >= 0; i--)
		for (let j = t.length - 1; j >= 0; j--) n[i][j] = base[i] === t[j] ? n[i + 1][j + 1] + 1 : Math.max(n[i + 1][j], n[i][j + 1]);
	const out: number[] = [];
	for (let i = 0, j = 0; i < base.length; i++) {
		while (j < t.length && base[i] !== t[j] && n[i][j + 1] === n[i][j]) j++;
		out.push(j < t.length && base[i] === t[j] && n[i][j] === n[i + 1][j + 1] + 1 ? j++ : -1);
	}
	return out;
}

/** Réunit ligne à ligne autour des lignes de `base` restées des deux côtés ; null s'il n'en reste aucune. */
function parLignes(a: string, b: string, base: string): string | null {
	const [x, y, c] = [a, b, base].map((t) => t.split('\n'));
	const [ra, rb] = [reperer(c, x), reperer(c, y)];
	const gardees = c.map((_, k) => k).filter((k) => c[k].trim() && ra[k] >= 0 && rb[k] >= 0);
	if (!gardees.length) return null;
	const out: string[] = [];
	let [i, j, k] = [0, 0, 0];
	for (const g of [...gardees, -1]) {
		const [da, db, dc] = [x.slice(i, g < 0 ? undefined : ra[g]), y.slice(j, g < 0 ? undefined : rb[g]), c.slice(k, g < 0 ? undefined : g)];
		const [ta, tb, tc] = [da, db, dc].map((t) => t.join('\n'));
		if (ta === tb || tb === tc) out.push(...da);
		else if (ta === tc) out.push(...db);
		else out.push(...db, ...da.filter((l) => !l.trim() || !db.includes(l)));
		if (g < 0) break;
		out.push(c[g]);
		[i, j, k] = [ra[g] + 1, rb[g] + 1, g + 1];
	}
	return out.join('\n').trim();
}

/**
 * Deux textes d'une même note, écrits chacun de son côté : l'un sous l'autre. `base` : le texte d'avant, commun aux deux, s'il
 * est connu ; il n'est alors pas répété, et ce qui n'a changé que d'un côté est pris tel quel.
 */
export function fondre(autre: string, ici: string, base = ''): string {
	const [a, b, c] = [autre, ici, base].map((x) => x.trim());
	if (a === b || b === c) return a;
	if (a === c) return b;
	if (c) {
		const x = autour(a, c);
		if (x) return (x[0] + b + x[1]).trim();
		const y = autour(b, c);
		if (y) return (y[0] + a + y[1]).trim();
	}
	if (!a || !b) return a || b;
	const reunis = c && parLignes(a, b, c);
	if (reunis) return reunis;
	const lignes = (t: string) => `\n${t}\n`;
	if (lignes(a).includes(lignes(b))) return a;
	if (lignes(b).includes(lignes(a))) return b;
	return `${a}\n\n${b}`;
}
