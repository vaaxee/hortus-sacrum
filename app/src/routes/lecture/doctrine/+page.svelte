<script lang="ts">
	import PasEncoreLa from '#lib/PasEncoreLa.svelte';
	import BoutonLangue from '#lib/BoutonLangue.svelte';
	import { page } from '$app/state';
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import Ouverture from '#lib/design/Ouverture.svelte';
	import Pourquoi from '#lib/design/Pourquoi.svelte';
	import { oeuvreDeLecture, sujetsDeLaSomme } from '#lib/illustrations.ts';
	import { oeuvreDePage } from '#lib/oeuvre-de-page.svelte.ts';
	import { rendre } from '#lib/markup.ts';
	import {
		articleDuJour,
		chargerIndex,
		chargerQuestion,
		lireMarque,
		marquerLu,
		romain,
		voisins,
		type Article,
		type Bilingue,
		type IndexSomme,
		type Marque,
		type Question
	} from '#lib/somme.ts';

	/**
	 * Doctrine (lot 10 ; SPEC § 11, REFONTE § 5.6) : la Somme théologique, un article par jour à la suite. Français de
	 * Lachat, latin léonin en regard sur demande (comme l'Évangile). « ?ref=Iª q. 2 a. 3 » ouvre un article précis.
	 */
	const laDate = dateDeLaPage({ priere: true });
	const date = $derived(laDate.date);
	const demande = $derived(page.url.searchParams.get('ref'));

	let index = $state<IndexSomme | null>(null);
	let marque = $state<Marque | undefined>();
	let question = $state<Question | null>(null);
	let charge = $state(false);
	/** Ni sur l'appareil, ni par le réseau : l'index, ou la question de cet article. */
	let manque = $state(false);
	let essai = $state(0);

	$effect(() => {
		void essai;
		chargerIndex().then((i) => {
			index = i;
			manque = !i;
		});
		lireMarque().then((m) => (marque = m));
	});
	const duJour = $derived(index && index.articles.length ? articleDuJour(index, marque, date) : null);
	const entree = $derived(index ? (demande && index.articles.find((a) => a.ref === demande)) || duJour?.entree : undefined);
	$effect(() => {
		const e = entree;
		void essai;
		if (!e) return;
		let vivant = true;
		charge = false;
		manque = false;
		chargerQuestion(e.fichier).then((q) => {
			if (!vivant) return;
			question = q;
			manque = !q;
			charge = true;
		});
		return () => {
			vivant = false;
		};
	});
	const article = $derived<Article | undefined>(question?.articles.find((a) => a.ref === entree?.ref));
	const vue = oeuvreDePage(
		() => date,
		(d, j) => (entree ? oeuvreDeLecture(d, sujetsDeLaSomme(d, entree.question, entree.partie), j, 'doctrine', entree.question) : null)
	);
	const proches = $derived(index && entree ? voisins(index, entree.ref) : {});
	const premierDeLaQuestion = $derived(entree?.article === 1);
	const luCeJour = $derived(!!marque && marque.ref === entree?.ref && marque.date === date);
	const estDuJour = $derived(entree?.ref === duJour?.entree.ref);

	let latin = $state(false);
	try {
		latin = localStorage.getItem('somme-latin') === '1';
	} catch {
		/* rien */
	}
	function basculer() {
		latin = !latin;
		try {
			localStorage.setItem('somme-latin', latin ? '1' : '0');
		} catch {
			/* rien */
		}
	}
	async function lu() {
		if (!entree) return;
		await marquerLu(entree.ref, date);
		marque = await lireMarque();
	}
	const lien = (ref: string) => `/lecture/doctrine?ref=${encodeURIComponent(ref)}`;
</script>

<svelte:head><title>{entree?.ref ?? 'Somme théologique'} — Hortus Sacrum</title></svelte:head>

