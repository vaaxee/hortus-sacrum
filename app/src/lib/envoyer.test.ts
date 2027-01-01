import { describe, expect, it, vi } from 'vitest';
import { envoiDe, envoyer } from './envoyer.ts';

const SITE = 'https://exemple.test';
const livree = { id: 'livret:a/b', origine: 'livret' as const, titre: 'Titre changé', original: JSON.stringify({ titre: 'Titre livré' }) };

describe('envoyer une prière', () => {
	it('le lien ne porte que l’identifiant et le titre livrés', () => {
		expect(envoiDe(livree, SITE)).toEqual({ title: 'Titre livré', url: `${SITE}/prieres/livret%3Aa%2Fb` });
		expect(envoiDe({ ...livree, original: undefined, titre: 'Ave' }, SITE)?.title).toBe('Ave');
	});
	it('un ajout personnel ne s’envoie pas', () => {
		expect(envoiDe({ ...livree, origine: 'personnel' }, SITE)).toBeNull();
	});
	it('partage du téléphone, sinon copie, sinon le lien à l’écran', async () => {
		const e = envoiDe(livree, SITE)!;
		const writeText = vi.fn(async () => {});
		const rejette = (name: string) => async () => {
			throw Object.assign(new Error(name), { name });
		};
		const share = vi.fn(async () => {});
		expect(await envoyer(e, { share, clipboard: { writeText } })).toBe('partage');
		expect(share).toHaveBeenCalledWith(e);
		expect(await envoyer(e, { share: rejette('AbortError'), clipboard: { writeText } })).toBe('annule');
		expect(writeText).not.toHaveBeenCalled();
		expect(await envoyer(e, { share: rejette('NotAllowedError'), clipboard: { writeText } })).toBe('copie');
		expect(writeText).toHaveBeenCalledWith(e.url);
		expect(await envoyer(e, { clipboard: { writeText: rejette('NotAllowedError') } })).toBe('echec');
		expect(await envoyer(e, {})).toBe('echec');
	});
});
