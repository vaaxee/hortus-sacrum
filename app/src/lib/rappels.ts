/**
 * Rappels (SPEC §7) : l'app calcule les rappels des jours qui viennent et les confie au serveur,
 * qui les envoie à l'heure dite à chaque appareil abonné (notifications push), même app fermée.
 */
import { liveQuery } from 'dexie';
import { iso, jourDu, type Jour } from './calendrier.ts';
import { SUPABASE_URL, VAPID_PUBLIC } from './config.ts';
import { db, estModifie } from './db.ts';
import { combatDuJour, type CombatExamen } from './examen/carnet.ts';
import { occurrenceDu } from './pratiques.ts';
import { contenuDe } from './programme/bilan.ts';
import { chargerProgramme } from './programme/charger.ts';
import { compterLesCoches, decompte, lignesAuRang, rangDeLaLigne, recitationsFaites } from './programme/compte.ts';
import { journee } from './programme/journee.ts';
import { etatDesLectures } from './programme/lectures.ts';
import { lirePratiques } from './jardin.ts';
import { datesDuProfil } from './programme/quand.ts';
import type { Ligne, Programme, ReglageProgramme } from './programme/types.ts';
import { garde } from './rangs.ts';
import { lireReponses, reponsesDu, type ProfilReponses } from './reponses.ts';
import { seuilDu } from './seuil.ts';
import { enumerer, longue, majuscule, plusJours, premiersMots, rangEnClair, TEXTE_FIN, texteDuSoir, titreCourt } from './rappels-textes.ts';
import type { FetePerso, Pratique, Rang, Texte } from './types.ts';

/** Jours préparés d'avance : si l'app reste fermée tout ce temps, le dernier rappel invite à la rouvrir. */
export const JOURS = 30;

export interface ReglagesRappels {
	actif: boolean;
	/** Heures « HH:MM », ou '' pour ne pas recevoir ce rappel. */
	matin: string;
	soir: string;
	veille: string;
	/** Heures fixes des dévotions (Angélus, agonisants, 15 h le vendredi…) réglées dans la liste du jour. */
	heuresFixes: boolean;
	/** Les heures fixes ne sonnent que pour les dévotions de ce rang et au-dessus. */
	rangMini: 'praecipua' | 'pia' | 'supererogatoria';
	veilleFetes: boolean;
	veilleJeune: boolean;
	veillePratiques: boolean;
	premiersVendrediSamedi: boolean;
	fetesPerso: boolean;
}

export const REGLAGES_DEFAUT: ReglagesRappels = {
	actif: false,
	matin: '07:00',
	soir: '21:00',
	veille: '20:00',
	heuresFixes: true,
	rangMini: 'supererogatoria',
	veilleFetes: true,
	veilleJeune: true,
	veillePratiques: true,
	premiersVendrediSamedi: true,
	fetesPerso: true
};

export async function lireReglages(): Promise<ReglagesRappels> {
	const r = (await db.meta.get('rappels'))?.valeur as Partial<ReglagesRappels> | undefined;
	return { ...REGLAGES_DEFAUT, ...r };
}

export async function ecrireReglages(r: ReglagesRappels): Promise<void> {
	await db.meta.put({ cle: 'rappels', valeur: r });
}

export interface Rappel {
	quand: Date;
	titre: string;
	corps: string;
	url: string;
	/** « soir » : le rappel que l'app met à jour quand on coche. */
	genre?: 'soir';
}

const a = (date: string, heure: string) => new Date(`${date}T${heure}:00`);

