<script lang="ts">
	import { tick } from 'svelte';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import Ouverture from '#lib/design/Ouverture.svelte';
	import { oeuvreDeLecture } from '#lib/illustrations.ts';
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import {
		chargerIndexLivres,
		choisirPassage,
		enClairChapitre,
		lireMarques,
		lirePassage,
		livresGardes,
		ouvrirLivre,
		passagesDe,
		rangDuPassage,
		telecharger,
		type FicheLivre,
		type MarquesLivres,
		type Passage
	} from '#lib/livres.ts';
	import { lecturePliee } from '#lib/langues.ts';
	import { oeuvreDePage } from '#lib/oeuvre-de-page.svelte.ts';

	/**
	 * La grande bibliothèque : les livres spirituels, à télécharger un par un, chacun avec son marque-page. Rien d'elle n'entre
	 * dans Aujourd'hui ni dans le compte des lectures du jour.
	 */
	const laDate = dateDeLaPage({ priere: true });
	const date = $derived(laDate.date);
	const vue = oeuvreDePage(
		() => date,
		(d, j) => oeuvreDeLecture(d, [d.lectures.pages.recueils], j)
	);

	let livres = $state<FicheLivre[] | null>(null);
	let absent = $state(false);
	let gardes = $state<string[]>([]);
	let marques = $state<MarquesLivres>({});
	let enCours = $state<string | null>(null);
	let echec = $state<string | null>(null);
	let pris = $state('');
	let choisi = $state('');
	let passage = $state<(Passage & { livre: FicheLivre }) | null>(null);

	$effect(() => {
		chargerIndexLivres().then(async (x) => {
			if (!x) return void (absent = true);
			[gardes, marques] = await Promise.all([livresGardes(x.livres.map((l) => l.id)), lireMarques()]);
			livres = x.livres;
		});
	});
	async function voirPassage(d: string, tous: FicheLivre[]) {
		const p = await lirePassage();
		choisi = p?.livre ?? '';
		const f = tous.find((l) => l.id === p?.livre);
		const l = f && (await ouvrirLivre(f.id));
		if (!p || !f || !l) return void (passage = null);
		const liste = passagesDe(l);
		if (d === date) passage = { ...liste[rangDuPassage(p.depuis, d, liste.length)], livre: f };
	}
	$effect(() => {
		if (livres) voirPassage(date, livres);
	});

	async function prendre(id: string) {
		enCours = id;
		echec = null;
		pris = '';
		if (await telecharger(id)) {
			gardes = [...gardes, id];
			pris = livres?.find((l) => l.id === id)?.titre ?? '';
			if (livres) await voirPassage(date, livres);
			await tick();
			document.getElementById(`ouvrir-${id}`)?.focus();
		} else echec = id;
		enCours = null;
	}
	async function choisir(id: string) {
		await choisirPassage(id || null, date);
		if (livres) await voirPassage(date, livres);
	}
	const poids = (ko: number) => `${(ko / 1000).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} Mo`;
	const prets = $derived((livres ?? []).filter((l) => gardes.includes(l.id)));
</script>

<svelte:head><title>Bibliothèque — Hortus Sacrum</title></svelte:head>

<main class="page entree livre">
	<div class="page-gauche">
		<a class="retour interface" href="/lecture"><Icone nom="retour" taille={16} /> Lecture</a>
		<div class="tete-page">
			<h1>Bibliothèque</h1>
			<Ornement nom="fleuron" />
		</div>
		<Ouverture oeuvre={vue.oeuvre} sans={vue.sans}>
			<p class="petit">Chaque livre se télécharge une fois, puis se lit sans réseau. Votre page est gardée.</p>
		</Ouverture>
	</div>
	<div class="page-droite">
		{#if livres}
			<ul class="livres">
				{#each livres as l (l.id)}
					{@const la = gardes.includes(l.id)}
					{@const m = marques[l.id]}
					<li>
						<svelte:element this={la ? 'a' : 'div'} class="nom" href={la ? `/lecture/bibliotheque/${l.id}` : undefined}>
							<strong>{l.titre}</strong>
							<span>{l.traducteur ?? l.auteur}</span>
							{#if la && m}<span class="ou">{enClairChapitre(l, m.cle)}</span>{/if}
						</svelte:element>
						{#if la}
							<a
								class="bouton"
								id="ouvrir-{l.id}"
								href="/lecture/bibliotheque/{l.id}{m ? `?ch=${m.cle}` : ''}"
								aria-label="{m ? 'Reprendre' : 'Ouvrir'} : {l.titre}">{m ? 'Reprendre' : 'Ouvrir'}</a
							>
						{:else}
							<button onclick={() => prendre(l.id)} disabled={enCours !== null} aria-label="Télécharger : {l.titre}, {poids(l.ko)}"
								>{enCours === l.id ? 'Téléchargement…' : `Télécharger · ${poids(l.ko)}`}</button
							>
						{/if}
					</li>
				{/each}
			</ul>
			{#if echec}<p class="petit centre" role="alert">Le livre n’a pas pu être téléchargé. Vérifiez le réseau, puis réessayez.</p>{/if}
			<p class="annonce" role="status">{pris && `${pris} : le livre est prêt.`}</p>

			{#if prets.length}
				<section aria-labelledby="t-passage">
					<h2 id="t-passage" class="pc rub">Un passage par jour</h2>
					<label class="choix">
						<span>Livre</span>
						<select value={choisi} onchange={(e) => choisir(e.currentTarget.value)}>
							<option value="">Aucun</option>
							{#each prets as l (l.id)}<option value={l.id}>{l.titre}</option>{/each}
						</select>
					</label>
					{#if passage}
						<div class="lecture">{@html lecturePliee(passage.corps, passage.livre.id)}</div>
						<p class="petit source">
							<a href="/lecture/bibliotheque/{passage.livre.id}?ch={passage.cle}&passage=1"
								>{passage.livre.titre}, {enClairChapitre(passage.livre, passage.cle)}</a
							>
						</p>
					{/if}
				</section>
			{/if}
		{:else if absent}
			<p class="centre">La bibliothèque n’a pas pu être ouverte. Rechargez la page une fois le réseau revenu.</p>
		{/if}
	</div>
</main>

<style>
	.livres {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	.livres li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--hs-e2) var(--hs-e4);
		padding: var(--hs-e4) 0;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.nom {
		flex: 1 1 14rem;
		display: grid;
		gap: 2px;
		color: inherit;
		text-decoration: none;
	}
	.nom span {
		color: var(--hs-encre-douce);
		font-style: italic;
	}
	.nom .ou {
		color: var(--hs-or-texte);
		font-style: normal;
	}
	section {
		margin-top: var(--hs-e6);
	}
	h2 {
		margin: 0 0 var(--hs-e2);
	}
	.choix {
		display: flex;
		align-items: center;
		gap: var(--hs-e3);
		margin-bottom: var(--hs-e4);
	}
	.choix select {
		flex: 1;
		min-width: 0;
		min-height: 44px;
	}
	.annonce {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.lecture :global(p) {
		text-align: var(--hs-appui);
		hyphens: auto;
	}
	.source,
	.centre {
		text-align: center;
	}
</style>
