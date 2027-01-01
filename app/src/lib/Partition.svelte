<script lang="ts">
	/** Une partition grégorienne, repliée sous un bouton. Les notes se chargent quand l'Introït est déplié (le bouton
	 * ne paraît que s'il y a une partition), ou à l'appui pour une antienne ; l'outil de dessin, à l'appui. */
	import BoutonLangue from './BoutonLangue.svelte';
	import { chargerChant, dessiner, partitionAntienne, partitionIntroit, type Antienne, type Partition } from './chant.ts';
	import type { Jour } from './calendrier.ts';

	let { jour, antienne }: { jour?: Pick<Jour, 'introit' | 'tempora'>; antienne?: Antienne } = $props();

	let ouvert = $state(false);
	let p = $state.raw<Partition>();
	let echec = $state(false);
	let essai = $state(0);
	let largeur = $state(0);
	let cadre = $state<HTMLElement>();
	let svg = $state('');

	// l'Introït : le bouton ne paraît que si le livre de chant a la pièce, ou s'il faut réessayer ; une antienne l'a toujours
	$effect(() => {
		const [j, a] = [jour, antienne];
		void essai; // un nouvel essai relit le fichier
		if (!a && !j?.introit) return;
		if (a && !ouvert) return;
		let perime = false;
		echec = false;
		chargerChant().then(
			(c) => perime || (p = a ? partitionAntienne(c, a) : partitionIntroit(c, j!.introit!, j!.tempora)),
			() => perime || (echec = true)
		);
		return () => (perime = true);
	});
	function basculer() {
		ouvert = !ouvert;
		if (ouvert && echec) essai++;
	}
	$effect(() => {
		void essai;
		if (!ouvert || !p || !cadre || !largeur) return;
		const corps = parseFloat(getComputedStyle(cadre).fontSize);
		let perime = false;
		document.fonts
			.load(`${corps}px 'EB Garamond'`)
			.catch(() => [])
			.then(() => dessiner(p!.gabc, largeur, corps))
			.then(
				(s) => {
					if (perime) return;
					svg = s;
					echec = false;
				},
				() => perime || (echec = true)
			);
		return () => (perime = true);
	});
</script>

{#if antienne || p || echec}
	<div class="partition">
		<BoutonLangue nom="Partition" {ouvert} {basculer} />
		{#if ouvert && (p || !echec)}
			<figure>
				<div
					class="portees"
					bind:this={cadre}
					bind:clientWidth={largeur}
					role="img"
					aria-label="Partition : {p?.piece.incipit ?? ''}"
					lang="la"
				>
					{@html svg}
				</div>
				{#if p}
					<figcaption>
						{#if p.ecart.length}
							<p>
								Le livre de chant diffère ici du Missel :
								{#each p.ecart as [missel, chant], i (i)}{#if i}&nbsp;;
									{/if}<em lang="la">{chant}</em> pour
									<em lang="la">{missel}</em>{/each}.
							</p>
						{/if}
						<p>{p.source}.</p>
					</figcaption>
				{/if}
			</figure>
		{/if}
		{#if echec && ouvert}<p class="echec" role="status">La partition ne s’est pas ouverte. Avec le réseau, refermez et rouvrez.</p>{/if}
	</div>
{/if}

<style>
	figure {
		margin: 0 0 var(--hs-e4);
	}
	.portees {
		min-height: 12rem;
		margin: var(--hs-e2) auto var(--hs-e3);
		max-width: 44rem;
		font-size: 1.125rem;
		font-style: normal; /* comme le livre ; l'outil de dessin mesure les paroles en romain */
		color: var(--hs-encre);
	}
	.portees :global(svg) {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.portees :global(svg :is(path, use, rect, polygon):not([fill='none'])) {
		fill: currentColor;
	}
	figcaption,
	.echec {
		font-size: 0.875rem;
		font-style: italic;
		color: var(--hs-encre-douce);
		text-align: center;
	}
	figcaption p {
		margin: 0 auto var(--hs-e1);
		max-width: 34rem;
		text-align: center;
		text-wrap: pretty;
	}
	figcaption em {
		font-style: normal;
	}
</style>
