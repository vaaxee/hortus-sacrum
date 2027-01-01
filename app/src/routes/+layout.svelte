<script lang="ts">
	import { jourCourant } from '#lib/jour.svelte.ts';
	import '#lib/design/polices.css';
	import '#lib/design/tokens.css';
	import '#lib/design/deploiement.css';
	import '../app.css';
	import '#lib/design/grecque.css';
	import '#lib/design/francaise.css';
	import '#lib/design/habits.css';
	import { onMount, tick } from 'svelte';
	import { suivreLesBoutons } from '#lib/langues.ts';
	import { beforeNavigate, onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { couleurDeLApp, initialiserApparence, direction } from '#lib/apparence.ts';
	import { jourDu } from '#lib/calendrier.ts';
	import { franceActive } from '#lib/propre-de-france.ts';
	import { apercuDemande, chargerHabits, habit, habitDuJour, habitsActifs, initialiserHabits, parure } from '#lib/habits.ts';
	import { deployer } from '#lib/deploiement.ts';
	import BarreDuBas from '#lib/design/BarreDuBas.svelte';
	import Icone from '#lib/design/Icone.svelte';
	import Ornement from '#lib/design/Ornement.svelte';
	import { changerDePage, pageSure, suivreLesMisesAJour } from '#lib/mise-a-jour.ts';
	import { aNavigue, rechargee } from '#lib/reprise.ts';
	import { amorcer, livrerLaSuite, toutEstLa } from '#lib/seed.ts';
	import PasEncoreLa from '#lib/PasEncoreLa.svelte';
	import { initialiserCompte } from '#lib/sync.ts';
	import AvisRappels from '#lib/AvisRappels.svelte';
	import { suivreRappels } from '#lib/rappels.ts';
	import { reprendreBrouillons } from '#lib/brouillons.ts';
	import { memoirePleine, surveillerLaPlace } from '#lib/place.ts';
	import { leverLAttente, premierEcran } from '#lib/attente.ts';
	import { installerHorsLigne } from '#lib/hors-ligne.ts';

	let { children } = $props();
	let pret = $state(false);
	let erreur = $state('');
	// textes sourcés que la journée ne montre pas : livrés juste après le premier écran (seed.ts). La liste du jour et ses
	// prières s'ouvrent sans eux ; toute autre page les attend, pour ne jamais montrer une liste incomplète comme entière.
	let suite = $state<'attente' | 'la' | 'manque'>('attente');
	const sansLaSuite = (chemin: string) => chemin === '/' || chemin.startsWith('/pratique/');
	const demanderLaSuite = () =>
		livrerLaSuite().then(
			() => void (suite = 'la'),
			async (e) => {
				// un appareil déjà servi garde ses pages : seules des nouveautés manquent, elles seront redemandées
				suite = (await toutEstLa().catch(() => false)) ? 'la' : 'manque';
				console.error('textes', e);
			}
		);
	/** La page demandée est à l'écran. */
	const montree = $derived(pret && (suite === 'la' || sansLaSuite(page.url.pathname)));
	// livret non reçu au lancement : tout est à reprendre du début
	const reessayer = () => (erreur ? location.reload() : void demanderLaSuite());
	let nouvelleVersion = $state(false);

	const PLACE = 'place-page';
	function garderLaPlace() {
		try {
			sessionStorage.setItem(PLACE, JSON.stringify({ chemin: location.pathname + location.search, y: window.scrollY }));
		} catch {
			/* stockage indisponible */
		}
	}
	/** Après un rechargement, la hauteur d'avant, dès que la page est assez longue ; un geste, et on laisse faire. */
	function rendreLaPlace() {
		if (!rechargee()) return;
		let x: { chemin: string; y: number } | null = null;
		try {
			x = JSON.parse(sessionStorage.getItem(PLACE) ?? 'null');
		} catch {
			/* rien de gardé */
		}
		if (!x?.y || x.chemin !== location.pathname + location.search) return;
		const y = x.y;
		const fin = new AbortController();
		const arreter = () => {
			clearInterval(minuterie);
			fin.abort();
		};
		const limite = Date.now() + 8000;
		const minuterie = setInterval(() => {
			const assezLongue = document.documentElement.scrollHeight - window.innerHeight >= y;
			if (assezLongue) window.scrollTo(0, y);
			if (assezLongue || !rechargee() || Date.now() > limite) arreter();
		}, 100);
		for (const g of ['wheel', 'touchstart', 'pointerdown', 'keydown'])
			window.addEventListener(g, arreter, { signal: fin.signal, passive: true });
	}

	beforeNavigate((n) => {
		changerDePage(n);
		if (n.to) aNavigue();
		if (n.to) jourCourant.partir(n.to.url.searchParams, n.type === 'popstate');
	});
	onNavigate(deployer);
	onMount(() => jourCourant.suivre());
	onMount(surveillerLaPlace);
	onMount(() => void reprendreBrouillons().catch((e) => console.error('brouillons', e)));
	onMount(() => suivreLesBoutons(tick));
	// habit des grandes fêtes : celui du jour montré, d'après la table livrée ; « ?habit= » en montre un autre (lib/habits.ts)
	$effect(() => {
		const demande = apercuDemande(page.url);
		if (demande) return habit.set(demande === 'aucun' ? null : demande);
		const actif = $habitsActifs;
		void $franceActive;
		const date = page.url.searchParams.get('date') ?? jourCourant.date;
		let courant = true;
		Promise.all([chargerHabits(), jourDu(date)]).then(([table, jour]) => {
			if (courant) habit.set(table && jour ? habitDuJour(table, jour, actif) : null);
		});
		return () => {
			courant = false;
		};
	});
	// la barre d'état du téléphone suit le fond de la fête
	$effect(() => {
		if ($parure !== undefined && pret) couleurDeLApp();
	});
	// rappels : vérifiés, réparés et préparés à l'ouverture, à chaque retour et à chaque jour nouveau (en arrière-plan)
	$effect(() => {
		if (pret) return suivreRappels(jourCourant.date);
	});

	onMount(async () => {
		initialiserApparence();
		initialiserHabits();
		suivreLesMisesAJour(() => (nouvelleVersion = true));
		// demander au navigateur de ne pas effacer l'app et ses données quand la place manque : sur un téléphone sans
		// réseau, le cache est la seule copie des prières
		navigator.storage?.persist?.().catch(() => false);
		// le service worker garde l'app, puis télécharge d'avance les recueils et les jours du Bréviaire
		let ouvrir = () => {};
		installerHorsLigne(new Promise<void>((r) => (ouvrir = r))).catch((e) => console.error('hors ligne', e));
		try {
			await amorcer();
			// déjà servi, l'appareil n'attend rien : d'éventuelles nouveautés arrivent ensuite, sous ses yeux
			if (await toutEstLa()) suite = 'la';
			// le compte et la synchronisation ne retiennent jamais l'ouverture : sans réseau, la session Supabase peut
			// attendre jusqu'à 30 s le serveur ; la prière, elle, est déjà sur l'appareil
			initialiserCompte().catch((e) => console.error('compte', e));
		} catch (e) {
			erreur = 'Les prières du livret n’ont pas pu être chargées. Rechargez la page.';
			console.error(e);
		}
		pret = true;
		rendreLaPlace();
		// « / » lève l'attente elle-même, son premier écran prêt ; ici, au plus tard cinq secondes après
		if (page.url.pathname !== '/' || erreur) leverLAttente();
		else setTimeout(leverLAttente, 5000);
		// les prières avant l'app hors ligne : elles se partageraient la ligne
		// et pas avant le premier écran : leur écriture ferait attendre ce qu'il lit encore dans la base
		await premierEcran;
		await demanderLaSuite();
		ouvrir();
	});

	const onglets = [
		{ icone: 'aujourdhui', nom: 'Aujourd’hui', href: '/' },
		{ icone: 'lecture', nom: 'Lecture', href: '/lecture' },
		{ icone: 'prieres', nom: 'Prières', href: '/prieres' },
		{ icone: 'devotions', nom: 'Dévotions', href: '/devotions' },
		{ icone: 'calendrier', nom: 'Calendrier', href: '/calendrier' }
	] as const;
	// le Profil n'est plus un onglet : une icône en haut à droite (SPEC § 11, navigation)
	const profilActif = $derived(
		['/reglages', '/profil', '/historique', '/fetes', '/imprimer', '/recollection'].some((h) => page.url.pathname.startsWith(h))
	);
	const actif = (href: string) => (href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href));
