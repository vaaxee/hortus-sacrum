<script lang="ts">
	/**
	 * Écran d'accueil, avant « Aujourd'hui » : le nom de l'app, la Vierge gravée à l'or (d'après le Couronnement de la Vierge
	 * de Velázquez, v. 1635, Prado, domaine public), l'introït du jour, une invocation et l'avancement du jour en trois fleurons.
	 * À la première ouverture du jour, le jour se lève (1,6 s) : un trait à la couleur liturgique se resserre sur le filet d'or, la
	 * lumière monte dans l'arche, puis paraissent la fête et l'introït. Un toucher montre tout, et « Entrer au jardin » répond
	 * dès le début ; la liste, dessous, n'attend rien. Ensuite, ce jour-là, l'écran paraît complet.
	 */
	import { onMount, untrack } from 'svelte';
	import Ornement from './Ornement.svelte';
	import Illustration from './Illustration.svelte';
	import { credit, type Oeuvre } from '../illustrations.ts';
	let {
		date,
		fete = '',
		couleur = 'var(--hs-lit-or)',
		deuil = false,
		introit = '',
		introitFr = '',
		invocation = '',
		avancement = 0,
		oeuvre = null,
		entrer,
		retrouver,
		invite
	}: {
		date: string;
		/** Office du jour. */
		fete?: string;
		/** Teinte liturgique du jour. */
		couleur?: string;
		/** Jour de noir : aucune lumière ne monte. */
		deuil?: boolean;
		introit?: string;
		introitFr?: string;
		invocation?: string;
		avancement?: number;
		oeuvre?: Oeuvre | null;
		entrer: () => void;
		/** App neuve et sans compte : mène à la connexion. */
		retrouver?: () => void;
		/** « Vos réponses » proposées en petit : reprendre ses questions, ou dire ce que l'on porte. Se referme pour de bon. */
		invite?: { texte: string; ouvrir: () => void; fermer: () => void };
	} = $props();
	let traduction = $state(false);
	/** Les 1,6 s du lever : on attend l'œuvre (peu), il se joue, puis tout est là. */
	let lever = $state<'attend' | 'joue' | 'fini'>(premiereFois() ? 'attend' : 'fini');
	let feuille: HTMLElement;
	function premiereFois(): boolean {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
		try {
			if (localStorage.getItem('jour-leve') === date) return false;
			localStorage.setItem('jour-leve', date);
			return true;
		} catch {
			return false;
		}
	}
	const seLeve = untrack(() => lever !== 'fini');
	const finir = () => (lever = 'fini');
	onMount(() => {
		if (lever !== 'attend') return;
		const jouer = () => {
			if (lever === 'attend') lever = 'joue';
		};
		// l'œuvre arrive juste après l'écran ; au-delà d'une demi-seconde, la lumière monte sans elle
		const tard = setTimeout(jouer, 500);
		const voir = new MutationObserver(guetter);
		function guetter() {
			const img = feuille.querySelector<HTMLImageElement>('.illustration img');
			if (!img) return;
			voir.disconnect();
			img.decode().then(jouer, jouer);
		}
		voir.observe(feuille, { childList: true, subtree: true });
		guetter();
		const ecran = feuille.parentElement!;
		ecran.addEventListener('pointerdown', finir);
		return () => {
			ecran.removeEventListener('pointerdown', finir);
			clearTimeout(tard);
			voir.disconnect();
		};
	});
	// image d'accueil : l'œuvre du jour (par défaut), ou le tableau de Velázquez ; réglage gardé sur l'appareil
	// (l'ancien choix « gravure à l'or », retiré, revient à l'œuvre du jour)
	let image = $state<'jour' | 'tableau'>('jour');
	$effect(() => {
		try {
			image = localStorage.getItem('accueil-image') === 'tableau' ? 'tableau' : 'jour';
		} catch {
			/* stockage indisponible */
		}
	});
	// pendant l'accueil, la barre d'onglets est masquée
	$effect(() => {
		document.documentElement.classList.add('accueil-ouvert');
		return () => document.documentElement.classList.remove('accueil-ouvert');
	});
	// trois fleurons : matin, jour, soir ; chacun s'allume quand un tiers de la liste est faite
	const allumes = $derived(Math.min(3, Math.floor(avancement * 3 + 0.0001)));
</script>

<div
	class="accueil"
	class:fondu={!seLeve}
	class:leve={lever !== 'fini'}
	class:attend={lever === 'attend'}
	role="dialog"
	aria-label="Accueil"