/** Données nécessaires au calcul, lues une fois. */
export interface Contexte {
	/** Programme unique (null s'il n'a pas pu être chargé : pas de rappels aux heures fixes). */
	programme: Programme | null;
	reglages: ReglageProgramme[];
	pratiques: Pratique[];
	fetes: FetePerso[];
	/** Combats d'examen particulier : la journée de chaque jour sait s'il y en a un. */
	examens?: CombatExamen[];
	/** « Vos réponses » (reponses.ts) : chacune ne vaut qu'à partir de son jour. */
	reponses?: ProfilReponses;
	/** Rang le plus bas affiché ce jour-là (seuil.ts) ; sans lui, tout. */
	seuil?: (date: string) => Rang;
	titres: Record<string, string>;
	/** Corps d'un texte livré et non modifié ; rien pour un texte personnel, dont les mots ne quittent pas l'appareil. */
	livre: (id: string) => string | undefined;
	jour: (date: string) => Promise<Jour | undefined>;
	/** Dévotions qui restent aujourd'hui (jamais un autre jour : l'app n'en sait rien). */
	reste?: { date: string; n: number };
}

const PRIERE_DU_SOIR = 'paroissien:priere-du-soir';
const PRIERE_DU_MATIN = 'paroissien:priere-du-matin';
/** Textes qui prennent la place de la dévotion un temps de l'année : le rappel porte leur nom. */
const REMPLACE = new Set(['beringer:regina-caeli']);

/** Les rappels d'une journée (date AAAA-MM-JJ), dans l'ordre des heures. */
export async function rappelsDu(date: string, r: ReglagesRappels, ctx: Contexte): Promise<Rappel[]> {
	const out: Rappel[] = [];
	const d = new Date(date + 'T12:00:00');
	const j = await ctx.jour(date);
	const demain = plusJours(date, 1);
	const jd = await ctx.jour(demain);
	const formules = ctx.programme?.formules ?? [];
	const pratiques = ctx.pratiques
		.filter((p) => p.active && !p.supprimeLe)
		.map((p) => ({ p, o: occurrenceDu(p, date) }))
		.filter((x) => x.o);

	if (r.matin) {
		const jourMeme = [j?.office, j?.jeune_abstinence?.libelle].filter(Boolean).join(' · ');
		const series = enumerer(pratiques.map(({ p, o }) => ((o!.total ?? 0) > 1 ? `${p.titre} ${o!.rang}/${o!.total}` : p.titre)));
		out.push({
			quand: a(date, r.matin),
			titre: `Aujourd’hui, ${longue(date)}`,
			corps: [jourMeme, series || premiersMots(ctx.livre(PRIERE_DU_MATIN), formules)].filter(Boolean).join('\n'),
			url: `/?date=${date}&rappel=1`
		});
	}
	if (r.heuresFixes && ctx.programme) {
		// heures des pratiques de la journée calculée (Angélus, vendredi à 15 h, ajouts personnels…)
		// la même journée que sur Aujourd'hui : dates du profil, examen en cours, réponses, et rien pour une ligne cachée
		const jr = journee(ctx.programme, {
			jour: j ?? { date },
			pratiques: ctx.pratiques,
			reglages: ctx.reglages,
			profil: datesDuProfil(ctx.fetes),
			examenActif: !!combatDuJour(ctx.examens ?? [], date),
			reponses: reponsesDu(ctx.reponses, date)
		});
		const seuil = ctx.seuil?.(date) ?? 'supererogatoria';
		for (const l of jr.lignes) {
			if (!l.heures?.length || !garde(l.rang ?? 'pia', r.rangMini) || !garde(rangDeLaLigne(l, ctx.pratiques), seuil)) continue;
			for (const h of l.heures) {
				const textes = l.sections.filter((s) => s.genre === 'texte' && s.texte && (!s.heure || s.heure === h));
				const premier = textes[0]?.texte;
				let corps = '';
				for (const s of textes) if ((corps = premiersMots(contenuDe(s, ctx.livre), formules))) break;
				out.push({
					quand: a(date, h),
					titre: titreCourt(premier && REMPLACE.has(premier) ? (ctx.titres[premier] ?? l.titre) : l.titre),
					corps,
					url: `/pratique/${encodeURIComponent(l.id)}?date=${date}&rappel=1`
				});
			}
		}
	}
	if (r.soir)
		out.push({
			quand: a(date, r.soir),
			...texteDuSoir(premiersMots(ctx.livre(PRIERE_DU_SOIR), formules), ctx.reste?.date === date ? ctx.reste.n : undefined),
			url: `/?date=${date}&rappel=1`,
			genre: 'soir'
		});

	// la veille, pour demain
	if (r.veille && jd) {
		const veille: string[] = [];
		if (r.veilleFetes && /1re cl|2e cl/.test(jd.rang ?? '')) veille.push(`${jd.office} (${rangEnClair(jd.rang)})`);
		if (r.veilleJeune && jd.jeune_abstinence) veille.push(jd.jeune_abstinence.libelle);
		const dd = new Date(demain + 'T12:00:00');
		if (r.premiersVendrediSamedi && dd.getDate() <= 7 && (dd.getDay() === 5 || dd.getDay() === 6))
			veille.push(dd.getDay() === 5 ? 'premier vendredi du mois' : 'premier samedi du mois');
		if (r.veillePratiques) {
			for (const p of ctx.pratiques.filter((p) => p.active && !p.supprimeLe)) {
				const o = occurrenceDu(p, demain);
				if (o && o.rang === 1) veille.push(`début : ${p.titre}`);
			}
		}
		if (r.fetesPerso) {
			for (const f of ctx.fetes.filter((f) => !f.supprimeLe && f.rappelVeille && f.mois === dd.getMonth() + 1 && f.jour === dd.getDate()))
				veille.push(f.titre);
		}
		if (veille.length)
			out.push({
				quand: a(date, r.veille),
				titre: `Demain, ${longue(demain)}`,
				corps: enumerer(veille.map(majuscule), 3),
				url: `/?date=${demain}&rappel=1`
			});
	}
	// le jour même des fêtes et anniversaires personnels
	if (r.fetesPerso && r.matin) {
		for (const f of ctx.fetes.filter((f) => !f.supprimeLe && f.mois === d.getMonth() + 1 && f.jour === d.getDate())) {
			out.push({
				quand: a(date, r.matin),
				titre: f.titre,
				corps: f.genre === 'anniversaire' ? 'Anniversaire spirituel' : 'Fête',
				url: `/?date=${date}&rappel=1`
			});
		}
	}
	return out.sort((x, y) => x.quand.getTime() - y.quand.getTime());
}

