<script lang="ts">
	import { direction } from '#lib/apparence.ts';
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import { jourDu, type Jour } from '#lib/calendrier.ts';
	import Icone from '#lib/design/Icone.svelte';
	import Illustration from '#lib/design/Illustration.svelte';
	import { chargerIllustrations, illustrationDuSaint, selonDirection, type DonneesIllustrations } from '#lib/illustrations.ts';
	import Ornement from '#lib/design/Ornement.svelte';
	import Pourquoi from '#lib/design/Pourquoi.svelte';
	import { rendre, rendreLecture } from '#lib/markup.ts';
	import LectureGueranger from '#lib/LectureGueranger.svelte';
	import { chargerRecueil, type EntreeRecueil, type Recueil } from '#lib/meditations.ts';
	import { db } from '#lib/db.ts';
	import { avecLeNom, priereDuSaint } from '#lib/gertrude.ts';
	import { oraisonDuJour } from '#lib/office/breviaire.ts';

	/** « 235 » → « p. 235 » ; « p. 235-237 (PDF …) » tel quel. */
	const pages = (p: string) => (p.startsWith('p.') ? p : `p. ${p}`);
	import type { Texte } from '#lib/types.ts';

	/** Office du jour et vie du saint : leçons du IIe nocturne du Bréviaire (Divino Afflatu), français et latin. */
	const laDate = dateDeLaPage({ priere: true });
	const date = $derived(laDate.date);
	let jour: Jour | undefined = $state();
	let breviaire = $state<Recueil | null>(null);
	let charge = $state(false);
	let illustrationsLivrees = $state.raw<DonneesIllustrations | null>(null);
	chargerIllustrations().then((d) => (illustrationsLivrees = d));
	const illustrations = $derived(illustrationsLivrees && selonDirection(illustrationsLivrees, $direction));
	const oeuvre = $derived(illustrations && jour ? illustrationDuSaint(illustrations, jour) : null);
	let latin = $state(false);
	$effect(() => {
		const d = date;
		charge = false;
		Promise.all([jourDu(d), chargerRecueil('breviaire')]).then(([j, b]) => {
			jour = j;
			breviaire = b;
			charge = true;
		});
	});
	const fichier = $derived((jour as (Jour & { fichier_divinum_officium?: string | null }) | undefined)?.fichier_divinum_officium ?? null);
	const lecons = $derived<EntreeRecueil | undefined>(
		breviaire && fichier ? breviaire.entrees.find((e) => e.cle === `O:${fichier}`) : undefined
	);
	// à la fin des lectures : la prière de sainte Gertrude propre à la catégorie du saint, avec son nom (SPEC § 11)
	const priere = $derived(jour ? priereDuSaint(jour.office, jour.est_fete_sanctorale) : null);
	let texteGertrude = $state<Texte | undefined>();
	$effect(() => {
		const p = priere;
		if (!p) {
			texteGertrude = undefined;
			return;
		}
		db.textes.get(p.id).then((t) => (texteGertrude = t && !t.supprimeLe ? t : undefined));
	});
	// l'oraison de la messe du saint (collecte, la même à Laudes), avant la prière de sainte Gertrude (décision du 22 déc.)
	let oraison = $state<string | null>(null);
	$effect(() => {
		const d = date;
		oraison = null;
		if (!priere) return;
		oraisonDuJour(d).then((o) => (oraison = o));
	});
	const dateLongue = $derived(new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
</script>

<svelte:head><title>Office du jour — Hortus Sacrum</title></svelte:head>

<main class="ecran entree livre">
	<div class="page-gauche">
		<a class="retour interface" href="/{laDate.suffixe}"><Icone nom="retour" taille={16} /> Aujourd’hui</a>
		<header class="portique">
			<p class="etiquette">Office du jour · {dateLongue}</p>
			{#if jour}
				<h1>{jour.office}</h1>
				<p class="usage"><em>{jour.rang}{jour.commemoraisons.length ? ` ; mémoire : ${jour.commemoraisons.join(', ')}` : ''}</em></p>
			{/if}
			<Pourquoi id="lec:saint" {date} />
			<Ornement nom="fleuron" />
			<Illustration {oeuvre} taille="14rem" attendre={false} livre />
		</header>
	</div>
	<div class="page-droite">
		{#if lecons}
			<div class="page">
				<article class="texte">
					<p class="pc rub centre">Leçons du IIe nocturne</p>
					{#if (lecons as EntreeRecueil & { latin?: string }).latin}
						<div class="bascule">
							<button class="bouton" aria-pressed={latin} onclick={() => (latin = !latin)}>{latin ? 'Français' : 'Latin'}</button>
						</div>
					{/if}
					<div class="lecture" lang={latin ? 'la' : 'fr'}>
						{@html rendre(latin ? ((lecons as EntreeRecueil & { latin?: string }).latin ?? '') : lecons.corps)}
					</div>
				</article>
				<aside class="marge" aria-label="Source">
					<details open>
						<summary><span class="pc">Source</span></summary>
						<p class="imprime"><em>Breviarium Romanum</em>, rubriques de 1911 (Divino Afflatu), {fichier}</p>
						<p>{breviaire?.provenance}</p>
					</details>
				</aside>
			</div>
			<div class="cul"><Ornement nom="cherubin" taille={30} /></div>
		{:else if charge}
			<p class="centre">Pas de leçons propres pour l’office de ce jour (férie ou dimanche : voir la méditation du jour).</p>
		{/if}
		<LectureGueranger {date} {jour} titre="Dom Guéranger, L’Année liturgique" />

		{#if priere && oraison}
			<section class="page oraison" aria-label="Oraison de la messe du saint">
				<article class="texte">
					<p class="pc rub centre">Oraison de la messe</p>
					<div class="lecture" lang="la">
						<p class="rub">Orémus.</p>
						{@html rendre(oraison)}
					</div>
				</article>
				<aside class="marge" aria-label="Source">
					<details open>
						<summary><span class="pc">Source</span></summary>
						<p class="imprime"><em>Missale Romanum</em>, collecte de la fête ; la même oraison à Laudes (rubriques de 1954)</p>
						<p>Texte latin de Divinum Officium ; le français attend la transcription d’Hugueny (1934).</p>
					</details>
				</aside>
			</section>
		{/if}

		{#if priere && texteGertrude}
			<section class="page gertrude" aria-label="Prière de sainte Gertrude au saint du jour">
				<article class="texte">
					<p class="pc rub centre">{texteGertrude.titre}</p>
					<Pourquoi id="prog:gertrude-saint-du-jour" {date} />
					<div class="lecture">{@html rendreLecture(avecLeNom(texteGertrude.corps, priere.nom))}</div>
				</article>
				<aside class="marge" aria-label="Source">
					<details open>
						<summary><span class="pc">Source</span></summary>
						<p class="imprime">
							{texteGertrude.source.ouvrage}{#if texteGertrude.source.page}, {pages(texteGertrude.source.page)}{/if}
						</p>
						<p><a href="/prieres/{encodeURIComponent(texteGertrude.id)}">Ouvrir la prière</a></p>
					</details>
				</aside>
			</section>
		{/if}
	</div>
</main>

<style>
	.ecran {
		max-width: 980px;
		margin: 0 auto;
		padding: var(--hs-e5) var(--hs-marge-mobile) var(--hs-e7);
	}
	.retour {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		text-decoration: none;
		color: var(--hs-encre-douce);
		min-height: 44px;
	}
	header {
		text-align: center;
		display: grid;
		justify-items: center;
		gap: var(--hs-e3);
		margin: var(--hs-e6) auto;
		max-width: var(--hs-mesure);
	}
	header p {
		margin: 0;
	}
	h1 {
		font-size: var(--hs-t3);
	}
	.centre {
		text-align: center;
	}
	.bascule {
		text-align: center;
		margin: var(--hs-e2) 0 var(--hs-e4);
	}
	.texte {
		max-width: var(--hs-mesure);
		margin-inline: auto;
	}
	.lecture :global(p) {
		text-align: var(--hs-appui);
		hyphens: auto;
	}
	.lecture :global(h2) {
		text-align: center;
		font-size: var(--hs-t1, 1.25rem);
		margin: var(--hs-e5) 0 var(--hs-e2);
		font-variant: small-caps;
		letter-spacing: 0.04em;
	}
	.marge {
		max-width: var(--hs-mesure);
		margin: var(--hs-e6) auto 0;
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	.marge details {
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.marge summary {
		padding: 10px 0;
		color: var(--hs-encre-douce);
	}
	.marge p {
		margin: 0 0 12px;
		font-size: 0.9375rem;
		line-height: 1.45;
		color: var(--hs-encre-douce);
	}
	.cul {
		text-align: center;
		color: var(--hs-or);
		margin-top: var(--hs-e7);
	}
	@media (min-width: 900px) {
		h1 {
			font-size: var(--hs-t4);
		}
		.page {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 230px;
			gap: var(--hs-e6);
			align-items: start;
		}
		.marge {
			margin: 0;
			border-top: 0;
			position: sticky;
			top: var(--hs-e5);
		}
		.marge details {
			border-bottom: 0;
			border-left: var(--hs-cheveu) solid var(--hs-or-trait);
			padding-left: var(--hs-e4);
			margin-bottom: var(--hs-e5);
		}
	}
</style>
