<script lang="ts" module>
	import type { Meditation } from './MeditationDuMystere.svelte';

	export interface Dizaine {
		titre: string;
		/** Offrande et prières de fin de dizaine, déjà rendues par la page. */
		offrande: string;
		/** La méditation du jour, lue avant la dizaine. */
		meditation?: Meditation;
		fin: string;
		/** Ce qui se lit à chaque Je vous salue, quand il a sa propre prière (louanges de la petite couronne). */
		grains?: string[];
	}
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { CADRE, CHEMIN, dessinDe, ETOILE, garderGrain, grainDit, pasDe, pasDeLaForme, ROSAIRE, type Forme } from '../chapelet.ts';
	import { cadrage, credit, derriere, fichier, type Oeuvre } from '../illustrations.ts';
	import { garderAllume } from '../veille.ts';
	import MeditationDuMystere from './MeditationDuMystere.svelte';
	import Ornement from './Ornement.svelte';

	/**
	 * Le chapelet grain à grain : chaque toucher avance d'un grain, et rien ne bouge sans toucher. Au milieu, l'œuvre du
	 * mystère ; dessous, son offrande, puis les prières de fin de dizaine, telles que la page les porte. Le compte se garde si
	 * l'on ferme ou si l'écran s'éteint. L'appelant tient l'entrée d'historique (bouton retour du téléphone).
	 * La forme dit combien de groupes et de grains (rosaire : cinq dizaines ; chapelet des saints Anges : neuf fois un gros
	 * grain et trois petits, puis quatre gros grains, dont le texte est le dernier élément de `dizaines` ; petite couronne : trois
	 * Notre Père et douze étoiles, chacune avec sa louange).
	 */
	let {
		date,
		mysteres,
		dizaines,
		oeuvres,
		fermer,
		achever,
		forme = ROSAIRE,
		nom = 'Le chapelet grain à grain',
		fini = 'Les cinq dizaines sont dites'
	}: {
		date: string;
		mysteres: string;
		dizaines: Dizaine[];
		oeuvres: (Oeuvre | null)[];
		fermer: () => void;
		/** Les cinq dizaines dites : la page reprend après elles. */
		achever: () => void;
		forme?: Forme;
		/** Nom de la fenêtre, pour les lecteurs d'écran. */
		nom?: string;
		/** Ce qui s'affiche quand tout est dit. */
		fini?: string;
	} = $props();
	const dessin = $derived(dessinDe(forme));
	const tout = $derived(pasDeLaForme(forme));

	let n = $state(untrack(() => grainDit(date, mysteres, undefined, forme)));
	const pas = $derived(pasDe(n, forme));
	const dizaine = $derived(pas?.dizaine ?? dizaines.length - 1);
	const louange = $derived(pas?.genre === 'ave' ? dizaines[dizaine].grains?.[pas.rang - 1] : undefined);
	const oeuvre = $derived(oeuvres[Math.min(dizaine, oeuvres.length - 1)]);
	const ici = $derived(pas && pas.genre !== 'gloria' ? dessin.grains.find((g) => g.pas === n) : null);
	const libelle = $derived(
		!pas
			? fini
			: pas.queue
				? `Notre Père · ${pas.rang} sur ${forme.queue}`
				: pas.genre === 'pater'
					? 'Notre Père'
					: pas.genre === 'ave'
						? `Je vous salue · ${pas.rang} sur ${forme.petits}`
						: 'Gloire soit au Père'
	);
	function aller(vers: number) {
		n = Math.min(tout, Math.max(0, vers));
		garderGrain(date, mysteres, n, undefined, forme);
	}
	function avancer() {
		if (!pas) return;
		aller(n + 1);
		// Android seulement ; plus marqué au Notre Père, pour prier sans regarder
		navigator.vibrate?.(pasDe(n, forme)?.genre === 'ave' ? 8 : [8, 60, 14]);
	}
	function montrer(el: HTMLDialogElement) {
		el.showModal();
		const relacher = garderAllume();
		return () => {
			relacher();
			el.close();
		};
	}
