/**
 * Les bréviaires enluminés (docs/conception/ILLUSTRATIONS_2026-12-24.md, « Bréviaires ») : dans chaque heure, une œuvre par
 * partie réellement présente, à la manière des psautiers et des livres d'heures. Ce module trouve les parties d'après les
 * titres que le texte porte déjà, sans rien y changer, et choisit les œuvres (sujets : `enluminures` dans
 * data/programme/illustrations.json). Fonctions pures : même date, mêmes œuvres.
 */
import { lireRef } from '../ecriture.ts';
import {
	aTourDeRole,
	oeuvreDeLHeure,
	oeuvresDuJour,
	pourLeBreviaire,
	sujetsDeLaFete,
	sujetsDuPassage,
	sujetsDuTemps,
	type Breviaire,
	type DonneesIllustrations,
	type JourIllustre,
	type Oeuvre
} from '../illustrations.ts';

export type Partie = 'hymne' | 'psaumes' | 'lecons' | 'cantique' | 'oraison';
export const NOMS_DES_PARTIES: Record<Partie, string> = {
	hymne: 'Hymne',
	psaumes: 'Psaumes',
	lecons: 'Leçons et capitule',
	cantique: 'Cantique',
	oraison: 'Oraison'
};

/** Le premier de ces titres ouvre la partie ; `apres` : l'œuvre vient sous le titre, à côté du texte. */
const TITRES: { partie: Partie; titre: RegExp; apres: boolean }[] = [
	{ partie: 'hymne', titre: /^### Hymn(?:us|e)$/, apres: true },
	{ partie: 'hymne', titre: /^\[r\]Hymnus\[\/r\]$/, apres: false },
	{ partie: 'psaumes', titre: /^### Psalmi(?: cum lectionibus)?$/, apres: true },
	{ partie: 'lecons', titre: /^### (?:Lectio 1|Lectio brevis|Capitulum(?: .+)?)$/, apres: true },
	{ partie: 'lecons', titre: /^\[r\]Lectio 1\[\/r\]$/, apres: false },
	{ partie: 'cantique', titre: /^### Canticum: (?:Benedictus|Magnificat|Nunc dimittis)$/, apres: false },
	{ partie: 'oraison', titre: /^### (?:Oratio|Prions)$/, apres: true }
];

export interface Morceau {
	/** L'œuvre de cette partie se place devant ce morceau. */
	partie?: Partie;
	texte: string;
}

const paragraphes = (texte: string) =>
	texte
		.replace(/\r\n?/g, '\n')
		.split(/\n{2,}/)
		.map((p) => p.trim())
		.filter(Boolean);

/** Le texte d'une heure, coupé là où commence chacune de ses parties ; mis bout à bout, les morceaux redonnent le texte. */
export function decouper(texte: string): Morceau[] {
	const vues = new Set<Partie>();
	const morceaux: { partie?: Partie; p: string[] }[] = [{ p: [] }];
	for (const p of paragraphes(texte)) {
		const lignes = p.split('\n');
		const t = TITRES.find((x) => x.titre.test(lignes[0].trim()));
		if (!t || vues.has(t.partie)) {
			morceaux.at(-1)!.p.push(p);
			continue;
		}
		vues.add(t.partie);
		// un titre qui tient dans le même paragraphe que son texte ne se coupe pas : l'œuvre vient devant
		if (t.apres && lignes.length === 1) {
			morceaux.at(-1)!.p.push(p);
			morceaux.push({ partie: t.partie, p: [] });
		} else morceaux.push({ partie: t.partie, p: [p] });
	}
	return morceaux.map((m) => ({ partie: m.partie, texte: m.p.join('\n\n') })).filter((m) => m.partie || m.texte);
}

/** Livres de la Bible tels que Divinum Officium les abrège en latin → abréviations de l'application. */
const LIVRES_LATINS: Record<string, string> = Object.fromEntries(
	(
		'Gen Gn,Exod Ex,Lev Lv,Num Nb,Deut Dt,Jos Jos,Jud Jg,1Reg 1 S,2Reg 2 S,3Reg 1 R,4Reg 2 R,1Par 1 Ch,2Par 2 Ch,Tob Tb,Judith Jdt,Jdt Jdt,' +
		'Esth Est,Job Jb,Prov Pr,Eccl Qo,Eccles Qo,Cant Ct,Sap Sg,Sir Si,Eccli Si,Isa Is,Is Is,Jer Jr,Lam Lm,Thren Lm,Bar Ba,Ezech Ez,Ezec Ez,Ezek Ez,Dan Dn,' +
		'Osee Os,Joel Jl,Amos Am,Abd Ab,Jonas Jon,Mich Mi,Mic Mi,Nah Na,Hab Ha,Soph So,Agg Ag,Zach Za,Mal Ml,1Mac 1 M,1Mach 1 M,2Mac 2 M,2Mach 2 M,Matt Mt,Marc Mc,' +
		'Luc Lc,Joannes Jn,Joann Jn,Joan Jn,Act Ac,Acts Ac,Rom Rm,1Cor 1 Co,2Cor 2 Co,Gal Ga,Eph Ep,Phil Ph,Col Col,1Thess 1 Th,2Thess 2 Th,1Tim 1 Tm,' +
		'2Tim 2 Tm,Titus Tt,Tit Tt,Hebr He,Heb He,Jac Jc,Jas Jc,1Pet 1 P,1Petri 1 P,2Pet 2 P,2Petri 2 P,1Joann 1 Jn,1Joannes 1 Jn,2Joannes 2 Jn,3Joannes 3 Jn,Judas Jude,Judae Jude,Apo Ap,Apoc Ap'
	)
		.split(',')
		.map((x) => [x.slice(0, x.indexOf(' ')), x.slice(x.indexOf(' ') + 1)])
);
/** « [r]Isa 7:14-15[/r] » → « Is 7, 14-15 » ; la première référence d'un livre connu. */
export function referenceLatine(texte: string): string | undefined {
	for (const m of texte.matchAll(/\[r\](?:([1-4])\.? ?)?([A-ZÆŒ][\p{L}]+)\.? (\d+)[:;,.] ?(\d+)(?:-(\d+))?/gu)) {
		const nom = m[2].normalize('NFD').replace(/\p{M}/gu, '');
		const livre = LIVRES_LATINS[(m[1] ?? '') + nom];
		if (livre) return `${livre} ${m[3]}, ${m[4]}${m[5] && +m[5] > +m[4] ? `-${m[5]}` : ''}`;
	}
}

/** Les sujets d'une partie, par ordre de préférence : la première liste qui a encore une œuvre l'emporte. */
export function sujetsDeLaPartie(
	d: DonneesIllustrations,
	breviaire: Breviaire,
	partie: Partie,
	texte: string,
	j: JourIllustre
): string[][] {
	const e = d.enluminures;
	const fete = breviaire === 'romain' ? [sujetsDeLaFete(d, j) ?? []] : [];
	if (partie === 'psaumes') {
		const ps = [...texte.matchAll(/^\[r\]Psalmus (\d+)/gm)].map((m) => m[1]);
		return [...ps.flatMap((n) => (e.psaumes.propres[n] ? [e.psaumes.propres[n]] : [])), e.psaumes.defaut];
	}
	if (partie === 'cantique') {
		const c = /^### Canticum: (.+)$/m.exec(texte)![1];
		return [e.cantiques[c]];
	}
	if (partie === 'lecons') {
		const ref = referenceLatine(texte);
		const r = ref ? lireRef(ref) : undefined;
		const secours = r && Object.entries(e.lecons.livres).find(([l]) => l.split(', ').includes(r.livre))?.[1];
		const passage = [...(r ? sujetsDuPassage(d, r) : []), ...(secours ? [secours] : [])];
		// le saint ou la fête, puis le passage lu ; un prophète ou un sage seulement quand rien d'autre ne convient
		const propres = [...fete, ...passage].filter((s) => s.length);
		return propres.length ? propres : [e.lecons.defaut];
	}
	if (partie === 'hymne' && breviaire === 'romain') return [...fete, [...sujetsDuTemps(d, j), ...e.hymne.romain]];
	return [e[partie][breviaire]];
}

export interface Enluminure {
	/** L'œuvre qui ouvre l'heure. */
	ouverture: Oeuvre | null;
	parties: Partial<Record<Partie, Oeuvre>>;
}

/**
 * Toutes les œuvres d'un office, heure par heure. Jamais deux fois la même dans une heure, ni celle d'Aujourd'hui ; dans la
 * journée, une œuvre ne revient que si son sujet n'en a plus d'autre.
 */
export function enluminuresDuJour(
	d: DonneesIllustrations,
	breviaire: Breviaire,
	heures: { cle: string; texte: string }[],
	j: JourIllustre
): Record<string, Enluminure> {
	const b = pourLeBreviaire(d);
	const ouvertures = heures.map((h) => oeuvreDeLHeure(d, breviaire, h.cle, j));
	const interdites = [oeuvresDuJour(d, j)[0]];
	const prises = new Map(ouvertures.map((o) => [o, 1]));
	return Object.fromEntries(
		heures.map((h, i) => {
			const ici = new Set([...interdites, ouvertures[i]]);
			const parties: Partial<Record<Partie, Oeuvre>> = {};
			const morceaux = decouper(h.texte);
			morceaux.forEach((m, k) => {
				if (!m.partie) return;
				const texte = m.partie === 'lecons' ? m.texte + '\n\n' + (morceaux[k + 1]?.texte ?? '') : m.texte;
				const listes = sujetsDeLaPartie(d, breviaire, m.partie, texte, j).map((s) =>
					aTourDeRole(b, s, j.date, PAS).filter((o) => !ici.has(o))
				);
				if (!listes.some((l) => l.length)) listes.push(aTourDeRole(b, d.enluminures.lecons.defaut, j.date, PAS).filter((o) => !ici.has(o)));
				// la moins vue de la journée ; à égalité, la mieux placée
				const vues = (o: Oeuvre) => prises.get(o) ?? 0;
				const o = listes.flat().reduce<Oeuvre | null>((a, b) => (a && vues(a) <= vues(b) ? a : b), null);
				if (!o) return;
				parties[m.partie] = o;
				ici.add(o);
				prises.set(o, vues(o) + 1);
			});
			return [h.cle, { ouverture: ouvertures[i], parties }];
		})
	);
}
/** D'un jour à l'autre, on avance d'autant d'œuvres qu'il y a d'heures, à un près : la même heure ne revoit pas la veille. */
const PAS = 7;
