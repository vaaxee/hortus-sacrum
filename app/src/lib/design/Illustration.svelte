<script lang="ts">
	import { pushState } from '$app/navigation';
	import { page } from '$app/state';
	import { cadrage, credit, derriere, fichier, srcset, type Oeuvre } from '../illustrations.ts';
	import { direction } from '../apparence.ts';
	import { parure } from '../habits.ts';
	import CadreFete from './CadreFete.svelte';
	import Contempler from './Contempler.svelte';

	/**
	 * Une œuvre ancienne dans une niche en plein cintre, à filet d'or, dans ses couleurs. Touchée, elle s'ouvre en plein écran.
	 * Fichier absent (hors ligne, pas encore gardé) : la niche disparaît, la page reste entière.
	 * « pleine » : elle remplit le haut de l'arche qui la porte, sauf si elle doit garder sa niche.
	 * « grande » : l'image est montrée en grand, le navigateur peut prendre le grand fichier.
	 */
	let {
		oeuvre,
		legende = true,
		taille = '12rem',
		attendre = true,
		grande = false,
		pleine = false,
		contempler = true,
		livre = false,
		enluminure = false
	}: {
		oeuvre: Oeuvre | null;
		legende?: boolean;
		taille?: string;
		attendre?: boolean;
		grande?: boolean;
		pleine?: boolean;
		contempler?: boolean;
		/** Sur la page de gauche du livre ouvert, l'œuvre est montrée en grand. */
		livre?: boolean;
		/** Dans le texte d'un office : l'œuvre entière. Une initiale découpée reste sans cadre, comme collée sur la page. */
		enluminure?: boolean;
	} = $props();
	const ici = $props.id();
	let manque = $state<string | null>(null);
	let bouton: HTMLButtonElement | undefined = $state();

	// l'œuvre ouverte est une entrée de l'historique : le bouton retour du téléphone la referme, sans quitter la page
	const ouverte = $derived(page.state.contempler === ici);
	const ouvrir = () => pushState('', { ...page.state, contempler: ici });
	let etaitOuverte = false;
	$effect(() => {
		if (etaitOuverte && !ouverte) bouton?.focus({ preventScroll: true });
		etaitOuverte = ouverte;
	});
	/** Une date (« 1420-1430 ») ou un mot composé (« Nord-est ») de la légende ne se coupe pas au trait d'union. */
	const liee = (t: string) => t.replace(/(?<=\S)-(?=\S)/g, '\u2060-\u2060');
</script>