/** Dévotions qui restent à faire ce jour-là, comptées comme sur Aujourd'hui (rang choisi compris) ; rien si l'app ne sait pas. */
async function resteDuJour(
	date: string,
	b: {
		programme: Programme | null;
		jour?: Jour;
		pratiques: Pratique[];
		reglages: ReglageProgramme[];
		fetes: FetePerso[];
		textes: Texte[];
		examens: CombatExamen[];
		reponses?: ProfilReponses;
	}
): Promise<number | undefined> {
	if (!b.programme || !b.textes.length) return undefined;
	const [coches, faits] = await Promise.all([
		db.coches.where('date').equals(date).toArray(),
		db.faits.where('date').equals(date).toArray()
	]);
	const parId = new Map(b.textes.filter((t) => !t.supprimeLe).map((t) => [t.id, t.corps]));
	const corps = (id: string) => parId.get(id);
	const jr = journee(b.programme, {
		jour: b.jour ?? { date },
		pratiques: b.pratiques,
		corps,
		reglages: b.reglages,
		profil: datesDuProfil(b.fetes),
		examenActif: !!combatDuJour(b.examens, date),
		reponses: reponsesDu(b.reponses, date)
	});
	const seuil = seuilDu(date);
	const n = compterLesCoches(coches);
	const plan = new Set(b.pratiques.map((p) => p.id));
	const dits = new Set(faits.map((f) => f.pratiqueId));
	const x = decompte(
		lignesAuRang(jr, b.pratiques, seuil),
		(l: Ligne) => recitationsFaites(l, plan, dits, n),
		etatDesLectures(jr, n, corps)
	);
	return x.total - x.faits;
}

