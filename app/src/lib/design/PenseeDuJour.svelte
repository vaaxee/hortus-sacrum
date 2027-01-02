<script lang="ts">
	/**
	 * La pensée du jour (lib/pensee.ts) : un élément de la roue, son verset, et le passage à ouvrir. Ni case ni compte.
	 * Dans Lecture, une petite rosace mène à la roue (`roue`) ; sur la page de la roue, sa série entière se lit en dessous.
	 */
	import { anneeLiturgique } from '../calendrier.ts';
	import { db } from '../db.ts';
	import { ecrireRef, enClair, lireRef, passage, type Ref } from '../ecriture.ts';
	import { anneeDe, debutDuPassage, penseeDu, place, SERIES, type Pensee } from '../pensee.ts';
	import type { ElementRoue } from '../types.ts';
	import Icone from './Icone.svelte';
	import Rosace from './Rosace.svelte';

	let { date, roue }: { date: string; roue?: string } = $props();

	interface Vue {
		date: string;
		pensee: Pensee;
		elements: ElementRoue[];
		lieu?: Ref;
		verset?: { texte: string; entier: boolean };
	}
	let vue = $state.raw<Vue | undefined>();
	/** La date dont on a la réponse : avant elle, la place est gardée, et la suite de la page ne bouge pas. */
	let su = $state('');

	/** Les éléments de la série : la roue de l'appareil (ses noms ont pu être changés), sinon celle qui est livrée. */
	async function elementsDe({ serie }: Pensee): Promise<ElementRoue[] | undefined> {
		const r = await db.pratiques.get(`roue:${serie}`);
		if (r?.elements?.length === SERIES[serie].nombre) return r.elements;
		const rep = await fetch('/data/roues.json');
		const doc = rep.ok ? ((await rep.json()) as { roues: { id: string; elements: ElementRoue[] }[] }) : undefined;
		return doc?.roues.find((x) => x.id === serie)?.elements;
	}
	async function chercher(d: string): Promise<Vue | undefined> {
		const pensee = penseeDu((await anneeLiturgique(anneeDe(d))) ?? [], d);
		const elements = pensee && (await elementsDe(pensee));
		if (!elements) return;
		const lieu = lireRef(elements[pensee.rang].lecture ?? '');
		const p = lieu && (await passage(lieu));
		return { date: d, pensee, elements, lieu, verset: p?.fr.length ? debutDuPassage(p.fr) : undefined };
	}
	$effect(() => {
		const d = date;
		chercher(d).then(
			(v) => d === date && ((vue = v), (su = d)),
			() => d === date && ((vue = undefined), (su = d)) // hors ligne au premier lancement : la page s'en passe
		);
	});
	const v = $derived(vue?.date === date ? vue : undefined);
</script>

{#if v}
	<section class="pensee" aria-labelledby="t-pensee">
		<h2 id="t-pensee">La pensée du jour</h2>
		{#if roue}
			<a class="rosace" href={roue} aria-label="Ouvrir la roue">
				<span inert aria-hidden="true">
					<Rosace
						anneaux={[
							{
								id: v.pensee.serie,
								nombre: v.elements.length,
								position: v.pensee.rang,
								couleur: 'var(--hs-rubrique)',
								titre: place(v.pensee)
							}
						]}
						centre=""
					/>
				</span>
			</a>
		{/if}
		<p class="place pc">{place(v.pensee)}</p>
		<p class="element">{v.elements[v.pensee.rang].fr}</p>
		{#if v.verset}<blockquote>{v.verset.texte}</blockquote>{/if}
		{#if v.lieu}
			<a class="lire" href="/ecriture?ref={encodeURIComponent(ecrireRef(v.lieu))}">
				{v.verset && !v.verset.entier ? 'Lire la suite' : 'Lire'} : {enClair(v.lieu)}
			</a>
		{/if}
		{#if !roue}
			<details>
				<summary>La série entière<Icone nom="chevron" taille={18} /></summary>
				<ol>
					{#each v.elements as e, k (k)}<li aria-current={k === v.pensee.rang ? 'true' : undefined}>{e.fr}</li>{/each}
				</ol>
			</details>
			<p class="petit">La pensée du jour suit le temps de l’année. Les roues, plus bas, suivent chacune leur compte.</p>
		{/if}
	</section>
{:else if su !== date}
	<div class="attente"></div>
{/if}

<style>
	.attente {
		min-height: 26rem;
		margin-block: var(--hs-e6);
	}
	.pensee {
		display: grid;
		justify-items: center;
		gap: 6px;
		margin-block: var(--hs-e6);
		padding: 22px 0;
		border-block: var(--hs-cheveu) solid var(--hs-filet);
		text-align: center;
	}
	h2 {
		margin: 0;
	}
	p {
		margin: 0;
	}
	.rosace {
		display: block;
		width: 132px;
		margin: 4px 0;
	}
	.rosace :global(.chiffre) {
		font-size: 17px;
	}
	.place {
		color: var(--hs-rubrique);
	}
	.element {
		max-width: 20rem;
		font: 500 1.5rem/1.2 var(--hs-titre);
		text-wrap: balance;
	}
	blockquote {
		max-width: 24rem;
		margin: 0;
		padding: 0;
		border: 0;
		line-height: 1.45;
		color: var(--hs-encre-douce);
		text-wrap: pretty;
	}
	.lire {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	summary {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 44px;
		color: var(--hs-encre-douce);
	}
	summary :global(svg) {
		flex: none;
		transform: rotate(90deg);
	}
	details[open] > summary :global(svg) {
		transform: rotate(-90deg);
	}
	ol {
		display: inline-block;
		margin: 0;
		padding-left: 1.6rem;
		text-align: left;
	}
	li {
		margin: 4px 0;
	}
	li[aria-current] {
		color: var(--hs-rubrique);
	}
</style>
