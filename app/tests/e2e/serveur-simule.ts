// Le serveur simulé des essais du compte : comptes et documents gardés en mémoire, aucune requête ne part vers Supabase,
// aucun courriel n'est envoyé. Commun à compte.spec.ts et à premiere-ouverture.spec.ts.
import type { BrowserContext, Route } from '@playwright/test';

interface Doc {
	collection: string;
	id: string;
	contenu: Record<string, unknown>;
	modifie_le: string;
	efface: boolean;
	maj_serveur: string;
}
/** Un serveur pour tout un essai : comptes et documents survivent à un appareil neuf. */
export class Serveur {
	comptes = new Map<string, { id: string; mdp?: string }>();
	docs = new Map<string, Doc>();
	demandes: string[] = [];
	confirmer = false;
	private n = 0;

	private session(email: string) {
		const { id } = this.comptes.get(email)!;
		const expires_at = Math.floor(Date.now() / 1000) + 3600;
		return {
			access_token: `t.${id}.s`,
			refresh_token: 'r',
			token_type: 'bearer',
			expires_in: 3600,
			expires_at,
			user: { id, email, aud: 'authenticated' }
		};
	}
	private async repondre(route: Route) {
		const req = route.request();
		const url = new URL(req.url());
		const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
		const dire = (json: unknown, status = 200) => route.fulfill({ status, headers: cors, json });
		const refuser = (code: string, status = 400) => dire({ code, error_code: code, msg: code }, status);
		if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cors });
		const chemin = url.pathname.replace('/auth/v1', '');
		const corps = (req.postData() ? req.postDataJSON() : {}) as Record<string, string> & Doc[];
		if (url.pathname.startsWith('/rest/v1/documents')) {
			const uid = (req.headers().authorization ?? '').split('.')[1];
			// « .eq() » : seules ces lignes
			const voulu = (d: Doc) =>
				(['collection', 'id', 'maj_serveur'] as const).every((c) => {
					const v = url.searchParams.get(c);
					return !v?.startsWith('eq.') || v === `eq.${d[c]}`;
				});
			if (req.method() === 'GET') {
				if (!url.searchParams.get('maj_serveur'))
					return dire([...this.docs].filter(([k, d]) => k.startsWith(`${uid}/`) && voulu(d)).map(([, d]) => d));
				const depuis = Date.parse(url.searchParams.get('maj_serveur')!.replace('gte.', ''));
				const de = Number(url.searchParams.get('offset') ?? 0);
				const tous = [...this.docs].filter(([k, d]) => k.startsWith(`${uid}/`) && Date.parse(d.maj_serveur) >= depuis).map(([, d]) => d);
				return dire(tous.sort((a, b) => a.maj_serveur.localeCompare(b.maj_serveur)).slice(de, de + 500));
			}
			if (req.method() === 'DELETE') {
				for (const [k, d] of [...this.docs]) if (k.startsWith(`${uid}/`) && voulu(d)) this.docs.delete(k);
				return route.fulfill({ status: 204, headers: cors });
			}
			for (const d of corps)
				this.docs.set(`${uid}/${d.collection}:${d.id}`, { ...d, maj_serveur: new Date(Date.now() + this.n++).toISOString() });
			return dire(corps, 201);
		}
		this.demandes.push(chemin);
		if (chemin === '/signup') {
			if (this.comptes.has(corps.email)) return refuser('user_already_exists', 422);
			this.comptes.set(corps.email, { id: `u${this.comptes.size + 1}`, mdp: corps.password });
			return dire(this.confirmer ? { id: 'u', email: corps.email, identities: [{}] } : this.session(corps.email));
		}
		if (chemin === '/token') {
			const c = this.comptes.get(corps.email);
			return c?.mdp && c.mdp === corps.password ? dire(this.session(corps.email)) : refuser('invalid_credentials');
		}
		if (chemin === '/recover') return dire({});
		if (chemin === '/otp') return this.comptes.has(corps.email) ? dire({}) : refuser('otp_disabled', 422);
		if (chemin === '/verify') return corps.token === '12345678' ? dire(this.session(corps.email)) : refuser('otp_expired', 403);
		if (chemin === '/user') {
			const [email, c] = [...this.comptes].find(([, x]) => (req.headers().authorization ?? '').includes(`.${x.id}.`))!;
			if (req.method() === 'PUT') c.mdp = corps.password;
			return dire({ id: c.id, email });
		}
		return route.fulfill({ status: 204, headers: cors });
	}
	async brancher(contexte: BrowserContext) {
		await contexte.route(/supabase\.co\//, (r) => this.repondre(r));
	}
}