export async function contexte(): Promise<Contexte> {
	const aujourdhui = iso(new Date());
	const [programme, reglages, pratiques, fetes, textes, jour, examens, reponses] = await Promise.all([
		chargerProgramme(),
		db.programme.toArray(),
		lirePratiques(),
		db.fetes.toArray(),
		db.textes.toArray(),
		jourDu(aujourdhui),
		db.examens.toArray() as Promise<CombatExamen[]>,
		lireReponses()
	]);
	const parId = new Map(textes.map((t) => [t.id, t]));
	const n = await resteDuJour(aujourdhui, { programme, jour, pratiques, reglages, fetes, textes, examens, reponses });
	return {
		programme,
		reglages,
		pratiques,
		fetes,
		examens,
		reponses,
		seuil: seuilDu,
		titres: Object.fromEntries(textes.map((t) => [t.id, t.titre])),
		livre: (id) => {
			const t = parId.get(id);
			return t && t.origine !== 'personnel' && !t.supprimeLe && !estModifie(t) ? t.corps : undefined;
		},
		jour: (dt) => jourDu(dt),
		reste: n === undefined ? undefined : { date: aujourdhui, n }
	};
}

/** Laisse la main à l'interface entre deux jours calculés. */
const souffler = () => new Promise<void>((r) => setTimeout(r));

/** Rappels des `jours` prochains jours à partir de `maintenant` ; le dernier jour, une invitation à rouvrir l'app. */
export async function prochains(r: ReglagesRappels, jours = JOURS, ctx?: Contexte, maintenant = new Date()): Promise<Rappel[]> {
	const c = ctx ?? (await contexte());
	const premier = iso(maintenant);
	const out: Rappel[] = [];
	for (let k = 0; k < jours; k++) {
		out.push(...(await rappelsDu(plusJours(premier, k), r, c)));
		await souffler();
	}
	const dernier = plusJours(premier, jours - 1);
	if (out.length) out.push({ quand: a(dernier, '19:00'), ...TEXTE_FIN, url: '/' });
	return out.filter((x) => x.quand > maintenant).sort((x, y) => x.quand.getTime() - y.quand.getTime());
}

// ------------------------------------------------------------------ abonnement et envoi au serveur
// Sans compte : l'appareil est désigné par un identifiant aléatoire gardé sur lui ; la fonction
// « rappels-appareil » enregistre son abonnement et ses rappels, « envoyer-rappels » les envoie à l'heure dite.

const FONCTION = `${SUPABASE_URL}/functions/v1/rappels-appareil`;

export const pushPossible = () =>
	typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

/** Ce qui empêche les rappels d'arriver. */
export type Cause = 'permission' | 'abonnement' | 'reseau';

/** État des rappels sur cet appareil (`meta`, « rappels-etat ») : jamais synchronisé ni exporté. */
export interface EtatRappels {
	planifieLe?: string;
	/** Dernier jour préparé (AAAA-MM-JJ). */
	jusquau?: string;
	/** Abonnement que le serveur connaît, et quand il lui a été confié. */
	endpoint?: string;
	enregistreLe?: string;
	/** Dernier texte du soir confié au serveur. */
	soir?: { date: string; corps: string };
	panne?: { cause: Cause; depuis: string };
	/** Avis écarté : il ne revient pas pour la même cause tant que les rappels ne sont pas réparés. */
	ecarte?: Cause;
}

export const lireEtat = async (): Promise<EtatRappels> => ((await db.meta.get('rappels-etat'))?.valeur as EtatRappels | undefined) ?? {};

async function noterEtat(changement: Partial<EtatRappels>): Promise<void> {
	await db.transaction('rw', db.meta, async () => {
		await db.meta.put({ cle: 'rappels-etat', valeur: { ...(await lireEtat()), ...changement } });
	});
}

