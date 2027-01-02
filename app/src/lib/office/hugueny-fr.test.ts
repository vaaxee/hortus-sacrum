/**
 * Français d'Hugueny au Bréviaire romain : textes mot pour mot (data/office/breviaire-fr/hugueny, relus sur le livre), et pose
 * sur les données réelles de toute l'année : jamais un français en face d'un autre latin, et aucun mot latin perdu.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parHeure } from '../../../scripts/hugueny.mjs';
import { jourDuBreviaire, paragraphe, type CommunsBreviaire, type FichierJour } from './breviaire.ts';
import { rendreEnFrancais, traduits, type HeureFr } from './hugueny-fr.ts';
import type { PsautierFr } from './psautier-fr.ts';

interface Piece {
	la: string;
	fr: string;
	heure: string;
	apres?: string;
	regle?: string;
	d_apres?: string;
	a_l_ecran?: [string, string][];
}
const data = new URL('../../../../data/office/', import.meta.url);
const lire = <T>(f: string) => JSON.parse(readFileSync(new URL(f, data), 'utf-8')) as T;
const dossier = new URL('breviaire-fr/hugueny/', data);
const pieces = readdirSync(dossier).flatMap((f) => lire<{ pieces: Piece[] }>(`breviaire-fr/hugueny/${f}`).pieces);
const fillion = lire<PsautierFr>('breviaire-fr/psautier-fillion.json');
const communs = lire<CommunsBreviaire>('breviaire/2026-2027/communs.json');
const jours = readdirSync(new URL('breviaire/2026-2027/', data)).filter((f) => /^\d/.test(f));
const heures = parHeure(pieces) as Record<string, HeureFr>;
const jour = (mmjj: string) => lire<FichierJour>(`breviaire/2026-2027/${mmjj}.json`);

/** L'heure d'un jour, rendue, puis ses couples latin/français en texte nu. */
function couples(mmjj: string, nom: string): [string, string][] {
	const corps = jourDuBreviaire(communs, jour(mmjj)).corps;
	const heure = corps.split(/^## /m).find((x) => x.startsWith(nom))!;
	const cle = nom.toLowerCase();
	const h = rendreEnFrancais(heure.slice(heure.indexOf('\n')), fillion, heures[cle]);
	const nu = (t: string) =>
		t
			.replace(/<br>/g, '\n')
			.replace(/<[^>]+>/g, '')
			.replace(/\u00a0/g, ' ');
	return [...h.matchAll(/<div class="la" lang="la">(.*?)<\/div><div class="fr" lang="fr">(.*?)<\/div>/gs)].map((m) => [nu(m[1]), nu(m[2])]);
}
const francais = (mmjj: string, nom: string) =>
	couples(mmjj, nom)
		.map(([, fr]) => fr)
		.join('\n');

describe('Hugueny, mot pour mot', () => {
	it('une férie : lundi 11 janvier, Prime', () => {
		const fr = francais('01-11', 'Prime');
		expect(fr).toContain('℣. O Dieu, venez à mon aide.\n℟. Seigneur, hâtez-vous de me secourir.');
	});

	it('une fête : sainte Marthe, son nom à la place de « N. », et le latin en face', () => {
		const c = couples('07-29', 'Laudes').find(([la]) => la.includes('beátæ Marthæ'))!;
		expect(c[0]).toContain('Exáudi nos, Deus, salutáris noster: ut sicut de beátæ Marthæ');
		expect(c[1]).toContain(
			'Exaucez-nous, ô Dieu notre Sauveur, en sorte que tout en nous donnant la joie, la fête de la bienheureuse Marthe'
		);
	});

	it('un pape martyr, un pape confesseur : les mots entre parenthèses du livre, ou sans eux', () => {
		expect(francais('07-13', 'Laudes')).toContain('par saint Anaclet votre martyr et Souverain Pontife à qui vous avez donné');
		expect(francais('07-03', 'Laudes')).toContain('par saint Léon Souverain Pontife à qui vous avez donné');
	});

	it('au pluriel : saint Eustache et ses compagnons', () => {
		const montre = Object.values(heures).flatMap((h) => Object.values(h.lignes));
		expect(montre.some((x) => x.includes('de vos saints Martyrs Eustache et ses Compagnons, accordez-nous'))).toBe(true);
	});

	it('au Temps pascal, l’alléluia que prescrit la p. [3], et lui seul', () => {
		const regle = pieces.filter((p) => p.regle);
		expect(regle.length).toBeGreaterThan(90);
		expect(heures.none.lignes['℟.br. Tu es sacérdos in ætérnum, * Allelúja, allelúja.']).toBe(
			"℟.br. Tu es prêtre pour l'éternité. * Alléluia, alléluia."
		);
		// sans l'alléluia, les mots du livre et rien d'autre
		const mots = (t: string) =>
			t
				.toLowerCase()
				.replace(/[^\p{L}' ]/gu, ' ')
				.split(/\s+/)
				.filter((x) => x && x !== 'alléluia');
		const base = new Set(pieces.filter((p) => !p.regle).map((p) => mots(p.fr).join(' ')));
		expect(regle.filter((p) => !base.has(mots(p.fr).join(' ')))).toEqual([]);
	});
});

describe('coquilles du livre : deux cent deux endroits corrigés à l’écran (accords des 1er et 2 janvier 2027), gardées dans la donnée', () => {
	/** [imprimé, montré, pages] ; liste et raisons : docs/audits/BREVIAIRE_FRANCAIS_2026-11-22.md. */
	const COQUILLES: [string, string, string][] = [
		['notre puissance', 'votre puissance', '245'],
		['bienheureuse Claire votre Martyre', 'bienheureuse Claire votre Vierge', '[172]-[173]'],
		['prémisse', 'prémices', 'LXXIV ; saints IV, 88'],
		['revêtues', 'revêtus', 'LXXXIX'],
		['abreuvée', 'abreuvé', '[67]'],
		['Régnant de tous', 'Régnant dans tous', '94'],
		['régles', 'règles', 'LXIX'],
		['Règnant', 'Régnant', '55'],
		['rengaîne', 'rengaine', '21'],
		['convoîté', 'convoité', '[157]'],
		['célèbrerai', 'célébrerai', '[188]'],
		['croyez-en la', 'croyez en la', '[12]'],
		['toute entière', 'tout entière', '[17],[140],[230] ; VIII, 134'],
		['o très simple', 'ô très simple', 'LXXXVI'],
		['Fais nous', 'Fais-nous', '55'],
		['délivrez nous', 'délivrez-nous', 'XCIII'],
		['Seigneur gardez sauf, le roi', 'Seigneur, gardez sauf le roi', 'XCIV'],
		['Gardez, saufs, mon Dieu', 'Gardez saufs, mon Dieu', 'XCV'],
		['Seigneur..', 'Seigneur...', 'XL'],
		['« Par nos péchés', 'Par nos péchés', 'XV'],
		['nous te bénissons', 'nous te bénissons ;', 'XXVIII'],
		// Propre du temps, Carême et Passion : fascicule, page
		['hairas', 'haïras', 'V, 37'],
		['pas hair les', 'pas haïr les', 'V, 38'],
		['bienvaillance', 'bienveillance', 'V, 41'],
		["d'ariver", "d'arriver", 'V, 42'],
		['ténebres', 'ténèbres', 'V, 50'],
		['biens-aimés', 'bien-aimés', 'V, 52 et 92'],
		["S l'on", "Si l'on", 'V, 65'],
		['cobombe', 'colombe', 'V, 72'],
		['pour gué-les Tyriens', 'pour guérir les Tyriens', 'V, 78'],
		['semble-il', 'semble-t-il', 'V, 100'],
		['pourpre de byssus', 'pourpre et de byssus', 'V, 127'],
		['Voici ce dit', 'Voici ce que dit', 'VI, 8'],
		['ténètres', 'ténèbres', 'VI, 47'],
		['Église toute entière', 'Église tout entière', 'VI, 60'],
		['Jésus Christ', 'Jésus-Christ', 'VI, 78 ; CVIII, CX, 33 et 50'],
		['toux ceux', 'tous ceux', 'VI, 98'],
		['espérent', 'espèrent', 'VI, 98'],
		['frappe ceux qui entrent', 'frappent ceux qui entrent', 'VI, 112'],
		['avaient été aussi la chaire', 'avait été aussi la chaire', 'VI, 176'],
		// Propre des saints, février et mars : fascicule, page
		["d'Israel", "d'Israël", 'II, 97 ; III, 13'],
		['remèdit humain', 'remède humain', 'II, 115'],
		["Jésus-Christ que d'une seule parole", "Jésus-Christ qui, d'une seule parole", 'II, 115'],
		['brille la Vierge immaculée', 'brille la Vierge immaculée.', 'III, 17'],
		["Qu'elle est celle-ci", 'Quelle est celle-ci', 'III, 27'],
		['Fréderic II', 'Frédéric II', 'III, 32'],
		['Bonajuneta', 'Bonajuncta', 'III, 32'],
		['mont Senar', 'mont Sénar', 'III, 33'],
		['pendant quelques temps', 'pendant quelque temps', 'III, 53'],
		['aux aux fous', 'aux fous', 'III, 79'],
		["qu'il eut arraché", "qu'il eût arraché", 'III, 79'],
		['Gregoire le Grand', 'Grégoire le Grand', 'III, 90'],
		['vécut Constantin', 'vécut Constance', 'III, 98'],
		['Léon XIII1', 'Léon XIII', 'III, 99'],
		['Athanase, Evêque', 'Athanase, Évêque', 'III, 99'],
		['toute le terre', 'toute la terre', 'III, 107'],
		// Triduum et octave de Pâques : fascicule, page
		['alourdi ma chaine', 'alourdi ma chaîne', 'VII, 68'],
		["s'ils ne les avait", "s'il ne les avait", 'VII, 77'],
		['Hatons-nous', 'Hâtons-nous', 'VII, 89'],
		["par ce qu'ils a souffert", "par ce qu'il a souffert", 'VII, 92'],
		['mort de la Croix', 'mort de la Croix.', 'VII, 94'],
		['desseins mèmes', 'desseins mêmes', 'VII, 109'],
		['en es arrivé à', 'en es arrivée à', 'VII, 112'],
		['du jugement. il a', 'du jugement, il a', 'VII, 112'],
		['Moise, en effet', 'Moïse, en effet', 'VII, 119'],
		["d'un testament ; il", "d'un testament, il", 'VII, 119'],
		['Un Ange du Seigneur, descendit', 'Un Ange du Seigneur descendit', 'VII, 133'],
		['vos concitoyens ?', 'vos concitoyens ? »', 'VII, 136'],
		["qu'ils aient revêtus", "qu'ils soient revêtus", 'VII, 157'],
		['fêtes pascales nous méritions', 'fêtes pascales, nous méritions', 'VII, 175'],
		// Septuagésime : fascicule, page
		['la vicacité', 'la vivacité', 'IV, 125'],
		['maître a ses serviteurs', 'maître à ses serviteurs', 'IV, 126'],
		['sur la terre. qui a ouvert', 'sur la terre, qui a ouvert', 'IV, 148'],
		['Cain sera vengé', 'Caïn sera vengé', 'IV, 151'],
		['trois cent coudées', 'trois cents coudées', 'IV, 160'],
		['êtres riches', 'être riches', 'IV, 172'],
		['six-septième', 'dix-septième', 'IV, 175'],
		['il couvrirent', 'ils couvrirent', 'IV, 184'],
		['Heber', 'Héber', 'IV, 189'],
		["ce qu'on dit les sages", "ce qu'ont dit les sages", 'V, 10'],
		['par oû', 'par où', 'V, 21'],
		['la poussière de la terre.', 'la poussière de la terre. »', 'V, 23'],
		['Ellasor', 'Ellasar', 'V, 25'],
		['en tes mains .»', 'en tes mains. »', 'V, 27'],
		// Saints du 14 au 31 janvier : fascicule des saints, page
		['plus tard fut préposé', 'plus tard, fut préposé', 'II, 5'],
		['que, Lucine', 'que Lucine', 'II, 12'],
		['que ce fut celui', 'que ce fût celui', 'II, 24'],
		["jusqu'à ce qu'il rendit son âme", "jusqu'à ce qu'il rendît son âme", 'II, 30'],
		['les chants raisonnent', 'les chants résonnent', 'II, 34'],
		['à lui seul, que je garde', 'à lui seul que je garde', 'II, 35'],
		['sa bouche, le miel', 'sa bouche le miel', 'II, 35'],
		['Martyre. qui présageait', 'Martyre, qui présageait', 'II, 35'],
		['Ecoutez, Seigneur, nos supplications', 'Écoutez, Seigneur, nos supplications', 'II, 43'],
		['il les conduisit enchaînés', 'il les conduisît enchaînés', 'II, 55'],
		['Seigneur que voulez-vous', 'Seigneur, que voulez-vous', 'II, 55'],
		['aux prêtres pour être punis.', 'aux prêtres pour être punis. »', 'II, 58'],
		['Marc Antoine et de', 'Marc Antonin et de', 'II, 65'],
		['le dix des Calendes de Février', 'le six des Calendes de Février', 'II, 69'],
		// Épiphanie : fascicule du temps, page
		['apportetont', 'apporteront', 'III, 6'],
		["vénus l'adorer", "venus l'adorer", 'III, 23'],
		['ofrent', 'offrent', 'III, 38'],
		["apportant l'or, de l'encens et publiant", "apportant l'or, l'encens et publiant", 'III, 41'],
		['lui à départie', 'lui a départie', 'III, 83'],
		['Soyez aimant sans', 'Soyez aimants sans', 'III, 85'],
		["d'Hérode ils sont", "d'Hérode, ils sont", 'III, 129'],
		['ne veut par le', 'ne veut pas le', 'III, 132'],
		["dit-il d'être", "dit-il, d'être", 'III, 132'],
		['femme paienne', 'femme païenne', 'III, 154'],
		['mari paien', 'mari païen', 'III, 154'],
		["l'avait intitué", "l'avait institué", 'III, 170'],
		// Du 1er au 5 janvier, temps pascal et saints d'avril (accord du 2 janvier) : fascicule, page
		['baignez-vous de votre lumière', 'baignez-nous de votre lumière', 'II, 206'],
		['Celui-ci. est Jean', 'Celui-ci est Jean', 'II, 213'],
		['Dieu le Pére', 'Dieu le Père', 'II, 207'],
		['En ce temps là', 'En ce temps-là', 'II, 233'],
		['Celui-la seul', 'Celui-là seul', 'II, 169'],
		['et que, nos yeux illuminés par la foi, rejettent', 'et que nos yeux, illuminés par la foi, rejettent', 'II, 169'],
		["plus que les fils de l'homme", "plus que les fils de l'homme.", 'II, 169'],
		['la courroie de sa chaussure,', 'la courroie de sa chaussure.', 'II, 161'],
		['avant même la conception.', 'avant même la conception ?', 'II, 202'],
		["plus clair dans l'Évangile,", "plus clair dans l'Évangile.", 'II, 203'],
		['Jacob ; La Vierge', 'Jacob ; la Vierge', 'II, 181'],
		['gloire et honneur, alléluia, alléluia.', 'gloire et honneur, alléluia.', 'II, 207'],
		['à jamais alléluia', 'à jamais, alléluia', 'II, 189'],
		['avec moi alléluia', 'avec moi, alléluia', 'II, 207'],
		['nous devions être sauvés.', 'nous devions être sauvés. »', 'II, 195'],
		['prégrinons', 'pérégrinons', 'VIII, 13'],
		["qu'il déposa aux pieds des Apôtres", "qu'il déposa aux pieds des Apôtres.", 'VIII, 35'],
		['le Saint Esprit se répand', 'le Saint-Esprit se répand', 'VIII, 51'],
		['une fois chancelante', 'une foi chancelante', 'VIII, 54'],
		['morts au péché ; nous vivions', 'morts au péché, nous vivions', 'VIII, 59'],
		['je fait paître', 'je fais paître', 'VIII, 60'],
		['à tout égards', 'à tous égards', 'VIII, 64'],
		['règnera', 'régnera', 'VIII, 89 ; saints IV, 27, 33 et 35'],
		['tu es calomniée', 'tu es calomnié', 'VIII, 102'],
		['Dieu tout puissant ; justes', 'Dieu tout-puissant ; justes', 'VIII, 113'],
		['cheveaux', 'chevaux', 'VIII, 119'],
		['le dernier. le commencement et la fin,', 'le dernier, le commencement et la fin.', 'VIII, 122'],
		['condition élevé,', 'condition élevée,', 'VIII, 133'],
		['Trés-Haute', 'Très-Haute', 'VIII, 142'],
		['ayant la connaissance du mystère', 'avant la connaissance du mystère', 'VIII, 158'],
		['Joseph, fils de Nathan', 'Joseph, fils de Mathat', 'VIII, 178'],
		['la renvoyer, Pierre fut', 'la renvoyer. Pierre fut', 'VIII, 181'],
		['Voila donc', 'Voilà donc', 'VIII, 182'],
		['Isaie', 'Isaïe', 'saints IV, 27'],
		['il possèdera', 'il possédera', 'saints IV, 29'],
		['quatre-vingt dix-sept', 'quatre-vingt-dix-sept', 'saints IV, 98'],
		['soixante dix-septième', 'soixante-dix-septième', 'saints IV, 98'],
		['la joie en Notre-Seigneur', 'la foi en Notre-Seigneur', 'saints IV, 101'],
		['la Passion de son fils', 'la Passion de son Fils', 'saints IV, 104'],
		['insupportable. » et, poussé', 'insupportable », et, poussé', 'saints IV, 106'],
		["On l'a vu quelques fois", "On l'a vue quelquefois", 'saints IV, 110'],
		["D'ou viennent", "D'où viennent", 'IX, 29'],
		['Chirst', 'Christ', 'IX, 38'],
		["Jusqu'a présent", "Jusqu'à présent", 'IX, 47'],
		['glorifie Dieu en ce monde', 'glorifie Dieu en ce nom', 'IX, 59'],
		['soumis, fléchissent le genou', 'soumis, fléchisse le genou', 'IX, 67'],
		['toute vérité, alléluia,', 'toute vérité, alléluia.', 'IX, 133'],
		['Par la se font', 'Par là se font', 'IX, 142'],
		['nous obtiendront plus tard', 'nous obtiendrons plus tard', 'IX, 174'],
		['Sauveur, mes bien aimés', 'Sauveur, mes bien-aimés', 'IX, 184'],
		['cent-vingt personnes', 'cent vingt personnes', 'IX, 188'],
		["quelqu'ami", 'quelque ami', 'X, 24'],
		["jour où l'esprit Paraclet", "jour où l'Esprit Paraclet", 'X, 26'],
		['avons entendu célébrer', 'avons entendus célébrer', 'X, 29'],
		['puisque le Christ lui-même attire.', 'puisque le Christ lui-même attire ?', 'X, 42'],
		['le Saint Esprit envoyé', 'le Saint-Esprit envoyé', 'IX, 38'],
		['avec le Père et le Saint Esprit', 'avec le Père et le Saint-Esprit', 'III, 5'],
		['Dieu tout puissant, que', 'Dieu tout-puissant, que', 'Carême, 116'],
		['pour leur donner à manger ?', 'pour leur donner à manger ? »', 'saints V, 8'],
		["sans qu'il parut aucune", "sans qu'il parût aucune", 'saints V, 50'],
		['à cause de tes paroles.', 'à cause de tes paroles. »', 'saints V, 56'],
		["Le Fils de l'Homme. est venu", "Le Fils de l'Homme est venu", 'saints V, 67'],
		['souvenez-nous de nous', 'souvenez-vous de nous', 'saints V, 71'],
		['sacrificier', 'sacrifier', 'saints V, 79'],
		['auprès du fils du Seigneur', 'auprès du fils du seigneur', 'saints V, 81'],
		['Grégoire X le porta', 'Grégoire XV le porta', 'saints V, 121'],
		['par le Saint Esprit, aux Apôtres', 'par le Saint-Esprit, aux Apôtres', 'IX, 73'],
		['éclaira le cœurs', 'éclaira les cœurs', 'X, 143-144'],
		['Voila pourquoi nous aussi', 'Voilà pourquoi nous aussi', 'X, 170'],
		['Il nous ont amené', 'Ils nous ont amené', 'X, 176'],
		['Aussi, mes bien aimés', 'Aussi, mes bien-aimés', 'X, 155'],
		["quelqu'autre vice de ce", 'quelque autre vice de ce', 'X, 155'],
		['pourra-t-il demeurer ?', 'pourra-t-il demeurer ? »', 'X, 197'],
		['au milieu du pays.', 'au milieu du pays. »', 'X, 67'],
		['Pénètre nos sentiments', 'Pénètre nos sentiments.', 'Psautier, 74'],
		['Rédemteur', 'Rédempteur', 'XI, 13'],
		['témoinages', 'témoignages', 'XI, 31'],
		['precrivit', 'prescrivit', 'XI, 32'],
		['Amalac', 'Amalec', 'XI, 132'],
		['le Seigneur regarde le cœur.', 'le Seigneur regarde le cœur. »', 'XI, 144'],
		['Calendes de Décembre Au même', 'Calendes de Décembre. Au même', 'saints VI, 59'],
		['et de prières, Dès sa', 'et de prières. Dès sa', 'saints VI, 67'],
		['Naziance', 'Nazianze', 'saints VI, 76'],
		['façon toute extraordinaire.\n', 'façon toute extraordinaire\n', 'saints VI, 86'],
		['Le divin Beniti', 'Le divin Béniti', 'saints VI, 88'],
		["encore qu'il eut", "encore qu'il eût", 'saints VI, 92'],
		["l'une d'elle ", "l'une d'elles ", 'saints VI, 93'],
		['et le recherche', 'et la recherche', 'saints VI, 102'],
		["qu'il a annoncé. Notre-Seigneur", "qu'il a annoncé, Notre-Seigneur", 'saints VI, 105'],
		['obscureté', 'obscurité', 'saints VI, 112'],
		['fut appelé Israel', 'fut appelé Israël', 'saints VI, 114'],
		["mieux que tu ne l'as été.", "mieux que tu ne l'as été. »", 'saints VI, 125']
	];
	/** Le français seul : les clés sont le latin (« Cain », « Heber », « non despérent »). */
	const montre = Object.values(heures)
		.flatMap((h) => [
			...Object.values(h.lignes),
			...Object.values(h.apres).flatMap((x) => Object.values(x)),
			...h.strophes.map((x) => x.at(-1))
		])
		.join('\n');
	const imprime = pieces.map((p) => p.fr).join('\n');
	it.each(COQUILLES)('« %s » → « %s » (p. %s)', (a, b) => {
		expect(montre).toContain(b);
		expect(imprime).toContain(a.replace('Claire', 'N.'));
		if (!b.startsWith(a)) expect(montre).not.toContain(a);
	});

	it('elles seules : hors des noms de saints et de l’alléluia omis depuis la Septuagésime, rien d’autre n’est changé à l’écran', () => {
		const changees = pieces.filter((p) =>
			p.a_l_ecran?.some(([a]) => COQUILLES.some(([c]) => a.includes(c.replace(/.*(?=votre Martyre)/, ''))))
		);
		expect(changees).toHaveLength(228);
		const sansAlleluia = (p: (typeof pieces)[number]) =>
			!/allel/i.test(p.la) && p.a_l_ecran!.every(([a, b]) => a.replace(', alléluia', '') === b && a !== b);
		const reste = pieces.filter((x) => !changees.includes(x) && x.a_l_ecran);
		for (const p of reste.filter((x) => !sansAlleluia(x))) expect(p.fr).toMatch(/N\.|\(/);
		expect(reste.filter(sansAlleluia)).toHaveLength(14);
	});

	it('« roi de gloire », au Te Deum, reste sans signe final : celui qui est tombé n’est pas certain', () => {
		expect(pieces.find((p) => p.la.startsWith('Tu Rex glóriæ'))?.a_l_ecran).toBeUndefined();
	});

	it('II des saints, 57, « ce qui arrive en Paul » : laissé tel quel, peut être un présent voulu', () =>
		expect(montre).toContain('ce qui arrive en Paul'));

	it('IV, 167, « véritable bonheur » pour *veri honóris* : laissé tel quel, peut être une traduction libre', () =>
		expect(montre).toContain('véritable bonheur'));

	it('quarante endroits du latin suivent le bréviaire imprimé (engine/office/corrections_latin.json), et leur français est en regard', () => {
		const { corrections } = lire<{ corrections: { do: string; livre: string }[] }>('../../engine/office/corrections_latin.json');
		const places = [
			'01-18',
			'01-24',
			'01-29',
			'01-31',
			'02-07',
			'04-14',
			'05-13',
			'05-14',
			'05-23',
			'05-27',
			'05-28',
			'05-29',
			'05-30',
			'06-01',
			'06-02',
			'06-03',
			'06-06',
			'06-08',
			'06-09',
			'06-10',
			'06-18',
			'06-19',
			'06-24'
		]
			.flatMap((d) => couples(d, 'Matines'))
			.concat(couples('05-19', 'Vêpres'));
		const mots = corrections.filter((c) => !c.do.startsWith('S. '));
		expect(mots).toHaveLength(40);
		for (const c of mots) {
			// une correction peut porter sur plusieurs lignes, rendues à part : seules comptent celles qui changent
			const [avant, apres] = [c.do.split('\n'), c.livre.split('\n')];
			for (const l of apres.filter((x) => !avant.includes(x))) expect(places.filter(([la, fr]) => la.includes(l) && fr)).toHaveLength(1);
			for (const l of avant.filter((x) => !apres.includes(x))) expect(places.some(([la]) => la.includes(l))).toBe(false);
		}
	});

	it('sainte Sabine reste martyre, comme en latin', () => expect(montre).toContain('bienheureuse Sabine votre Martyre'));
});

describe('toute l’année 2026-2027', () => {
	const NOMS = ['matines', 'laudes', 'prime', 'tierce', 'sexte', 'none', 'vêpres', 'complies'];
	const ecarts: string[] = [];
	const perdus: string[] = [];
	let ensemble = 0;
	let separes = 0;
	beforeAll(() => {
		const su = new Map<string, Set<string>>();
		for (const p of pieces) {
			const fr = (p.a_l_ecran ?? []).reduce((t, [a, b]) => t.replace(a, b), p.fr);
			su.set(p.la, (su.get(p.la) ?? new Set()).add(fr));
			for (const [k, la] of p.la.split('\n\n').entries()) {
				const f = p.la.split('\n\n').length === fr.split('\n\n').length ? fr.split('\n\n')[k] : fr;
				su.set(la, (su.get(la) ?? new Set()).add(f));
			}
		}
		for (const f of jours) {
			const j = lire<FichierJour>(`breviaire/2026-2027/${f}`);
			NOMS.forEach((nom, i) => {
				const corps = j.heures[i].map((r) => paragraphe(communs, j, r)).join('\n\n');
				const ls = corps.split('\n');
				const t = traduits(ls, heures[nom]);
				// paragraphe par paragraphe, comme test_hugueny.py : la ligne d'avant ne déborde pas d'une pièce à l'autre
				for (const r of j.heures[i]) separes += traduits(paragraphe(communs, j, r).split('\n'), heures[nom]).size;
				for (const p of t.values()) {
					ensemble++;
					if (!su.get(ls.slice(p.de, p.a).join('\n'))?.has(p.fr)) ecarts.push(`${f} ${nom} : ${ls[p.de]}`);
				}
			});
		}
		const mots = (x: string) => x.match(/[\p{L}\p{M}]+/gu) ?? [];
		for (const f of ['04-08', '05-04', '07-29', '01-11', '03-28', '11-02', '12-25']) {
			const j = jour(f);
			NOMS.forEach((nom, i) => {
				const corps = j.heures[i].map((r) => paragraphe(communs, j, r)).join('\n\n');
				const la = rendreEnFrancais(corps, fillion, heures[nom])
					.replace(/<div class="fr(-bloc)?" lang="fr">.*?<\/div>/gs, ' ')
					.replace(/<[^>]+>/g, ' ');
				if (mots(la).join(' ') !== mots(corps.replace(/\[\/?r\]/g, ' ')).join(' ')) perdus.push(`${f} ${nom}`);
			});
		}
	}, 120_000);

	it('chaque français est celui de la ligne ou de la strophe latine en face', () => {
		expect(ecarts).toEqual([]);
		expect(ensemble).toBe(separes);
		expect(ensemble).toBeGreaterThan(150_000);
	});
	it('le latin reste entier et dans l’ordre', () => expect(perdus).toEqual([]));
});