{#snippet image(o: Oeuvre)}
	<img
		src={fichier(o)}
		srcset={grande || livre ? srcset(o) : undefined}
		sizes={livre ? `(min-width: 1000px) 30rem, ${taille}` : grande ? taille : undefined}
		alt="{o.titre} ({o.genre}, {credit(o)})"
		width={o.l}
		height={o.h}
		style:object-position={cadrage(o)}
		loading={attendre ? 'lazy' : 'eager'}
		decoding="async"
		onerror={() => (manque = o.id)}
	/>
{/snippet}

{#if oeuvre && manque !== oeuvre.id}
	{@const remplit = pleine && !oeuvre.niche}
	{@const entiere = enluminure && (!!oeuvre.detourage || oeuvre.titre.startsWith('Initiale') || oeuvre.l > oeuvre.h * 0.8)}
	{@const large = !remplit && !enluminure && oeuvre.l > oeuvre.h * 1.15}
	{@const enFete = grande && !pleine && !!$parure && $direction !== 'grecque'}
	<figure
		class="illustration"
		class:large
		class:pleine={remplit}
		class:entiere
		class:en-fete={enFete}
		class:decoupee={enluminure && !!oeuvre.detourage}
		style="--taille: {pleine && !remplit ? '11rem' : taille}"
	>
		<div class="niche" style="aspect-ratio: {remplit ? '1 / 1.02' : large || entiere ? oeuvre.l / oeuvre.h : 3 / 4}">
			{#if enFete && !large}<CadreFete bande={(l) => Math.min(17, Math.max(10, Math.round(l * 0.045)))} />{/if}
			<!-- dans le cadre d'une fête, une toile aux bords irréguliers remplit l'arche : sa teinte est derrière -->
			<div class="oeuvre" style:background={remplit && $parure ? oeuvre.fond : derriere(oeuvre)}>
				{#if contempler}
					<button class="brut voir" bind:this={bouton} onclick={ouvrir} aria-haspopup="dialog" title="Voir en grand"
						>{@render image(oeuvre)}</button
					>
				{:else}{@render image(oeuvre)}{/if}
			</div>
		</div>
		{#if legende}
			<figcaption>
				<a href={oeuvre.page} target="_blank" rel="noopener"
					><em>{oeuvre.titre}</em>{#if remplit},{:else}<br />{/if}
					{liee(credit(oeuvre))}</a
				>
			</figcaption>
		{/if}
	</figure>
	{#if ouverte}<Contempler {oeuvre} fermer={() => history.back()} />{/if}
{/if}

<style>
	.illustration {
		margin: 0 auto;
		width: min(100%, var(--taille));
		display: grid;
		gap: var(--hs-e2);
	}
	.illustration.large {
		width: min(100%, calc(var(--taille) * 1.35));
	}
	/* une grille, et non « height: 100% » sur l'œuvre : Safari y compterait marge et filet de la niche, qui déborderait en bas,
	   puis à droite par son rapport largeur / hauteur (docs/audits/ARCHES_IPHONE_2026-12-31.md) */
	.niche {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		min-width: 0;
		min-height: 0;
		padding: 4px;
		border: var(--hs-trait) solid var(--hs-arche-filet);
		border-radius: 1000px 1000px 0 0;
	}
	.large .niche,
	.large .oeuvre {
		border-radius: 0;
	}
	/* dans le texte d'un office : l'enluminure entière, dans un double trait ; découpée, elle n'a pas de cadre */
	.entiere .niche,
	.entiere .oeuvre {
		border-radius: 0;
	}
	.entiere .niche {
		padding: 3px;
	}
	.decoupee .niche {
		padding: 0;
		border-color: transparent !important;
	}
	/* dans l'arche : bord à bord, un filet d'or au pied */
	.illustration.pleine {
		width: 100%;
		gap: var(--hs-e2);
	}
	.pleine .niche {
		padding: 0;
		border-width: 0 0 var(--hs-trait);
	}
	.pleine figcaption {
		padding-inline: var(--hs-e4);
		font-size: 0.8125rem;
	}
	.oeuvre {
		position: relative;
		min-height: 0;
		overflow: hidden;
		isolation: isolate;
		border-radius: 1000px 1000px 0 0;
		line-height: 0;
	}
	.oeuvre img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.voir {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		padding: 0;
		border: 0;
		line-height: 0;
		cursor: zoom-in;
	}
	.voir:focus-visible {
		outline-offset: -5px;
	}
	figcaption {
		font-size: 0.875rem;
		line-height: 1.3;
		text-align: center;
	}
	figcaption a {
		display: block;
		text-wrap: balance;
		color: var(--hs-encre-douce) !important;
		text-decoration: none;
	}
	figcaption a:hover {
		text-decoration: underline;
	}
	/* grande fête : l'œuvre qui ouvre une prière entre dans le cadre de la fête ; en largeur, dans une bordure */
	.en-fete .niche {
		position: relative;
		margin: 16px 17px 20px;
	}
	.en-fete.large .niche {
		margin: 0;
		padding: 0;
		border: 12px solid transparent;
		border-image: var(--fete-cadre) 20 / 12px round;
	}
	.en-fete {
		gap: 0;
	}
	@media print {
		.illustration {
			display: none;
		}
	}
</style>
