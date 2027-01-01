<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { tick } from 'svelte';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import Ouverture from '#lib/design/Ouverture.svelte';
	import { oeuvreDeLecture } from '#lib/illustrations.ts';
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import {
		chapitresDe,
		chargerIndexLivres,
		lireMarques,
		marquerPage,
		ouvrirLivre,
		retirer,
		ROMAINS,
		telecharger,
		voisinsDe,
		type FicheLivre,
		type Livre
	} from '#lib/livres.ts';
	import { lecturePliee } from '#lib/langues.ts';
	import { oeuvreDePage } from '#lib/oeuvre-de-page.svelte.ts';

	/** Un livre de la bibliothèque : sa table, ou un chapitre (`?ch=I-1`). Ouvrir un chapitre y pose le marque-page,
	 *  sauf depuis le passage du jour (`&passage=1`) : la lecture suivie garde sa place. */
	const id = $derived(page.params.livre ?? '');
	const cle = $derived(page.url.searchParams.get('ch'));
	const duPassage = $derived(page.url.searchParams.has('passage'));
	const laDate = dateDeLaPage({ priere: true });

	let fiche = $state<FicheLivre | null>(null);
	let livre = $state<Livre | null>(null);
	let pret = $state(false);
	let marque = $state<string | undefined>();
	let enCours = $state(false);
	let echec = $state(false);
	let titre = $state<HTMLElement>();

	$effect(() => {
		const i = id;
		pret = false;
		Promise.all([chargerIndexLivres(), ouvrirLivre(i)]).then(([x, l]) => {
			if (i !== id) return;
			fiche = x?.livres.find((f) => f.id === i) ?? null;
			livre = fiche && l;
			pret = true;
		});
	});
	const entree = $derived(fiche && cle ? chapitresDe(fiche).find((c) => c.cle === cle) : undefined);
	const partie = $derived(entree && fiche?.parties.find((p) => p.chapitres.includes(entree)));
	const chapitre = $derived(livre && cle ? livre.chapitres.find((c) => c.cle === cle) : undefined);
	const proches = $derived(fiche && cle ? voisinsDe(fiche, cle) : {});
	$effect(() => {
		const [l, c] = [id, duPassage ? undefined : chapitre?.cle];
		(c ? marquerPage(l, c) : Promise.resolve()).then(lireMarques).then((m) => (marque = m[l]?.cle));
	});
	const vue = oeuvreDePage(
		() => laDate.date,
		(d, j) =>
			fiche && !(cle && !entree)
				? oeuvreDeLecture(d, [d.lectures.pages.recueils], j, 'recueil', entree ? chapitresDe(fiche).indexOf(entree) : 0)
				: null
	);
	const lien = (c: string) => `/lecture/bibliotheque/${id}?ch=${c}`;
	const suite = (c: string) => lien(c) + (duPassage ? '&passage=1' : '');

	async function prendre() {
		enCours = true;
		echec = !(await telecharger(id));
		if (!echec) {
			livre = await ouvrirLivre(id);
			await tick();
			titre?.focus({ preventScroll: true });
		}
		enCours = false;
	}
	async function oter() {
		await retirer(id);
		await goto('/lecture/bibliotheque');
	}
</script>

<svelte:head><title>{entree?.titre ?? fiche?.titre ?? 'Bibliothèque'} — Hortus Sacrum</title></svelte:head>

