/// <reference types="@sveltejs/kit" />
/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />
/**
 * Hors ligne : l'app, ses fichiers et les données (calendrier, livret) sont gardés sur l'appareil.
 * Les données de l'utilisateur sont déjà en local (IndexedDB) ; le serveur ne sert qu'à synchroniser.
 */
import { version } from '$app/env';
import { assets, immutable } from '$app/manifest';
import { reabonner, type ChangementAbonnement } from './lib/rappels-sw.ts';

const sw = self as unknown as ServiceWorkerGlobalScope;
const CACHE = `hortus-${version}`;
// Données lues à la demande (recueils, jours du Bréviaire) : un cache à part, gardé d'une version à
// l'autre. Sans lui, chaque mise à jour de l'app effaçait ce qui avait été lu, et l'appareil sans réseau (sans
// carte SIM, hors wifi) ne retrouvait plus ses méditations.
const DONNEES = 'hortus-donnees';
// La page unique de l'app (adapter-static, fallback index.html, servie à « / ») : toute navigation la reçoit, depuis le cache.
const PAGE = '/';
// les données d'essai et les modèles d'OCR (téléchargés à la demande) ne sont pas préchargés
// chemins relatifs à la racine du site (base vide)
// les recueils de méditations et de lectures (~20 Mo) et les jours du Bréviaire romain (et son français) ne sont pas préchargés : chaque
// fichier est gardé dès sa première lecture (la page Office précharge la semaine qui vient)
// De l'Écriture (~9,5 Mo), les Évangiles et les psaumes, dont la journée se sert, s'installent avec l'app ; les autres livres
// sont pris d'avance, ensuite.
const ECRITURE_INSTALLEE = /^\/data\/ecriture\/(mt|mc|lc|jn|ps|source)\.json$/;
const A_GARDER = [PAGE, ...[...immutable, ...assets].map((f) => '/' + String(f.path).replace(/^\//, ''))].filter(
	(f) =>
		!f.includes('/essai/') &&
		!f.startsWith('/data/recueils/') &&
		!f.startsWith('/data/office/breviaire/') &&
		(!f.startsWith('/data/ecriture/') || ECRITURE_INSTALLEE.test(f)) &&
		// la Somme (~2,3 Mo) : l'index seul, toujours celui de cette version ; les questions sont prises d'avance, ensuite
		(!f.startsWith('/data/somme/') || f === '/data/somme/index.json') &&
		// la grande bibliothèque : l'index seul ; chaque livre se télécharge quand on le demande (lib/livres.ts)
		(!f.startsWith('/data/livres/') || f === '/data/livres/index.json') &&
		!f.startsWith('/data/office/breviaire-fr/hugueny/') &&
		!f.startsWith('/illustrations/') &&
		!f.startsWith('/recompenses/') &&
		!f.startsWith('/oeuvres/')
);
// Ces mêmes fichiers (~57 Mo, illustrations comprises) sont téléchargés d'avance, en arrière-plan, quand la page le demande (au premier
// lancement avec réseau, puis à chaque ouverture : seuls les fichiers manquants sont pris) : sur un appareil sans
// carte SIM, l'app doit tout avoir avant de quitter le wifi.
const D_AVANCE = assets
	.map((f) => '/' + String(f.path).replace(/^\//, ''))
	.filter((f) =>
		/^\/(data\/recueils|data\/somme|data\/ecriture|data\/office\/breviaire|data\/office\/breviaire-fr\/hugueny|illustrations|recompenses)\//.test(
			f
		)
	)
	.filter((f) => !A_GARDER.includes(f));
// Les mêmes illustrations en grand ne sont pas prises d'avance : gardées une fois vues, et remplacées sans réseau par la petite.
// Sauf sur demande (Profil › L'application › Sans réseau, « Garder aussi les grandes images ») : GRANDES, après tout le reste.
const GRANDES = assets.map((f) => '/' + String(f.path).replace(/^\//, '')).filter((f) => f.startsWith('/oeuvres/'));
const IMAGES = new Set(
	assets.map((f) => '/' + String(f.path).replace(/^\//, '')).filter((f) => /^\/(illustrations|oeuvres|recompenses)\//.test(f))
);
/** Un livre de la grande bibliothèque : lib/livres.ts le garde et le retire ; ici on ne fait que le rafraîchir. */
const LIVRE = (url: URL) => url.pathname.startsWith('/data/livres/');
const A_LA_DEMANDE = (url: URL) => url.origin === sw.location.origin && url.pathname.startsWith('/data/');

/** Le réseau, mais pas plus de `ms` : un réseau lent ou absent ne doit jamais bloquer la prière. */
function reseau(req: Request, ms: number): Promise<Response> {
	return new Promise((resoudre, rejeter) => {
		const minuterie = setTimeout(() => rejeter(new Error('réseau trop lent')), ms);
		fetch(req).then(
			(r) => (clearTimeout(minuterie), resoudre(r)),
			(e) => (clearTimeout(minuterie), rejeter(e))
		);
	});
}

/** Pourquoi un téléchargement s'arrête : fini, plus de réseau, plus de place sur l'appareil. */
type Fin = 'fini' | 'reseau' | 'place';
/** Un seul téléchargement à la fois : l'ouverture de l'app et le retour du réseau peuvent le demander ensemble. */
let enCours: Promise<Fin> | undefined;
const garderTout = (premiers: string[] = []) => (enCours ??= toutGarder(premiers).finally(() => (enCours = undefined)));

/** Combien de ces fichiers sont dans ce cache. */
async function dans(nom: string, voulus: string[]) {
	const la = new Set((await (await caches.open(nom)).keys()).map((r) => decodeURI(new URL(r.url).pathname)));
	return voulus.filter((f) => la.has(decodeURI(f))).length;
}

/** Combien de ces fichiers sont déjà sur l'appareil (lib/hors-ligne.ts). */
async function etatHorsLigne() {
	return { gardes: (await dans(CACHE, A_GARDER)) + (await dans(DONNEES, D_AVANCE)), total: A_GARDER.length + D_AVANCE.length };
}

/** `premiers` : à prendre avant le reste (les livres des messes qui viennent, lib/messe.ts). */
async function toutGarder(premiers: string[]): Promise<Fin> {
	const donnees = await caches.open(DONNEES);
	// les illustrations qui ne sont plus livrées, et les polices prises autrefois chez Google, sont effacées de l'appareil
	for (const r of await donnees.keys()) {
		const { hostname, pathname } = new URL(r.url);
		if (
			/^fonts\.g(oogleapis|static)\.com$/.test(hostname) ||
			(/^\/(illustrations|oeuvres|recompenses)\//.test(pathname) && !IMAGES.has(pathname))
		)
			await donnees.delete(r);
	}
	return prendre(donnees, [...premiers.filter((f) => D_AVANCE.includes(f)), ...D_AVANCE]);
}

/**
 * Prendre un à un les fichiers qui manquent : une reprise repart de là où c'était coupé. Réseau perdu ou place épuisée : on
 * s'arrête, sans rien effacer, et on reprendra à la prochaine ouverture.
 */
async function prendre(cache: Cache, fichiers: string[], signal?: AbortSignal, reserve = 0): Promise<Fin> {
	for (const f of fichiers) {
		if (signal?.aborted) break;
		if (await cache.match(f)) continue;
		if (reserve && (await placeLibre()) < reserve) return 'place';
		try {
			const rep = await fetch(f, { signal });
			if (rep.ok) await cache.put(f, rep);
		} catch (e) {
			return (e as DOMException).name === 'QuotaExceededError' ? 'place' : 'reseau';
		}
	}
	return 'fini';
}

/** Place que les grandes images laissent libre : l'appareil plein, une note ou une coche ne s'enregistrerait plus. */
const RESERVE = 50e6;
async function placeLibre() {
	const { quota, usage } = (await navigator.storage?.estimate?.().catch(() => undefined)) ?? {};
	return quota === undefined ? Infinity : quota - (usage ?? 0);
}

/** Les grandes images, quand l'utilisateur les a demandées ; `arret` les interrompt (case décochée). */
let grandes: Promise<void> | undefined;
let arret: AbortController | undefined;
let placePleine = false;
function garderGrandes() {
	if (grandes && !arret?.signal.aborted) return grandes;
	const { signal } = (arret = new AbortController());
	placePleine = false;
	const tache: Promise<void> = (async () => {
		let fin = await garderTout(); // d'abord tout le reste
		if (fin === 'fini' && !signal.aborted) fin = await prendre(await caches.open(DONNEES), GRANDES, signal, RESERVE);
		if (!signal.aborted) placePleine = fin === 'place';
	})().finally(() => {
		if (grandes === tache) grandes = undefined;
	});
	return (grandes = tache);
}

async function etatGrandes() {
	return { gardees: await dans(DONNEES, GRANDES), total: GRANDES.length, placePleine };
}

sw.addEventListener('message', (e) => {
	if (e.data?.quoi === 'tout-garder') e.waitUntil(garderTout(e.data.premiers));
	// une page de la version d'avant, encore ouverte
	if (e.data === 'tout-garder') e.waitUntil(garderTout());
	if (e.data === 'grandes-images') e.waitUntil(garderGrandes());
	if (e.data === 'grandes-images-arret') arret?.abort();
	const port = e.ports[0];
	if (e.data === 'etat-grandes-images' && port) e.waitUntil(etatGrandes().then((x) => port.postMessage(x)));
	if (e.data === 'etat-hors-ligne' && port) e.waitUntil(etatHorsLigne().then((x) => port.postMessage(x)));
});

/**
 * Garder tous les fichiers de cette version (~34 Mo). Ce qui n'a pas changé est repris de la version déjà sur l'appareil : les
 * fichiers de /_app/immutable portent leur empreinte dans leur nom, les autres sont demandés au serveur avec l'ETag gardé
 * (304 : inchangé). Et ce qui est déjà pris le reste : une installation coupée (app quittée, réseau perdu) reprend où elle
 * en était, au lieu de recommencer à chaque ouverture sans jamais finir.
 */
async function installer() {
	const cache = await caches.open(CACHE);
	const reste = [...A_GARDER];
	const prendre = async (f: string) => {
		if (await cache.match(f)) return;
		const ancienne = await caches.match(f);
		// (pas une page HTML : le serveur en donnait une, autrefois, à la place d'un fichier disparu)
		if (ancienne && f.startsWith('/_app/immutable/') && !ancienne.headers.get('content-type')?.includes('html'))
			return cache.put(f, ancienne);
		const etag = ancienne?.headers.get('etag');
		const rep = await fetch(f, etag ? { headers: { 'If-None-Match': etag } } : {});
		if (ancienne && rep.status === 304) return cache.put(f, ancienne);
		if (!rep.ok) throw new Error(`${f} : ${rep.status}`);
		await cache.put(f, rep);
	};
	await Promise.all(
		Array.from({ length: 8 }, async () => {
			for (let f = reste.shift(); f; f = reste.shift()) await prendre(f);
		})
	);
}

sw.addEventListener('install', (e) => {
	e.waitUntil(installer().then(() => sw.skipWaiting()));
});

/**
 * Un fichier autrefois installé avec l'app, aujourd'hui pris d'avance (la Somme, l'Écriture) : l'appareil qui l'a déjà le garde. Il
 * passe de l'ancienne version, qui va être effacée, aux données ; sans réseau après la mise à jour, il se lit toujours.
 */
async function reprendreDesAnciennes() {
	const donnees = await caches.open(DONNEES);
	const la = new Set((await donnees.keys()).map((r) => new URL(r.url).pathname));
	for (const nom of (await caches.keys()).filter((k) => k !== CACHE && k !== DONNEES)) {
		const ancienne = await caches.open(nom);
		for (const { url } of await ancienne.keys()) {
			const f = new URL(url).pathname;
			if (la.has(f) || !D_AVANCE.includes(f)) continue;
			const rep = await ancienne.match(f);
			if (rep) await donnees.put(f, rep);
			la.add(f);
		}
	}
}

sw.addEventListener('activate', (e) => {
	e.waitUntil(
		reprendreDesAnciennes()
			.catch(() => undefined) // plus de place : la nouvelle version s'installe quand même
			.then(() => caches.keys())
			.then((cles) => Promise.all(cles.filter((k) => k !== CACHE && k !== DONNEES).map((k) => caches.delete(k))))
			.then(() => sw.clients.claim())
	);
});

// rappels : notification envoyée par le serveur (fonction envoyer-rappels)
sw.addEventListener('push', (e) => {
	let m: { titre?: string; corps?: string; url?: string; tag?: string } = {};
	try {
		m = e.data?.json() ?? {};
	} catch {
		m = { titre: 'Hortus Sacrum', corps: e.data?.text() };
	}
	e.waitUntil(
		sw.registration.showNotification(m.titre ?? 'Hortus Sacrum', {
			body: m.corps ?? '',
			tag: m.tag,
			icon: '/icon-192.png',
			badge: '/icon-192.png',
			data: { url: m.url ?? '/' }
		})
	);
});

// l'abonnement a expiré ou changé : en prendre un neuf (types absents de TypeScript)
sw.addEventListener('pushsubscriptionchange' as 'push', (e) => {
	e.waitUntil(reabonner(sw.registration, e as unknown as ChangementAbonnement).catch((x) => console.error('rappels', x)));
});

sw.addEventListener('notificationclick', (e) => {
	e.notification.close();
	const url = (e.notification.data?.url as string) ?? '/';
	e.waitUntil(
		(async () => {
			const fenetres = await sw.clients.matchAll({ type: 'window', includeUncontrolled: true });
			const f = fenetres[0] as WindowClient | undefined;
			if (f) {
				await f.focus();
				await f.navigate(url);
			} else await sw.clients.openWindow(url);
		})()
	);
});

sw.addEventListener('fetch', (e) => {
	const req = e.request;
	if (req.method !== 'GET') return;
	const url = new URL(req.url);
	// le serveur de synchronisation n'est jamais mis en cache
	if (url.hostname.endsWith('supabase.co')) return;

	e.respondWith(
		(async () => {
			const cache = await caches.open(CACHE);
			// ouverture de l'app ou d'une de ses pages : la page unique de cette version, sans attendre le réseau
			if (req.mode === 'navigate' && url.origin === sw.location.origin) {
				const page = await cache.match(PAGE);
				if (page) return page;
			}
			// fichiers de l'app : d'abord le cache
			if (url.origin === sw.location.origin && A_GARDER.includes(url.pathname)) {
				const enCache = await cache.match(url.pathname);
				if (enCache) return enCache;
			}
			// illustrations : le cache d'abord, sans les redemander (une image refaite change de nom)
			if (url.origin === sw.location.origin && /^\/(illustrations|oeuvres|recompenses)\//.test(url.pathname)) {
				const donnees = await caches.open(DONNEES);
				const garde = await donnees.match(url.pathname);
				if (garde) return garde;
				// une grande image que le réseau ne donne pas vite : la petite, si l'appareil l'a
				const petite = url.pathname.startsWith('/oeuvres/')
					? await donnees.match(url.pathname.replace('/oeuvres/', '/illustrations/'))
					: undefined;
				const frais = fetch(req).then((rep) => {
					if (rep.ok) e.waitUntil(donnees.put(url.pathname, rep.clone()));
					return rep;
				});
				if (!petite) return frais;
				e.waitUntil(frais.catch(() => undefined));
				const attente = new Promise<Response>((r) => setTimeout(() => r(petite), 4000));
				return Promise.race([frais.then((rep) => (rep.ok ? rep : petite)).catch(() => petite), attente]);
			}
			// données lues à la demande et polices : le cache s'il les a (rafraîchi en arrière-plan), sinon le réseau
			if (A_LA_DEMANDE(url)) {
				const donnees = await caches.open(DONNEES);
				const garde = await donnees.match(req);
				const ranger = async (rep: Response) => {
					if (LIVRE(url)) {
						// retiré pendant le téléchargement : il ne revient pas (le corps est lu d'abord, pour ne rien attendre ensuite)
						const corps = await rep.arrayBuffer();
						if (!(await donnees.match(req))) return;
						rep = new Response(corps, { status: rep.status, headers: rep.headers });
					}
					await donnees.put(req, rep);
				};
				const frais = fetch(req).then((rep) => {
					// opaque : feuille de style des polices chargée sans CORS
					if (rep.ok || rep.type === 'opaque') e.waitUntil(ranger(rep.clone()).catch(() => undefined));
					return rep;
				});
				if (garde) {
					e.waitUntil(frais.catch(() => undefined));
					return garde;
				}
				return frais;
			}
			try {
				const rep = await reseau(req, 8000);
				if (rep.ok && url.origin === sw.location.origin) cache.put(req, rep.clone());
				return rep;
			} catch {
				const enCache = (await cache.match(req)) ?? (req.mode === 'navigate' ? await cache.match(PAGE) : undefined);
				if (enCache) return enCache;
				return Response.error();
			}
		})()
	);
});
