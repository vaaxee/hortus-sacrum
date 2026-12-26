/**
 * Rappels, côté service worker : quand le navigateur change ou retire l'abonnement (`pushsubscriptionchange`), en prendre
 * un neuf et le confier au serveur, app fermée. Si cela échoue, l'app le refait à sa prochaine ouverture (rappels.ts).
 */
import { SUPABASE_URL, VAPID_PUBLIC } from './config.ts';

/** Une valeur de la table `meta` de l'app, lue sans Dexie. Ne crée jamais la base si elle n'existe pas. */
function lireMeta(cles: string[]): Promise<Record<string, unknown>> {
	return new Promise((ok, non) => {
		const o = indexedDB.open('hebdomada');
		o.onupgradeneeded = () => o.transaction?.abort();
		o.onerror = () => non(o.error);
		o.onsuccess = () => {
			const base = o.result;
			const out: Record<string, unknown> = {};
			const t = base.transaction('meta');
			for (const c of cles) {
				const r = t.objectStore('meta').get(c);
				r.onsuccess = () => (out[c] = r.result?.valeur);
			}
			t.oncomplete = () => (base.close(), ok(out));
			t.onerror = () => (base.close(), non(t.error));
		};
	});
}

const cle = () => {
	const s = atob((VAPID_PUBLIC + '='.repeat((4 - (VAPID_PUBLIC.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'));
	return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

export interface ChangementAbonnement {
	oldSubscription?: PushSubscription | null;
	newSubscription?: PushSubscription | null;
}

export async function reabonner(reg: ServiceWorkerRegistration, e: ChangementAbonnement, lire = lireMeta): Promise<boolean> {
	const m = await lire(['appareil', 'rappels', 'rappels-etat']);
	if (!m.appareil || !(m.rappels as { actif?: boolean } | undefined)?.actif) return false;
	const abo =
		e.newSubscription ??
		(await reg.pushManager.getSubscription()) ??
		(await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cle() }));
	const ancien = e.oldSubscription?.endpoint ?? (m['rappels-etat'] as { endpoint?: string } | undefined)?.endpoint;
	const rep = await fetch(`${SUPABASE_URL}/functions/v1/rappels-appareil`, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({
			action: 'abonner',
			appareil: m.appareil,
			abonnement: abo.toJSON(),
			...(ancien && ancien !== abo.endpoint ? { ancien } : {})
		})
	});
	return rep.ok;
}
