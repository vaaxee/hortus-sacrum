<script lang="ts">
	import { direction } from '#lib/apparence.ts';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import { jourDu, type Jour } from '#lib/calendrier.ts';
	import { db } from '#lib/db.ts';
	import { lirePratiques } from '#lib/jardin.ts';
	import Icone from '#lib/design/Icone.svelte';
	import OeuvresDeLaPage from '#lib/design/OeuvresDeLaPage.svelte';
	import Rayon, { type Piece } from '#lib/design/Rayon.svelte';
	import { laissee, oeuvresDesRayons, rayons, sousTitre, titreCourt, type Ligne } from '#lib/galerie-devotions.ts';
	import { chargerIllustrations, selonDirection, type DonneesIllustrations } from '#lib/illustrations.ts';
	import { vivant } from '#lib/live.ts';
	import { vivantSelon } from '#lib/vivant.svelte.ts';
	import { etat, regleEnClair, type Etat } from '#lib/pratiques.ts';
	import { motsDe, normaliser } from '#lib/recherche.ts';
	import { importerPlan } from '#lib/seed.ts';
	import { chargerProgramme } from '#lib/programme/charger.ts';
	import type { Programme } from '#lib/programme/types.ts';
	import { lireTreves, treveDu } from '#lib/treve.ts';
	import type { Fait, Pratique, Texte } from '#lib/types.ts';

	/**
	 * Dévotions en galerie (docs/conception/LECTURE_ET_DEVOTIONS_2027-01-01.md) : les trois plus proches, puis un rayon par mois ;
	 * toutes les autres, avec leur règle, derrière une ligne. Une série laissée y est « à recommencer », sans reproche.
	 */
	// les roues symboliques ont leur page (/roue)
	const pratiques = vivant(async () => (await lirePratiques()).filter((p) => p.type !== 'roue'), [] as Pratique[]);
	const faits = vivant(() => db.faits.toArray(), [] as Fait[]);
	const aujourdhui = $derived(jourCourant.date);

	/** Jours de maladie ou de voyage : jamais dits manqués. */
	const treves = lireTreves();
	const parPratique = $derived.by(() => {
		const m = new Map<string, Set<string>>();
		for (const f of $faits) m.set(f.pratiqueId, (m.get(f.pratiqueId) ?? new Set()).add(f.date));
		return m;
	});
	const lignes = $derived(
		$pratiques
			.filter((p) => !p.supprimeLe && p.active)
			.map((p) => ({ p, e: etat(p, aujourdhui, parPratique.get(p.id) ?? new Set(), (d) => !!treveDu(d, treves)) }))
			.sort((a, b) => (a.e.prochaine?.date ?? '9').localeCompare(b.e.prochaine?.date ?? '9'))
	);
	const vue = $derived(rayons(lignes, aujourdhui));
	const montrees = $derived([...vue.moment, ...vue.mois.flatMap(([, l]) => l)]);

	let livrees = $state.raw<DonneesIllustrations | null>(null);
	chargerIllustrations().then((d) => (livrees = d));
	let jour = $state.raw<Jour | undefined>();
	$effect(() => {
		const d = aujourdhui;
		jourDu(d).then((j) => d === aujourdhui && (jour = j));
	});
	/** Ces prières-là seulement, et non toute la bibliothèque (6 Mo) : la page s'ouvre sans l'attendre. */
	const lireTextes = async (ids: string[]) => (await db.textes.bulkGet(ids)).filter((t): t is Texte => !!t);
	const idsDesPrieres = $derived([...new Set(montrees.flatMap((l) => l.p.textes))].join('\n'));
	const prieres = vivantSelon<Texte[] | undefined>(() => {
		const ids = idsDesPrieres.split('\n').filter(Boolean);
		return () => lireTextes(ids);
	}, undefined);
	// la première prière décide seulement une fois lue : l'œuvre ne change pas sous les yeux
	const oeuvres = $derived(
		livrees && jour && prieres.v ? oeuvresDesRayons(selonDirection(livrees, $direction), jour, montrees, prieres.v) : undefined
	);
	const pieces = (l: Ligne[]): Piece[] =>
		l.map((x) => ({
			id: x.p.id,
			href: `/devotions/${encodeURIComponent(x.p.id)}`,
			titre: titreCourt(x.p.titre),
			sous: sousTitre(x, aujourdhui),
			oeuvre: oeuvres?.get(x.p.id)
		}));
	const nomDuMois = (k: string) => {
		const m = new Date(k + '-15T12:00:00').toLocaleDateString('fr-FR', { month: 'long' });
		return m[0].toUpperCase() + m.slice(1) + (k.slice(0, 4) === aujourdhui.slice(0, 4) ? '' : ` ${k.slice(0, 4)}`);
	};

	// toutes, avec leur règle en clair ; cherchées sans accents
	let recherche = $state('');
	const mots = $derived(motsDe(recherche));
	const toutes = $derived(lignes.filter((l) => l.e.phase !== 'terminee'));
	const trouvees = $derived(
		toutes.filter(({ p }) => {
			const t = ` ${normaliser(`${p.titre} ${titreCourt(p.titre)}`)}`;
			return mots.every((m) => t.includes(` ${m}`));
		})
	);

	// pages explicatives : pratiques qui se lisent (règles, port d'un scapulaire, confréries) et non des prières du jour
	let programme = $state.raw<Programme | null>(null);
	chargerProgramme().then((x) => (programme = x));
	const EXPLICATIVES = [
		'beringer:cordon-saint-joseph',
		'jardin:heure-sainte',
		'jardin:offrandes-de-la-garde-d-honneur',
		'jardin:priere-de-la-milice-angelique',
		'jardin:acte-heroique-de-charite',
		'jardin:premiers-vendredis-du-mois',
		'jardin:premiers-samedis-du-mois',
		'jardin:treize-mardis-de-saint-antoine',
		'jardin:quinze-mardis-de-saint-dominique',
		'jardin:sept-dimanches-de-saint-joseph',
		'jardin:douze-samedis-avant-l-immaculee-conception',
		'jardin:quinze-samedis-du-rosaire'
	];
	const pagesLues = vivantSelon(() => {
		const ids = [...new Set([...(programme?.entrees.flatMap((e) => e.explication ?? []) ?? []), ...EXPLICATIVES])];
		return () => lireTextes(ids);
	}, [] as Texte[]);
	const explicatives = $derived(pagesLues.v.filter((t) => !t.supprimeLe));
	const terminees = $derived(lignes.filter((l) => l.e.phase === 'terminee'));
	const masquees = $derived($pratiques.filter((p) => !p.supprimeLe && !p.active));
	const corbeille = $derived($pratiques.filter((p) => p.supprimeLe));

	const dateCourte = (s: string) =>
		new Date(s + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
	const quand = (e: Etat) =>
		!e.prochaine ? '' : e.prochaine.date === aujourdhui ? 'aujourd’hui' : `prochain jour : ${dateCourte(e.prochaine.date)}`;

	let message = $state('');
	async function reprendrePlan() {
		const n = await importerPlan();
		message = n
			? `${n} pratique${n > 1 ? 's ajoutées' : ' ajoutée'} depuis le plan de l’année.`
			: 'Toutes les pratiques du plan sont déjà là.';
	}
</script>

<svelte:head><title>Dévotions — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<div class="tete-page">
		<h1>Dévotions</h1>
	</div>

	{#if vue.moment.length}
		<section aria-labelledby="t-moment">
			<h2 id="t-moment">En ce moment</h2>
			<Rayon pieces={pieces(vue.moment)} grand />
		</section>
	{/if}
	{#each vue.mois as [mois, l] (mois)}
		<section aria-labelledby="t-{mois}">
			<h2 id="t-{mois}">{nomDuMois(mois)}</h2>
			<Rayon pieces={pieces(l)} />
		</section>
	{/each}

	<details class="reste toutes">
		<summary>Toutes les dévotions<Icone nom="chevron" taille={18} /></summary>
		<label><span>Chercher</span><input type="search" bind:value={recherche} autocomplete="off" /></label>
		<ul class="reglee">
			{#each trouvees as l (l.p.id)}
				<li>
					<a href="/devotions/{encodeURIComponent(l.p.id)}">
						<span class="titre">{l.p.titre}</span>
						<span class="detail">{regleEnClair(l.p.regle)}{quand(l.e) ? ` ; ${quand(l.e)}` : ''}</span>
						{#if l.e.phase === 'non_commencee'}
							<span class="detail">à commencer si vous voulez</span>
						{:else if l.e.faites}
							<span class="detail chiffres-alignes"
								>{l.e.faites} sur {l.e.serie.length}{laissee(l) ? ', à recommencer si vous voulez' : ''}</span
							>
						{/if}
					</a>
				</li>
			{:else}
				<li class="vide">{mots.length ? 'Aucune dévotion à ce nom.' : 'Aucune dévotion pour l’instant.'}</li>
			{/each}
		</ul>
	</details>

	{#if explicatives.length}
		<details class="reste">
			<summary>Pages explicatives<Icone nom="chevron" taille={18} /></summary>
			<p class="petit">
				Ce qui se lit et se règle une fois : conditions des séries, scapulaire, confréries. Ce ne sont pas des prières du jour.
			</p>
			<ul class="reglee">
				{#each explicatives as t (t.id)}
					<li>
						<a href="/prieres/{encodeURIComponent(t.id)}"><span class="titre">{t.titre}</span></a>
					</li>
				{/each}
			</ul>
		</details>
	{/if}

	{#if terminees.length || masquees.length || corbeille.length}
		<details class="reste">
			<summary>Passées, masquées et corbeille<Icone nom="chevron" taille={18} /></summary>
			<ul class="reglee">
				{#each [...terminees.map((l) => l.p), ...masquees, ...corbeille] as p (p.id)}
					<li>
						<a href="/devotions/{encodeURIComponent(p.id)}">
							<span class="titre">{p.titre}</span>
							<span class="detail"
								>{p.supprimeLe
									? 'dans la corbeille'
									: !p.active
										? 'masquée'
										: parPratique.get(p.id)?.size
											? 'terminée'
											: 'passée, non commencée'}</span
							>
						</a>
					</li>
				{/each}
			</ul>
		</details>
	{/if}

	<ul class="reglee liens">
		<li><a href="/jardin"><span class="titre">Mon jardin</span></a></li>
		<li><a href="/examen"><span class="titre">L’examen particulier</span></a></li>
		<li><a href="/neuvaine"><span class="titre">Rejoindre une neuvaine</span></a></li>
		<li><a href="/profil/moi/defunts"><span class="titre">Mes défunts</span></a></li>
		<li><a href="/profil/moi/graces"><span class="titre">Carnet de grâces</span></a></li>
	</ul>
	<div class="rangee administration">
		<a class="bouton principal" href="/devotions/nouvelle">Ajouter une dévotion</a>
		<button onclick={reprendrePlan}>Reprendre le plan de l’année</button>
	</div>
	{#if message}<p class="petit" role="status">{message}</p>{/if}

	<OeuvresDeLaPage oeuvres={montrees.map((l) => oeuvres?.get(l.p.id))} />
</main>

<style>
	section {
		margin-top: var(--hs-e6);
	}
	.tete-page + section {
		margin-top: 0;
	}
	h2 {
		margin: 0 0 var(--hs-e2);
	}
	.liens,
	.administration {
		margin-top: var(--hs-e6);
	}
	li a {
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
		line-height: 1.3;
		overflow-wrap: anywhere;
	}
	.detail {
		font-size: 1rem;
		font-style: italic;
		color: var(--hs-encre-douce);
		line-height: 1.35;
	}
	li.vide {
		padding: 12px 0;
	}
	.reste {
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	.toutes {
		margin-top: var(--hs-e7);
	}
	label {
		margin-block: var(--hs-e2) var(--hs-e3);
	}
	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 52px;
		font-size: 1.1875rem;
	}
	summary :global(svg) {
		flex: none;
		transform: rotate(90deg);
		transition: transform var(--hs-duree) var(--hs-courbe);
		color: var(--hs-encre-douce);
	}
	details[open] > summary :global(svg) {
		transform: rotate(-90deg);
	}
	@media (prefers-reduced-motion: reduce) {
		summary :global(svg) {
			transition: none;
		}
	}
</style>
