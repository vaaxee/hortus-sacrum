<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import Ornement from '#lib/design/Ornement.svelte';
	import { ancienneAdresse } from '#lib/profil/adresses.ts';
	import { etatSync } from '#lib/sync.ts';

	/**
	 * Le Profil (docs/conception/PROFIL_2027-01.md) : trois portes, rien d'autre. Les anciennes adresses (« /profil#reglages »,
	 * « /profil?compte=connexion ») mènent à la page qui porte maintenant ce qu'elles montraient.
	 */
	onMount(() => {
		const vers = ancienneAdresse(location.search, location.hash);
		if (vers) goto(vers, { replaceState: true });
	});
	const PORTES = [
		{ href: '/profil/moi', nom: 'Moi', note: 'sacrements, saints, ce que je porte', image: '/portes/moi.webp' },
		{ href: '/profil/prieres', nom: 'Mes prières', note: 'les choisir, revoir mon année', image: '/portes/prieres.webp' },
		{ href: '/profil/application', nom: 'L’application', note: 'rappels, apparence, sauvegarde', image: '/portes/application.webp' }
	];
</script>

<svelte:head><title>Profil — Hortus Sacrum</title></svelte:head>

<main class="page entree">
	<div class="tete-page">
		<h1>Profil</h1>
		<Ornement nom="fleuron" />
	</div>
	<div class="cadre-portes">
		<nav class="portes" aria-label="Profil">
			{#each PORTES as p (p.href)}
				<a href={p.href}><span class="niche"><img src={p.image} alt="" /></span><b>{p.nom}</b><em>{p.note}</em></a>
			{/each}
		</nav>
	</div>
	{#if $etatSync.genre === 'deconnecte'}
		<p class="petit note">
			Vos données ne sont que sur cet appareil.<br /><a href="/profil/application/compte">Les garder dans un compte</a>
		</p>
	{/if}
</main>

<style>
	.cadre-portes {
		container-type: inline-size;
	}
	.portes {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 12px;
	}
	a {
		-webkit-tap-highlight-color: transparent;
	}
	.portes a {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: 10px;
		min-width: 0;
		text-align: center;
		text-decoration: none;
		color: var(--hs-encre);
	}
	.portes a:focus-visible {
		outline: 2px solid var(--hs-or-texte);
		outline-offset: 4px;
	}
	.niche {
		display: block;
		position: relative;
		aspect-ratio: 10 / 17;
		padding: 4px;
		border: 1px solid var(--hs-lapis);
		border-radius: 1000px 1000px 0 0;
	}
	.niche::after {
		content: '';
		position: absolute;
		inset: 2px;
		border: 0.75px solid var(--hs-or-trait);
		border-radius: inherit;
	}
	.niche img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: inherit;
	}
	b {
		font: 500 1.25rem/1.15 var(--hs-titre);
		letter-spacing: 0.01em;
		overflow-wrap: break-word;
	}
	em {
		font-size: 0.9375rem;
		line-height: 1.3;
		color: var(--hs-encre-douce);
	}
	.note {
		margin-top: var(--hs-e6);
		text-align: center;
	}
	.note a {
		display: inline-block;
		padding: 10px 0;
	}
	@media (max-width: 375px) {
		.portes {
			gap: 9px;
		}
		b {
			font-size: 1.125rem;
		}
	}
	/* écran étroit ou texte agrandi : les trois portes se posent l'une sous l'autre, chaque arche à gauche de son nom */
	@container (max-width: 15rem) {
		.portes {
			grid-template-columns: minmax(0, 1fr);
		}
		.portes a {
			grid-template-columns: 4.5rem minmax(0, 1fr);
			column-gap: 16px;
			align-content: center;
			text-align: start;
		}
		.niche {
			grid-row: 1 / span 2;
		}
		b {
			align-self: end;
		}
	}
</style>
