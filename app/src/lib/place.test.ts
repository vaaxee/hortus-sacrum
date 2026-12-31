import { expect, it } from 'vitest';
import { estPleine } from './place.ts';

it('reconnaît une mémoire pleine, même enveloppée', () => {
	const pleine = Object.assign(new Error('x'), { name: 'QuotaExceededError' });
	expect(estPleine(pleine)).toBe(true);
	expect(estPleine(Object.assign(new Error('y'), { name: 'AbortError', inner: pleine }))).toBe(true);
	for (const e of [new Error('z'), undefined, null, 'QuotaExceededError']) expect(estPleine(e)).toBe(false);
});
