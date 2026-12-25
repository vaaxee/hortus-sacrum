import { describe, expect, it } from 'vitest';
import { bande, sensDe } from './deploiement.ts';

describe('la page qui se déploie', () => {
	it('ne joue qu’entre la liste du jour et une prière', () => {
		expect(sensDe('/', '/pratique/[id]')).toBe('aller');
		expect(sensDe('/pratique/[id]', '/')).toBe('retour');
		expect(sensDe('/', '/lecture')).toBeNull();
		expect(sensDe('/', '/')).toBeNull();
		expect(sensDe(undefined, '/pratique/[id]')).toBeNull();
	});
	it('mesure la bande de la ligne, bornée à l’écran', () => {
		expect(bande({ top: 300, bottom: 360 }, 800)).toEqual({ haut: 300, bas: 440 });
		expect(bande({ top: -20, bottom: 40 }, 800)).toEqual({ haut: 0, bas: 760 });
		expect(bande({ top: 780, bottom: 840 }, 800)).toEqual({ haut: 780, bas: 0 });
		expect(bande({ top: 900, bottom: 960 }, 800)).toBeNull();
	});
});
