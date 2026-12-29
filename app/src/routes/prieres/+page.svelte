<script lang="ts">
	import Badge from '#lib/Badge.svelte';
	import { db } from '#lib/db.ts';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import { dimensionsEffectives } from '#lib/dimensions.ts';
	import { TYPES, typesDe } from '#lib/etiquettes.ts';
	import { vivant } from '#lib/live.ts';
	import { partieDe, rangDeLaPartie } from '#lib/parties.ts';
	import { chargerClassements, chargerVocabulaire } from '#lib/programme/dimensions.ts';
	import type { ClassementTexte, Vocabulaire } from '#lib/programme/types.ts';
	import { chercher, extrait, preparer, preparerDAvance, type Lieu } from '#lib/recherche.ts';
	import { etiquetteSource } from '#lib/sources.ts';
	import type { Texte } from '#lib/types.ts';
	import { tick } from 'svelte';
	import { afterNavigate, beforeNavigate } from '$app/navigation';

	/**
	 * Prières (REFONTE § 4.5) : recherche ; filtres par thème (objets) et par type (forme), corrigeables dans la fiche de
	 * chaque prière ; parties repliées, avec leur nombre, rendues seulement une fois ouvertes.
	 * Une recherche rend une seule liste, titres d'abord (recherche.ts) ; elle est gardée au retour d'une fiche.
	 */
	const textes = vivant(() => db.textes.orderBy('ordre').toArray(), [] as Texte[]);
	let vocabulaire = $state.raw<Vocabulaire | null>(null);
	let classements = $state.raw<Record<string, ClassementTexte> | null>(null);
	chargerVocabulaire().then((v) => (vocabulaire = v));
	chargerClassements().then((c) => (classements = c));

	let recherche = $state('');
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

	/** Thèmes et types de chaque prière (dimensions effectives : réglage, relecture, classement livré, motifs). */
	const classement = $derived(
		new Map(
			$textes.map((t) => {
				const e = dimensionsEffectives(t, classements?.[t.id]);
				const forme = e.devinees.has('forme') ? undefined : e.valeurs.forme;
				return [t.id, { objets: new Set(e.valeurs.objet ?? []), types: new Set(typesDe(t, forme)) }];
			})
		)
	);

	/** Textes retenus par les filtres, hors recherche. */
	const retenus = $derived(
		$textes.filter((t) => {
			if (t.supprimeLe) return false;
			if (filtre === 'favoris' && !t.favori) return false;
			if (filtre === 'personnel' && t.origine !== 'personnel') return false;
			const c = classement.get(t.id);
			if (theme && !c?.objets.has(theme)) return false;
			return !type || !!c?.types.has(type);
		})
	);
	const enRecherche = $derived(!!recherche.trim());
	// préparées une fois, dès que le champ est touché, et non à chaque lettre
	let touche = $state(false);
	$effect(() => (touche ? preparerDAvance($textes) : undefined));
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
		return [...g.entries()].sort((a, b) => rangDeLaPartie(a[0]) - rangDeLaPartie(b[0]) || a[0].localeCompare(b[0]));
	});
	/** Un filtre ouvre les parties ; sinon elles sont repliées et ne s'ouvrent qu'au toucher. */
	const tout = $derived(!!theme || !!type || filtre !== 'tous');
	let ouvertes = $state<Record<string, boolean>>({});
	const ouverte = (p: string) => tout || !!ouvertes[p];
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
	const liens = () => [...document.querySelectorAll<HTMLAnchorElement>('main ul.reglee li > a')];
	function placeActuelle(): Place {
		const a = liens().find((e) => e.getBoundingClientRect().top >= 0);
		return { y: window.scrollY, lien: a?.getAttribute('href') ?? undefined, haut: a?.getBoundingClientRect().top };
	}
	function garder(vers: string) {
		try {
			const x = { recherche, filtre, theme, type, ouvertes, entiers, vers, place: placeActuelle() };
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
			place = x.place;
		} catch {
			/* rien de gardé */
		}
	});
	// la place se retrouve une fois la liste rendue
	$effect(() => {
		if (place === null || !$textes.length || ((theme || type) && !classements)) return;
		const p = place;
		place = null;
		tick().then(() => {
			const a = p.y > 0 ? liens().find((e) => e.getAttribute('href') === p.lien) : undefined;
			window.scrollTo(0, a ? window.scrollY + a.getBoundingClientRect().top - p.haut! : p.y);
		});
	});
	const libelleObjet = (v: string) => vocabulaire?.dimensions.objet.valeurs[v] ?? v;
