<script lang="ts">
	import { page } from '$app/state';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import Ouverture from '#lib/design/Ouverture.svelte';
	import { oeuvreDeLecture, sujetsDuRecueil } from '#lib/illustrations.ts';
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import { oeuvreDePage } from '#lib/oeuvre-de-page.svelte.ts';
	import { db } from '#lib/db.ts';
	import { lecturePliee } from '#lib/langues.ts';
	import { chargerRecueil, ordreDeLecture, type Recueil } from '#lib/meditations.ts';
	import {
		avecSurcharges,
		corrigerEntree,
		estLivre,
		masquerRecueil,
		RECUEILS_LIVRES,
		recueilsMasques,
		recueilsPerso,
		retablirEntree,
		toutesLesMeditations,
		versRecueil
	} from '#lib/recueils-perso.ts';
	import type { Recueil as RecueilPerso } from '#lib/types.ts';

	/**
	 * Bibliothèque des méditations : recueils livrés et recueils de l'utilisateur, leur table, la lecture d'une entrée.
	 * Éditeur (lot 11) : ajouter un recueil (/recueils/editer), corriger une entrée livrée (surcharge locale, le fichier
	 * livré n'est jamais touché), masquer un recueil livré.
	 */
	const id = $derived(page.url.searchParams.get('r'));
	const n = $derived(page.url.searchParams.get('n'));
	let version = $state(0);
	let recueil = $state<Recueil | null>(null);
	let perso = $state<RecueilPerso[]>([]);
	let masques = $state<string[]>([]);
	let filtre = $state('');
	$effect(() => {
		void version;
		Promise.all([recueilsPerso(), recueilsMasques()]).then(([p, m]) => {
			perso = p;
			masques = m;
		});
	});
	$effect(() => {
		const r = id,
			k = n;
		void version;
		recueil = null;
		if (!r) return;
		(async () => {
			const meds = await toutesLesMeditations();
			if (estLivre(r)) {
				const x = await chargerRecueil(k === null ? `index/${r}` : r);
				recueil = x && avecSurcharges(x, meds);
			} else {
				const p = await db.recueils.get(r);
				recueil = p && !p.supprimeLe ? versRecueil(p, meds) : null;
			}
		})();
	});
	const livre = $derived(!!id && estLivre(id));
	const nom = $derived(id ? (RECUEILS_LIVRES.find(([r]) => r === id)?.[1] ?? recueil?.titre ?? '') : '');
	const entree = $derived(recueil && n !== null ? recueil.entrees[Number(n)] : undefined);
	const laDate = dateDeLaPage({ priere: true });
	/** La bibliothèque, un livre (sa table), ou une entrée : la fête, le temps ou le mystère qu'elle médite. */
	const vue = oeuvreDePage(
		() => laDate.date,
		(d, j) => {
			if (!id) return oeuvreDeLecture(d, [d.lectures.pages.recueils], j);
			if (n !== null && !entree) return null;
			return oeuvreDeLecture(d, sujetsDuRecueil(d, id, entree?.cle), j, 'recueil', n === null ? undefined : Number(n));
		}
	);
	const sansAccent = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
	/** Rangs dans l'ordre de lecture (un mois va de jour en jour), pour la table et les liens « précédente » et « suivante ». */
	const ordre = $derived(ordreDeLecture(recueil?.entrees ?? []));
	const place = $derived(n === null ? -1 : ordre.indexOf(Number(n)));
	const liste = $derived(
		ordre.map((i) => ({ e: recueil!.entrees[i], i })).filter(({ e }) => !filtre || sansAccent(e.titre).includes(sansAccent(filtre)))
	);

	// correction d'une entrée livrée
	let edition = $state<{ titre: string; corps: string; pratique: string } | null>(null);
	$effect(() => {
		void entree;
		edition = null;
	});
	async function corriger() {
		if (!id || n === null || !edition) return;
		const brut = await chargerRecueil(id);
		const origine = brut?.entrees[Number(n)];
		if (!origine) return;
		await corrigerEntree(id, Number(n), origine, edition);
		edition = null;
		version++;
	}
	async function retablir() {
		if (!id || n === null) return;
		await retablirEntree(id, Number(n));
		version++;
	}
	async function basculer(r: string, masquer: boolean) {
		await masquerRecueil(r, masquer);
		version++;
	}