</script>

<dialog
	class="grains"
	aria-label="{nom}, {mysteres}"
	{@attach montrer}
	oncancel={(ev) => {
		ev.preventDefault();
		fermer();
	}}
>
	<header>
		<p class="pc">{mysteres}</p>
		<button class="discret" onclick={fermer}>Fermer</button>
	</header>
	<button class="brut tour" autofocus onclick={avancer} aria-label={pas ? 'Grain suivant' : fini}>
		<svg viewBox="0 0 {CADRE.l} {CADRE.h}" aria-hidden="true">
			<path class="fil" d={CHEMIN} />
			<path class="dit" d={CHEMIN} pathLength="1" style:stroke-dashoffset={1 - (n ? dessin.part[n] : 0)} />
			{#each dessin.grains as g (g.pas)}
				{#if forme.etoiles && !g.gros}
					<path class="grain" class:passe={g.pas < n} class:ici={g.pas === n} d={ETOILE} transform="translate({g.x} {g.y})" />
				{:else}
					<circle class="grain" class:passe={g.pas < n} class:ici={g.pas === n} cx={g.x} cy={g.y} r={g.gros ? 8 : 5} />
				{/if}
			{/each}
			{#if ici}<circle
					class="anneau"
					r="9.5"
					style:transform="translate({ici.x}px, {ici.y}px) scale({ici.gros ? 1.35 : forme.etoiles ? 1.6 : 1})"
				/>{/if}
		</svg>
		<span class="croix" aria-hidden="true"><Ornement nom="croix-pattee" taille={20} /></span>
		<span class="niche chapelet-niche" aria-hidden="true">
			{#each oeuvres as o, i (i)}
				{#if o}<img
						src={fichier(o)}
						alt=""
						class:vu={i === Math.min(dizaine, oeuvres.length - 1)}
						style:object-position={cadrage(o)}
						style:background={derriere(o)}
					/>{/if}
			{/each}
		</span>
	</button>
	<p class="compte chiffres-alignes" role="status">{libelle}</p>
	{#key `${dizaine}${pas?.genre === 'gloria' || !pas}${louange === undefined ? '' : n}`}
		<div class="texte">
			{#if pas && pas.genre !== 'gloria'}
				{#if dizaines[dizaine].titre}<h2>{dizaines[dizaine].titre}</h2>{/if}
				<div class="lecture">{@html louange ?? dizaines[dizaine].offrande}</div>
				{#if dizaines[dizaine].meditation}<MeditationDuMystere m={dizaines[dizaine].meditation} />{/if}
			{:else}
				<div class="lecture">{@html dizaines[dizaine].fin}</div>
			{/if}
		</div>
	{/key}
	{#if oeuvre}
		<p class="credit"><em>{oeuvre.titre}</em>, {credit(oeuvre)}</p>
	{/if}
	<footer>
		<button class="discret" disabled={!n} onclick={() => aller(n - 1)}>{pas ? 'Un grain en arrière' : 'En arrière'}</button>
		{#if !pas}<button class="principal" onclick={achever}>Continuer la prière</button>{/if}
	</footer>
</dialog>

<style>
	.grains {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100dvh;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: calc(var(--hs-e2) + env(safe-area-inset-top)) var(--hs-marge-mobile) calc(var(--hs-e4) + env(safe-area-inset-bottom));
		border: 0;
		overflow-y: auto;
		background: var(--hs-fond);
		color: var(--hs-encre);
		text-align: center;
	}
	.grains[open] {
		display: grid;
		align-content: start;
		justify-items: center;
		gap: var(--hs-e2);
		animation: paraitre var(--hs-duree-lente) var(--hs-courbe);
	}
	.grains::backdrop {
		background: var(--hs-fond);
	}
	footer button {
		white-space: nowrap;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: min(100%, 30rem);
	}
	header p {
		margin: 0;
		color: var(--hs-encre-douce);
	}
	.tour {
		position: relative;
		display: block;
		width: min(100%, 22rem, calc(56dvh * 0.85));
		aspect-ratio: 340 / 400;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		cursor: pointer;
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
	}
	.tour:focus-visible {
		outline: 2px solid var(--hs-or-texte);
		outline-offset: 2px;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.fil {
		fill: none;
		stroke: var(--hs-or-trait);
		stroke-width: 1.2;
	}
	.dit {
		fill: none;
		stroke: var(--hs-or);
		stroke-width: 2;
		stroke-dasharray: 1;
		transition: stroke-dashoffset 260ms var(--hs-courbe);
	}
	.grain {
		fill: var(--hs-surface);
		stroke: var(--hs-or-texte);
		stroke-width: 0.9;
		transition: fill 260ms var(--hs-courbe);
	}
	.grain.passe {
		fill: var(--hs-lapis);
	}
	.grain.ici {
		fill: var(--hs-or);
	}
	.anneau {
		fill: none;
		stroke: var(--hs-lapis);
		stroke-width: 1.4;
		transition: transform 260ms var(--hs-courbe);
	}
	.croix {
		position: absolute;
		left: 50%;
		bottom: 4%;
		transform: translate(-50%, 50%);
		padding: 0 5px;
		background: var(--hs-fond);
		color: var(--hs-or-texte);
		line-height: 0;
	}
	.niche {
		position: absolute;
		inset: 15% 20% 17%;
		border: var(--hs-trait) solid var(--hs-or);
		border-radius: 1000px 1000px 0 0;
	}
	.niche img {
		position: absolute;
		inset: 4px;
		width: calc(100% - 8px);
		height: calc(100% - 8px);
		object-fit: cover;
		border-radius: 1000px 1000px 0 0;
		opacity: 0;
		transition: opacity 900ms var(--hs-courbe);
	}
	.niche img.vu {
		opacity: 1;
	}
	.compte {
		margin: 0;
		font-variant-caps: all-small-caps;
		letter-spacing: 0.06em;
		font-size: 1.1875rem;
		color: var(--hs-encre);
	}
	.texte {
		width: min(100%, 30rem);
		animation: paraitre 500ms var(--hs-courbe);
	}
	h2 {
		margin: 0 0 var(--hs-e1);
		font-size: var(--hs-t2);
		line-height: 1.2;
		color: var(--hs-rubrique);
	}
	.texte .lecture {
		max-width: none;
	}
	.credit {
		margin: 0;
		font-size: 0.8125rem;
		color: var(--hs-encre-douce);
	}
	/* les gestes restent sous la main quand le texte est long */
	footer {
		position: sticky;
		bottom: calc(-1 * (var(--hs-e4) + env(safe-area-inset-bottom)));
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--hs-e2);
		width: 100%;
		padding-block: var(--hs-e2) calc(var(--hs-e2) + env(safe-area-inset-bottom));
		background: var(--hs-fond);
	}
	@keyframes paraitre {
		from {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.grains[open],
		.texte {
			animation: none;
		}
		.dit,
		.grain,
		.anneau,
		.niche img {
			transition: none;
		}
	}
	/* le livre ouvert : la couronne à gauche, le mystère à droite ; mêmes gestes, même ordre */
	@media (min-width: 1000px) and (min-height: 560px) {
		.grains[open] {
			grid-template-columns: minmax(0, 30rem) minmax(0, 32rem);
			grid-template-rows: auto auto auto auto 1fr;
			justify-content: center;
			column-gap: clamp(56px, 8vw, 128px);
		}
		header {
			grid-column: 1 / -1;
			width: 100%;
		}
		.tour {
			grid-area: 2 / 1 / 6 / 2;
			align-self: start;
			width: min(100%, calc((100dvh - 9rem) * 0.85));
		}
		.compte {
			margin-top: 12dvh;
		}
		.compte,
		.texte,
		.credit,
		footer {
			grid-column: 2;
		}
		footer {
			align-self: start;
			position: static;
		}
	}
</style>
