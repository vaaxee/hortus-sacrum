import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Le livre imprime le latin et le français sur deux colonnes ; la lecture automatique les avait parfois mêlés ligne à ligne.
 * Dans un alinéa, la langue ne doit pas changer sans cesse. Repérage par les mots et les finales qui n'existent que d'un côté.
 */
const RECUEILS = new URL('../../../data/recueils/gueranger/', import.meta.url);
type Entree = { cle: string; titre: string; corps: string; source?: unknown };
const lectures = readdirSync(RECUEILS)
	.filter((f) => /^v\d\d\.json$/.test(f))
	.sort()
	.flatMap((f) =>
		(JSON.parse(readFileSync(new URL(f, RECUEILS), 'utf-8')) as { entrees: Entree[] }).entrees.map((e) => ({ ...e, tome: f.slice(1, 3) }))
	);
const corps = (tome: string, cle: string) => lectures.find((e) => e.tome === tome && e.cle === cle)?.corps ?? '';

const LATIN =
	/^[a-zæœ]*(?:[^oa]um|ibus|orum|arum|æ|[^i]am|[a-z]{2}em|[a-z]{2}(?:atur|itur|etur|erunt|erit|isti|unt))$|^(?:quod|quia|quam|sicut|enim|autem|nobis|vobis|sunt|omnes|omnia|domine|domini|domino|dominus|deus|deum|dei|sancti|sancto|hoc|hæc|illi|nunc|sed|atque|ipse|ejus|cujus|cum|ut|ex|ab|jam|nec|quem|cui|eis)$/i;
const FRANCAIS =
	/[éèêçàùâîô]|^(?:[ldjnsc]|qu|jusqu|lorsqu)['’]$|^(?:les|des|une|dans|pour|vous|nous|votre|notre|leur|leurs|aux|avec|mais|cette|ces|du|au|le|lui|elle|ils|dieu|seigneur|saint|sainte|ses|tout|tous|toute|comme|sans|ont|afin|je|par)$/i;
const NEUTRE = /^(?:album|maximum|minimum|parfum|adam|abraham|abram|jerusalem|bethle?h?e?m|[ée]t[ée])$/i;
const nu = (m: string) => m.normalize('NFD').replace(/\p{M}/gu, '');

/** plus grand nombre de changements de langue rapprochés (moins de 60 signes) dans une fenêtre de 300 signes */
function bascules(alinea: string): number {
	const lieux: number[] = [];
	let avant: { i: number; l: string } | undefined;
	for (const m of alinea.matchAll(/\p{L}+['’]?/gu)) {
		if (NEUTRE.test(nu(m[0]))) continue;
		const l = LATIN.test(nu(m[0])) ? 'L' : FRANCAIS.test(m[0]) ? 'F' : '';
		if (!l) continue;
		if (avant && avant.l !== l && m.index - avant.i < 60) lieux.push(m.index);
		avant = { i: m.index, l };
	}
	let max = 0;
	for (let i = 0, j = 0; j < lieux.length; j++) {
		while (lieux[j] - lieux[i] > 300) i++;
		max = Math.max(max, j - i + 1);
	}
	return max;
}

describe('L’Année liturgique : latin et français ne sont plus mêlés ligne à ligne', () => {
	it('le repérage voit l’ancien défaut (saint Alban, t. XII, p. 641)', () => {
		expect(
			bascules('temps où les édits des I A lbanus, cum impeempereurs Dioclétien et | *» ratorum Diocletiani et Maximiani mandata adversus')
		).toBeGreaterThanOrEqual(3);
		expect(bascules('ALBANUS, cum imperatorum Diocletiani et Maximiani mandata adversus Christianos sævirent')).toBe(0);
	});
	it('seuls restent les alinéas français qui citent du latin', () => {
		const restes = lectures
			.filter((e) => !e.source) // les transcriptions propres ne viennent pas de la lecture par colonnes
			.flatMap((e) => e.corps.split('\n\n').map((p) => ({ e, p, n: bascules(p) })))
			.filter(({ n }) => n >= 4)
			.map(({ e, p }) => `${e.tome} ${p.slice(0, 40)}`);
		expect(restes).toEqual([
			// leçons latines d'une seule langue, où la lecture automatique a mis des accents français
			'08 QUONiAM Justinus in prima sua Apologia p',
			'08 STANISLAl-S PolonUS, apud Cracoviam nobi',
			'08 ERAT tum Poloniae rex Boleslaus, quem gr',
			'08 PUDENTIANA virgO, Pudentis romani filia,',
			// alinéas français qui citent du latin, comme dans le livre
			"11 Faisons suivre de deux Oraisons de l'Egl",
			'11 POUR comprendre la série des formules qu',
			'14 Tu vaincras par ce signe. Les siècles où',
			"15 Longtemps l'Eglise mère fut presque seul",
			'15 Au moyen âge, pendant le trajet vers la ',
			"15 « On parle beaucoup aujourd'hui de raiso"
		]);
	});
	it('passages rétablis d’après l’image', () => {
		// t. XI, p. 618-619 : la Préface du dernier dimanche, latin puis français
		expect(corps('11', 'T:Pent24-0')).toContain(
			"C'EST une chose vraiment digne et juste, Dieu tout-puissant, de vous glorifier, de chanter vos louanges"
		);
		// t. XII, p. 641-643
		expect(corps('12', 'D:06-22')).toContain('CUM igitur ad verticem vicini montis Albanus pervenisset, carnifex');
		// t. XIII, p. 480 ; t. XIV, p. 149 : deux oraisons aux colonnes mêlées
		expect(corps('13', 'D:08-13')).toContain(
			'DA, quæsumus omnipotens Deus : ut beatorum Martyrum tuorum Hippolyti et Cassiani veneranda solemnitas'
		);
		expect(corps('14', 'D:08-30')).toContain(
			'MAJESTATEM tuam, Domine, supplices exoramus : ut, sicut nos jugiter Sanctorum tuorum commemoratione'
		);
		// t. VIII, p. 490-491
		expect(corps('08', 'D:05-02')).toContain("Il fut fait diacre par l'évêque de cette ville, nommé Alexandre, auquel il devait succéder.");
	});
});
