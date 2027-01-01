import { beforeEach, describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({
	signUp: vi.fn(),
	signInWithPassword: vi.fn(),
	signInWithOtp: vi.fn(),
	resetPasswordForEmail: vi.fn(),
	resend: vi.fn(),
	verifyOtp: vi.fn(),
	updateUser: vi.fn(),
	signOut: vi.fn()
}));
vi.mock('./sync.ts', () => ({ supabase: () => ({ auth }) }));
const C = await import('./compte.ts');

const erreur = (code: string, status = 400) => ({ error: { code, status, message: code, name: 'AuthApiError' }, data: {} });
const bien = { data: {}, error: null };
const email = 'essai@exemple.invalid';

beforeEach(() => {
	vi.stubGlobal('location', { origin: 'https://app.invalid' });
	vi.spyOn(console, 'error').mockImplementation(() => undefined);
	C.courrielPret.set(true);
	for (const f of Object.values(auth)) f.mockReset().mockResolvedValue(bien);
});

describe('sans envoi de courriel', () => {
	it('aucun message ne renvoie vers un code qui n’arriverait pas', () => {
		C.courrielPret.set(false);
		for (const code of [
			'invalid_credentials',
			'user_already_exists',
			'email_exists',
			'reauthentication_needed',
			'current_password_required'
		])
			expect(C.enClair({ code, status: 400, message: '', name: 'AuthApiError' })).not.toMatch(/oublié|courriel|code/);
	});
	it('secours.json décide ; absent ou illisible, c’est non', async () => {
		for (const [r, attendu] of [
			[{ ok: true, json: async () => ({ courriel: true }) }, true],
			[{ ok: false }, false],
			[{ ok: true, json: async () => ({ courriel: false }) }, false]
		] as const) {
			vi.stubGlobal('fetch', async () => r);
			await C.lireSecours();
			let v;
			C.courrielPret.subscribe((x) => (v = x))();
			expect(v).toBe(attendu);
		}
	});
});

describe('créer un compte', () => {
	it('le projet ouvre la session aussitôt', async () => {
		auth.signUp.mockResolvedValue({ data: { session: {}, user: {} }, error: null });
		expect(await C.creerCompte(` ${email} `, 'jardin-clos')).toEqual({ ok: true });
		expect(auth.signUp.mock.calls[0][0]).toMatchObject({ email, password: 'jardin-clos' });
	});
	it('le projet demande de confirmer l’adresse : un code est attendu', async () => {
		auth.signUp.mockResolvedValue({ data: { session: null, user: { identities: [{}] } }, error: null });
		expect(await C.creerCompte(email, 'jardin-clos')).toEqual({ ok: true, code: 'inscription' });
	});
	it('adresse déjà prise, que Supabase le dise ou le taise', async () => {
		auth.signUp.mockResolvedValue({ data: { session: null, user: { identities: [] } }, error: null });
		const muet = await C.creerCompte(email, 'jardin-clos');
		auth.signUp.mockResolvedValue(erreur('user_already_exists', 422));
		expect(await C.creerCompte(email, 'jardin-clos')).toEqual(muet);
		expect(muet).toMatchObject({ ok: false, message: expect.stringContaining('existe déjà') });
	});
});

describe('se connecter', () => {
	it('compte ouvert par code, sans mot de passe : le message dit comment en choisir un', async () => {
		auth.signInWithPassword.mockResolvedValue(erreur('invalid_credentials'));
		expect(await C.seConnecter(email, 'x')).toMatchObject({ ok: false, message: expect.stringContaining('Mot de passe oublié') });
	});
	it('adresse à confirmer : le code repart', async () => {
		auth.signInWithPassword.mockResolvedValue(erreur('email_not_confirmed'));
		expect(await C.seConnecter(email, 'x')).toEqual({ ok: true, code: 'inscription' });
		expect(auth.resend).toHaveBeenCalledOnce();
	});
	it('par code : une adresse inconnue n’ouvre pas de compte', async () => {
		await C.demanderCode('connexion', email);
		expect(auth.signInWithOtp.mock.calls[0][0].options.shouldCreateUser).toBe(false);
	});
});

it('mot de passe oublié : code, session, nouveau mot de passe, autres sessions fermées', async () => {
	expect(await C.demanderCode('oubli', email)).toEqual({ ok: true, code: 'oubli' });
	await C.verifierCode('oubli', email, '1234 5678');
	expect(auth.verifyOtp).toHaveBeenCalledWith({ email, token: '12345678', type: 'recovery' });
	expect(await C.changerMotDePasse('nouveau-jardin')).toEqual({ ok: true });
	expect(auth.signOut).toHaveBeenCalledWith({ scope: 'others' });
});

it('erreurs en français, sans le message anglais du serveur', () => {
	const dire = (x: object) => C.enClair({ message: 'Failed', name: 'AuthApiError', status: 400, code: undefined, ...x } as never);
	expect(dire({ name: 'AuthRetryableFetchError', status: 0 })).toContain('réseau');
	expect(dire({ status: 429 })).toContain('Attendez');
	expect(dire({ code: 'inconnu', status: 500 })).toBe('Quelque chose n’a pas marché. Recommencez dans un moment.');
	expect(C.motDePasseFaux('1234567')).toContain('8');
	expect(C.motDePasseFaux('12345678')).toBeNull();
	expect(C.adresseFausse('essai@')).not.toBeNull();
});