let idAppareil: string | undefined;
async function appareil(): Promise<string> {
	const deja = (await db.meta.get('appareil'))?.valeur as string | undefined;
	if (deja) return (idAppareil = deja);
	const octets = crypto.getRandomValues(new Uint8Array(24));
	const id = btoa(String.fromCharCode(...octets))
		.replace(/\+/g, '-')
		.replace(/\//g, '_')
		.replace(/=+$/, '');
	await db.meta.put({ cle: 'appareil', valeur: id });
	return (idAppareil = id);
}

interface Reponse {
	ok?: boolean;
	erreur?: string;
	rappels?: number;
	/** Le serveur a-t-il un abonnement pour cet appareil ? (absent : ancienne fonction) */
	abonne?: boolean;
	/** Rappels du soir modifiés. */
	modifies?: number;
}

/** `pressee` : la page se cache ; la requête part tout de suite et survit à la page. */
async function appeler(action: string, donnees: Record<string, unknown> = {}, pressee = false): Promise<Reponse> {
	const id = pressee && idAppareil ? idAppareil : await appareil();
	const rep = await fetch(FONCTION, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ action, appareil: id, ...donnees }),
		keepalive: pressee
	});
	return rep.json().catch(() => ({ erreur: `réponse ${rep.status}` }));
}

function cleBinaire(b64: string): Uint8Array {
	const p = '='.repeat((4 - (b64.length % 4)) % 4);
	const s = atob((b64 + p).replace(/-/g, '+').replace(/_/g, '/'));
	return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

/** Le service worker prêt ; en développement ou au tout premier lancement, il peut ne jamais venir. */
const enregistrement = (): Promise<ServiceWorkerRegistration> =>
	Promise.race([
		navigator.serviceWorker.ready,
		new Promise<never>((_, non) => setTimeout(() => non(new Error('l’app n’a pas fini de s’installer')), 10_000))
	]);

const souscrire = (reg: ServiceWorkerRegistration) =>
	reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cleBinaire(VAPID_PUBLIC) as BufferSource });

/** Confie l'abonnement au serveur ; l'ancien, s'il a changé, y est effacé. */
async function enregistrer(abo: PushSubscription): Promise<void> {
	const ancien = (await lireEtat()).endpoint;
	const r = await appeler('abonner', { abonnement: abo.toJSON(), ...(ancien && ancien !== abo.endpoint ? { ancien } : {}) });
	if (!r.ok) throw new Error(r.erreur ?? 'erreur du serveur');
	await noterEtat({ endpoint: abo.endpoint, enregistreLe: new Date().toISOString() });
}

/** Demande l'autorisation, abonne cet appareil et l'enregistre sur le serveur. Renvoie un message d'erreur, ou null. */
export async function abonner(): Promise<string | null> {
	if (!pushPossible())
		return 'Ce navigateur ne permet pas les notifications. Sur iPhone, ajoutez d’abord l’app à l’écran d’accueil et ouvrez-la depuis l’icône.';
	const permission = await Notification.requestPermission();
	if (permission !== 'granted') return `Les notifications ont été refusées. ${gesteAutoriser()}`;
	try {
		const reg = await enregistrement();
		await enregistrer((await reg.pushManager.getSubscription()) ?? (await souscrire(reg)));
		return null;
	} catch (e) {
		return `L’abonnement n’a pas pu être enregistré : ${(e as Error).message}`;
	}
}

/** Désabonne cet appareil et efface ses rappels à venir. Sans réseau, le désabonnement de l'appareil suffit à les arrêter. */
export async function desabonner(): Promise<void> {
	if (pushPossible())
		await enregistrement()
			.then((reg) => reg.pushManager.getSubscription())
			.then((abo) => abo?.unsubscribe())
			.catch(() => false);
	await appeler('desabonner').catch(() => undefined);
	await db.meta.delete('rappels-etat');
}

