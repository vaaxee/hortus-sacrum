<script lang="ts" module>
	import type { Oeuvre } from '../illustrations.ts';

	/** Une arche d'un rayon : son œuvre, son titre, où elle mène ; « coche » : la case « Lu » sous elle. */
	export interface Piece {
		id: string;
		href: string;
		titre: string;
		sous?: string;
		oeuvre?: Oeuvre | null;
		coche?: { libelle: string; mot: string; cochee: boolean; basculer: () => void };
	}
</script>

<script lang="ts">
	/**
	 * La galerie (Lecture, Dévotions) : des arches côte à côte, que l'on fait glisser au téléphone ; en page large elles passent à
	 * la ligne. L'image est un ornement du lien : son titre est écrit dessous, son crédit est au pied de la page
	 * (OeuvresDeLaPage). Elle n'est prise que près de l'écran. Mode église et impression : les titres seuls.
	 */
	import { cadrage, derriere, fichier } from '../illustrations.ts';
	import Case from './Case.svelte';

	let {
		pieces,
		nom,
		grand = false
	}: { pieces: Piece[]; /** Nom de la liste, s'il n'y a pas de titre au-dessus. */ nom?: string; grand?: boolean } = $props();
	let manquent = $state<string[]>([]);

	/** Les arches arrivées près de l'écran : elles seules prennent leur image (« loading=lazy » les prendrait d'un coup). */
	let proches = $state<string[]>([]);
	const guetter = (id: string) => (e: Element) => {
		const o = new IntersectionObserver(
			([x]) => {
				if (!x.isIntersecting) return;
				proches = [...proches, id];
				o.disconnect();
			},
			{ rootMargin: '200px', scrollMargin: '100px' } as ConstructorParameters<typeof IntersectionObserver>[1]
		);
		o.observe(e);
		return () => o.disconnect();
	};
</script>

<ul class="rayon" class:grand class:unique={pieces.length === 1} aria-label={nom}>
	{#each pieces as p (p.id)}
		<li class:fait={p.coche?.cochee} {@attach p.oeuvre && !proches.includes(p.id) && guetter(p.id)}>
			<a href={p.href}>
				<span class="arche-de-rayon" style:background={p.oeuvre ? derriere(p.oeuvre) : undefined}>
					{#if p.oeuvre && proches.includes(p.id) && !manquent.includes(p.oeuvre.id)}
						{@const o = p.oeuvre}
						<img
							src={fichier(o)}
							alt=""
							width={o.l}
							height={o.h}
							style:object-position={cadrage(o)}
							decoding="async"
							onerror={() => (manquent = [...manquent, o.id])}
						/>
					{/if}
				</span>
				<strong>{p.titre}</strong>
				{#if p.sous}<span class="sous">{p.sous}</span>{/if}
			</a>
			{#if p.coche}
				{@const c = p.coche}
				<label><Case libelle={c.libelle} bind:cochee={() => c.cochee, c.basculer} /><span aria-hidden="true">{c.mot}</span></label>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.rayon {
		/* en rem : une arche s'élargit avec le texte agrandi, et ses mots ne se coupent pas */
		--largeur: 8.25rem;
		display: flex;
		gap: 14px;
		list-style: none;
		margin: 4px calc(-1 * var(--hs-marge-mobile)) 0;
		padding: 4px var(--hs-marge-mobile) 8px;
		overflow-x: auto;
		scroll-snap-type: x proximity;
		scroll-padding-inline: var(--hs-marge-mobile);
		scrollbar-width: none;
	}
	.rayon.grand {
		--largeur: 14.75rem;
	}
	.rayon.grand.unique {
		justify-content: center;
	}
	li {
		flex: none;
		display: flex;
		flex-direction: column;
		width: var(--largeur);
		max-width: 100%;
		scroll-snap-align: start;
		text-align: center;
	}
	a {
		display: block;
		color: inherit;
		text-decoration: none;
	}
	/* double filet, comme les niches des maquettes choisies le 1er janvier 2027 */
	.arche-de-rayon {
		display: block;
		position: relative;
		aspect-ratio: 3 / 4;
		margin-bottom: 8px;
		padding: 4px;
		border: 1px solid var(--hs-lapis);
		border-radius: 1000px 1000px 0 0;
		background-clip: content-box;
		line-height: 0;
	}
	.arche-de-rayon::after {
		content: '';
		position: absolute;
		inset: 2px;
		border: 0.75px solid var(--hs-or-trait);
		border-radius: inherit;
		pointer-events: none;
	}
	img {
		position: absolute;
		inset: 4px;
		width: calc(100% - 8px);
		height: calc(100% - 8px);
		object-fit: cover;
		border-radius: inherit;
	}
	strong {
		display: block;
		font: 500 1.1875rem/1.2 var(--hs-titre);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.grand strong {
		font-size: 1.5rem;
	}
	.sous {
		/* un titre de livre ancien peut tenir en dix lignes */
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 4;
		line-clamp: 4;
		overflow: hidden;
		margin-top: 3px;
		font-size: 1rem;
		line-height: 1.3;
		color: var(--hs-encre-douce);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	a:hover strong {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 4px;
	}
	label {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		align-self: center;
		min-height: 48px;
		padding-inline: 10px;
		cursor: pointer;
	}
	.rayon li label > span {
		margin: 0;
		font-size: 1.0625rem;
		font-variant-caps: normal;
		letter-spacing: normal;
		color: var(--hs-encre);
	}
	.fait strong {
		color: var(--hs-encre-douce);
	}
	@media (min-width: 700px) {
		.rayon {
			--largeur: 10.5rem;
			flex-wrap: wrap;
			justify-content: center;
			gap: 24px 28px;
			margin-inline: 0;
			padding-inline: 0;
			overflow: visible;
		}
	}
	:global(:root[data-eglise]) .arche-de-rayon {
		display: none;
	}
	@media print {
		.arche-de-rayon {
			display: none;
		}
		.rayon {
			flex-wrap: wrap;
		}
	}
</style>
