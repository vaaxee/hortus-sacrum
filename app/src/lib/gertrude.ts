/**
 * Prière de sainte Gertrude au saint du jour (P. Denis, « Prières de sainte Gertrude », VIIe partie ; SPEC § 11) : la
 * prière propre du saint quand le livre en donne une (p. 223-231 : saint Michel, l'ange gardien, saint Jean, saint Benoît,
 * sainte Anne, sainte Madeleine, sainte Gertrude) ; sinon selon sa catégorie (p. 234-242) : martyr, confesseur, vierge
 * et martyre, vierge ; à défaut, « Au Saint ou à la Sainte dont on célèbre la fête ».
 * Le « N... » de la prière reçoit le nom du saint, tiré de l'office du calendrier (« S. André, Apôtre » → « André »).
 */

export interface PriereDuSaint {
	id: string;
	/** Nom à mettre à la place de « N... » (vide si la prière n'en a pas, ou pour plusieurs saints). */
	nom: string;
}

/** « S. Pierre Chrysologue, Évêque, Confesseur et Docteur de l'Église » → { titres, nom, plusieurs } */
function analyser(office: string): { nom: string; titres: string; plusieurs: boolean } | null {
	const m = /^(SS\.|Ss\.|Stes|S\.|Ste|Bx|Bse)\s+([^,]+),\s*(.+)$/u.exec(office.trim());
	if (!m) return null;
	const plusieurs = m[1] === 'SS.' || m[1] === 'Ss.' || m[1] === 'Stes' || /\bet\b/u.test(m[2]);
	return { nom: m[2].trim(), titres: m[3], plusieurs };
}

/**
 * Fête d'un saint dont le titre ne commence pas par « S. » (« Les Ss. Apôtres Pierre et Paul », « Conversion de S. Paul »,
 * « Nativité de Saint Jean-Baptiste », « Les Saints Innocents », « Octave de saint Étienne »…) ; non pour les fêtes du
 * Seigneur, de la sainte Vierge, de la Croix, des anges, des dédicaces, des défunts, ni les vigiles.
 */
export function feteDeSaints(office: string): boolean {
	if (
		/Bienheureuse Vierge Marie|Notre-Dame|Notre-Seigneur|Notre Seigneur|Sainte Croix|Dédicace|\bAnges?\b|Archange|défunts|Vigile/u.test(
			office
		)
	)
		return false;
	return /(^|\s)(S\.|Ss\.|SS\.|Ste|Stes|[Ss]aints?|Martyrs)(\s|$)/u.test(office);
}

/** Fêtes dont le livre donne une prière propre (titre de l'office au calendrier → prière). */
export const PRIERES_PROPRES: [RegExp, string][] = [
	[/^(Dédicace de S\. Michel Archange|L’Apparition de S\. Michel Archange)$/u, 'gertrude:a-saint-michel'],
	[/^Les Saints Anges gardiens$/u, 'gertrude:a-l-ange-gardien'],
	[/^(S\. Jean, Apôtre et Évangéliste|Octave de saint Jean, Apôtre et Évangéliste)$/u, 'gertrude:a-saint-jean-evangeliste'],
	[/^S\. Benoît, Abbé$/u, 'gertrude:a-saint-benoit'],
	[/^Ste Anne, Mère de la Bienheureuse Vierge Marie$/u, 'gertrude:a-sainte-anne'],
	[/^Ste Marie-Madeleine, pénitente$/u, 'gertrude:a-sainte-marie-madeleine'],
	[/^Ste Gertrude, Vierge$/u, 'gertrude:demande-par-sainte-gertrude']
];

/** La prière de sainte Gertrude qui convient au saint de cet office, ou null (fête du Seigneur, de la sainte Vierge…). */
export function priereDuSaint(office: string, estFeteSanctorale: boolean): PriereDuSaint | null {
	if (!estFeteSanctorale) return null;
	const propre = PRIERES_PROPRES.find(([r]) => r.test(office.trim()));
	if (propre) return { id: propre[1], nom: '' };
	const generique = { id: 'gertrude:saint-du-jour', nom: '' };
	const a = analyser(office);
	if (!a) return feteDeSaints(office) ? generique : null;
	const t = a.titres;
	if (a.plusieurs) return generique;
	if (/Vierge et Martyre/u.test(t)) return { id: 'gertrude:a-une-vierge-et-martyre', nom: a.nom };
	if (/\bVierge\b/u.test(t)) return { id: 'gertrude:a-une-vierge', nom: a.nom };
	if (/Martyr\b/u.test(t)) return { id: 'gertrude:a-un-martyr', nom: a.nom };
	if (/Confesseur|Abbé/u.test(t)) return { id: 'gertrude:a-un-confesseur', nom: a.nom };
	return generique;
}

/** Met le nom du saint à la place de « N... » (ou « N. ») ; en fin de phrase (« saint N... J'adore »), le point reste. */
export function avecLeNom(corps: string, nom: string): string {
	return nom ? corps.replace(/\bN(?:\.\.\.|…)(?=\s+\p{Lu})/gu, `${nom}.`).replace(/\bN\.(?:\.\.|…)?/gu, nom) : corps;
}

const AINSI = 'Ainsi soit-il.';

/**
 * Fond l'oraison de la messe du saint dans la prière de sainte Gertrude (demande de l'utilisateur du 26 déc. 2026) : la
 * prière jusqu'à son « Ainsi soit-il », puis l'oraison à la ligne, avec sa conclusion, puis un seul « Ainsi soit-il ». Les
 * mots des deux livres restent les leurs ; seul le premier « Ainsi soit-il » passe après l'oraison, et l'« Amen » du latin
 * s'efface devant lui. Ce qui suivait dans le livre (« Notre Père… », saint Jean) reste après.
 */
export function fondre(priere: string, oraison: string): string {
	const i = priere.lastIndexOf(AINSI);
	const avant = (i < 0 ? priere : priere.slice(0, i)).trimEnd();
	const apres = i < 0 ? '' : priere.slice(i + AINSI.length).trim();
	const latin = /\n℟\. Amen\.\s*$/u.test(oraison);
	// le latin garde son paragraphe à lui (langue marquée au rendu) ; en français, tout se suit
	const corps = latin ? `${oraison.replace(/\n℟\. Amen\.\s*$/u, '')}\n\n${AINSI}` : `${oraison.trim()} ${AINSI}`;
	return `${avant}\n\n${corps}${apres && ` ${apres}`}`;
}
