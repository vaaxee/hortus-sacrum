<script lang="ts">
	import type { Snippet } from 'svelte';
	import { NOMS_MOIS } from '#lib/calendrier.ts';
	import type { Couronne } from '#lib/couronnes.ts';
	import { cadrage, chargerIllustrations, fichier, srcset, type Oeuvre } from '#lib/illustrations.ts';
	import { dentelle, email, fleurs, marge, moisDe, monture, rond } from '#lib/recompenses.ts';

	/**
	 * Une couronne reçue, dans sa forme : médaille, retable, image de dentelle, page enluminée ou couronne de fleurs.
	 * « grande » : sur sa carte ; sinon, dans la page « Mes couronnes ». Les enfants sont le texte de la page enluminée.
	 */
	let { c, grande = false, children }: { c: Couronne; grande?: boolean; children?: Snippet } = $props();
	let oeuvre = $state<Oeuvre | null>(null);
	$effect(() => {
		const id = c.tableau;
		chargerIllustrations().then((d) => (oeuvre = d?.oeuvres.find((o) => o.id === id) ?? null));
	});
	const cadre = (nom: string) => `/recompenses/${nom}${grande ? '' : '-s'}.webp`;
</script>

{#snippet tableau(o: Oeuvre)}
	<img
		class="toile"
		src={fichier(o)}
		srcset={grande ? srcset(o) : undefined}
		sizes={grande ? 'min(20rem, 90vw)' : undefined}
		alt=""
		decoding="async"
		style:object-position={cadrage(o)}
	/>
{/snippet}
{#snippet medaillon(o: Oeuvre, forme: 'medaille' | 'couronne')}
	{@const r = rond(o, forme)}
	<img
		src={fichier(o)}
		srcset={grande ? srcset(o) : undefined}
		sizes={grande ? '20rem' : undefined}
		alt=""
		decoding="async"
		style="position: absolute; width: {r.largeur}%; max-width: none; height: auto; left: {r.gauche}%; top: {r.haut}%"
	/>
{/snippet}

<span class="recompense {c.forme}" class:grande data-forme={c.forme} aria-hidden={children ? undefined : 'true'}>
	{#if c.forme === 'medaille'}
		{@const m = monture(c)}
		<i class="email {email(c)} {m}"></i>
		<span class="rond {m}"
			>{#if oeuvre}{@render medaillon(oeuvre, 'medaille')}{/if}</span
		>
		<img class="cadre" src={cadre(`monture-${m}`)} alt="" />
	{:else if c.forme === 'retable'}
		<i class="champ"></i>
		<span class="baie"
			>{#if oeuvre}{@render tableau(oeuvre)}{/if}</span
		>
		<img class="cadre" src={grande ? '/recompenses/retable-grand.webp' : '/recompenses/retable-petit-s.webp'} alt="" />
		<span class="predelle">{grande ? c.titre : '✠'}</span>
	{:else if c.forme === 'image'}
		<img class="cadre" src={cadre(dentelle(c))} alt="" />
		<span class="interieur"
			>{#if oeuvre}{@render tableau(oeuvre)}{/if}</span
		>
	{:else if c.forme === 'enluminure'}
		{#if !grande}<img class="cadre" src={cadre(marge(c))} alt="" />{/if}
		<span class="bloc" style:--marge={grande ? `url('/recompenses/${marge(c)}.webp')` : undefined}>
			<span class="peinture"
				>{#if oeuvre}{@render tableau(oeuvre)}{/if}</span
			>
			{@render children?.()}
		</span>
	{:else}
		<span class="rond fleuri">
			{#if !grande}
				<span class="mois"
					>{c.objet === 'medaille:annee' ? 'l’année' : NOMS_MOIS[moisDe(c)].toLowerCase()}<small>{c.date.slice(0, 4)}</small></span
				>
			{:else if oeuvre}{@render medaillon(oeuvre, 'couronne')}{/if}
		</span>
		<img class="cadre" src={cadre(fleurs(c))} alt="" />
	{/if}
</span>

<style>
	/* l'or, l'émail et le parchemin ont leurs couleurs propres, les mêmes de jour et de nuit : ce sont des objets */
	.recompense {
		position: relative;
		display: block;
		width: 100%;
		line-height: 0;
		filter: drop-shadow(0 3px 4px rgb(0 0 0 / 0.27));
	}
	.grande {
		filter: drop-shadow(0 6px 8px rgb(0 0 0 / 0.3));
	}
	.cadre {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.toile {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.medaille,
	.couronne {
		aspect-ratio: 1;
	}
	.email {
		position: absolute;
		border-radius: 50%;
		inset: 1.5%;
		background: radial-gradient(circle at 36% 28%, var(--email));
		--email: #a3293d, #6d1526 62%, #4a0b18;
	}
	.email.laurier {
		inset: 10%;
	}
	.email.rayons,
	.email.gemmes {
		inset: 14%;
	}
	.email.ame {
		--email: #705096, #463264 62%, #2b1c42;
	}
	.email.lapis {
		--email: #3a57a8, #22367a 62%, #142150;
	}
	.email.vert {
		--email: #3f7a58, #1f5239 62%, #103423;
	}
	.rond {
		position: absolute;
		border-radius: 50%;
		overflow: hidden;
	}
	.rond.perlee {
		inset: 13.4%;
	}
	.rond.laurier {
		inset: 19.8%;
	}
	.rond.rayons,
	.rond.gemmes {
		inset: 22.9%;
	}
	.rond.fleuri {
		inset: 17%;
	}
	.mois {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		justify-items: center;
		/* en pixels : le mois tient dans l'anneau, et se relit dessous en lettres agrandies */
		font: italic 500 17px/1 var(--hs-titre);
		color: var(--hs-encre);
	}
	.mois small {
		font: 13px/1 var(--hs-lecture);
		margin-top: 4px;
		color: var(--hs-encre-douce);
	}
	.retable {
		aspect-ratio: 340 / 520;
		container-type: inline-size;
	}
	.retable.grande {
		aspect-ratio: 740 / 1290;
	}
	.champ {
		position: absolute;
		inset: 1.2%;
		background: #6d1526;
	}
	.baie {
		position: absolute;
		overflow: hidden;
		background: #1a0a0c;
		inset: 12.6% 12.5% 20.8%;
		border-radius: 50% 50% 0 0 / 37% 37% 0 0;
	}
	.grande .baie {
		inset: 9.8% 11% 19.2%;
		border-radius: 50% 50% 0 0 / 31.6% 31.6% 0 0;
	}
	.predelle {
		position: absolute;
		inset: 82% 8.5% 5%;
		display: grid;
		place-content: center;
		text-align: center;
		text-wrap: balance;
		color: #f6dfa2;
		font-size: 15px;
		line-height: 1;
	}
	.grande .predelle {
		inset: 82.8% 13% 2.2%;
		font: 600 clamp(18px, 7cqw, 27px) / 1.08 var(--hs-titre);
	}
	.image {
		aspect-ratio: 680 / 1000;
	}
	.interieur {
		position: absolute;
		inset: 10% 14.5%;
		box-shadow:
			0 0 0 1px #c9a55a,
			0 0 0 4px #fbf6ee,
			0 0 0 5px #c9a55a;
	}
	.enluminure {
		aspect-ratio: 680 / 1000;
		color: #2a2620;
	}
	.enluminure.grande {
		aspect-ratio: auto;
		container-type: inline-size;
	}
	.bloc {
		position: absolute;
		inset: 8.4% 17.4% 15% 13.6%;
	}
	/* la marge est une bordure (image de 680 × 1000) : la page s'allonge avec un texte agrandi, et le cadre le suit */
	.grande .bloc {
		position: relative;
		inset: auto;
		display: grid;
		grid-template-rows: minmax(54cqi, 1fr) auto;
		min-height: 147cqi;
		border-style: solid;
		border-color: transparent;
		border-width: 14.1cqi 18.6cqi 24.1cqi 14.6cqi;
		border-image: var(--marge) 96 126 164 99 fill / 14.1cqi 18.6cqi 24.1cqi 14.6cqi stretch;
	}
	.peinture {
		display: block;
		height: 100%;
		min-height: 0;
	}
	.grande .peinture {
		position: relative;
		border: 1.5px solid #c9a55a;
		overflow: hidden;
	}
	.grande .peinture .toile {
		position: absolute;
		inset: 0;
	}
</style>
