import { readdirSync, readFileSync, statSync } from 'node:fs';
import { get } from 'svelte/store';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Indulgences } from './indulgences.ts';
import { basculerLangue, depliees, LATIN_DABORD, LATIN_SEUL, plier, plierMorceaux, premiereLangue, rendrePriere } from './langues.ts';
import { langueDuLatin, latinSeul, rendre } from './markup.ts';
import { TEXTES } from './programme/donnees-de-test.ts';

const fiches = (JSON.parse(readFileSync('../data/prieres/indulgences.json', 'utf8')) as Indulgences).fiches;
const nu = (html: string) =>
	html
		.replace(/<button[\s\S]*?<\/button>/g, ' ')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
/** Ce qui reste à l'écran quand rien n'est déplié. */
const visible = (html: string) => html.replace(/<div class="autre-langue"[^>]* hidden>[\s\S]*?<\/div>/g, '');

describe('une seule langue à l’écran', () => {
	const rendus = new Map<string, ReturnType<typeof rendrePriere>>();
	beforeAll(() => {
		for (const t of TEXTES.values()) rendus.set(t.id, rendrePriere(t, t.corps, fiches[t.id]));
	});

	it('plier ne perd ni ne change un seul mot', () => {
		for (const t of TEXTES.values()) {
			const html = langueDuLatin(rendre(t.corps));
			for (const l of ['fr', 'la'] as const) {
				expect(nu(plier(html, t.id, l)), t.id).toBe(nu(html));
				const m = plierMorceaux([html], t.id, l);
				expect(nu(m.map((x) => ('html' in x ? x.html : x.dedans.map((d) => d.html).join(' '))).join(' ')), t.id).toBe(nu(html));
			}
		}
	}, 30_000);

	it('le français d’abord : aucun latin à part n’est visible, et un bouton le déplie', () => {
		for (const t of TEXTES.values()) {
			if (!t.latin?.trim()) continue;
			const r = rendus.get(t.id)!;
			const premiere = premiereLangue(t.id, fiches[t.id]);
			expect(r.nom, t.id).toBe(premiere === 'la' ? 'Français' : 'Latin');
			expect(r.html, t.id).toContain(`lang="${premiere === 'la' ? 'fr' : 'la'}" hidden>`);
		}
	});

	it('les listes données par l’utilisateur (31 déc. 2026) : un latin nouveau à l’écran demande une décision', () => {
		const ids = [...TEXTES.keys()].sort();
		const seul = ids.filter((id) => {
			if (premiereLangue(id, fiches[id]) === 'la') return false;
			return visible(rendus.get(id)!.html)
				.split('\n')
				.some((b) => b.startsWith('<p') && latinSeul(nu(b)));
		});
		const plies = ids.filter((id) => premiereLangue(id, fiches[id]) === 'fr' && /lang="la" hidden/.test(rendus.get(id)!.html));
		expect(ids.filter((id) => premiereLangue(id, fiches[id]) === 'la')).toMatchSnapshot('latin d’abord');
		expect(plies).toMatchSnapshot('français d’abord, latin sous le bouton');
		expect(seul).toMatchSnapshot('latin sans français : il reste visible');
	});

	it('les listes ne nomment que des prières livrées', () => {
		for (const id of [...LATIN_DABORD, ...LATIN_SEUL]) if (!id.startsWith('lecture:')) expect(TEXTES.has(id), id).toBe(true);
	});

	it('l’exemple de l’utilisateur : la prière pour les agonisants', () => {
		const r = rendus.get('jardin:priere-pour-les-agonisants')!.html;
		expect(nu(visible(r))).not.toContain('clementissime');
		expect(nu(r)).toContain('O clementissime Jesu');
	});
});

it('le choix se garde prière par prière', () => {
	expect(basculerLangue('a')).toBe(true);
	expect(basculerLangue('b')).toBe(true);
	expect(basculerLangue('a')).toBe(false);
	expect([...get(depliees)]).toEqual(['b']);
	basculerLangue('b');
});

/** Du latin que l'app ne met pas en regard d'un français : un mot cité, un éditeur, l'incipit de l'Introït, l'oraison sans traduction. */
const SANS_BOUTON = [
	'src/lib/Editeur.svelte : latin sans bouton',
	// une citation, dans une note de l'app, sans français à plier
	'src/lib/NoteDesIntentions.svelte : latin sans bouton',
	'src/lib/SaintDuJour.svelte : lecture non pliée',
	'src/lib/VosReponses.svelte : latin sans bouton',
	'src/routes/imprimer/jour/+page.svelte : latin sans bouton',
	'src/routes/saint/+page.svelte : lecture non pliée'
];

it('aucune page ne montre un texte de lecture ou un champ « latin » sans passer par le bouton', () => {
	const fautes: string[] = [];
	const voir = (d: string) => {
		for (const n of readdirSync(d)) {
			const p = `${d}/${n}`;
			if (statSync(p).isDirectory()) voir(p);
			else if (p.endsWith('.svelte')) {
				const s = readFileSync(p, 'utf8');
				if (/Masquer le latin|Latin seul/.test(s)) fautes.push(`${p} : autre bouton`);
				if (/lang="la"/.test(s) && !/BoutonLangue|depliees/.test(s)) fautes.push(`${p} : latin sans bouton`);
				if (/rendreLecture\(/.test(s)) fautes.push(`${p} : lecture non pliée`);
			}
		}
	};
	voir('src');
	expect(fautes.sort()).toEqual(SANS_BOUTON);
});
