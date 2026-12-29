<script lang="ts">
	import type { Oeuvre } from '../illustrations.ts';
	import { parure } from '../habits.ts';
	import Illustration from './Illustration.svelte';
	import Ornement from './Ornement.svelte';

	/**
	 * Une respiration entre deux prières d'une même page : une petite œuvre du sujet de la prière qui suit, ou un cul-de-lampe
	 * dessiné pour l'app (un ornement, jamais présenté comme ancien).
	 */
	let { force, oeuvre = null }: { force: 'grande' | 'petite'; oeuvre?: Oeuvre | null } = $props();
</script>

<div class="souffle {force}" class:avec-oeuvre={oeuvre}>
	{#if oeuvre}
		<Illustration {oeuvre} legende={false} taille="10rem" />
	{:else if $parure}
		<!-- grande fête : son emblème, dans les deux directions -->
		{#if force === 'grande'}<div class="de-fete"><Ornement nom="fleuron" /></div>{:else}<Ornement nom="embleme" taille={30} />{/if}
	{:else if force === 'grande'}
		<svg class="da-latine da-francaise fr-jour rinceau" viewBox="0 0 200 40" aria-hidden="true">
			{#each [1, -1] as s (s)}
				<g transform="translate(100 0) scale({s} 1)">
					<path class="tige" d="M9 27C20 38 38 37 43 24C46 14 35 9 30 16C27 22 33 27 37 23" />
					<path class="tige" d="M42 26C48 38 66 37 70 26C72 18 64 14 60 20C58 24 62 27 65 24" />
					<path class="tige" d="M69 28C75 35 85 33 92 27" />
					<path class="feuille" d="M22 34C19 28 21 23 25 21C28 26 27 31 22 34Z" />
					<path class="feuille" d="M43.6 18.5C44.5 12.500 48.500 9.500 53.500 9.500C53.500 14.500 49.500 18.500 43.600 18.500Z" />
					<path class="feuille" d="M54 35C51 29 53 26 56 24C59 28 58 32 54 35Z" />
					<path class="feuille" d="M70.600 23C71.600 18 75.600 16 79.600 16C79.600 20 75.600 23 70.600 23Z" />
					<g class="grains">
						<circle cx="35.200" cy="19.500" r="1.600" /><circle cx="38.600" cy="19.200" r="1.600" /><circle
							cx="36.900"
							cy="22.300"
							r="1.600"
						/>
						<circle cx="95" cy="26" r="1.500" />
					</g>
				</g>
			{/each}
			<g class="lis" transform="translate(88 5) scale(1)">
				<path d="M12 2.500c2.400 3 2.400 7 0 11.500c-2.400-4.500-2.400-8.500 0-11.500z" />
				<path d="M10.600 13.500C8 12 5.500 9.500 3.500 9c-.6 3.200 1.400 6 5.500 6.500" />
				<path d="M13.400 13.500C16 12 18.500 9.500 20.500 9c.6 3.200-1.400 6-5.500 6.500" />
				<path d="M7.500 15.500h9M12 15.500V25M9.500 21h5" />
			</g>
		</svg>
		<!-- française, en sombre : la branche de lierre des livres d'heures parisiens, feuilles d'or sur tiges bleues -->
		<svg class="da-francaise fr-nuit rinceau lierre" viewBox="0 0 200 40" aria-hidden="true">
			{#each [1, -1] as s (s)}
				<g transform="translate(100 0) scale({s} 1)">
					<path class="tige" d="M6 21C16 33 28 31 34 21S52 9 60 20S78 31 90 18" />
					<path class="tige" d="M20 29.500V35M34 21L31 11M47 13V7M60 20L58 30M75 27V34" />
					{#each [[20, 35, 180], [31, 11, -12], [47, 7, 0], [58, 30, 188], [75, 34, 180], [90, 18, 48]] as [x, y, a] (x)}
						<path
							class="feuille"
							transform="translate({x} {y}) rotate({a})"
							d="M0 0C-1.500-1.500-4.500-.500-5.500-3.500C-3.500-3.500-3-5-3-6C-1.500-5.500-.500-6.500 0-9.500C.500-6.500 1.500-5.500 3-6C3-5 3.500-3.500 5.500-3.500C4.500-.500 1.500-1.500 0 0Z"
						/>
					{/each}
					<g class="grains"><circle cx="41" cy="21" r="1.400" /><circle cx="68" cy="17.500" r="1.400" /></g>
				</g>
			{/each}
			<path class="lis" d="M100 13l5 5l-5 5l-5-5z" />
		</svg>
		<div class="da-grecque fleurs-entre"><i></i><Ornement nom="grecque" /><i></i></div>
	{:else}
		<span class="petit-motif da-latine da-francaise"><Ornement nom="lis" taille={26} /></span>
		<span class="petit-motif da-grecque"><Ornement nom="palmette" taille={26} /></span>
	{/if}
</div>

<style>
	.souffle {
		display: grid;
		justify-items: center;
		margin: var(--hs-e8) 0 var(--hs-e5);
	}
	.souffle.petite {
		margin: 56px 0 var(--hs-e4);
	}
	.rinceau {
		width: min(15rem, 72%);
		height: auto;
		fill: none;
		stroke: var(--hs-or);
		stroke-width: 1;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.feuille {
		fill: color-mix(in srgb, var(--hs-or) 26%, transparent);
	}
	.grains {
		fill: var(--hs-rubrique);
		stroke: none;
	}
	.lis {
		stroke: var(--hs-rubrique);
	}
	.lierre .tige {
		stroke: var(--hs-lapis);
	}
	.lierre .feuille {
		fill: var(--hs-or);
		stroke: none;
	}
	.de-fete {
		width: min(17rem, 80%);
	}
	.petit-motif {
		line-height: 0;
		color: var(--hs-or);
	}
	.fleurs-entre {
		align-items: end;
		gap: 10px;
		width: min(17rem, 80%);
	}
	:global(:root[data-da='grecque']) .fleurs-entre {
		display: flex;
	}
	.fleurs-entre i {
		flex: none;
		width: 22px;
		height: 24px;
		background: var(--grec-palmette) 50% 100% / contain no-repeat;
	}
	/* mode église : ni œuvre ni ornement, seulement l'espace */
	:global(:root[data-eglise]) .souffle {
		margin: var(--hs-e6) 0 0;
	}
	:global(:root[data-eglise]) .souffle > * {
		display: none;
	}
	/* partie repliée : son œuvre ne reste pas seule au-dessus du titre */
	.souffle.avec-oeuvre:has(+ :global(details:not([open]))) {
		margin: var(--hs-e5) 0 0;
	}
	.souffle.avec-oeuvre:has(+ :global(details:not([open]))) > :global(*) {
		display: none;
	}
	@media print {
		.souffle {
			margin: var(--hs-e5) 0 0;
		}
		.souffle > * {
			display: none !important;
		}
	}
</style>
