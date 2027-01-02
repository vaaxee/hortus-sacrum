<script lang="ts">
	/**
	 * La barre du bas, au téléphone (« le médaillon du jour », choisi le 31 déc. 2026 : docs/conception/BARRE_DU_BAS_2026-12-31.md).
	 * Aujourd'hui est au milieu, dans un médaillon dont les douze perles se dorent avec les prières du jour. L'appui long ouvre
	 * des raccourcis ; la barre s'efface quand on descend dans la page, et le haut du médaillon, qui reste, la rappelle.
	 */
	import { tick } from 'svelte';
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { avancee } from '#lib/avancee.svelte.ts';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import { plusJours } from '#lib/rappels-textes.ts';
	import { PERLES, perles } from '#lib/programme/avancee.ts';
	import Icone from './Icone.svelte';

	type Nom = 'aujourdhui' | 'lecture' | 'prieres' | 'devotions' | 'calendrier';
	let {
		onglets,
		actif,
		pret
	}: { onglets: readonly { icone: Nom; nom: string; href: string }[]; actif: (href: string) => boolean; pret: boolean } = $props();

	/** L'ordre de la barre : Aujourd'hui au milieu (la table de gauche, sur ordinateur, garde le sien). */
	const ORDRE: Nom[] = ['lecture', 'prieres', 'aujourdhui', 'devotions', 'calendrier'];
	const places = $derived(ORDRE.map((n) => onglets.find((o) => o.icone === n)!));

	// ---- les perles ----
	const surLeJour = $derived(page.url.pathname === '/' && !page.url.searchParams.has('date'));
	$effect(() => {
		// l'écran du jour donne lui-même son compte : on lui en laisse le temps, pour ne pas calculer deux fois
		if (pret) return avancee.suivre(jourCourant.date, () => (surLeJour ? 5000 : 700));
	});
	const ou = $derived(avancee.du(jourCourant.date));
	const dorees = $derived(ou ? perles(ou) : 0);
	const COLLIER = Array.from({ length: PERLES }, (_, k) => {
		const a = ((k * 360) / PERLES - 90) * (Math.PI / 180);
		return { x: +(31 + 28 * Math.cos(a)).toFixed(2), y: +(31 + 28 * Math.sin(a)).toFixed(2) };
	});

	// ---- les raccourcis ----
	type Raccourci = { nom: string; href: string; puis?: () => void };
	const chercher = () => document.querySelector<HTMLInputElement>('main input[type="search"]')?.focus();
	const raccourcis: Record<Nom, () => Raccourci[]> = {
		lecture: () => [
			{ nom: 'Office du jour', href: '/lecture/office' },
			{ nom: 'Méditation du jour', href: '/meditation' },
			{ nom: 'Doctrine', href: '/lecture/doctrine' },
			{ nom: 'La roue symbolique', href: '/roue' }
		],
		prieres: () => [
			{ nom: 'Chercher une prière', href: '/prieres', puis: chercher },
			{ nom: 'Ajouter une prière', href: '/prieres/nouveau' },
			{ nom: 'L’examen particulier', href: '/examen' }
		],
		aujourdhui: () => [
			{ nom: 'Prochaine prière', href: '/', puis: versLaProchaine },
			{ nom: 'La veille', href: `/?date=${plusJours(jourCourant.date, -1)}` },
			{ nom: 'Le lendemain', href: `/?date=${plusJours(jourCourant.date, 1)}` },
			{ nom: 'Régler le programme', href: '/programme' }
		],
		devotions: () => [
			{ nom: 'Ajouter une dévotion', href: '/devotions/nouvelle' },
			{ nom: 'Mon jardin', href: '/jardin' },
			{ nom: 'L’examen particulier', href: '/examen' }
		],
		calendrier: () => [
			{ nom: 'Le mois', href: '/calendrier' },
			{ nom: 'La semaine', href: '/calendrier/semaine' },
			{ nom: 'L’année', href: '/calendrier/annee' }
		]
	};
	let menu = $state.raw<{ de: Nom; nom: string; liste: Raccourci[]; gauche: number; bas: number; pied: number } | null>(null);
	let vise = $state(-1);
	let boite = $state<HTMLElement | null>(null);

	async function ouvrirMenu(o: { icone: Nom; nom: string }, lien: HTMLElement, clavier = false) {
		const r = lien.getBoundingClientRect();
		const centre = r.left + r.width / 2;
		const gauche = Math.max(12, Math.min(innerWidth - 232, centre - 110));
		menu = {
			de: o.icone,
			nom: o.nom,
			liste: raccourcis[o.icone](),
			gauche,
			bas: innerHeight - r.top + (o.icone === 'aujourdhui' ? 30 : 12),
			pied: centre - gauche
		};
		vise = -1;
		await tick();
		if (clavier) boite?.querySelector('a')?.focus();
	}
	function fermerMenu(rendre = false) {
		const de = menu?.de;
		menu = null;
		if (rendre && de) barre?.querySelector<HTMLElement>(`[data-onglet="${de}"]`)?.focus();
	}
	async function suivreRaccourci(r: Raccourci) {
		fermerMenu();
		const ici = page.url.pathname + page.url.search === r.href;
		if (!ici) await goto(r.href);
		await tick();
		r.puis?.();
	}
	function clavierDuMenu(e: KeyboardEvent) {
		const l = [...(boite?.querySelectorAll('a') ?? [])];
		const k = l.indexOf(document.activeElement as HTMLAnchorElement);
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			l[(k + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length]?.focus();
		} else if (e.key === 'Escape') fermerMenu(true);
	}

	// ---- la prochaine prière ----
	const doux = (): 'auto' | 'smooth' => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
	/** La première ligne qui reste à dire ; tout dit, ou déjà dessus : le haut de la page. La liste peut encore se calculer. */
	function versLaProchaine() {
		const limite = Date.now() + 4000;
		const aller = () => {
			if (page.url.pathname !== '/') return;
			const lignes = document.querySelectorAll('li[id^="ligne-"]');
			if (!lignes.length) {
				if (Date.now() < limite) setTimeout(aller, 120);
				return;
			}
			const l = [...lignes].find((x) => !x.classList.contains('fini'));
			const r = l?.getBoundingClientRect();
			const dessus = r && Math.abs(r.top + r.height / 2 - innerHeight / 2) < 40;
			if (l && !dessus) l.scrollIntoView({ block: 'center', behavior: doux() });
			else scrollTo({ top: 0, behavior: doux() });
		};
		aller();
	}

	// ---- s'effacer en descendant ----
	let barre = $state<HTMLElement | null>(null);
	let effacee = $state(false);
	let dernierY = 0;
	let course = 0;
	/** Seul un geste de la personne efface la barre : une page qui défile d'elle-même (retour à une ligne) n'y touche pas. */
	let geste = 0;
	const parGeste = () => (geste = performance.now());
	function defile() {
		const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight));
		const d = y - dernierY;
		dernierY = y;
		if (!d || menu) return;
		if (y < 24) return ((effacee = false), (course = 0));
		if (performance.now() - geste > 250) return;
		// l'élan qui suit le doigt compte encore
		parGeste();
		course = Math.sign(d) === Math.sign(course) ? course + d : d;
		if (course > 22) effacee = true;
		else if (course < -14) effacee = false;
	}
	afterNavigate(() => {
		effacee = false;
		course = 0;
		geste = 0;
		menu = null;
	});

	// ---- un doigt : toucher, appui long, puis glisser jusqu'à un raccourci ----
	const LONG = 430;
	let appui = $state.raw<{ de: Nom; x: number; y: number } | null>(null);
	let long = false;
	/** Le « click » qui suit un appui long, un glissement ou un rappel de la barre n'ouvre pas la page. */
	let taire = false;
	let minuterie: ReturnType<typeof setTimeout> | undefined;
	function pose(e: PointerEvent, o: { icone: Nom; nom: string }) {
		if (e.button) return;
		const lien = e.currentTarget as HTMLElement;
		taire = effacee;
		long = false;
		if (effacee) {
			effacee = false;
			return;
		}
		appui = { de: o.icone, x: e.clientX, y: e.clientY };
		// la souris aussi reste suivie hors de l'onglet, comme le doigt
		lien.setPointerCapture(e.pointerId);
		clearTimeout(minuterie);
		minuterie = setTimeout(() => {
			if (!appui) return;
			long = taire = true;
			ouvrirMenu(o, lien);
			navigator.vibrate?.(8);
		}, LONG);
	}
	function bouge(e: PointerEvent) {
		if (!appui) return;
		if (long) {
			const a = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('.raccourcis a');
			vise = a ? Number(a.dataset.rang) : -1;
		} else if (Math.hypot(e.clientX - appui.x, e.clientY - appui.y) > 12) lache();
	}
	function lache() {
		clearTimeout(minuterie);
		appui = null;
	}
	function leve() {
		if (!appui) return;
		lache();
		if (long && menu && vise >= 0) suivreRaccourci(menu.liste[vise]);
	}
	function touche(e: MouseEvent, o: { icone: Nom }) {
		// un clic du clavier ou d'un lecteur d'écran (detail nul) n'a pas d'appui
		if (taire && e.detail) {
			e.preventDefault();
			taire = false;
			return;
		}
		if (o.icone === 'aujourdhui' && surLeJour && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
			e.preventDefault();
			versLaProchaine();
		}
	}