{#snippet notesArticle(a: Article)}
	{#each a.notes ?? [] as n (n)}<p class="note petit">{n}</p>{/each}
{/snippet}

{#snippet notesDuLatin(p: Bilingue)}
	{#each p.notes_latin ?? [] as n (n.livre)}
		<aside class="note-latin petit">
			<span class="pc">Note.</span> Le livre imprime « {n.livre.replace(/[;,]$/, '')} ». Le latin dit « <i lang="la">{n.latin}</i> » : {n.sens}.
		</aside>
	{/each}
{/snippet}

<main class="page entree" class:livre={!latin}>
	<div class="page-gauche">
		<div class="tete-page">
			<p class="etiquette">Summa theologiae</p>
			<h1>Somme théologique</h1>
			{#if entree}
				<p class="date pc chiffres-alignes">
					{#if proches.avant}<a class="pas" href={lien(proches.avant.ref)} aria-label="Article précédent"
							><Icone nom="retour" taille={16} /></a
						>{:else}<span class="pas"></span>{/if}
					{entree.ref}
					{#if proches.apres}<a class="pas" href={lien(proches.apres.ref)} aria-label="Article suivant"
							><Icone nom="chevron" taille={16} /></a
						>{:else}<span class="pas"></span>{/if}
				</p>
			{/if}
			{#if estDuJour}<Pourquoi id="lec:doctrine" {date} />{/if}
			<Ornement nom="fleuron" />
		</div>
		<Ouverture oeuvre={vue.oeuvre} sans={vue.sans} livre={!latin}>
			<div class="bascule">
				<BoutonLangue ouvert={latin} {basculer} />
			</div>
		</Ouverture>
	</div>
	<div class="page-droite">
		{#if question && article && entree}
			<article class="texte" class:bilingue={latin}>
				{#if premierDeLaQuestion && question.prologue_partie}
					{@const p = question.prologue_partie}
					<header class="intitule">
						<p class="pc rub">{p.titre.fr}</p>
						{#if latin}<p class="la" lang="la">{p.titre.la}</p>{/if}
					</header>
					<section class="bloc prologue" aria-label={entree.partie ? 'Prologue de la partie' : 'Prologue de la Somme'}>
						<div class="fr">{@html rendre(p.texte.fr)}</div>
						{#if latin}<div class="la" lang="la">{@html rendre(p.texte.la)}</div>{/if}
					</section>
				{/if}
				<header class="intitule">
					<p class="pc rub">Question {romain(question.question)}. {question.titre.fr.replace(/\.$/, '')}</p>
					{#if latin}<p class="la" lang="la">{question.titre.la}</p>{/if}
				</header>

				{#if premierDeLaQuestion}
					<section class="bloc prologue" aria-label="Prologue de la question">
						<div class="fr">{@html rendre(question.prooemium.fr)}{@render notesDuLatin(question.prooemium)}</div>
						{#if latin}<div class="la" lang="la">{@html rendre(question.prooemium.la)}</div>{/if}
					</section>
				{/if}

				<header class="intitule">
					<h2 class="pc">Article {romain(entree.article)}</h2>
					<p class="titre-article">{article.titre.fr}</p>
					{#if latin}<p class="la" lang="la">{article.titre.la}</p>{/if}
					{@render notesDuLatin(article.titre)}
				</header>

				<!-- article laissé en latin (Iª q. 119 a. 2) : la note vient avant le texte -->
				{#if !article.respondeo.fr && article.respondeo.la}{@render notesArticle(article)}{/if}
				{#each article.objections as o, i (i)}
					<section class="bloc">
						{#if o.fr}<div class="fr">{@html rendre(o.fr)}{@render notesDuLatin(o)}</div>{/if}
						{#if latin || !o.fr}<div class="la" lang="la">{@html rendre(o.la)}</div>{/if}
					</section>
				{/each}
				{#if article.sed_contra.fr || article.sed_contra.la}
					<section class="bloc">
						{#if article.sed_contra.fr}<div class="fr">
								{@html rendre(article.sed_contra.fr)}{@render notesDuLatin(article.sed_contra)}
							</div>{/if}
						{#if article.sed_contra.la && (latin || !article.sed_contra.fr)}<div class="la" lang="la">
								{@html rendre(article.sed_contra.la)}
							</div>{/if}
					</section>
				{/if}
				{#if article.respondeo.fr || article.respondeo.la}
					<section class="bloc corps">
						{#if article.respondeo.fr}<div class="fr">
								{@html rendre(article.respondeo.fr)}{@render notesDuLatin(article.respondeo)}
							</div>{/if}
						{#if article.respondeo.la && (latin || !article.respondeo.fr)}<div class="la" lang="la">
								{@html rendre(article.respondeo.la)}
							</div>{/if}
					</section>
				{/if}
				{#each article.reponses as r, i (i)}
					<section class="bloc">
						{#if r.fr}<div class="fr">{@html rendre(r.fr)}{@render notesDuLatin(r)}</div>{/if}
						{#if latin || !r.fr}<div class="la" lang="la">{@html rendre(r.la)}</div>{/if}
					</section>
				{/each}
				{#if article.respondeo.fr || !article.respondeo.la}{@render notesArticle(article)}{/if}

				<p class="lu">
					{#if luCeJour}<span class="petit">✠ Article lu aujourd’hui</span>
					{:else if estDuJour}<button onclick={lu}>J’ai lu cet article</button>
					{:else if duJour}<a class="petit" href="/lecture/doctrine">Article du jour : {duJour.entree.ref}</a>{/if}
				</p>
				{#if duJour?.fin && estDuJour}<p class="petit centre">Les articles suivants ne sont pas encore dans l’app.</p>{/if}
				<div class="cul"><Ornement nom="pampre" taille={30} /></div>
				<p class="source petit">
					Traduction : <a href={question.source.fr.url} rel="noopener" target="_blank">{question.source.fr.ouvrage}</a>, {question.source.fr
						.edition}, p. {article.pages.fr[0]}{article.pages.fr[1] !== article.pages.fr[0] ? `-${article.pages.fr[1]}` : ''}.
					{#if latin || !article.respondeo.fr}Latin : <a href={question.source.la.url} rel="noopener" target="_blank"
							>{question.source.la.ouvrage}</a
						>, {question.source.la.edition}.{/if}
				</p>
			</article>
		{:else if manque}
			<PasEncoreLa quoi="Cet article de la Somme" reessayer={() => essai++} />
		{:else if charge || (index && !index.articles.length)}
			<p class="centre">Cet article n’est pas dans l’app.</p>
		{/if}
	</div>
</main>

<style>
	.tete-page {
		text-align: center;
	}
	.date {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: var(--hs-e3);
	}
	/* la flèche qui manque au premier et au dernier garde sa place : la référence reste sur l'axe */
	.pas {
		display: inline-grid;
		place-items: center;
		width: 32px;
		height: 32px;
		color: var(--hs-or-texte);
	}
	.texte {
		max-width: var(--hs-mesure);
		margin: var(--hs-e5) auto 0;
	}
	.bascule {
		display: flex;
		justify-content: center;
	}
	.intitule {
		text-align: center;
		margin: var(--hs-e5) 0 var(--hs-e4);
	}
	.intitule p,
	.intitule h2 {
		margin: 0 0 var(--hs-e1);
	}
	.titre-article {
		font-style: italic;
	}
	.bloc {
		margin: 0 0 var(--hs-e4);
		display: grid;
		gap: var(--hs-e2);
		text-align: var(--hs-appui);
		hyphens: auto;
	}
	.bloc :global(p) {
		margin: 0 0 var(--hs-e2);
	}
	.la {
		color: var(--hs-encre-douce);
		font-size: 0.95em;
		font-style: italic;
		padding-left: var(--hs-e4);
		border-left: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.intitule .la {
		border-left: 0;
		padding-left: 0;
	}
	.note {
		color: var(--hs-encre-douce);
		font-style: italic;
	}
	/* une note de l'app, jamais confondue avec le texte de saint Thomas : encadrée, petite, droite */
	.note-latin {
		margin: var(--hs-e2) 0 0;
		padding: var(--hs-e2) var(--hs-e3);
		border: var(--hs-cheveu) solid var(--hs-or-trait);
		color: var(--hs-encre-douce);
		font-style: normal;
		text-align: left;
		hyphens: manual;
	}
	.note-latin .pc {
		color: var(--hs-or-texte);
	}
	.lu {
		text-align: center;
		margin: var(--hs-e5) 0 0;
		color: var(--hs-or-texte);
	}
	.cul {
		margin: var(--hs-e5) auto var(--hs-e3);
		text-align: center;
	}
	.source {
		text-align: center;
		color: var(--hs-encre-douce);
	}
	.centre {
		text-align: center;
	}
	@media (min-width: 720px) {
		.texte.bilingue {
			max-width: 52rem;
		}
		.bilingue .bloc {
			grid-template-columns: 1fr 1fr;
			gap: var(--hs-e6);
		}
		.bilingue .bloc .la {
			order: -1;
			border-left: 0;
			padding-left: 0;
			font-style: normal;
		}
		.bilingue .bloc .fr {
			border-left: var(--hs-cheveu) solid var(--hs-or-trait);
			padding-left: var(--hs-e5);
		}
	}
</style>
