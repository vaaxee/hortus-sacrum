<script lang="ts">
	import { nombre } from '#lib/medailles.ts';
	import { pushState } from '$app/navigation';
	import { page } from '$app/state';
	import {
		cartesAllumees,
		couronnesDeLaBase,
		dateFr,
		enCoursDeLaBase,
		marquerVues,
		objetsDe,
		reglerCartes,
		type Couronne,
		type EnCours
	} from '#lib/couronnes.ts';
	import CarteCouronne from '#lib/design/CarteCouronne.svelte';
	import Embleme from '#lib/design/Couronne.svelte';
	import Recompense from '#lib/design/Recompense.svelte';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import PageProfil from '#lib/profil/PageProfil.svelte';
	import { FORMES } from '#lib/recompenses.ts';

	/**
	 * Jusqu'à cinq couronnes, une seule suite ; au-delà, une rangée par forme, les trois dernières reçues, et le nombre pour
	 * ouvrir les autres (?forme=…). Une forme encore vide ne se montre pas. Ce qui est en chemin s'ouvre d'un toucher.
	 */
	const ENSEMBLE = 5;
	const PAR_RANG = 3;
	let tresor = $state<Couronne[] | null>(null);
	let enCours = $state<EnCours[]>([]);
	$effect(() => {
		couronnesDeLaBase(jourCourant.date).then((c) => (tresor = objetsDe(c)));
		enCoursDeLaBase(jourCourant.date).then((q) => (enCours = q));
	});
	const rangs = $derived(
		FORMES.map(([forme, nom]) => ({ forme, nom, recues: (tresor ?? []).filter((c) => c.forme === forme) })).filter((r) => r.recues.length)
	);
	const choisi = $derived(rangs.find((r) => r.forme === page.url.searchParams.get('forme')));

	// la carte ouverte est une entrée de l'historique : le bouton retour du téléphone la referme
	const ouverte = $derived(tresor?.find((c) => c.id === page.state.couronne));
	const ouvrir = (id: string) => {
		// ce que l'on a déjà regardé ici ne s'annonce plus
		marquerVues([id]).catch((e) => console.error(e));
		pushState('', { ...page.state, couronne: id });
	};
	let cartes = $state(cartesAllumees());
	function montrer(el: HTMLDialogElement) {
		const avant = document.activeElement as HTMLElement | null;
		el.showModal();
		return () => {
			el.close();
			// la carte a déjà quitté la page : le navigateur ne rend pas de lui-même le foyer à la couronne touchée
			avant?.focus({ preventScroll: true });
		};
	}
	/** Sous une médaille, la prière et ses jours : plusieurs portent le même titre. Sous les autres, le jour où on l'a reçue. */
	const dessous = (c: Couronne) =>
		(c.forme === 'medaille' || c.niveau ? c.quete.replace(/ \([^)]*\)/, '').replace(' de suite', '') : dateFr(c.date)) +
		(c.fois > 1 ? `, ${c.fois}e fois` : '');
</script>

