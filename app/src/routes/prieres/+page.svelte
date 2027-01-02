<script lang="ts">
	import { direction } from '#lib/apparence.ts';
	import { jourDu, type Jour } from '#lib/calendrier.ts';
	import { db, estModifie } from '#lib/db.ts';
	import Icone from '#lib/design/Icone.svelte';
	import OeuvresDeLaPage from '#lib/design/OeuvresDeLaPage.svelte';
	import Rayon, { type Piece } from '#lib/design/Rayon.svelte';
	import { dimensionsEffectives } from '#lib/dimensions.ts';
	import { TYPES, typesDe } from '#lib/etiquettes.ts';
	import { titreCourt } from '#lib/galerie-devotions.ts';
	import { oeuvresDesPortes, oeuvresDesPrieres, porteDe, pourCeMoment, RAYONS, repondALaPorte } from '#lib/galerie-prieres.ts';
	import { chargerIllustrations, selonDirection, type DonneesIllustrations } from '#lib/illustrations.ts';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import { partieDe, rangDeLaPartie } from '#lib/parties.ts';
	import { dernieresOuvertes, favorisConnus, retenirFavoris } from '#lib/prieres-vues.ts';
	import { chargerClassements, chargerCycles, chargerVocabulaire } from '#lib/programme/dimensions.ts';
	import type { ClassementTexte, Cycles, Vocabulaire } from '#lib/programme/types.ts';
	import { chercher, extrait, preparer, preparerDAvance, type Lieu } from '#lib/recherche.ts';
	import { etiquetteSource } from '#lib/sources.ts';
	import type { Texte } from '#lib/types.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';
	import { tick } from 'svelte';
	import { afterNavigate, beforeNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';

	/**
	 * Prières en galerie (docs/conception/LECTURE_ET_DEVOTIONS_2027-01-01.md) : la recherche ; trois prières pour ce moment ; les
	 * vôtres ; des portes par besoin (`?porte=`) ; toutes les prières derrière une ligne, parties repliées. Les filtres par thème
	 * (objets) et par type (forme), corrigeables dans la fiche, viennent quand on touche la recherche. Une recherche rend une
	 * seule liste, titres d'abord (recherche.ts) ; l'état est gardé au retour d'une fiche.
	 */
	const porte = $derived(porteDe(page.url.searchParams.get('porte')));
	let vocabulaire = $state.raw<Vocabulaire | null>(null);
	let classements = $state.raw<Record<string, ClassementTexte> | null>(null);
	chargerVocabulaire().then((v) => (vocabulaire = v));
	chargerClassements().then((c) => (classements = c ?? {}));

	let recherche = $state('');
	let toutesOuvertes = $state(false);
	let choixOuvert = $state(false);
	let filtre: 'tous' | 'favoris' | 'personnel' = $state('tous');
	const filtres: ['tous' | 'favoris' | 'personnel', string][] = [
		['tous', 'Toutes'],
		['favoris', 'Favoris'],
		['personnel', 'Mes ajouts']
	];
	const THEMES = [
		'trinite',
		'jesus-christ',
		'eucharistie',
		'sacre-coeur',
		'passion',
		'sainte-vierge',
		'saint-joseph',
		'anges',
		'saints',
		'ames-du-purgatoire',
		'sainte-face'
	];
	let theme = $state<string | null>(null);
	let type = $state<string | null>(null);

	let touche = $state(false);
	/** La bibliothèque (6 Mo) n'est lue que pour une liste : les arches s'affichent sans l'attendre. */
	const enRecherche = $derived(!porte && !!recherche.trim());
	const tout = $derived(!porte && (!!theme || !!type || filtre !== 'tous'));
	const enListe = $derived(!!porte || enRecherche || tout);
	const lire = $derived(enListe || touche || toutesOuvertes);
	const textes = vivantSelon<Texte[]>(() => {
		const l = lire;
		return async () => (l ? db.textes.orderBy('ordre').toArray() : []);
	}, []);

	/** Thèmes et types de chaque prière (dimensions effectives : réglage, relecture, classement livré, motifs). */
	const classement = $derived(
		new Map(
			textes.v.map((t) => {
				const e = dimensionsEffectives(t, classements?.[t.id]);
				const forme = e.devinees.has('forme') ? undefined : e.valeurs.forme;
				return [t.id, { objets: new Set(e.valeurs.objet ?? []), types: new Set(typesDe(t, forme)) }];
			})
		)
	);

	/** Textes retenus par les filtres, hors recherche. */
	const retenus = $derived(
		textes.v.filter((t) => {
			if (t.supprimeLe) return false;
			if (porte) return repondALaPorte(t, porte, classements?.[t.id]);
			if (filtre === 'favoris' && !t.favori) return false;
			if (filtre === 'personnel' && t.origine !== 'personnel') return false;
			if (!theme && !type) return true;
			const c = classement.get(t.id);
			if (theme && !c?.objets.has(theme)) return false;
			return !type || !!c?.types.has(type);
		})
	);
	// préparées une fois, dès que le champ est touché, et non à chaque lettre
	$effect(() => (touche ? preparerDAvance(textes.v) : undefined));
	const fiches = $derived(enRecherche ? preparer(retenus) : []);
	const resultats = $derived(chercher(fiches, recherche));
	const LIEUX: [Lieu, string][] = [
		['titre', 'Dans le titre'],
		['ouvrage', 'Auteur, ouvrage ou partie'],
		['texte', 'Dans le texte']
	];
	/** Lignes montrées par lieu avant « Voir les autres ». */
	const PREMIERS = 40;
	let entiers = $state<Partial<Record<Lieu, boolean>>>({});
	const parLieu = $derived(
		LIEUX.map(([lieu, nom]) => {
			const liste = resultats.filter((r) => r.lieu === lieu);
			return { lieu, nom, liste, montres: entiers[lieu] ? liste : liste.slice(0, PREMIERS) };
		}).filter((x) => x.liste.length)
	);

	const groupes = $derived.by(() => {
		const g = new Map<string, Texte[]>();
		for (const t of enRecherche ? [] : retenus) {
			const k = partieDe(t);
			g.set(k, [...(g.get(k) ?? []), t]);
		}
		// derrière une porte, ses parties à elle d'abord
		const siennes = (p: string) => Number(!porte?.parties?.includes(p));
		return [...g.entries()].sort(
			([a], [b]) => (porte ? siennes(a) - siennes(b) : 0) || rangDeLaPartie(a) - rangDeLaPartie(b) || a.localeCompare(b)
		);
	});
	/** Derrière une porte, peu de prières : une seule liste. */
	const courte = $derived(!!porte && retenus.length <= PREMIERS);
	/** Un filtre ouvre les parties ; sinon elles sont repliées et ne s'ouvrent qu'au toucher. */
	let ouvertes = $state<Record<string, boolean>>({});
	const cle = (p: string) => `${porte?.id ?? (tout ? 'filtre' : '')}|${p}`;
	const ouverte = (p: string) => ouvertes[cle(p)] ?? tout;
	/** La liste est lue (et les dimensions relues, qu'une porte ou un filtre interroge). */
	const prete = $derived(!!textes.v.length && (!!classements || !(porte || theme || type)));
	const nombre = $derived(enRecherche ? resultats.length : retenus.length);
	const vide = $derived(
		enRecherche
			? 'Aucune prière ne répond à cette recherche.'
			: (filtre as string) === 'favoris'
				? 'Aucun favori pour l’instant. Ouvrez une prière et ajoutez-la aux favoris.'
				: (filtre as string) === 'personnel'
					? 'Vous n’avez encore rien ajouté. «\u00a0Ajouter une prière\u00a0» ouvre la saisie.'
					: 'Aucune prière ne répond à cette recherche.'
	);

	// l'état de la page, gardé le temps d'ouvrir une fiche et d'en revenir (ou d'un rechargement)
	const CLE = 'prieres-recherche';
	/** La première prière sous les yeux et sa hauteur (les hauteurs changent quand les polices arrivent) ; `y`, à défaut. */
	interface Place {
		y: number;
		lien?: string;
		haut?: number;
	}
	let place = $state.raw<Place | null>(null);
	const liens = () => [...document.querySelectorAll<HTMLAnchorElement>('main ul li > a')];
	function placeActuelle(): Place {
		const a = liens().find((e) => e.getBoundingClientRect().top >= 0);
		return { y: window.scrollY, lien: a?.getAttribute('href') ?? undefined, haut: a?.getBoundingClientRect().top };
	}
	function garder(vers: string) {
		try {
			const x = { recherche, filtre, theme, type, ouvertes, entiers, toutesOuvertes, porte: porte?.id, vers, place: placeActuelle() };
			sessionStorage.setItem(CLE, JSON.stringify(x));
		} catch {
			/* stockage indisponible */
		}
	}
	beforeNavigate((n) => {
		if (!n.willUnload) garder(n.to?.route.id ?? '');
	});
	afterNavigate((n) => {
		const recharge = n.type === 'enter' && performance.getEntriesByType('navigation')[0]?.toJSON().type === 'reload';
		const deLaFiche = !!n.from?.route.id?.startsWith('/prieres/');
		if (!recharge && !deLaFiche && n.type !== 'popstate') return;
		try {
			const x = JSON.parse(sessionStorage.getItem(CLE) ?? 'null');
			if (!x || (deLaFiche && n.type !== 'popstate' && !x.vers.startsWith('/prieres/'))) return;
			({ recherche, filtre, theme, type, ouvertes, entiers } = x);
			toutesOuvertes = !!x.toutesOuvertes;
			choixOuvert = !!(theme || type);
			place = x.place;
			// « Prières », en haut d'une fiche, ramène à la porte d'où l'on venait
			if (x.porte && x.porte !== porte?.id)
				goto(`/prieres?porte=${x.porte}`, { replace: true, reset: false }).catch((e) => console.error(e));
		} catch {
			/* rien de gardé */
		}
	});
	// la place se retrouve une fois la liste rendue
	$effect(() => {
		if (place === null || (lire ? !prete : !proposees)) return;
		const p = place;
		place = null;
		tick().then(() => {
			const a = p.y > 0 ? liens().find((e) => e.getAttribute('href') === p.lien) : undefined;
			window.scrollTo(0, a ? window.scrollY + a.getBoundingClientRect().top - p.haut! : p.y);
		});
	});
	// ---- la galerie ----
	const aujourdhui = $derived(jourCourant.date);
	const heure = $derived((jourCourant.version, new Date().getHours()));
	let jour = $state.raw<Jour | null | undefined>();
	let cycles = $state.raw<Cycles | null | undefined>();
	let livrees = $state.raw<DonneesIllustrations | null>(null);
	chargerCycles().then((c) => (cycles = c));
	chargerIllustrations().then((d) => (livrees = d));
	$effect(() => {
		const d = aujourdhui;
		jourDu(d).then((j) => d === aujourdhui && (jour = j ?? null));
	});
	const leJour = $derived(jour?.date === aujourdhui ? jour : { date: aujourdhui });
	const choix = $derived(jour === undefined || cycles === undefined ? undefined : pourCeMoment(leJour, heure, cycles));

	// « Vos prières » : favoris, ajouts, dernières ouvertes ; les favoris connus d'abord, puis ceux que dit la base
	let favoris = $state.raw(favorisConnus());
	const recentes = dernieresOuvertes();
	$effect(() => {
		const plusTard = setTimeout(async () => {
			const ids = await db.textes.filter((t) => !!t.favori && !t.supprimeLe).primaryKeys();
			retenirFavoris(ids);
			if (ids.join() !== favoris.join()) favoris = ids;
		}, 1200);
		return () => clearTimeout(plusTard);
	});
	/** Arches de « Vos prières » ; au-delà, un bouton mène à tous les favoris. */
	const LES_VOTRES = 9;
	const vues = vivantSelon<{ proposees: Texte[]; votres: Texte[] } | undefined>(() => {
		const ids = choix?.map((c) => c.id);
		const aVous = [...favoris, ...recentes];
		return async () => {
			if (!ids) return undefined;
			const presents = async (l: string[]) => (await db.textes.bulkGet(l)).filter((t): t is Texte => !!t && !t.supprimeLe);
			const ajouts = await db.textes.where('origine').equals('personnel').primaryKeys();
			const votres = (await presents([...new Set([...aVous, ...ajouts])])).filter((t) => t.favori || !ids.includes(t.id));
			return { proposees: await presents(ids), votres };
		};
	}, undefined);
	const votres = $derived((vues.v?.votres ?? []).toSorted((a, b) => Number(!!b.favori) - Number(!!a.favori)).slice(0, LES_VOTRES));
	const proposees = $derived(vues.v?.proposees.filter((t) => !votres.some((v) => v.id === t.id)));

	const illustrations = $derived(livrees && selonDirection(livrees, $direction));
	const desPortes = $derived(illustrations ? oeuvresDesPortes(illustrations) : undefined);
	const objetsDe = (t: Texte) => {
		const choisi = choix?.find((c) => c.id === t.id)?.objets;
		if (choisi?.length) return choisi;
		const { valeurs, devinees } = dimensionsEffectives(t, classements?.[t.id]);
		return devinees.has('objet') ? [] : (valeurs.objet ?? []);
	};
	const desPrieres = $derived(
		illustrations && desPortes && proposees && jour !== undefined && classements
			? oeuvresDesPrieres(
					illustrations,
					leJour,
					[...proposees, ...votres].map((t) => ({ t, objets: objetsDe(t) })),
					desPortes.values()
				)
			: undefined
	);
	const piece = (t: Texte, sous?: string): Piece => ({
		id: t.id,
		href: `/prieres/${encodeURIComponent(t.id)}`,
		titre: titreCourt(t.titre),
		sous,
		oeuvre: desPrieres?.get(t.id)
	});
	const montrees = $derived([...[...(proposees ?? []), ...votres].map((t) => desPrieres?.get(t.id)), ...(desPortes?.values() ?? [])]);
	function toutEffacer() {
		recherche = '';
		filtre = 'tous';
		theme = type = null;
		touche = choixOuvert = false;
	}
	const libelleObjet = (v: string) => vocabulaire?.dimensions.objet.valeurs[v] ?? v;
</script>

<svelte:window onpagehide={() => garder('')} />

<svelte:head><title>{porte?.titre ?? 'Prières'} — Hortus Sacrum</title></svelte:head>

{#snippet lignes(liste: Texte[])}
	<ul class="reglee">
		{#each liste as t (t.id)}
			<li>
				<a href="/prieres/{encodeURIComponent(t.id)}">
					<span class="titre">
						{#if t.favori}<span class="etoile" title="Favori"><Icone nom="etoile" taille={14} /></span>{/if}{t.titre}
					</span>
					{#if t.usage}<span class="usage"><span class="pc">usage :</span> <em>{t.usage}</em></span>{/if}
					<span class="origine">{etiquetteSource(t)}{estModifie(t) ? ' · modifié' : ''}</span>
				</a>
			</li>
		{/each}
	</ul>
{/snippet}
{#snippet parties()}
	{#each groupes as [partie, liste] (partie)}
		<details class="partie" open={ouverte(partie)} ontoggle={(e) => (ouvertes[cle(partie)] = e.currentTarget.open)}>
			<summary>
				<span class="nom">{partie}</span>
				<span class="nombre chiffres-alignes">{liste.length}</span>
			</summary>
			{#if ouverte(partie)}{@render lignes(liste)}{/if}
		</details>
	{/each}
{/snippet}

<main class="page entree">
	{#if porte}
		<a class="retour" href="/prieres"><Icone nom="retour" taille={16} /> Prières</a>
		<div class="tete-page"><h1>{porte.titre}</h1></div>
	{:else}
		<div class="tete-page"><h1>Prières</h1></div>
		<div class="barre">
			<input
				type="search"
				placeholder="Un titre, un auteur, un mot"
				bind:value={recherche}
				oninput={() => (entiers = {})}
				onfocus={() => (touche = true)}
				aria-label="Chercher une prière"
			/>
			{#if touche || enListe}
				<div class="filtres">
					<div class="pastilles" role="group" aria-label="Filtre">
						{#each filtres as [v, nom] (v)}
							<button type="button" class="brut puce" aria-pressed={filtre === v} onclick={() => (filtre = v)}>{nom}</button>
						{/each}
					</div>
					<details class="choix" bind:open={choixOuvert}>
						<summary>Par thème ou par type<Icone nom="chevron" taille={18} /></summary>
						<div class="pastilles" role="group" aria-label="Thème">
							<span class="etiquette">Thème</span>
							{#each THEMES as v (v)}
								<button type="button" class="brut puce" aria-pressed={theme === v} onclick={() => (theme = theme === v ? null : v)}
									>{libelleObjet(v)}</button
								>
							{/each}
						</div>
						<div class="pastilles" role="group" aria-label="Type">
							<span class="etiquette">Type</span>
							{#each TYPES as [v, nom] (v)}
								<button type="button" class="brut puce" aria-pressed={type === v} onclick={() => (type = type === v ? null : v)}
									>{nom}</button
								>
							{/each}
						</div>
					</details>
					<button type="button" class="discret" onclick={toutEffacer}>Fermer la recherche</button>
				</div>
			{/if}
		</div>
	{/if}

	{#if enListe}
		{#if prete}
			<p class="petit compte" role="status">{nombre} prière{nombre > 1 ? 's' : ''}</p>
		{/if}
		{#each parLieu as { lieu, nom, liste, montres } (lieu)}
			<section class="lieu" aria-labelledby="lieu-{lieu}">
				<h2 class="etiquette" id="lieu-{lieu}">{nom} <span class="nombre chiffres-alignes">{liste.length}</span></h2>
				<ul class="reglee">
					{#each montres as { t } (t.id)}
						{@const passage = lieu === 'texte' ? extrait(t, recherche) : null}
						<li>
							<a href="/prieres/{encodeURIComponent(t.id)}">
								<span class="titre">
									{#if t.favori}<span class="etoile" title="Favori"><Icone nom="etoile" taille={14} /></span>{/if}{t.titre}
								</span>
								{#if passage}<span class="passage"
										>{#each passage as m, i (i)}{#if m.trouve}<mark>{m.s}</mark>{:else}{m.s}{/if}{/each}</span
									>{/if}
								<span class="origine">{partieDe(t)} · {etiquetteSource(t)}</span>
							</a>
						</li>
					{/each}
				</ul>
				{#if montres.length < liste.length}
					<button type="button" class="discret" onclick={() => (entiers[lieu] = true)}
						>Voir les {liste.length - montres.length} autres</button
					>
				{/if}
			</section>
		{/each}

		{#if courte}{@render lignes(groupes.flatMap(([, l]) => l))}{:else}{@render parties()}{/if}
		{#if prete && !nombre}<p class="petit vide">{vide}</p>{/if}
	{:else}
		{#if !vues.v || proposees?.length}
			<section aria-labelledby="t-moment">
				<h2 id="t-moment">Pour ce moment</h2>
				{#if proposees}
					<Rayon pieces={proposees.map((t) => piece(t, choix?.find((c) => c.id === t.id)?.pourquoi))} grand />
				{:else}
					<div class="attente" aria-hidden="true"></div>
				{/if}
			</section>
		{/if}
		{#if votres.length}
			<section aria-labelledby="t-votres">
				<h2 id="t-votres">Vos prières</h2>
				<Rayon
					pieces={votres.map((t) => piece(t, t.favori ? 'favori' : t.origine === 'personnel' ? 'votre ajout' : 'ouverte récemment'))}
				/>
				{#if favoris.length > LES_VOTRES}
					<button type="button" class="discret" onclick={() => (filtre = 'favoris')}>Tous vos favoris</button>
				{/if}
			</section>
		{/if}
		{#each RAYONS as r, i (r.titre)}
			<section aria-labelledby="t-rayon-{i}">
				<h2 id="t-rayon-{i}">{r.titre}</h2>
				<Rayon pieces={r.portes.map((p) => ({ id: p.id, href: `/prieres?porte=${p.id}`, titre: p.titre, oeuvre: desPortes?.get(p.id) }))} />
			</section>
		{/each}

		<details class="reste toutes" bind:open={toutesOuvertes}>
			<summary>Toutes les prières<Icone nom="chevron" taille={18} /></summary>
			{#if toutesOuvertes && prete}
				<p class="petit compte">
					{nombre} prières en {groupes.length} parties ; les méditations sont dans <a href="/lecture/spirituel">Lecture</a>.
				</p>
				{@render parties()}
			{/if}
		</details>
		<ul class="reglee liens">
			<li><a href="/examen"><span class="titre">L’examen particulier</span></a></li>
			<li><a href="/prieres/nouveau"><span class="titre">Ajouter une prière</span></a></li>
		</ul>
		<OeuvresDeLaPage oeuvres={montrees} />
	{/if}
</main>

<style>
	.barre,
	.filtres {
		display: grid;
		gap: var(--hs-e3);
	}
	.pastilles {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 6px;
		align-items: center;
	}
	.choix .pastilles {
		margin-block: var(--hs-e2) var(--hs-e3);
	}
	.pastilles .etiquette {
		flex-basis: 100%;
	}
	.filtres .discret {
		justify-self: start;
	}
	section {
		margin-top: var(--hs-e6);
	}
	h2 {
		margin: 0 0 var(--hs-e2);
	}
	/* la place du premier rayon, pour que rien ne saute quand il arrive */
	.attente {
		height: 26rem;
	}
	.liens {
		margin-top: var(--hs-e6);
	}
	.toutes {
		margin-top: var(--hs-e7);
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	.choix > summary,
	.toutes > summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 52px;
		font-size: 1.1875rem;
	}
	.choix > summary :global(svg),
	.toutes > summary :global(svg) {
		flex: none;
		transform: rotate(90deg);
		transition: transform var(--hs-duree) var(--hs-courbe);
		color: var(--hs-encre-douce);
	}
	.choix[open] > summary :global(svg),
	.toutes[open] > summary :global(svg) {
		transform: rotate(-90deg);
	}
	.choix > summary {
		min-height: 44px;
		font-size: 1.0625rem;
	}
	@media (prefers-reduced-motion: reduce) {
		.choix > summary :global(svg),
		.toutes > summary :global(svg) {
			transition: none;
		}
	}
	.compte {
		margin: var(--hs-e4) 0 0;
	}
	.partie {
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.partie:first-of-type {
		margin-top: var(--hs-e5);
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	.partie summary {
		display: flex;
		align-items: baseline;
		gap: 12px;
		padding: 12px 0;
		min-height: 44px;
		cursor: pointer;
	}
	.partie .nom {
		flex: 1;
		font-size: 1.125rem;
	}
	.partie .nombre {
		color: var(--hs-encre-douce);
		font-size: 0.875rem;
	}
	.reglee a {
		flex: 1;
		min-width: 0;
		display: grid;
		align-content: center;
		min-height: 44px;
		padding: 10px 0;
		text-decoration: none;
		color: var(--hs-encre);
	}
	.titre {
		overflow-wrap: anywhere;
		line-height: 1.3;
	}
	.etoile {
		color: var(--hs-or);
		margin-right: 6px;
		vertical-align: -1px;
	}
	/* les notes d'un texte peuvent tenir en dix lignes : entières sur sa fiche */
	.usage {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		font-size: 1rem;
		color: var(--hs-encre-douce);
		line-height: 1.35;
	}
	.usage .pc {
		color: var(--hs-rubrique);
	}
	.lieu {
		margin-top: var(--hs-e5);
	}
	.lieu h2 {
		margin: 0;
	}
	.lieu .nombre {
		margin-left: 6px;
		font-size: 0.875rem;
	}
	.passage {
		font-size: 1rem;
		line-height: 1.35;
		color: var(--hs-encre-douce);
		overflow-wrap: anywhere;
	}
	.passage mark {
		background: none;
		color: var(--hs-rubrique);
	}
	.origine {
		font-size: 0.875rem;
		color: var(--hs-encre-douce);
	}
	.vide {
		margin-top: var(--hs-e6);
		text-align: center;
	}
</style>
