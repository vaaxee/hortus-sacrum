<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { NOMS_MOIS } from '#lib/calendrier.ts';
	import type { Couronne } from '#lib/couronnes.ts';
	import { cadrage, chargerIllustrations, fichier, srcset, type Oeuvre } from '#lib/illustrations.ts';
	import { dentelle, email, fleurs, marge, moisDe, monture, rond } from '#lib/recompenses.ts';

	/**
	 * Une couronne reçue, dans sa forme : médaille, retable, image de dentelle, page enluminée ou couronne de fleurs.
	 * « grande » : sur sa carte ; sinon, dans la page « Mes couronnes ». Les enfants sont le texte de la page enluminée.
	 * « recue » : sur la carte d'annonce, l'objet arrive par un mouvement court, une seule fois, propre à sa forme.
	 */
	let { c, grande = false, recue = false, children }: { c: Couronne; grande?: boolean; recue?: boolean; children?: Snippet } = $props();
	let oeuvre = $state<Oeuvre | null>(null);
	$effect(() => {
		const id = c.tableau;
		chargerIllustrations().then((d) => (oeuvre = d?.oeuvres.find((o) => o.id === id) ?? null));
	});

	/** Durée du mouvement, en ms. Ensuite, l'objet est exactement celui de « Mes couronnes ». */
	const DUREE = { medaille: 1700, retable: 1500, image: 900, enluminure: 1500, couronne: 1300 };
	let objet: HTMLElement;
	let phase = $state<'attend' | 'joue' | null>(
		untrack(() => recue) && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'attend' : null
	);
	// le mouvement attend les images, une seconde au plus : il ne montre jamais un cadre vide
	$effect(() => {
		if (phase !== 'attend') return;
		const jouer = () => {
			if (phase === 'attend') phase = 'joue';
		};
		const auPlus = setTimeout(jouer, 1000);
		if (oeuvre) Promise.allSettled([...objet.querySelectorAll('img')].map((i) => i.decode())).then(jouer);
		return () => clearTimeout(auPlus);
	});
	$effect(() => {
		if (phase !== 'joue') return;
		const fin = setTimeout(() => (phase = null), DUREE[c.forme]);
		return () => clearTimeout(fin);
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

<span
	bind:this={objet}
	class="recompense {c.forme}"
	class:grande
	data-forme={c.forme}
	data-phase={phase}
	aria-hidden={children ? undefined : 'true'}
>
	{#if c.forme === 'medaille'}
		{@const m = monture(c)}
		<i class="email {email(c)} {m}"></i>
		<span class="rond {m}"
			>{#if oeuvre}{@render medaillon(oeuvre, 'medaille')}{/if}</span
		>
		<img class="cadre" src={cadre(`monture-${m}`)} alt="" />
		{#if phase}<span class="rond {m} eclat"></span>{/if}
	{:else if c.forme === 'retable'}
		<i class="champ"></i>
		<span class="baie"
			>{#if oeuvre}{@render tableau(oeuvre)}{/if}</span
		>
		<img class="cadre" src={grande ? '/recompenses/retable-grand.webp' : '/recompenses/retable-petit-s.webp'} alt="" />
		<span class="predelle">{grande ? c.titre : '✠'}</span>
		{#if phase}<span class="volets"><i></i><i></i></span>{/if}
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
		{#if phase}<span class="voiles"><i></i><i></i><i></i><i></i></span>{/if}
	{:else}
		<span class="rond fleuri">
			{#if !grande}
				<span class="mois"
					>{c.objet === 'medaille:annee' ? 'l’année' : NOMS_MOIS[moisDe(c)].toLowerCase()}<small>{c.date.slice(0, 4)}</small></span
				>
			{:else if oeuvre}{@render medaillon(oeuvre, 'couronne')}{/if}
		</span>
		{#if phase}
			<span class="moitie"><span><img src={cadre(fleurs(c))} alt="" /></span></span>
			<span class="moitie"><span><img src={cadre(fleurs(c))} alt="" /></span></span>
		{:else}<img class="cadre" src={cadre(fleurs(c))} alt="" />{/if}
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

	/* ---- la réception : rien que des déplacements et de l'opacité, que le téléphone compose sans redessiner ----
	   Aucun calque ne prend le toucher, et le texte de la carte est lisible tout de suite. */
	.recompense[data-phase='attend'] :is(*, *::after),
	.recompense[data-phase='attend'] {
		animation-play-state: paused !important;
	}
	/* une page et un autel sont des rectangles : leur ombre ne se recalcule pas à chaque image du mouvement */
	.retable.grande,
	.enluminure.grande {
		filter: none;
		box-shadow: 0 6px 16px rgb(0 0 0 / 0.3);
	}
	.couronne[data-phase] {
		filter: none;
	}

	/* la médaille descend, se balance à peine, puis un éclat la traverse */
	.medaille[data-phase] {
		transform-origin: 50% -40%;
		animation: descendre 850ms 150ms var(--hs-courbe) both;
	}
	@keyframes descendre {
		0% {
			opacity: 0;
			transform: translateY(-45%) rotate(-5deg);
		}
		35% {
			opacity: 1;
		}
		60% {
			transform: rotate(2.5deg);
		}
		82% {
			transform: rotate(-1deg);
		}
		100% {
			transform: none;
		}
	}
	.eclat::after {
		content: '';
		position: absolute;
		inset: -10% 0;
		background: linear-gradient(105deg, transparent 30%, rgb(255 246 214 / 0.6) 50%, transparent 70%);
		animation: luire 700ms 950ms ease-in-out both;
	}
	@keyframes luire {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(100%);
		}
	}

	/* le retable s'ouvre : chaque volet emporte la moitié du sceau */
	.volets {
		position: absolute;
		inset: 3.6% 1% 18.4%;
		display: flex;
		perspective: 900px;
		pointer-events: none;
	}
	.volets i {
		position: relative;
		flex: 1;
		overflow: hidden;
		backface-visibility: hidden;
		background: linear-gradient(100deg, #8c2033, #5e1222);
		box-shadow:
			inset 0 0 0 1.5px #d9b66d,
			inset 0 0 0 8px #6d1526,
			inset 0 0 0 9px rgb(217 182 109 / 0.6);
		transform-origin: 0 50%;
		animation: ouvrir-g 950ms 450ms cubic-bezier(0.5, 0, 0.2, 1) both;
	}
	.volets i:last-child {
		background: linear-gradient(260deg, #8c2033, #5e1222);
		transform-origin: 100% 50%;
		animation-name: ouvrir-d;
	}
	.volets i::after {
		content: '';
		position: absolute;
		top: 50%;
		left: 100%;
		width: 52%;
		aspect-ratio: 1;
		transform: translate(-50%, -50%);
		background: url('/recompenses/sceau.webp') center / contain no-repeat;
	}
	.volets i:last-child::after {
		left: 0;
	}
	@keyframes ouvrir-g {
		to {
			transform: rotateY(-108deg);
		}
	}
	@keyframes ouvrir-d {
		to {
			transform: rotateY(108deg);
		}
	}

	/* l'image sort de derrière son carton (CarteCouronne) */
	.image[data-phase] {
		animation: sortir 750ms 150ms cubic-bezier(0.2, 0.8, 0.3, 1) both;
	}
	@keyframes sortir {
		from {
			transform: translateY(75%) rotate(-4deg);
		}
	}

	/* la marge se peint côté après côté, du haut à gauche jusqu'au haut ; puis la peinture paraît */
	.voiles i {
		position: absolute;
		pointer-events: none;
		background: #f5ebd5;
		animation: decouvrir-y 300ms 200ms linear both;
	}
	.voiles i:nth-child(1) {
		inset: 0 auto 0 0;
		width: 13.6cqi;
		transform-origin: 50% 100%;
	}
	.voiles i:nth-child(2) {
		inset: auto 0 0 13.5cqi;
		height: 23cqi;
		transform-origin: 100% 50%;
		animation: decouvrir-x 250ms 500ms linear both;
	}
	.voiles i:nth-child(3) {
		inset: 0 0 22.9cqi auto;
		width: 17.6cqi;
		transform-origin: 50% 0;
		animation-delay: 750ms;
	}
	.voiles i:nth-child(4) {
		inset: 0 17.5cqi auto 13.5cqi;
		height: 13.2cqi;
		transform-origin: 0 50%;
		animation: decouvrir-x 250ms 1050ms linear both;
	}
	@keyframes decouvrir-x {
		to {
			transform: scaleX(0);
		}
	}
	@keyframes decouvrir-y {
		to {
			transform: scaleY(0);
		}
	}
	.enluminure[data-phase] .peinture .toile {
		animation: paraitre 700ms 500ms ease-out both;
	}
	@keyframes paraitre {
		from {
			opacity: 0;
		}
	}

	/* les fleurs se tressent du pied jusqu'au sommet, par les deux côtés : deux demi-disques tournent, l'image reste droite */
	.moitie {
		position: absolute;
		inset: 0 50% 0 0;
		overflow: hidden;
		pointer-events: none;
		--tour: -180deg;
	}
	.moitie + .moitie {
		inset: 0 0 0 50%;
		--tour: 180deg;
	}
	.moitie span {
		position: absolute;
		inset: 0;
		overflow: hidden;
		transform-origin: 100% 50%;
		animation: tresser 950ms 200ms cubic-bezier(0.4, 0, 0.3, 1) both;
	}
	.moitie + .moitie span {
		transform-origin: 0 50%;
	}
	.moitie img {
		position: absolute;
		top: 0;
		left: 0;
		width: 200%;
		max-width: none;
		height: 100%;
		animation: redresser 950ms 200ms cubic-bezier(0.4, 0, 0.3, 1) both;
	}
	.moitie + .moitie img {
		left: -100%;
	}
	@keyframes tresser {
		from {
			transform: rotate(var(--tour));
		}
		to {
			transform: rotate(0deg);
		}
	}
	@keyframes redresser {
		from {
			transform: rotate(calc(-1 * var(--tour)));
		}
		to {
			transform: rotate(0deg);
		}
	}
</style>