</script>

<svelte:window onpagehide={garderLaPlace} ononline={() => suite === 'manque' && !erreur && demanderLaSuite()} />

<div class="hs">
	<!-- bandeau du haut, sous la zone de l'encoche ; propre à chaque direction artistique -->
	<div class="bandeau-haut" class:parement={$parure} aria-hidden="true">
		{#if $parure}<Ornement nom="parement" />{:else if $direction === 'grecque'}<Ornement nom="mosaique" />{:else}<Ornement
				nom="grecque"
			/>{/if}
	</div>

	<div class="cadre">
		<nav class="sommaire" aria-label="Navigation principale">
			<a class="marque" href="/"><Ornement nom="chrisme" taille={22} /><span>Hortus Sacrum</span></a>
			{#each onglets as o (o.href)}
				<a href={o.href} class:actif={actif(o.href)} aria-current={actif(o.href) ? 'page' : undefined}>
					<Icone nom={o.icone} taille={20} /><span>{o.nom}</span>
				</a>
			{/each}
			<a href="/profil" class:actif={profilActif} aria-current={profilActif ? 'page' : undefined}>
				<Icone nom="profil" taille={20} /><span>Profil</span>
			</a>
		</nav>
		<a class="profil-haut" href="/profil" aria-label="Profil et réglages" class:actif={profilActif}><Icone nom="profil" taille={22} /></a>
		<div class="contenu">
			{#if erreur}<p class="page erreur" role="alert">{erreur}</p>{/if}
			<!-- jamais au-dessus d'une prière ou d'une lecture : le bandeau en déplacerait le texte -->
			{#if nouvelleVersion && pageSure(page.url.pathname)}
				<p class="page nouvelle-version" role="status">
					Une nouvelle version de l’app est prête. <button class="brut" onclick={() => location.reload()}>Recharger</button>
				</p>
			{/if}
			{#if pret && page.url.pathname === '/'}<AvisRappels />{/if}
			{#if montree}{@render children()}
			{:else if pret && suite === 'manque'}
				<PasEncoreLa quoi="Une partie des prières" {reessayer} />
			{:else if pret}<p class="page suite" role="status">Les prières arrivent…</p>{/if}
		</div>
	</div>

	<!-- la barre d'état du téléphone est transparente : le texte qui défile ne passe pas sous l'heure -->
	<div class="barre-etat" aria-hidden="true"></div>

	{#if $memoirePleine}
		<div class="pleine" role="alert">
			<p>
				La mémoire de cet appareil est pleine : ce que vous venez de faire n’est pas gardé. Vos données d’avant sont intactes. Libérez de la
				place (photos, vidéos), puis recommencez.
			</p>
			<button class="brut" onclick={() => memoirePleine.set(false)}>J’ai compris</button>
		</div>
	{/if}

	<!-- l'avancée du jour se calcule après l'affichage de la page, pour ne pas lui prendre ses premiers gestes -->
	<BarreDuBas {onglets} {actif} pret={montree} />
</div>

<style>
	.nouvelle-version {
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
	}
	.suite {
		text-align: center;
		color: var(--hs-encre-douce);
	}
	.nouvelle-version button {
		text-decoration: underline;
		color: inherit;
	}
	/* au-dessus de la barre d'onglets et de son médaillon : une prière ouverte ne se déplace pas */
	.pleine {
		position: fixed;
		inset: auto 0 calc(92px + env(safe-area-inset-bottom));
		z-index: 20;
		max-width: 34rem;
		margin: 0 auto;
		padding: var(--hs-e3) var(--hs-e4) 0;
		background: var(--hs-surface);
		border: var(--hs-cheveu) solid var(--hs-or-trait);
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
	}
	.pleine p {
		margin: 0;
	}
	.pleine button {
		min-height: 44px;
		text-decoration: underline;
		text-underline-offset: 3px;
		color: inherit;
	}
	.barre-etat {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: env(safe-area-inset-top);
		background: var(--hs-fond);
		z-index: 15;
		pointer-events: none;
	}
	.bandeau-haut {
		padding-top: calc(env(safe-area-inset-top) + 6px);
		color: var(--hs-or);
		line-height: 0;
	}
	/* habit de fête : le parement, bande pleine à la teinte de la fête, sous un filet d'or */
	.bandeau-haut.parement {
		padding-block: calc(env(safe-area-inset-top) + 5px) 5px;
		background: var(--hs-parement);
		border-bottom: var(--hs-cheveu) solid var(--hs-or);
		box-shadow: inset 0 -3px 0 -2px color-mix(in srgb, var(--hs-motif-a) 70%, transparent);
	}
	:global(:root[data-fete]) .barre-etat {
		background: var(--hs-parement);
	}
	.profil-haut {
		position: absolute;
		top: 4px;
		right: max(12px, env(safe-area-inset-right));
		z-index: 16;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		color: var(--hs-encre-douce);
	}
	.profil-haut.actif {
		color: var(--hs-or);
	}
	.cadre {
		position: relative;
		max-width: var(--hs-page);
		margin: 0 auto;
	}
	.contenu {
		padding-bottom: calc(96px + env(safe-area-inset-bottom));
		min-width: 0;
	}
	.sommaire {
		display: none;
	}

	/* ce qu'on atteint au clavier ou par un lien s'arrête au-dessus de la barre d'onglets, au lieu de passer dessous */
	@media screen and (max-width: 899.98px) {
		:global(html) {
			scroll-padding-bottom: calc(76px + env(safe-area-inset-bottom));
		}
	}
	/* ordinateur : colonne de gauche, comme la table d'un beau livre */
	@media (min-width: 900px) {
		.profil-haut {
			display: none;
		}
		.cadre {
			display: grid;
			grid-template-columns: 220px minmax(0, 1fr);
			gap: 24px;
			padding: 0 24px;
		}
		.contenu {
			padding-bottom: var(--hs-e9);
		}
		.sommaire {
			display: flex;
			flex-direction: column;
			gap: 2px;
			position: sticky;
			top: 0;
			align-self: start;
			padding: var(--hs-e7) 0 var(--hs-e6);
			border-right: var(--hs-cheveu) solid var(--hs-filet);
			min-height: 100dvh;
		}
		.sommaire a {
			display: flex;
			align-items: center;
			gap: 12px;
			padding: 9px 16px 9px 14px;
			text-decoration: none;
			color: var(--hs-encre-douce);
			border-left: 2px solid transparent;
			font-family: var(--hs-lecture);
			font-variant-caps: all-small-caps;
			letter-spacing: var(--hs-chasse-petites-cap);
			font-size: 1.0625rem;
		}
		.sommaire a.actif {
			color: var(--hs-lapis);
			border-left-color: var(--hs-or);
		}
		.sommaire .marque {
			color: var(--hs-encre);
			font-family: var(--hs-accent);
			font-variant-caps: normal;
			letter-spacing: 0.02em;
			font-size: 1.25rem;
			margin-bottom: var(--hs-e6);
			border-left-color: transparent;
		}
		.sommaire .marque :global(svg) {
			color: var(--hs-rubrique);
		}
	}
	/* livre ouvert : la table se réduit à une marge d'icônes nommées pour laisser la place des deux pages (1000 à 1439 px) */
	@media screen and (min-width: 1000px) and (max-width: 1439px) {
		.cadre {
			grid-template-columns: 100px minmax(0, 1fr);
			gap: 0;
			padding: 0 16px 0 0;
		}
		.sommaire {
			padding-top: var(--hs-e5);
			gap: var(--hs-e2);
		}
		.sommaire a,
		.sommaire a.marque {
			flex-direction: column;
			gap: 4px;
			padding: 8px 2px;
			font-size: 0.9375rem;
			line-height: 1.1;
			text-align: center;
			letter-spacing: 0.03em;
		}
		.sommaire a.marque {
			margin-bottom: var(--hs-e3);
		}
		.sommaire .marque span {
			position: absolute;
			clip-path: inset(50%);
		}
	}
	@media screen and (min-width: 1440px) {
		.cadre {
			max-width: 1480px;
		}
	}
</style>
