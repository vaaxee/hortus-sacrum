import { describe, expect, it } from 'vitest';
import { PERLES, empreinte, perles } from './avancee.ts';

describe('les perles du médaillon', () => {
	it('aucune sans prière dite, ni sans journée', () => {
		expect(perles({ faits: 0, total: 12 })).toBe(0);
		expect(perles({ faits: 0, total: 0 })).toBe(0);
	});
	it('la première dès la première prière, la dernière seulement quand tout est dit, jamais moins en avançant', () => {
		for (let total = 1; total <= 60; total++) {
			let avant = 0;
			for (let faits = 1; faits <= total; faits++) {
				const n = perles({ faits, total });
				expect(n).toBeGreaterThanOrEqual(Math.max(1, avant));
				expect(n === PERLES).toBe(faits === total);
				avant = n;
			}
		}
	});
});

it('l’empreinte ne dépend pas de l’ordre, et compte chaque récitation', () => {
	const c = (elementId: string) => ({ elementId });
	expect(empreinte([c('a'), c('b')], [{ pratiqueId: 'a' }])).toBe(empreinte([c('b'), c('a')], [{ pratiqueId: 'a' }]));
	expect(empreinte([c('a'), c('a')], [])).not.toBe(empreinte([c('a')], []));
	expect(empreinte([c('a')], [])).not.toBe(empreinte([], [{ pratiqueId: 'a' }]));
});