</script>

<svelte:window onpagehide={() => garder('')} />

<svelte:head><title>Prières — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<div class="tete-page">
		<h1>Prières</h1>
		<Ornement nom="fleuron" />
	</div>

	<div class="barre">
		<input
			type="search"
			placeholder="Un titre, un auteur, un mot"
			bind:value={recherche}
			oninput={() => (entiers = {})}
			onfocus={() => (touche = true)}
			aria-label="Chercher une prière"
		/>
		<div class="rangee" role="group" aria-label="Filtre">
			<span class="segments">
				{#each filtres as [v, nom] (v)}
					<button type="button" aria-pressed={filtre === v} onclick={() => (filtre = v)}>{nom}</button>
				{/each}
			</span>
			<span class="espace"></span>
			<a class="bouton" href="/examen">L’examen particulier</a>
			<a class="bouton principal" href="/prieres/nouveau">Ajouter une prière</a>
		</div>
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
				<button type="button" class="brut puce" aria-pressed={type === v} onclick={() => (type = type === v ? null : v)}>{nom}</button>
			{/each}
		</div>
		<p class="petit compte">
			{nombre} prière{nombre > 1 ? 's' : ''}{tout || enRecherche ? '' : ` en ${groupes.length} parties`} ; les méditations sont dans
			<a href="/lecture/spirituel">Lecture</a>.
		</p>
	</div>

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
				<button type="button" class="discret" onclick={() => (entiers[lieu] = true)}>Voir les {liste.length - montres.length} autres</button
				>
			{/if}
		</section>
	{/each}

	{#each groupes as [partie, liste] (partie)}
		<details class="partie" open={ouverte(partie)} ontoggle={(e) => (ouvertes[partie] = e.currentTarget.open)}>
			<summary>
				<span class="nom">{partie}</span>
				<span class="nombre chiffres-alignes">{liste.length}</span>
			</summary>
			{#if ouverte(partie)}
				<ul class="reglee">
					{#each liste as t (t.id)}
						<li>
							<a href="/prieres/{encodeURIComponent(t.id)}">
								<span class="titre">
									{#if t.favori}<span class="etoile" title="Favori"><Icone nom="etoile" taille={14} /></span>{/if}{t.titre}
								</span>
								{#if t.usage}<span class="usage"><span class="pc">usage :</span> <em>{t.usage}</em></span>{/if}
							</a>
							<Badge objet={t} />
						</li>
					{/each}
				</ul>
			{/if}
		</details>
	{/each}
	{#if !nombre}<p class="petit vide">{vide}</p>{/if}
</main>

<style>
	.tete-page :global(.trait-fleuron) {
		max-width: 16rem;
	}
	.barre {
		display: grid;
		gap: var(--hs-e3);
	}
	/* une rangée de pastilles qui défile horizontalement, sans élargir la page */
	.pastilles {
		display: flex;
		gap: 6px;
		align-items: center;
		overflow-x: auto;
		padding: 5px 4px;
		margin-inline: -4px;
		scrollbar-width: none;
		/* la rangée s'efface au bord droit : on devine qu'elle continue */
		mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent);
	}
	.pastilles .etiquette {
		flex: none;
		margin-right: 4px;
	}
	.compte {
		margin: 0;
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
	li a {
		flex: 1;
		min-width: 0;
		display: grid;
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
	.usage {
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