>
	<div class="feuille" bind:this={feuille}>
		<!-- cadre : frises en haut et en bas, quarts de rosace aux angles -->
		<div class="frise haut" aria-hidden="true"><Ornement nom="grecque" /></div>
		<div class="frise bas" aria-hidden="true"><Ornement nom="grecque" /></div>
		{#each ['hg', 'hd', 'bg', 'bd'] as c (c)}<span class="coin {c}" aria-hidden="true"><Ornement nom="coin" taille={30} /></span>{/each}

		<p class="nom">Hortus Sacrum</p>
		<div class="filet-titre" aria-hidden="true">
			<Ornement nom="fleuron" />
			{#if lever !== 'fini'}<span class="couleur" style:background={couleur} onanimationend={() => setTimeout(finir, 1200)}></span>{/if}
		</div>
		<div class="niche" aria-hidden="true">
			<span class="cle"><Ornement nom="croix-pattee" taille={22} /></span>
			<span class="cherub g"><Ornement nom="cherubin" taille={18} /></span>
			<span class="cherub d"><Ornement nom="cherubin" taille={18} /></span>
			<div class="arche" class:nue={image === 'jour' && !!oeuvre} aria-hidden="true">
				{#if image === 'jour' && oeuvre}<Illustration
						{oeuvre}
						legende={false}
						taille="min(72vw, 21rem, 30dvh)"
						attendre={false}
						grande
						contempler={false}
					/>{:else}<img class="tableau" src="/accueil/velazquez.jpg" alt="" />{/if}
				{#if lever !== 'fini' && !deuil}<span class="nuit"></span>{/if}
			</div>
			<div class="socle"><Ornement nom="perles" /></div>
		</div>
		{#if fete}<p class="fete">{fete}</p>{/if}
		{#if introit}
			<button class="brut introit" onclick={() => (traduction = !traduction)} aria-label="Introït du jour : afficher la traduction">
				<span class="pc">Introït</span>
				<em lang={traduction ? 'fr' : 'la'}>{traduction && introitFr ? introitFr : introit}</em>
			</button>
		{/if}
		<div class="filet-milieu" aria-hidden="true"><Ornement nom="laurier" /></div>
		{#if invocation}<p class="invocation">{invocation}</p>{/if}
		<div class="fleurons" role="img" aria-label="Jardin du jour : {allumes} sur 3">
			{#each [0, 1, 2] as i (i)}<span class:allume={i < allumes}><Ornement nom="lis" taille={18} /></span>{/each}
		</div>
		<button class="entrer" onclick={entrer}>Entrer au jardin</button>
		{#if retrouver}<button class="brut retrouver" onclick={retrouver}>Retrouver mes données</button>{/if}
		{#if invite}
			<p class="invite">
				<button class="brut retrouver" onclick={invite.ouvrir}>{invite.texte}</button>
				<button class="brut fermer" onclick={invite.fermer} aria-label="Ne plus proposer">
					<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
				</button>
			</p>
		{/if}
		{#if image === 'jour' && oeuvre}
			<p class="credit"><em>{oeuvre.titre}</em>, {credit(oeuvre)}</p>
		{:else}
			<p class="credit">Velázquez, <em>Le Couronnement de la Vierge</em>, v. 1635</p>
		{/if}
	</div>
</div>

<style>
	/* le voile défile ; la feuille (cadre compris) défile avec lui, et le contenu ne passe jamais sous la barre d'état */
	.accueil {
		position: fixed;
		inset: 0;
		z-index: 20;
		overflow-y: auto;
		background: var(--hs-fond);
	}
	/* les autres fois : un simple fondu */
	.fondu {
		animation: venir 900ms var(--hs-courbe);
	}
	/* le lever du jour : la feuille est là aussitôt, entière à sa place ; rien ne se déplace en paraissant */
	.leve .couleur {
		animation: serrer 700ms var(--hs-courbe) both;
	}
	.leve .nuit {
		animation: lever 1100ms 200ms var(--hs-courbe) both;
	}
	.leve .fete {
		animation: venir 450ms 900ms var(--hs-courbe) both;
	}
	.leve .introit {
		animation: venir 450ms 1150ms var(--hs-courbe) both;
	}
	.attend * {
		animation-play-state: paused !important;
	}
	.couleur {
		position: absolute;
		inset: calc(50% - 2px) 0 auto;
		height: 4px;
		opacity: 0;
	}
	/* un voile de la couleur du fond, qui se retire vers le haut */
	.nuit {
		position: absolute;
		inset: 0 0 -60%;
		background: linear-gradient(to top, transparent, var(--hs-fond) 37.5%);
	}
	/* le trait de couleur se resserre jusqu'au filet d'or, et s'y fond */
	@keyframes serrer {
		from {
			transform: scaleX(1.7);
			opacity: 0;
		}
		45% {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}
	@keyframes lever {
		to {
			transform: translateY(-100%);
		}
	}
	.fete {
		margin: 0;
		max-width: 26rem;
		font-family: var(--hs-titre);
		font-size: var(--hs-t2);
		line-height: 1.2;
		text-wrap: balance;
	}
	.feuille {
		position: relative;
		min-height: 100%;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--hs-e4);
		padding: calc(56px + env(safe-area-inset-top)) var(--hs-marge-mobile) calc(56px + env(safe-area-inset-bottom));
		text-align: center;
	}
	.frise {
		position: absolute;
		left: 0;
		right: 0;
		color: var(--hs-or);
		opacity: 0.85;
		line-height: 0;
	}
	.frise.haut {
		top: calc(8px + env(safe-area-inset-top));
	}
	.frise.bas {
		bottom: calc(8px + env(safe-area-inset-bottom));
	}
	.coin {
		position: absolute;
		color: var(--hs-or);
		opacity: 0.8;
		line-height: 0;
	}
	.coin.hg {
		top: calc(26px + env(safe-area-inset-top));
		left: 10px;
	}
	.coin.hd {
		top: calc(26px + env(safe-area-inset-top));
		right: 10px;
		transform: scaleX(-1);
	}
	.coin.bg {
		bottom: calc(26px + env(safe-area-inset-bottom));
		left: 10px;
		transform: scaleY(-1);
	}
	.coin.bd {
		bottom: calc(26px + env(safe-area-inset-bottom));
		right: 10px;
		transform: scale(-1, -1);
	}
	.filet-titre {
		position: relative;
		width: min(60vw, 16rem);
		color: var(--hs-or);
		margin-top: -10px;
	}
	.filet-milieu {
		width: min(50vw, 12rem);
		color: var(--hs-or-trait);
	}
	.niche {
		position: relative;
		/* place de la croix, posée au-dessus du cadre */
		margin-top: var(--hs-e4);
		display: grid;
		justify-items: center;
	}
	.cle {
		position: absolute;
		bottom: calc(100% + 3px);
		left: 50%;
		transform: translateX(-50%);
		z-index: 1;
		color: var(--hs-rubrique);
		line-height: 0;
	}
	.cherub {
		position: absolute;
		top: 34%;
		color: var(--hs-or);
		line-height: 0;
	}
	.cherub.g {
		left: -34px;
	}
	.cherub.d {
		right: -34px;
		transform: scaleX(-1);
	}
	.socle {
		width: calc(100% + 24px);
		color: var(--hs-or);
		margin-top: 6px;
		line-height: 0;
	}
	@media (max-width: 380px) {
		.cherub {
			display: none;
		}
	}
	.nom {
		margin: 0;
		font-family: var(--hs-titre);
		font-size: var(--hs-t3);
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--hs-or-texte);
	}
	.arche {
		position: relative;
		overflow: hidden;
		/* la hauteur compte aussi : « Entrer au jardin » reste à l'écran */
		width: min(72vw, 21rem, 30dvh);
		aspect-ratio: 3 / 4;
		padding: 10px;
		border: var(--hs-trait) solid var(--hs-or-trait);
		border-radius: 50% 50% 0 0 / 34% 34% 0 0;
	}
	/* l'œuvre du jour apporte sa propre niche, en arche ou en largeur : pas de second cadre */
	.arche.nue {
		aspect-ratio: auto;
		padding: 0;
		border: 0;
	}
	.tableau {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center 12%;
		display: block;
		border-radius: 50% 50% 0 0 / 34% 34% 0 0;
		box-shadow: inset 0 0 0 1px var(--hs-or-trait);
	}
	.introit {
		background: none;
		border: 0;
		padding: 4px 8px;
		display: grid;
		gap: 2px;
		max-width: 26rem;
		cursor: pointer;
		color: var(--hs-encre);
	}
	.introit .pc {
		color: var(--hs-rubrique);
		font-size: 0.9375rem;
	}
	.introit em {
		font-size: 1.125rem;
		line-height: 1.4;
	}
	.invocation {
		margin: 0;
		font-style: italic;
		color: var(--hs-encre-douce);
		font-size: 1.0625rem;
		max-width: 24rem;
	}
	.invocation::before {
		content: '✠ ';
		color: var(--hs-rubrique);
		font-style: normal;
	}
	.fleurons {
		display: flex;
		gap: 14px;
		color: var(--hs-filet);
	}
	.fleurons .allume {
		color: var(--hs-or);
	}
	.entrer {
		margin-top: var(--hs-e2);
	}
	.feuille button.retrouver {
		min-height: 44px;
		margin-block: calc(-1 * var(--hs-e2));
		padding: 0 var(--hs-e3);
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	.invite {
		margin: calc(-1 * var(--hs-e2)) 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.feuille .invite button.retrouver {
		margin-block: 0;
	}
	.feuille button.fermer {
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
		color: var(--hs-encre-douce);
		cursor: pointer;
	}
	.fermer svg {
		fill: none;
		stroke: currentColor;
		stroke-width: var(--hs-trait-icone);
		stroke-linecap: round;
	}
	.credit {
		margin: 0;
		font-size: 0.75rem;
		color: var(--hs-encre-douce);
		opacity: 0.7;
	}
	@keyframes venir {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.fondu {
			animation: none;
		}
	}
</style>