/** Calcule les rappels et remplace sur le serveur ceux de cet appareil. */
async function confier(): Promise<Reponse> {
	const r = await lireReglages();
	const maintenant = new Date();
	const liste = r.actif ? await prochains(r, JOURS, undefined, maintenant) : [];
	const rep = await appeler('planifier', {
		depuis: maintenant.toISOString(),
		rappels: liste.map((x) => ({
			quand: x.quand.toISOString(),
			titre: x.titre,
			corps: x.corps,
			url: x.url,
			...(x.genre ? { genre: x.genre } : {})
		}))
	});
	if (!rep.ok) throw new Error(rep.erreur ?? 'erreur du serveur');
	const ceSoir = liste.find((x) => x.genre === 'soir' && iso(x.quand) === iso(maintenant));
	await noterEtat({
		planifieLe: maintenant.toISOString(),
		jusquau: liste.length ? iso(liste[liste.length - 1].quand) : undefined,
		soir: ceSoir && { date: iso(maintenant), corps: ceSoir.corps }
	});
	return rep;
}

// un seul remplacement à la fois : deux calculs qui se croisent laisseraient le plus ancien gagner
let file: Promise<unknown> = Promise.resolve();
function aLaSuite<T>(f: () => Promise<T>): Promise<T> {
	const p = file.then(f, f);
	file = p.catch(() => undefined);
	return p;
}

/** Remplace sur le serveur les rappels à venir de cet appareil par ceux calculés maintenant. Renvoie leur nombre. */
export const planifier = (): Promise<number> => aLaSuite(confier).then((rep) => rep.rappels ?? 0);

// ------------------------------------------------------------------ plus jamais de panne

const HEURE = 3600e3;

/** Faut-il recalculer ? Une fois par jour, et au retour dans l'app après une heure. */
export const aReplanifier = (e: EtatRappels, maintenant = new Date()): boolean =>
	!e.planifieLe || iso(new Date(e.planifieLe)) !== iso(maintenant) || maintenant.getTime() - Date.parse(e.planifieLe) > HEURE;

async function noterPanne(cause: Cause): Promise<void> {
	const e = await lireEtat();
	if (e.panne?.cause !== cause) await noterEtat({ panne: { cause, depuis: new Date().toISOString() } });
}

async function verifier(): Promise<void> {
	const r = await lireReglages();
	if (!r.actif || !pushPossible()) return;
	if (Notification.permission !== 'granted') return noterPanne('permission');
	const reg = await enregistrement();
	let abo: PushSubscription;
	try {
		// permission accordée : le réabonnement ne demande rien à personne
		abo = (await reg.pushManager.getSubscription()) ?? (await souscrire(reg));
	} catch (e) {
		if (!navigator.onLine) return;
		console.error('rappels', e);
		return noterPanne('abonnement');
	}
	try {
		const e = await lireEtat();
		if (abo.endpoint !== e.endpoint || Date.now() - Date.parse(e.enregistreLe ?? '1970-01-01') > 24 * HEURE) await enregistrer(abo);
		if (aReplanifier(e)) {
			// « Activer », touché au même moment, les prépare peut-être déjà : l'état se relit quand vient notre tour
			const rep = await aLaSuite(async () => (aReplanifier(await lireEtat()) ? confier() : null));
			if (rep?.abonne === false) {
				// le service d'envoi a déclaré l'abonnement mort et le serveur l'a effacé : en prendre un neuf
				await abo.unsubscribe();
				try {
					abo = await souscrire(reg);
				} catch (x) {
					console.error('rappels', x);
					return noterPanne('abonnement');
				}
				await enregistrer(abo);
			}
		}
	} catch (e) {
		console.error('rappels', e);
		return noterPanne('reseau');
	}
	const e = await lireEtat();
	if (e.panne || e.ecarte) await noterEtat({ panne: undefined, ecarte: undefined });
}