<main class="page entree livre">
	<div class="page-gauche">
		{#if cle}
			<a class="retour interface" href="/lecture/bibliotheque/{id}"><Icone nom="retour" taille={16} /> Table</a>
		{:else}
			<a class="retour interface" href="/lecture/bibliotheque"><Icone nom="retour" taille={16} /> Bibliothèque</a>
		{/if}
		<div class="tete-page">
			{#if entree && partie}
				<p class="etiquette">{partie.titre}{entree.numero ? `, chapitre ${ROMAINS(entree.numero)}` : ''}</p>
				<h1>{entree.titre}</h1>
				<Ornement nom="fleuron" />
			{:else if fiche}
				<h1 bind:this={titre} tabindex="-1">{fiche.titre}</h1>
				<Ornement nom="fleuron" />
			{/if}
		</div>
		<Ouverture oeuvre={vue.oeuvre} sans={vue.sans || (pret && !fiche)}>
			{#if fiche && !cle}
				<p class="petit">
					{fiche.auteur}{#if fiche.traducteur}<br />{fiche.traducteur}{/if}
				</p>
				{#if livre && marque}<p><a class="bouton" href={lien(marque)}>Reprendre</a></p>{/if}
			{/if}
		</Ouverture>
	</div>
	<div class="page-droite">
		{#if pret && !fiche}
			<p class="centre">Ce livre n’est pas dans la bibliothèque.</p>
		{:else if pret && fiche && !livre}
			<div class="centre">
				<p>Ce livre n’est pas encore sur cet appareil.</p>
				<button class="principal" onclick={prendre} disabled={enCours}>{enCours ? 'Téléchargement…' : 'Télécharger'}</button>
				{#if echec}<p class="petit" role="alert">Le livre n’a pas pu être téléchargé. Vérifiez le réseau, puis réessayez.</p>{/if}
			</div>
		{:else if fiche && livre && !cle}
			{#each fiche.parties as p (p.titre)}
				<section>
					<h2 class="pc rub">{p.titre}</h2>
					{#if p.sousTitre}<p class="sous">{p.sousTitre}</p>{/if}
					<ol class="table">
						{#each p.chapitres as c (c.cle)}
							<li>
								<a href={lien(c.cle)} aria-current={c.cle === marque ? 'page' : undefined}
									><span class="num">{c.numero ? ROMAINS(c.numero) : ''}</span><span>{c.titre}</span></a
								>
							</li>
						{/each}
					</ol>
				</section>
			{/each}
			<p class="petit source">
				<a href={fiche.source.url} rel="noopener" target="_blank">{fiche.source.ouvrage}</a>, {fiche.source.edition}.
				{#if fiche.source.approbation}{fiche.source.approbation}{/if}
			</p>
			<p class="centre"><button class="discret" onclick={oter}>Retirer de cet appareil</button></p>
		{:else if chapitre && fiche}
			<article class="lecture">{@html lecturePliee(chapitre.corps, id)}</article>
			{#if chapitre.reflexion}
				<h2 class="pc centre">Réflexion</h2>
				<div class="lecture">{@html lecturePliee(chapitre.reflexion, id)}</div>
			{/if}
			<p class="petit source">
				{fiche.source.ouvrage}, {fiche.source.edition}, p. {chapitre.pages[0]}{chapitre.pages[1] !== chapitre.pages[0]
					? `-${chapitre.pages[1]}`
					: ''}.
			</p>
			<nav class="suite interface" aria-label="Chapitres">
				{#if proches.avant}<a href={suite(proches.avant.cle)}>‹ précédent</a>{:else}<span></span>{/if}
				{#if proches.apres}<a href={suite(proches.apres.cle)}>suivant ›</a>{/if}
			</nav>
		{:else if pret}
			<p class="centre">Ce chapitre n’est pas dans le livre.</p>
		{/if}
	</div>
</main>

<style>
	section {
		margin-bottom: var(--hs-e6);
	}
	h2 {
		margin: var(--hs-e5) 0 var(--hs-e2);
	}
	section:first-child h2 {
		margin-top: 0;
	}
	.sous {
		margin: 0 0 var(--hs-e2);
		color: var(--hs-encre-douce);
		font-style: italic;
	}
	.table {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	.table li {
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.table a {
		display: grid;
		grid-template-columns: 3.4rem 1fr;
		align-items: baseline;
		padding: 11px 0;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
	}
	.num {
		color: var(--hs-or-texte);
	}
	.table a[aria-current] {
		color: var(--hs-rubrique);
	}
	.lecture :global(p) {
		text-align: var(--hs-appui);
		hyphens: auto;
	}
	.source {
		margin-top: var(--hs-e6);
		text-align: center;
		color: var(--hs-encre-douce);
	}
	.centre {
		text-align: center;
	}
	.suite {
		display: flex;
		justify-content: space-between;
		margin-top: var(--hs-e5);
	}
	.suite a {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
	}
</style>
