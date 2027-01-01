<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Solennite } from '../calendrier.ts';
	import { direction } from '../apparence.ts';
	import { parure } from '../habits.ts';
	import CadreFete from './CadreFete.svelte';
	import Ornement from './Ornement.svelte';

	/**
	 * Cadre en arc plein cintre (arc roman) pour la fête du jour et les ouvertures de mois.
	 * « solennite » (calendrier.ts) règle l'ornement, par degrés, pour que le rang se voie :
	 * nue (Triduum sacré) : le filet seul ; ordinaire : la fleur de lys à la clé et les croix pattées ; 2e classe : le
	 * second filet et le nom à la couleur d'accent ; 1re classe : en plus, les pièces d'angle et le rameau de laurier.
	 * « tympan » : une image en tête, qui emplit le haut de l'arche (Illustration « pleine ») ou garde sa niche, sous la clé.
	 * « couleur » : la couleur liturgique du jour ; sans elle, celle de la direction (rubis, outremer).
	 * En grec, le même contenu devient une page d'évangéliaire : tapis de fleurs autour de l'image, titre à même la page
	 * (grecque.css, classe « pyle »). En française, un cadre de moulure dorée (clair) ou la voûte peinte de la Sainte-Chapelle (sombre) : francaise.css.
	 */
	let {
		solennite = 'ordinaire',
		couleur,
		tympan,
		children
	}: { solennite?: Solennite; couleur?: string; tympan?: Snippet; children: Snippet } = $props();
	/** Grande fête : l'arche entre dans le cadre historié de la fête (latine ; en grec, son tapis en prend les motifs). */
	const enFete = $derived(!!$parure && $direction !== 'grecque' && couleur !== undefined);
</script>

<div class="arche pyle" class:en-fete={enFete} data-solennite={solennite} data-couleur={couleur}>
	{#if enFete}<CadreFete bande={() => 16} />{/if}
	<div class="interieur" class:orne={tympan}>
		{@render tympan?.()}
		{@render children()}
		{#if solennite === 'premiere'}
			<!-- rameau de laurier sous le nom ; un jour de fête à habit, son emblème entre deux filets -->
			<span class="rameau da-latine da-francaise" class:embleme={$parure} aria-hidden="true"
				><Ornement nom={$parure ? 'fleuron' : 'laurier'} /></span
			>
		{/if}
	</div>
	{#if solennite !== 'nue'}
		<!-- latine : fleur de lys à la clé de l'arche, croix pattées aux angles -->
		<span class="cle da-latine da-francaise"><Ornement nom="lis" taille={22} /></span>
		<span class="pattee g da-latine da-francaise"><Ornement nom="croix-pattee" taille={14} /></span>
		<span class="pattee d da-latine da-francaise"><Ornement nom="croix-pattee" taille={14} /></span>
	{/if}
	{#if solennite === 'premiere'}
		<span class="coin bg da-latine da-francaise"><Ornement nom="coin" taille={18} /></span>
		<span class="coin bd da-latine da-francaise"><Ornement nom="coin" taille={18} /></span>
	{/if}
</div>

<style>
	.arche {
		position: relative;
		max-width: 26rem;
		margin-inline: auto;
		border: var(--hs-trait) solid var(--hs-arche-filet);
		border-radius: 1000px 1000px 0 0;
		background: var(--hs-arche-fond);
		color: var(--hs-arche-encre);
		/* à l'intérieur de l'arche, les rôles suivent le fond de l'arche */
		--hs-encre: var(--hs-arche-encre);
		--hs-encre-douce: var(--hs-arche-encre-douce);
		--hs-rubrique: var(--hs-arche-accent);
		padding: 0 var(--hs-e5) var(--hs-e6);
	}
	/* dans le cadre d'une fête : l'arche et sa bande (16 px) ont ensemble la largeur des cartes qui suivent */
	.arche.en-fete {
		width: calc(min(100%, 26rem) - 32px);
		margin-block: 28px 34px;
	}
	/* le nom de la fête se mesure à la largeur que laisse le cadre (habits.css) */
	.arche.en-fete .interieur {
		container-type: inline-size;
		grid-template-columns: minmax(0, 1fr);
	}
	.arche.en-fete .coin,
	.arche.en-fete .cle {
		display: none;
	}
	.arche.en-fete .pattee {
		bottom: 14px;
	}
	/* second filet, fin, à 3 px à l'intérieur : fêtes de 2e et de 1re classe */
	.arche::before {
		content: '';
		position: absolute;
		inset: 4px;
		pointer-events: none;
		border: 0.5px solid var(--hs-arche-filet);
		border-radius: 1000px 1000px 0 0;
	}
	.arche:not([data-solennite='deuxieme'], [data-solennite='premiere'])::before {
		display: none;
	}
	.interieur {
		padding-top: clamp(4.5rem, 24%, 6.5rem);
		text-align: center;
		display: grid;
		justify-items: center;
		gap: var(--hs-e3);
	}
	.interieur.orne {
		padding-top: 2.75rem;
	}
	/* l'œuvre emplit le haut de l'arche : bord à bord, sans clé par-dessus */
	.interieur:has(:global(.illustration.pleine)) {
		padding-top: 0;
	}
	.interieur > :global(.illustration.pleine) {
		width: calc(100% + 2 * var(--hs-e5));
		margin-inline: calc(-1 * var(--hs-e5));
	}
	.arche:has(:global(.illustration.pleine)) .cle {
		display: none;
	}
	.arche:has(:global(.illustration.pleine)) {
		padding-bottom: var(--hs-e5);
	}
	.arche:has(:global(.illustration.pleine)) .interieur {
		gap: var(--hs-e2);
	}
	.arche::before {
		z-index: 1;
	}
	.cle {
		position: absolute;
		top: 10px;
		left: 50%;
		transform: translateX(-50%);
		color: var(--hs-arche-filet);
		line-height: 0;
	}
	.pattee {
		position: absolute;
		bottom: 12px;
		color: var(--hs-arche-filet);
		line-height: 0;
	}
	.pattee.g {
		left: 12px;
	}
	.pattee.d {
		right: 12px;
	}
	/* avec les pièces d'angle, les croix montent */
	[data-solennite='premiere'] .pattee {
		bottom: 34px;
	}
	.rameau {
		display: block;
		width: min(60%, 12rem);
		color: var(--hs-arche-filet);
		opacity: 0.85;
		line-height: 0;
	}
	.rameau.embleme {
		opacity: 1;
		line-height: normal;
	}
	.rameau.embleme :global(.trait-fleuron) {
		color: var(--hs-arche-filet);
	}
	.rameau.embleme :global(.trait-fleuron span) {
		border-color: var(--hs-arche-filet);
	}
	.coin {
		position: absolute;
		bottom: 9px;
		color: var(--hs-arche-filet);
		line-height: 0;
	}
	.coin.bg {
		left: 9px;
		transform: rotate(-90deg);
	}
	.coin.bd {
		right: 9px;
		transform: rotate(180deg);
	}
	/* à l'impression, l'image et le cadre de la fête s'effacent : le nom redescend là où l'arc est assez large pour lui */
	@media print {
		.interieur,
		.interieur.orne,
		.interieur:has(:global(.illustration.pleine)) {
			padding-top: 7.5rem;
			container-type: inline-size;
			grid-template-columns: minmax(0, 1fr);
		}
		.arche.en-fete {
			width: min(100%, 26rem);
		}
		/* avec ou sans habit, le plus long mot (« Transfiguration ») garde sa marge sous l'arc */
		.interieur :global(h1) {
			font-size: min(var(--hs-t4), 8cqi) !important;
		}
	}
</style>
