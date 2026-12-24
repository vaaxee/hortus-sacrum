<script lang="ts">
	import { credit, fichier, type Oeuvre } from '../illustrations.ts';

	/**
	 * Une œuvre ancienne dans une niche en plein cintre, à filet d'or. Les gravures prennent l'encre de la direction
	 * (rubis ou outremer) sur un papier clair, de jour comme de nuit : l'encre claire sur fond sombre donnerait un négatif.
	 * Fichier absent (hors ligne, pas encore gardé) : la niche disparaît, la page reste entière.
	 */
	let {
		oeuvre,
		legende = true,
		taille = '12rem',
		attendre = true
	}: { oeuvre: Oeuvre | null; legende?: boolean; taille?: string; attendre?: boolean } = $props();
	let manque = $state<string | null>(null);
</script>

{#if oeuvre && manque !== oeuvre.id}
	{@const large = oeuvre.l > oeuvre.h * 1.15}
	<figure class="illustration" class:large style="--taille: {taille}">
		<div class="niche" style="aspect-ratio: {large ? oeuvre.l / oeuvre.h : 3 / 4}">
			<div class="oeuvre" class:gravure={oeuvre.genre === 'gravure'}>
				<img
					src={fichier(oeuvre)}
					alt="{oeuvre.titre} ({oeuvre.genre}, {credit(oeuvre)})"
					width={oeuvre.l}
					height={oeuvre.h}
					loading={attendre ? 'lazy' : 'eager'}
					decoding="async"
					onerror={() => (manque = oeuvre.id)}
				/>
			</div>
		</div>
		{#if legende}
			<figcaption>
				<a href={oeuvre.page} target="_blank" rel="noopener"><em>{oeuvre.titre}</em><br />{credit(oeuvre)}</a>
			</figcaption>
		{/if}
	</figure>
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
	.niche {
		padding: 4px;
		border: var(--hs-trait) solid var(--hs-arche-filet);
		border-radius: 1000px 1000px 0 0;
	}
	.large .niche,
	.large .oeuvre {
		border-radius: 0;
	}
	.oeuvre {
		position: relative;
		height: 100%;
		overflow: hidden;
		isolation: isolate;
		border-radius: 1000px 1000px 0 0;
		background: var(--hs-gravure-papier);
		line-height: 0;
	}
	.oeuvre img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center 30%;
	}
	/* deux tons : l'encre remplace le noir (screen), le papier remplace le blanc (multiply) */
	.gravure::before,
	.gravure::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.gravure::before {
		z-index: 1;
		background: var(--hs-gravure-encre);
		mix-blend-mode: screen;
	}
	.gravure::after {
		z-index: 2;
		background: var(--hs-gravure-papier);
		mix-blend-mode: multiply;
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
	@media print {
		.illustration {
			display: none;
		}
	}
</style>