let verification: Promise<void> | null = null;
/** À l'ouverture et à chaque retour : permission, abonnement et jours préparés ; ce qui peut se réparer l'est sans rien demander. */
export function verifierRappels(): Promise<void> {
	verification ??= verifier()
		.catch((e) => console.error('rappels', e))
		.finally(() => (verification = null));
	return verification;
}

/** Le geste exact pour autoriser de nouveau, selon l'appareil. */
export function gesteAutoriser(ua = typeof navigator === 'undefined' ? '' : navigator.userAgent): string {
	if (/iPhone|iPad/.test(ua))
		return 'Sur l’iPhone, ouvrez Réglages, puis Notifications, puis Hortus Sacrum, et touchez « Autoriser les notifications ».';
	if (/Android/.test(ua))
		return 'Appuyez longuement sur l’icône d’Hortus Sacrum, puis Infos sur l’appli, puis Notifications, et autorisez-les.';
	return 'Dans le navigateur, touchez l’icône à gauche de l’adresse du site, et autorisez les notifications.';
}

export interface Avis {
	cause: Cause;
	texte: string;
	/** Ce que fait le bouton : redemander l'abonnement (il faut un geste), ou réessayer. */
	action?: 'reactiver' | 'reessayer';
}

/** L'avis à montrer, ou rien. Une coupure du réseau n'en donne un qu'au bout de deux jours. */
export function avisDe(e: EtatRappels, permission: NotificationPermission, maintenant = new Date(), ua?: string): Avis | null {
	const p = e.panne;
	if (!p) return null;
	if (p.cause === 'permission') {
		// autorisée entre-temps : la vérification qui suit répare
		if (permission === 'granted') return null;
		if (permission === 'denied')
			return { cause: 'permission', texte: `Les rappels n’arrivent plus : les notifications sont refusées. ${gesteAutoriser(ua)}` };
		return { cause: 'permission', texte: 'Les rappels n’arrivent plus sur cet appareil.', action: 'reactiver' };
	}
	if (p.cause === 'abonnement') return { cause: 'abonnement', texte: 'Les rappels n’arrivent plus sur cet appareil.', action: 'reactiver' };
	if (maintenant.getTime() - Date.parse(p.depuis) < 48 * HEURE) return null;
	return {
		cause: 'reseau',
		texte: `Les rappels n’ont pas pu être préparés depuis le ${longue(iso(new Date(p.depuis)))}.`,
		action: 'reessayer'
	};
}

/** Le bouton de l'avis. Renvoie un message d'erreur, ou null. À appeler dans le geste : l'autorisation en dépend. */
export async function reparer(action: Avis['action']): Promise<string | null> {
	if (action === 'reactiver') {
		const err = await abonner();
		if (err) return err;
	}
	try {
		await planifier();
	} catch (e) {
		return `Les rappels n’ont pas pu être préparés : ${(e as Error).message}`;
	}
	await noterEtat({ panne: undefined, ecarte: undefined });
	return null;
}

export const ecarterAvis = (cause: Cause): Promise<void> => noterEtat({ ecarte: cause });

/** App neuve ou réinstallée, où les rappels peuvent marcher et n'ont jamais été réglés : les proposer, une seule fois. */
export async function aProposer(): Promise<boolean> {
	if (!pushPossible() || Notification.permission === 'denied') return false;
	// des heures revenues du compte ne disent rien de cet appareil : `actif` n'est jamais synchronisé
	const r = (await db.meta.get('rappels'))?.valeur as Partial<ReglagesRappels> | undefined;
	return r?.actif === undefined && !(await db.meta.get('rappels-propose'));
}
export const noterProposition = () => db.meta.put({ cle: 'rappels-propose', valeur: new Date().toISOString() });

/** Active les rappels sur cet appareil. Renvoie un message d'erreur, ou null. */
export async function activer(): Promise<string | null> {
	const err = await abonner();
	if (err) return err;
	await ecrireReglages({ ...(await lireReglages()), actif: true });
	return reparer(undefined);
}

