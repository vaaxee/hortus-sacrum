<script lang="ts">
	/**
	 * L'arche du parcours : elle reste à l'écran d'un bout à l'autre, encadre l'œuvre et se garnit. Chaque prière gardée fait
	 * pousser un rameau d'or au trait, depuis les deux pieds ; quand tout est pris, la croix se pose à la clef. En grecque, un
	 * portique droit et des tesselles ; en française, la nuit, l'arc est brisé. Décor seulement : ce qu'elle montre est écrit à
	 * côté (les cases, la durée). Ce qui est déjà gardé à l'ouverture est là d'emblée.
	 */
	import { untrack } from 'svelte';
	import Ornement from '../design/Ornement.svelte';
	import { cadrage, derriere, fichier, type Oeuvre } from '../illustrations.ts';
	import { contour, decoupe, HAUTEUR, LARGEUR, rameaux } from './arche.ts';

	let {
		total,
		gardees,
		oeuvre,
		echelle = 1,
		vitre = $bindable()
	}: { total: number; gardees: number; oeuvre: Oeuvre | null; echelle?: number; vitre?: HTMLElement } = $props();

	const acheve = $derived(gardees >= total);
	const montres = $derived(acheve ? 2 * Math.ceil(total / 2) : gardees);
	// les rameaux gagnés ensemble (un temps choisi) poussent l'un après l'autre, en six dixièmes de seconde au plus
	let avant = untrack(() => montres);
	let depuis = $state(untrack(() => montres));
	let gagnes = $state(1);
	$effect.pre(() => {
		if (montres === avant) return;
		depuis = avant;
		gagnes = Math.abs(montres - avant);
		avant = montres;
	});
	const retard = (i: number) => {
		const rang = montres > depuis ? i - depuis : depuis - 1 - i;
		return rang > 0 && gagnes > 1 ? Math.round(rang * Math.min(45, 600 / gagnes)) : 0;
	};
	const FORMES = [
		['da-latine da-francaise fr-jour', 'cintre', 40, 0.62],
		['da-grecque', 'portique', 7.6, 0.25],
		['da-francaise fr-nuit', 'ogive', 40, 0.62]
	] as const;

	// l'œuvre suivante se lève par-dessus l'ancienne une fois décodée : jamais de vitre vide
	let couches = $state.raw<{ o: Oeuvre; k: number }[]>(untrack(() => (oeuvre ? [{ o: oeuvre, k: 0 }] : [])));
	let absente = $state<string | null>(null);
	$effect(() => {
		const o = oeuvre;
		if (!o || untrack(() => couches.at(-1)?.o.id === o.id)) return;
		let vaut = true;
		const im = new Image();
		im.src = fichier(o);
		const poser = () => {
			if (vaut) couches = [...couches.slice(-1), { o, k: (couches.at(-1)?.k ?? 0) + 1 }];
		};
		// hors ligne : l'ancienne reste
		im.decode().then(poser, () => {});
		return () => (vaut = false);
	});
</script>

<div class="arche" class:acheve style="--k: {echelle}">
	{#each FORMES as [da, forme, pas, place] (forme)}
		<svg class={da} viewBox="0 0 {LARGEUR} {HAUTEUR}" aria-hidden="true">
			<path class="nue" d={contour(forme)} />
			{#each rameaux(forme, total, pas, place) as r, i (i)}
				<g class="rameau" class:la={i < montres} style="--d: {retard(i)}ms">
					{#if forme !== 'portique'}<path class="tige" pathLength="1" d={r.d} />{/if}
					{#each r.attaches as a, k (k)}
						{#if forme === 'portique'}
							<g transform="translate({a.x} {a.y}) rotate(45)"><path class="feuille" d="M-1.9-1.9h3.8v3.8h-3.8z" /></g>
						{:else}
							<g transform="translate({a.x} {a.y}) rotate({a.angle + (((i >> 1) + i) % 2 ? 42 : -42)})"
								><path class="feuille" d="M0 0C2.4-2.6 6.2-2.8 8.6 0C6.2 2.8 2.4 2.6 0 0ZM0 0H6" /></g
							>
						{/if}
					{/each}
				</g>
			{/each}
			<!-- le filet de l'embrasure : le même tracé, en retrait, comme l'archivolte autour d'une porte -->
			<path class="filet" d={contour(forme)} transform="translate(9 8.97) scale(.8723 .9481) translate(-3 -3)" />
		</svg>
	{/each}
	<span class="cle"><Ornement nom="croix-pattee" taille={22} /></span>
	<div
		class="vitre"
		bind:this={vitre}
		style="--cintre: {decoupe('cintre')}; --portique: {decoupe('portique')}; --ogive: {decoupe('ogive')}"
	>
		{#each couches as { o, k } (k)}
			{#if absente !== o.id}
				<img
					src={fichier(o)}
					alt=""
					class:vient={k > 0}
					style:object-position={cadrage(o)}
					style:background={derriere(o)}
					onerror={() => (absente = o.id)}
				/>
			{/if}
		{/each}
	</div>
</div>

<style>
	.arche {
		position: absolute;
		left: 50%;
		width: 200px;
		height: 236px;
		margin-left: -100px;
		transform-origin: 50% 0;
		transform: scale(var(--k));
		transition: transform 620ms var(--hs-courbe);
		pointer-events: none;
	}
	svg {
		position: absolute;
		z-index: 1;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.nue,
	.filet,
	.feuille {
		vector-effect: non-scaling-stroke;
	}
	.nue {
		stroke: var(--hs-filet);
		stroke-width: var(--hs-trait);
	}
	.filet {
		stroke: var(--hs-or);
		stroke-width: var(--hs-trait);
	}
	.tige {
		stroke: var(--hs-or);
		stroke-width: 0.95;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		transition: stroke-dashoffset 420ms var(--hs-courbe) var(--d);
	}
	.feuille {
		stroke: var(--hs-or);
		stroke-width: 1px;
		transform: scale(0);
		opacity: 0;
		transition:
			transform 420ms var(--hs-courbe) calc(var(--d) + 140ms),
			opacity 200ms calc(var(--d) + 140ms);
	}
	.la .tige {
		stroke-dashoffset: 0;
	}
	.la .feuille {
		transform: none;
		opacity: 1;
	}
	.cle {
		position: absolute;
		z-index: 1;
		top: -19px;
		left: 50%;
		margin-left: -11px;
		color: var(--hs-rubrique);
		line-height: 0;
		opacity: 0;
		transform: translateY(-10px);
		transition:
			opacity 450ms var(--hs-courbe),
			transform 450ms var(--hs-courbe);
	}
	.acheve .cle {
		opacity: 1;
		transform: none;
		transition-delay: 450ms;
	}
	.vitre {
		position: absolute;
		inset: 7.6% 9% 0;
		overflow: hidden;
		background: var(--hs-surface);
		clip-path: var(--cintre);
	}
	:global(:root[data-da='grecque']) .vitre {
		clip-path: var(--portique);
	}
	:global(:root[data-da='francaise'][data-clarte='nuit']) .vitre {
		clip-path: var(--ogive);
	}
	.vitre img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.vient {
		animation: lever 620ms var(--hs-courbe) both;
	}
	@keyframes lever {
		from {
			clip-path: inset(100% 0 0 0);
			transform: scale(1.12);
		}
		to {
			clip-path: inset(0);
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.arche,
		.tige,
		.feuille,
		.cle {
			transition: none;
		}
		.vient {
			animation: none;
		}
	}
</style>