</script>

<svelte:window onscroll={defile} ontouchmove={parGeste} onwheel={parGeste} onresize={() => fermerMenu()} />

{#if menu}
	<!-- le voile ne fait que fermer : au clavier, Échap -->
	<div class="voile" role="presentation" onpointerdown={() => fermerMenu()}></div>
	<div
		class="raccourcis"
		role="group"
		aria-label="Raccourcis : {menu.nom}"
		bind:this={boite}
		style="left: {menu.gauche}px; bottom: {menu.bas}px; --pied: {menu.pied}px"
	>
		{#each menu.liste as r, k (r.nom)}
			<a
				href={r.href}
				class:vise={vise === k}
				data-rang={k}
				draggable="false"
				onkeydown={clavierDuMenu}
				onclick={(e) => {
					if (e.metaKey || e.ctrlKey || e.shiftKey) return;
					e.preventDefault();
					suivreRaccourci(r);
				}}>{r.nom}</a
			>
		{/each}
	</div>
{/if}

<nav
	class="onglets"
	class:effacee
	aria-label="Navigation principale"
	bind:this={barre}
	onfocusin={(e) => {
		if ((e.target as HTMLElement).matches(':focus-visible')) effacee = false;
	}}
>
	{#each places as o (o.href)}
		{@const ouvert = actif(o.href)}
		{@const centre = o.icone === 'aujourdhui'}
		<a
			href={o.href}
			class:actif={ouvert}
			class:centre
			class:appuye={appui?.de === o.icone}
			data-onglet={o.icone}
			aria-current={ouvert ? 'page' : undefined}
			aria-describedby={centre && ou?.total ? 'avancee-du-jour' : undefined}
			draggable="false"
			onpointerdown={(e) => pose(e, o)}
			onpointermove={bouge}
			onpointerup={leve}
			onpointercancel={lache}
			oncontextmenu={(e) => e.preventDefault()}
			onkeydown={(e) => {
				if (e.key !== 'ArrowUp') return;
				e.preventDefault();
				ouvrirMenu(o, e.currentTarget, true);
			}}
			onclick={(e) => touche(e, o)}
		>
			{#if centre}
				<span class="medaillon">
					<svg class="collier" viewBox="0 0 62 62" width="62" height="62" aria-hidden="true">
						<circle class="fil" cx="31" cy="31" r="28" />
						{#each COLLIER as p, k (k)}<circle class="perle" class:doree={k < dorees} cx={p.x} cy={p.y} r="2.6" />{/each}
					</svg>
					<span class="coeur"><span class="soleil"><Icone nom={o.icone} taille={24} /></span></span>
				</span>
			{:else}
				<span class="icone"><Icone nom={o.icone} taille={24} /></span>
			{/if}
			<span class="nom">{o.nom}</span>
		</a>
	{/each}
</nav>
{#if ou?.total}<span id="avancee-du-jour" hidden>{ou.faits} sur {ou.total}</span>{/if}

<style>
	/* Un filet d'or en tête, le grain du papier. Les noms descendent près du bord : sur iPhone, l'indicateur d'accueil
	   n'occupe que le bas de sa zone. Rien ici ne nomme une direction : une nouvelle palette l'habille d'office. */
	.onglets {
		--barre-plaque: var(--hs-arche-fond);
		--barre-sur-plaque: var(--hs-arche-encre);
		--barre-fond: color-mix(in srgb, var(--hs-surface-douce) 55%, var(--hs-fond));
		--barre-pied: max(6px, calc(env(safe-area-inset-bottom) - 10px));
		position: fixed;
		inset: auto 0 0 0;
		z-index: 5;
		display: flex;
		background: var(--barre-fond);
		border-top: 1px solid var(--hs-or);
		padding: var(--barre-tete, 0px) max(4px, env(safe-area-inset-right)) var(--barre-pied) max(4px, env(safe-area-inset-left));
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
		transition:
			transform var(--hs-duree) var(--hs-courbe),
			background-color var(--hs-duree) var(--hs-courbe),
			border-color var(--hs-duree) var(--hs-courbe);
	}
	.onglets::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		opacity: calc(var(--hs-grain) * 2.2);
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .45 0 0 0 0 .35 0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23g)'/%3E%3C/svg%3E");
	}
	.onglets a {
		flex: 1;
		min-width: 0;
		height: 50px;
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-end;
		gap: 1px;
		text-decoration: none;
		color: var(--hs-encre-douce);
		-webkit-tap-highlight-color: transparent;
		-webkit-touch-callout: none;
		transition:
			color var(--hs-duree) var(--hs-courbe),
			opacity var(--hs-duree) var(--hs-courbe);
	}
	/* à la mesure des noms, deux à deux : Aujourd'hui reste sur l'axe */
	.onglets a:is(:first-child, :last-child) {
		flex: 1.1;
	}
	.onglets a.centre {
		flex: 1.3;
	}
	.onglets a.actif {
		color: var(--hs-lapis);
	}
	.onglets a:focus-visible {
		outline: 2px solid var(--hs-or-texte);
		outline-offset: -2px;
	}
	.icone {
		line-height: 0;
		transition: transform var(--hs-duree-vive) var(--hs-courbe);
	}
	.appuye .icone {
		transform: scale(0.88);
	}
	.nom {
		font-family: var(--hs-lecture);
		font-variant-caps: all-small-caps;
		letter-spacing: 0.01em;
		/* cinq noms sur la largeur : le texte agrandi ne les grandit que de la place qui reste, sans qu'ils se touchent */
		font-size: min(0.9375rem, max(13px, 3.8vw));
		line-height: 1.15;
		white-space: nowrap;
	}
	.actif .nom {
		font-weight: 600;
	}
	/* l'onglet ouvert : un trait plein, tiré sous le filet d'or */
	.onglets a:not(.centre)::before {
		content: '';
		position: absolute;
		top: 0;
		left: 50%;
		width: 38px;
		height: 3px;
		margin-left: -19px;
		background: var(--hs-lapis);
		transform: scaleX(0);
		transition: transform var(--hs-duree) var(--hs-courbe);
	}
	.onglets a.actif::before {
		transform: none;
	}

	/* ---- le médaillon ---- */
	.medaillon {
		position: absolute;
		left: 50%;
		bottom: 17px;
		width: 62px;
		height: 62px;
		margin-left: -31px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--barre-fond);
		transition: transform var(--hs-duree) var(--hs-courbe);
	}
	.actif .medaillon {
		transform: translateY(-4px);
	}
	.appuye .medaillon {
		transform: scale(0.95);
	}
	.collier {
		position: absolute;
		inset: 0;
	}
	.collier circle {
		stroke: var(--hs-or);
		stroke-width: 1.2;
		fill: none;
	}
	.collier .perle {
		stroke-width: 1;
		fill: var(--barre-fond);
		transition: fill var(--hs-duree-lente) var(--hs-courbe);
	}
	.collier .perle.doree {
		fill: var(--hs-or);
	}
	.coeur {
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
		overflow: hidden;
		border: 1px solid var(--hs-or);
		border-radius: 50%;
		line-height: 0;
		background: var(--hs-fond);
		color: var(--hs-lapis);
		transition:
			background-color var(--hs-duree) var(--hs-courbe),
			color var(--hs-duree) var(--hs-courbe);
	}
	.actif .coeur {
		background: var(--barre-plaque);
		color: var(--barre-sur-plaque);
	}
	@media (prefers-reduced-motion: no-preference) {
		.actif .soleil {
			animation: lever var(--hs-duree-lente) var(--hs-courbe);
		}
		.raccourcis {
			animation: deplier var(--hs-duree-vive) var(--hs-courbe);
		}
	}
	@keyframes lever {
		from {
			transform: translateY(26px);
		}
	}
	@keyframes deplier {
		from {
			opacity: 0;
			transform: scaleY(0.4);
		}
	}

	/* ---- effacée : le haut du médaillon reste, et la rappelle ---- */
	.onglets.effacee {
		transform: translateY(calc(100% - 28px));
		background-color: transparent;
		border-color: transparent;
		pointer-events: none;
	}
	.effacee::before,
	.effacee::after,
	.effacee a:not(.centre),
	.effacee .nom {
		opacity: 0;
	}
	.effacee .centre {
		pointer-events: auto;
	}

	/* ---- les raccourcis ---- */
	.voile {
		position: fixed;
		inset: 0;
		z-index: 17;
		background: color-mix(in srgb, var(--hs-fond) 62%, transparent);
		touch-action: none;
	}
	.raccourcis {
		position: fixed;
		z-index: 18;
		width: 220px;
		padding: 9px;
		background: var(--hs-fond);
		border: 1px solid var(--hs-or);
		outline: var(--hs-cheveu) solid var(--hs-filet);
		outline-offset: -5px;
		box-shadow: 0 14px 34px -12px rgb(0 0 0 / 0.6);
		transform-origin: var(--pied) 100%;
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
	}
	.raccourcis a {
		display: flex;
		align-items: center;
		min-height: 46px;
		padding: 0 12px;
		font-family: var(--hs-lecture);
		font-size: 1.125rem;
		line-height: 1.2;
		color: var(--hs-encre);
		text-decoration: none;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
		-webkit-touch-callout: none;
	}
	.raccourcis a:last-child {
		border-bottom: 0;
	}
	.raccourcis a:is(.vise, :hover, :focus-visible) {
		background: var(--hs-arche-fond);
		color: var(--hs-arche-encre);
	}
	@media (min-width: 900px) {
		.onglets,
		.raccourcis,
		.voile {
			display: none;
		}
	}
</style>