// ------------------------------------------------------------------ le soir : ce qui reste

/** Attente après la dernière coche avant d'écrire au serveur : une série de coches ne fait qu'un appel. */
const REPOS = 30_000;

/**
 * Tient à jour le rappel de ce soir : seul le nombre de dévotions qui restent part au serveur. Suit les coches du jour ;
 * l'envoi attend une pause, ou part quand l'app se cache. Renvoie de quoi arrêter.
 */
export function suivreLeSoir(suivreLesCoches: (change: () => void) => () => void, repos = REPOS): () => void {
	let minuterie: ReturnType<typeof setTimeout> | undefined;
	let calcul: ReturnType<typeof setTimeout> | undefined;
	let attente: { quand: string; titre: string; corps: string } | null = null;

	async function calculer(): Promise<void> {
		const r = await lireReglages();
		attente = null;
		const maintenant = new Date();
		const date = iso(maintenant);
		if (!r.actif || !r.soir || a(date, r.soir) <= maintenant) return;
		const e = await lireEtat();
		if (!e.planifieLe) return;
		const { reste } = await contexte();
		if (!reste || reste.date !== date) return;
		const t = texteDuSoir('', reste.n);
		if (e.soir?.date === date && e.soir.corps === t.corps) return;
		attente = { quand: a(date, r.soir).toISOString(), ...t };
		await appareil();
	}
	async function envoyer(pressee: boolean): Promise<void> {
		clearTimeout(minuterie);
		const t = attente;
		if (!t) return;
		attente = null;
		const rep = await appeler('soir', { ...t }, pressee);
		if (rep.ok && rep.modifies) await noterEtat({ soir: { date: iso(new Date(t.quand)), corps: t.corps } });
		// fonction d'avant, ou pas de rappel du soir sur le serveur : tout replanifier
		else await planifier();
	}
	const dire = (e: unknown) => console.error('rappels', e);
	const change = () => {
		clearTimeout(calcul);
		clearTimeout(minuterie);
		calcul = setTimeout(() => calculer().catch(dire), Math.min(1500, repos));
		minuterie = setTimeout(() => envoyer(false).catch(dire), repos);
	};
	const cache = () => {
		if (document.visibilityState !== 'hidden') return;
		clearTimeout(calcul);
		envoyer(true)
			.then(calculer)
			.then(() => envoyer(true))
			.catch(dire);
	};
	document.addEventListener('visibilitychange', cache);
	const arreter = suivreLesCoches(change);
	return () => {
		arreter();
		clearTimeout(calcul);
		clearTimeout(minuterie);
		document.removeEventListener('visibilitychange', cache);
	};
}

/** Tout ce que les rappels suivent pendant que l'app est ouverte, pour la journée `date`. Renvoie de quoi arrêter. */
export function suivreRappels(date: string): () => void {
	const fin = new AbortController();
	const opts = { signal: fin.signal };
	// après l'affichage de la liste : l'ouverture n'attend jamais les rappels
	const depart = setTimeout(verifierRappels, 2500);
	const retour = () => document.visibilityState === 'visible' && void verifierRappels();
	document.addEventListener('visibilitychange', retour, opts);
	window.addEventListener('online', retour, opts);
	const soir = suivreLeSoir((change) => {
		let premier = true;
		const abo = liveQuery(() =>
			Promise.all([db.coches.where('date').equals(date).count(), db.faits.where('date').equals(date).count()])
		).subscribe({
			next: () => (premier ? (premier = false) : change()),
			error: (e) => console.error('rappels', e)
		});
		return () => abo.unsubscribe();
	});
	return () => {
		clearTimeout(depart);
		fin.abort();
		soir();
	};
}

/** Envoie une notification d'essai à cet appareil (via le serveur, dans la minute). */
export async function essai(): Promise<string | null> {
	const r = await appeler('essai');
	return r.ok ? null : (r.erreur ?? 'erreur du serveur');
}
