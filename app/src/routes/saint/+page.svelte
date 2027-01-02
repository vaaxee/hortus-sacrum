<script lang="ts">
	import { direction } from '#lib/apparence.ts';
	import { dateDeLaPage } from '#lib/jour.svelte.ts';
	import { jourDu, rangAffiche, type Jour } from '#lib/calendrier.ts';
	import Icone from '#lib/design/Icone.svelte';
	import Illustration from '#lib/design/Illustration.svelte';
	import { chargerIllustrations, illustrationDuSaint, selonDirection, type DonneesIllustrations } from '#lib/illustrations.ts';
	import Ornement from '#lib/design/Ornement.svelte';
	import Pourquoi from '#lib/design/Pourquoi.svelte';
	import BoutonLangue from '#lib/BoutonLangue.svelte';
	import { rendrePriere } from '#lib/langues.ts';
	import { rendreLecture } from '#lib/markup.ts';
	import LectureGueranger from '#lib/LectureGueranger.svelte';
	import PasEncoreLa from '#lib/PasEncoreLa.svelte';
	import { chargerRecueil, type EntreeRecueil, type Recueil } from '#lib/meditations.ts';
	import NoteDuReport from '#lib/NoteDuReport.svelte';
	import NoteDeFrance from '#lib/NoteDeFrance.svelte';
	import { breviaireDuJour, leconsDeMatines, type LeconsDeMatines } from '#lib/office/breviaire.ts';
	import OraisonEnLatin from '#lib/OraisonEnLatin.svelte';
	import { priereDuSaintVivante } from '#lib/priere-du-saint.svelte.ts';
	import SourcesPriereDuSaint from '#lib/SourcesPriereDuSaint.svelte';
	import TitreLie from '#lib/design/TitreLie.svelte';

	/** Office du jour et vie du saint : leçons du IIe nocturne du Bréviaire (Divino Afflatu), français et latin. */
	const laDate = dateDeLaPage({ priere: true });
	const date = $derived(laDate.date);
	let jour: Jour | undefined = $state();
	let breviaire = $state<Recueil | null>(null);
	let charge = $state(false);
	let essai = $state(0);
	let illustrationsLivrees = $state.raw<DonneesIllustrations | null>(null);
	chargerIllustrations().then((d) => (illustrationsLivrees = d));
	const illustrations = $derived(illustrationsLivrees && selonDirection(illustrationsLivrees, $direction));
	const oeuvre = $derived(illustrations && jour ? illustrationDuSaint(illustrations, jour) : null);
	$effect(() => {
		const d = date;
		void essai;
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
	// un jour sans leçons du IIe nocturne traduites (férie, dimanche, saint simple) : celles que Matines donne, en latin
	let matines = $state<LeconsDeMatines | null>(null);
	// une fête de France transcrite : ses leçons sont à Matines, avec le français d'un livre ancien
	let leconsDeFrance = $state(false);
	$effect(() => {
		const d = date;
		const fete = jour?.fete_propre;
		matines = null;
		leconsDeFrance = false;
		if (charge && !lecons)
			breviaireDuJour(d).then((b) => {
				if (d !== date) return;
				matines = b && leconsDeMatines(b);
				leconsDeFrance = !!fete && b?.officeDeFrance?.fete === fete && !!b.officeDeFrance.francais;
			});
	});
	// à la fin des lectures : la prière de sainte Gertrude propre à la catégorie du saint, avec son nom (SPEC § 11), où
	// l'oraison de sa messe est fondue (demande du 26 déc.)
	const priere = priereDuSaintVivante(
		() => date,
		() => jour
	);
	const dateLongue = $derived(new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
</script>

<svelte:head><title>Office du jour — Hortus Sacrum</title></svelte:head>

<main class="ecran entree livre">
	<div class="page-gauche">
		<a class="retour interface" href="/{laDate.suffixe}"><Icone nom="retour" taille={16} /> Aujourd’hui</a>
		<header class="portique">
			<p class="etiquette">Office du jour · {dateLongue}</p>
			{#if jour}
				<h1><TitreLie texte={jour.office} /></h1>
				<p class="usage">
					<em>{rangAffiche(jour)}{jour.commemoraisons.length ? ` ; mémoire : ${jour.commemoraisons.join(', ')}` : ''}</em>
				</p>
				<NoteDuReport {jour} />
				<NoteDeFrance {jour} />
			{/if}
			<Pourquoi id="lec:saint" {date} />
			<Ornement nom="fleuron" />
			<Illustration {oeuvre} taille="14rem" attendre={false} livre />
		</header>
	</div>
	<div class="page-droite">
		{#if lecons}
			{@const vie = rendrePriere({ ...(lecons as EntreeRecueil & { latin?: string }), id: 'lecture:breviaire' }, lecons.corps)}
			<div class="page">
				<article class="texte">
					<p class="pc rub centre">Leçons du IIe nocturne</p>
					{#if vie.nom}<div class="bascule"><BoutonLangue cle="lecture:breviaire" nom={vie.nom} /></div>{/if}
					<div class="lecture">{@html vie.html}</div>
				</article>
				<aside class="marge" aria-label="Source">
					<details open>
						<summary><span class="pc">Source</span></summary>
						<p class="imprime"><em>Breviarium Romanum</em>, rubriques de 1911 (Divino Afflatu), {fichier}</p>
						<p>{breviaire?.provenance}</p>
					</details>
				</aside>
			</div>
			<div class="cul"><Ornement nom="pampre" taille={30} /></div>
		{:else if charge && !breviaire}
			<PasEncoreLa quoi="Le livre des leçons" reessayer={() => essai++} />
		{:else if charge && leconsDeFrance}
			<p class="centre sans-lecons">
				Ses leçons propres se lisent à Matines, en latin et en français.
				<a href="/lecture/office{laDate.suffixe}{laDate.suffixe ? '&' : '?'}breviaire=romain&heure=matines">Ouvrir Matines</a>
			</p>
		{:else if charge && !(jour?.fete_propre && !jour.fichier_divinum_officium)}
			<div class="centre sans-lecons">
				<p>Les leçons de ce jour n’ont pas ici de traduction française.</p>
				{#if matines}
					<p>
						{matines.nombre > 1 ? `Ses ${matines.nombre} leçons se lisent` : 'Sa leçon se lit'} à Matines, en latin{#if matines.premiere}&nbsp;;
							la première&nbsp;: <span lang="la">{matines.premiere}</span>{/if}.
						<a href="/lecture/office{laDate.suffixe}{laDate.suffixe ? '&' : '?'}breviaire=romain&heure=matines">Ouvrir Matines</a>
					</p>
				{/if}
			</div>
		{/if}
		<LectureGueranger {date} {jour} titre="Dom Guéranger, L’Année liturgique" />

		{#if priere.v}
			{@const p = priere.v}
			<section class="page gertrude" aria-label="Prière de sainte Gertrude au saint du jour">
				<article class="texte">
					<p class="pc rub centre">{p.titre}</p>
					<Pourquoi id="prog:gertrude-saint-du-jour" {date} />
					<div class="lecture">{@html rendreLecture(p.corps)}</div>
					{#if p.latin}<OraisonEnLatin latin={p.latin} />{/if}
				</article>
				<aside class="marge" aria-label="Source">
					<details open>
						<summary><span class="pc">Source</span></summary>
						<SourcesPriereDuSaint {p} />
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
	/* l'oraison restée en latin dans la prière : en italique, comme le latin de l'app */
	.gertrude .lecture > :global(p[lang='la']) {
		font-style: italic;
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
	.marge :global(p) {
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