{#snippet objets(liste: Couronne[])}
	<ul class="objets">
		{#each liste as c (c.id)}
			<li>
				<button class="brut" onclick={() => ouvrir(c.id)} aria-haspopup="dialog">
					<span class="objet {c.forme}"><Recompense {c} /></span>
					<span class="nom">{c.titre}</span>
					<span class="quand">{dessous(c)}</span>
				</button>
			</li>
		{/each}
	</ul>
{/snippet}

<PageProfil
	titre={choisi?.nom ?? 'Mes couronnes'}
	retour={choisi ? ['/profil/prieres/couronnes', 'Mes couronnes'] : ['/profil/prieres', 'Mes prières']}
>
	<section id="couronnes">
		{#if choisi}
			{@render objets(choisi.recues)}
		{:else}
			{#if tresor && tresor.length > ENSEMBLE}
				{#each rangs as r (r.forme)}
					<section class="rang" aria-labelledby="rang-{r.forme}">
						<div class="tete">
							<h2 id="rang-{r.forme}">{r.nom}</h2>
							{#if r.recues.length > PAR_RANG}<a href="?forme={r.forme}" aria-label="{r.nom} : voir les {r.recues.length}"
									>{r.recues.length}<i aria-hidden="true"></i></a
								>{/if}
						</div>
						{@render objets(r.recues.slice(0, PAR_RANG))}
					</section>
				{/each}
			{:else if tresor?.length}
				{@render objets(tresor)}
			{:else if tresor}
				<p class="vide">La première viendra avec la première série menée jusqu’au bout : une neuvaine, un mois, un Évangile.</p>
			{/if}
			<div class="suite">
				{#if enCours.length}
					<details>
						<summary><b>En chemin</b><i aria-hidden="true"></i></summary>
						<ul>
							{#each enCours as q (q.id)}
								<li class="ligne">
									<Embleme c={q} />
									<span class="mots">
										<span class="quete">{q.quete}</span>
										<span class="quand">{nombre(q.fait)} sur {nombre(q.total)}</span>
									</span>
								</li>
							{/each}
						</ul>
					</details>
				{/if}
				<details>
					<summary><b>Comment on les reçoit</b><i aria-hidden="true"></i></summary>
					<p>
						Une prière de chaque jour donne une médaille ; un long effort mené au bout, un retable ; une neuvaine, une image ; une lecture,
						une enluminure ; un mois, une couronne.
					</p>
					<p>
						Ce qui se prie chaque jour ou chaque semaine se compte au total : un jour sans prière n’enlève rien. Une neuvaine, elle, se mène
						sans manquer de jour ; sinon, elle recommence.
					</p>
					<p>Une même dévotion garde son objet, qui s’enrichit avec les années.</p>
					<label class="reglage">
						<input
							type="checkbox"
							checked={cartes}
							onchange={(ev) => {
								cartes = ev.currentTarget.checked;
								reglerCartes(cartes);
							}}
						/>
						<span>Montrer une carte, une par jour au plus, quand je reçois une couronne</span>
					</label>
				</details>
			</div>
		{/if}
	</section>
</PageProfil>

{#if ouverte}
	<dialog
		class="carte-ouverte"
		aria-label={ouverte.titre}
		{@attach montrer}
		oncancel={(ev) => {
			ev.preventDefault();
			history.back();
		}}
	>
		<CarteCouronne c={ouverte} fermer={() => history.back()} />
	</dialog>
{/if}

<style>
	ul {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.objets {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--hs-e5) var(--hs-e2);
	}
	/* trois de front au téléphone, moins si les lettres sont agrandies */
	.objets li {
		flex: 0 1 calc((100% - 2 * var(--hs-e2)) / 3);
		min-width: min(6.25rem, 100%);
		max-width: 9rem;
	}
	.objets button {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		padding: 4px 0;
		text-align: center;
		cursor: pointer;
	}
	/* toutes les formes dans une case de même hauteur */
	.objet {
		display: grid;
		place-items: center;
		width: 100%;
		max-width: 112px;
		height: 132px;
		margin-bottom: var(--hs-e2);
	}
	.objet.retable {
		max-width: 86px;
	}
	.objet.image,
	.objet.enluminure {
		max-width: 89px;
	}
	.nom {
		font-size: 1.0625rem;
		font-weight: 500;
		line-height: 1.2;
		text-wrap: balance;
		overflow-wrap: anywhere;
		max-width: 100%;
	}
	.quand {
		margin-top: 2px;
		color: var(--hs-encre-douce);
		font-size: 0.9375rem;
		line-height: 1.3;
	}
	.rang {
		padding-bottom: var(--hs-e4);
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.tete {
		display: flex;
		justify-content: space-between;
		align-items: center;
		min-height: 48px;
		margin: var(--hs-e2) 0;
	}
	.tete h2,
	summary b {
		font: italic 500 1.375rem/1.25 var(--hs-titre);
		margin: 0;
	}
	.tete a {
		display: inline-flex;
		align-items: center;
		justify-content: flex-end;
		gap: 8px;
		min-width: 48px;
		min-height: 48px;
		color: var(--hs-or-texte);
		text-decoration: none;
	}
	.tete a i,
	summary i {
		width: 8px;
		height: 8px;
		border: solid var(--hs-or-texte);
		border-width: 0 1px 1px 0;
		transform: rotate(-45deg);
	}
	.suite {
		margin-top: var(--hs-e5);
	}
	.ligne {
		display: flex;
		gap: var(--hs-e4);
		align-items: center;
		padding: 12px 0;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.ligne:last-child {
		border-bottom: 0;
	}
	.mots {
		display: grid;
		flex: 1;
		min-width: 0;
		line-height: 1.35;
	}
	.vide {
		font-style: italic;
		text-align: center;
		text-wrap: balance;
		color: var(--hs-encre-douce);
		margin: 0 0 var(--hs-e5);
	}
	details {
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	summary {
		list-style: none;
		display: grid;
		grid-template-columns: minmax(0, 1fr) 14px;
		align-items: center;
		min-height: 56px;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary i {
		transform: rotate(45deg) translate(-2px, -2px);
	}
	details[open] summary i {
		transform: rotate(225deg);
	}
	.reglage {
		display: flex;
		align-items: center;
		gap: var(--hs-e3);
		min-height: 48px;
		margin-bottom: var(--hs-e4);
	}
	.reglage input {
		flex: none;
		width: 22px;
		height: 22px;
		accent-color: var(--hs-rubrique);
	}
	details p {
		margin: 0 0 var(--hs-e4);
	}
	.carte-ouverte {
		width: 100%;
		max-width: none;
		height: 100dvh;
		max-height: none;
		margin: 0;
		border: 0;
		padding: calc(16px + env(safe-area-inset-top)) var(--hs-e3) calc(16px + env(safe-area-inset-bottom));
		background: color-mix(in srgb, var(--hs-fond) 94%, transparent);
		color: inherit;
		overflow-y: auto;
		overscroll-behavior: contain;
	}
</style>
