<script lang="ts">
	import BoutonLangue from '../BoutonLangue.svelte';
	import { depliees } from '../langues.ts';
	import { dateFr, type Couronne } from '#lib/couronnes.ts';
	import { lireRef, passage, enClair } from '#lib/ecriture.ts';
	import { chargerIllustrations, credit, fichier, srcset, type Oeuvre } from '#lib/illustrations.ts';
	import { lierSignes } from '#lib/markup.ts';
	import { enExergue } from '#lib/recompenses.ts';
	import Ornement from './Ornement.svelte';
	import Recompense from './Recompense.svelte';

	/** La carte d'une couronne : l'objet dans sa forme, le titre d'honneur, la quête accomplie, un verset, la promesse. */
	let { c, fermer, annonce = false }: { c: Couronne & { avant?: Couronne[] }; fermer: () => void; annonce?: boolean } = $props();
	/** Les paliers d'avant, ou les autres fois, du plus ancien au plus récent. */
	const avant = $derived([...(c.avant ?? [])].reverse());
	const marche = (a: Couronne) => (a.palier ? `${a.palier}, ${dateFr(a.date)}` : dateFr(a.date));

	let verset = $state<{ la: string; fr: string; ref: string } | null>(null);
	$effect(() => {
		const r = lireRef(c.verset);
		if (!r) return;
		passage(r).then((p) => {
			if (p) verset = { la: p.la.map((v) => v[1]).join(' '), fr: lierSignes(enExergue(p.fr.map((v) => v[1]).join(' '))), ref: enClair(r) };
		});
	});
	let oeuvre = $state<Oeuvre | null>(null);
	$effect(() => {
		const id = c.tableau;
		chargerIllustrations().then((d) => (oeuvre = d?.oeuvres.find((o) => o.id === id) ?? null));
	});
	const ORDINAL = ['', '', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième', 'huitième', 'neuvième', 'dixième'];
</script>

{#snippet titre()}<h2 class="titre">{c.titre}</h2>{/snippet}
{#snippet quete()}
	<p class="quete">
		{c.quete}{#if c.fois > 1}, pour la {ORDINAL[c.fois] ?? `${c.fois}e`} fois{/if}
	</p>
	<p class="date petit">{c.debut && c.debut !== c.date ? `du ${dateFr(c.debut)} au ${dateFr(c.date)}` : dateFr(c.date)}</p>
{/snippet}
{#snippet exergue()}
	{#if verset}
		<blockquote>
			{#if c.forme !== 'enluminure'}<p class="fr">{verset.fr}</p>{/if}
			<cite class="petit">{verset.ref}</cite>
			<BoutonLangue cle="couronne" />
			<p class="la" lang="la" data-autre="couronne" hidden={!$depliees.has('couronne')}>{verset.la}</p>
		</blockquote>
	{/if}
{/snippet}

<article class="carte {c.forme}">
	{#if c.forme === 'medaille'}
		<div class="haut">
			{#if oeuvre}<img
					src={fichier(oeuvre)}
					srcset={srcset(oeuvre)}
					sizes="26rem"
					alt=""
					decoding="async"
					style:object-position="50% {oeuvre.centre?.[1] ?? 20}%"
				/>{/if}
		</div>
	{/if}
	<div class="objet">
		<Recompense {c} grande recue={annonce}>
			{#if c.forme === 'enluminure'}
				<span class="page">
					<span class="titre-page" role="heading" aria-level="2">{c.titre}</span>
					{#if verset}<span class="texte"><i class="lettrine">{verset.fr[0]}</i>{verset.fr.slice(1)}</span>{/if}
				</span>
			{/if}
		</Recompense>
	</div>
	{#if c.forme === 'image'}
		<div class="verso">
			{@render titre()}{@render quete()}<Ornement nom="fleuron" />{@render exergue()}
		</div>
	{:else}
		{#if c.forme === 'retable'}<h2 class="lu">{c.titre}</h2>{:else if c.forme !== 'enluminure'}{@render titre()}{/if}
		{@render quete()}
		{#if c.forme !== 'enluminure'}<Ornement nom="fleuron" />{/if}
		{@render exergue()}
	{/if}

	{#if avant.length}
		<div class="avant">
			<p class="pc rub">{c.niveau ? 'Les étapes' : 'Les autres fois'}</p>
			<ul>
				{#each avant as a (a.id)}<li>{marche(a)}</li>{/each}
			</ul>
		</div>
	{/if}
	{#if c.promesse}
		<div class="promesse">
			<p class="pc rub">Promesse et grâce</p>
			<p>{c.promesse}</p>
		</div>
	{/if}
	{#if oeuvre}<p class="credit">{oeuvre.titre}, {credit(oeuvre)}</p>{/if}
	<div class="actions">
		<a class="bouton" href="/prieres/{encodeURIComponent('paroissien:te-deum')}" onclick={annonce ? fermer : undefined}>Te Deum</a>
		<button class="principal" onclick={fermer}>{annonce ? 'Deo gratias' : 'Fermer'}</button>
	</div>
</article>

<style>
	.carte {
		position: relative;
		text-align: center;
		width: 100%;
		max-width: 26rem;
		margin: 0 auto;
		padding: 0 var(--hs-e4) var(--hs-e5);
		background: var(--hs-fond);
		border: 1px solid var(--hs-or-trait);
		overflow-wrap: break-word;
	}
	.objet {
		width: 100%;
		margin: var(--hs-e5) auto var(--hs-e4);
	}
	.haut {
		margin: 0 calc(-1 * var(--hs-e4));
		height: min(26rem, 52vh);
		border-bottom: 3px double var(--hs-or);
		background: #1a0a0c;
		line-height: 0;
	}
	.haut img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.medaille .objet {
		width: 172px;
		margin-top: -92px;
		margin-bottom: var(--hs-e3);
	}
	/* les volets qui s'ouvrent ne sortent pas de la carte par les côtés */
	.carte.retable {
		overflow-x: clip;
	}
	.retable .objet {
		max-width: 21rem;
		margin-top: var(--hs-e4);
	}
	.image .objet,
	.couronne .objet {
		max-width: 19rem;
	}
	.enluminure .objet {
		width: calc(100% + 2 * var(--hs-e4) - 12px);
		margin: 6px calc(6px - var(--hs-e4)) var(--hs-e4);
	}
	.titre {
		font: italic 500 var(--hs-t3) / 1.12 var(--hs-titre);
		margin: var(--hs-e2) 0;
		color: var(--hs-encre);
		text-wrap: balance;
	}
	/* le titre est déjà peint au pied du retable : ici pour les lecteurs d'écran */
	.lu {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: 0;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.quete {
		margin: var(--hs-e2) 0 0;
		font-style: italic;
		text-wrap: balance;
	}
	.date {
		margin: 4px 0 var(--hs-e3);
		color: var(--hs-encre-douce);
	}
	/* le dos de l'image : un carton clair, de jour comme de nuit */
	.verso {
		/* l'image reçue sort de derrière lui */
		position: relative;
		z-index: 1;
		--hs-encre: #2a2620;
		--hs-encre-douce: #5d5647;
		--hs-or-texte: #8a6a1f;
		--hs-or: #c9a55a;
		--grec-titre: #2a2620;
		--hs-lapis: #7d1626;
		--hs-fond: #fbf6ee;
		background: #fbf6ee;
		color: #2a2620;
		padding: var(--hs-e5) var(--hs-e5);
		outline: 1px solid #c9a55a;
		outline-offset: -9px;
		box-shadow: 0 6px 12px rgb(0 0 0 / 0.2);
	}
	blockquote {
		margin: var(--hs-e3) 0 0;
		padding: 0;
		border: 0;
	}
	blockquote p {
		margin: 0 0 6px;
		text-wrap: pretty;
	}
	.la {
		font-style: italic;
		color: var(--hs-encre-douce);
	}
	cite {
		display: block;
		text-wrap: balance;
		font-style: normal;
		color: var(--hs-or-texte);
	}
	.page {
		display: block;
		text-align: left;
		padding: 10px 2px 0;
		font-size: 1rem;
		line-height: 1.34;
	}
	.titre-page {
		display: block;
		font: italic 500 1.375rem/1.1 var(--hs-titre);
		color: #9a2030;
		margin-bottom: 6px;
	}
	.texte {
		display: block;
	}
	.lettrine {
		float: left;
		display: grid;
		place-items: center;
		width: 46px;
		height: 46px;
		margin: 2px 8px 0 0;
		font: 600 36px/1 var(--hs-titre);
		color: #f6dfa2;
		background:
			radial-gradient(circle at 20% 20%, rgb(255 255 255 / 0.5) 0 1px, transparent 1.5px) 0 0/9px 9px,
			#274690;
		box-shadow:
			inset 0 0 0 2px #d9b66d,
			0 0 0 1px #8a6a1f;
	}
	.promesse {
		margin-top: var(--hs-e4);
		padding-top: var(--hs-e3);
		border-top: var(--hs-cheveu) solid var(--hs-or-trait);
		text-align: left;
	}
	.promesse .pc {
		text-align: center;
		margin: 0 0 6px;
		font-size: 0.8rem;
	}
	.avant {
		margin-top: var(--hs-e4);
		padding-top: var(--hs-e3);
		border-top: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.avant .pc {
		margin: 0 0 6px;
		font-size: 0.8rem;
	}
	.avant ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.promesse p:last-child {
		margin: 0;
	}
	.credit {
		margin: var(--hs-e4) 0 0;
		font-size: 0.875rem;
		line-height: 1.35;
		color: var(--hs-encre-douce);
		text-wrap: balance;
	}
	.actions {
		display: flex;
		gap: var(--hs-e3);
		margin-top: var(--hs-e4);
		flex-wrap: wrap;
	}
	.actions > * {
		flex: 1 1 8rem;
		min-height: 48px;
	}
</style>