</script>

<svelte:head><title>Méditations — Hortus Sacrum</title></svelte:head>

<main class="page entree livre">
	<div class="page-gauche">
		{#if !id}
			<a class="retour interface" href="/prieres"><Icone nom="retour" taille={16} /> Prières</a>
			<div class="tete-page">
				<h1>Méditations</h1>
				<Ornement nom="fleuron" />
			</div>
		{:else if n === null}
			<a class="retour interface" href="/recueils"><Icone nom="retour" taille={16} /> Méditations</a>
			<div class="tete-page"><h1>{nom || id}</h1></div>
		{:else if entree}
			<a class="retour interface" href="/recueils?r={id}"><Icone nom="retour" taille={16} /> Table</a>
			<div class="tete-page">
				<h1>{entree.titre}</h1>
				<Ornement nom="fleuron" />
			</div>
		{/if}
		<Ouverture oeuvre={vue.oeuvre} sans={vue.sans || (n !== null && !!recueil && !entree)}>
			{#if !id}
				<p class="petit">
					La méditation du jour est choisie d’elle-même. Ici, on peut lire n’importe quel recueil, en ajouter un, ou corriger une entrée.
				</p>
			{:else if n === null}
				{#if !livre && recueil}<p><a class="petit" href="/recueils/editer?id={id}">Modifier ce recueil</a></p>{/if}
			{:else if recueil}<p class="petit">{recueil.auteur}, <em>{recueil.titre}</em></p>{/if}
		</Ouverture>
	</div>
	<div class="page-droite">
		{#if !id}
			<ul class="recueils">
				{#each RECUEILS_LIVRES.filter(([r]) => !masques.includes(r)) as [r, titre] (r)}
					<li>
						<a class="nom" href="/recueils?r={r}">{titre}</a>
						<button class="discret" onclick={() => basculer(r, true)} aria-label="Masquer {titre}">masquer</button>
					</li>
				{/each}
			</ul>
			<h2 class="pc">Mes recueils</h2>
			{#if perso.length}
				<ul class="recueils">
					{#each perso as r (r.id)}
						<li>
							<a class="nom" href="/recueils?r={r.id}"
								>{r.titre}{#if r.auteur}<span class="petit">{r.auteur}</span>{/if}</a
							>
							<a class="bouton discret" href="/recueils/editer?id={r.id}">modifier</a>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="petit">Aucun recueil ajouté.</p>
			{/if}
			<p><a class="bouton" href="/recueils/editer">Ajouter un recueil</a></p>
			{#if masques.length}
				<details class="masques">
					<summary class="petit">Recueils masqués ({masques.length})</summary>
					<ul class="recueils">
						{#each RECUEILS_LIVRES.filter(([r]) => masques.includes(r)) as [r, titre] (r)}
							<li>
								<span class="nom">{titre}</span>
								<button class="discret" onclick={() => basculer(r, false)} aria-label="Afficher {titre}">afficher</button>
							</li>
						{/each}
					</ul>
				</details>
			{/if}
		{:else if n === null}
			<input type="search" placeholder="Chercher un titre" bind:value={filtre} aria-label="Chercher un titre" />
			<!-- l’ouverture d’un mois (J:0) porte le numéro 0 : le « Premier jour » garde le 1 -->
			<ol class="table" start={liste[0]?.e.cle === 'J:0' ? 0 : 1}>
				{#each liste as { e, i } (i)}<li>
						<a href="/recueils?r={id}&n={i}">{e.titre || '(sans titre)'}</a>{#if e.tome}<span class="petit">
								t. {e.tome}{e.page ? `, p. ${e.page}` : ''}</span
							>{/if}{#if e.corrige}<span class="petit"> · corrigée</span>{/if}
					</li>{/each}
			</ol>
		{:else if entree}
			{#if edition}
				<form
					class="edition"
					onsubmit={(ev) => {
						ev.preventDefault();
						corriger();
					}}
				>
					<p class="petit">
						La correction reste sur vos appareils ; le texte livré n’est pas modifié et peut être rétabli. Recopier le texte de l’édition
						ancienne, sans le réécrire.
					</p>
					<label>Titre <input bind:value={edition.titre} /></label>
					<label>Texte <textarea rows="16" bind:value={edition.corps}></textarea></label>
					<label>Pratique ou résolution <textarea rows="3" bind:value={edition.pratique}></textarea></label>
					<div class="actions">
						<button class="bouton" type="submit">Enregistrer la correction</button>
						<button class="discret" type="button" onclick={() => (edition = null)}>Annuler</button>
					</div>
				</form>
			{:else}
				{#if entree.sommaire}<details class="sommaire">
						<summary class="pc">Sommaire pour la veille au soir</summary>
						<div class="lecture">{@html lecturePliee(entree.sommaire, id ?? '')}</div>
					</details>{/if}
				<div class="lecture">{@html lecturePliee(entree.corps, id ?? '')}</div>
				{#if entree.pratique}
					<h2 class="pc">Pratique</h2>
					<div class="lecture">{@html lecturePliee(entree.pratique, id ?? '')}</div>
				{/if}
				<p class="petit source">
					{recueil?.auteur}, <em>{recueil?.titre}</em>{#if entree.tome}, t. {entree.tome}{/if}{#if entree.page}, p. {entree.page}{/if}. {recueil?.provenance}.
				</p>
				{#if livre}
					<p class="interface actions">
						<button
							class="discret"
							onclick={() => (edition = { titre: entree.titre, corps: entree.corps, pratique: entree.pratique ?? '' })}
							>Corriger cette entrée</button
						>
						{#if entree.corrige}<span class="petit">Corrigée par vous.</span>
							<button class="discret" onclick={retablir}>Rétablir le texte livré</button>{/if}
					</p>
				{/if}
			{/if}
			<nav class="suite interface">
				{#if place > 0}<a href="/recueils?r={id}&n={ordre[place - 1]}">‹ précédente</a>{/if}
				{#if place < ordre.length - 1}<a href="/recueils?r={id}&n={ordre[place + 1]}">suivante ›</a>{/if}
			</nav>
		{/if}
	</div>
</main>

<style>
	.retour {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		text-decoration: none;
		color: var(--hs-encre-douce);
		min-height: 44px;
	}
	.recueils {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.recueils li {
		display: flex;
		align-items: center;
		gap: var(--hs-e2);
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.nom {
		flex: 1;
		min-width: 0;
		padding: 11px 0;
		color: inherit;
		text-decoration: none;
	}
	.nom .petit {
		display: block;
	}
	.table {
		padding-left: 2.2rem;
	}
	.table li {
		margin: 0.5rem 0;
	}
	.table li::marker {
		color: var(--hs-encre-douce);
	}
	.lecture :global(p) {
		text-align: var(--hs-appui);
		hyphens: auto;
	}
	.lecture :global(h2) {
		text-align: center;
		font-variant: small-caps;
		letter-spacing: 0.04em;
		font-size: 1.15rem;
	}
	.sommaire {
		border-block: var(--hs-cheveu) solid var(--hs-filet);
		margin-bottom: var(--hs-e5);
	}
	.sommaire summary {
		padding: 10px 0;
		color: var(--hs-encre-douce);
		cursor: pointer;
	}
	.source {
		margin-top: var(--hs-e6);
		color: var(--hs-encre-douce);
	}
	.suite {
		display: flex;
		justify-content: space-between;
		margin-top: var(--hs-e5);
	}
	input[type='search'] {
		width: 100%;
		margin: var(--hs-e3) 0;
	}
	.masques {
		margin-top: var(--hs-e5);
	}
	.edition {
		display: grid;
		gap: var(--hs-e3);
	}
	.edition label {
		display: grid;
		gap: var(--hs-e1, 4px);
	}
	.edition input,
	.edition textarea {
		width: 100%;
		font: inherit;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--hs-e3);
	}
</style>
