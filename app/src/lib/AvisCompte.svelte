<script lang="ts">
	/** Rappel discret, sous un profil commencé sans compte : ces données ne sont que sur cet appareil. Se ferme pour de bon. */
	import { db } from './db.ts';
	import { vivant } from './live.ts';
	import { etatSync } from './sync.ts';

	let { creer }: { creer: () => void } = $props();
	const FERME = 'sync-avis-compte';
	const ferme = vivant(async () => !!(await db.meta.get(FERME)), true);
</script>

{#if !$ferme && $etatSync.genre === 'deconnecte'}
	<div class="avis" role="note">
		<p>Ces dates ne sont que sur cet appareil. Si vous supprimez l’icône de l’app, elles partent avec elle.</p>
		<div class="gestes">
			<button class="brut" onclick={creer}>Créer mon compte</button>
			<button class="brut" onclick={() => db.meta.put({ cle: FERME, valeur: true })}>J’ai compris</button>
		</div>
	</div>
{/if}

<style>
	.avis {
		margin: var(--hs-e5) 0;
		padding-left: var(--hs-e3);
		border-left: 2px solid var(--hs-or);
		font-family: var(--hs-interface);
		font-size: var(--hs-t0);
		color: var(--hs-encre-douce);
		text-wrap: pretty;
	}
	p {
		margin: 0;
	}
	.gestes {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--hs-e5);
	}
	.gestes button {
		min-height: 44px;
		text-decoration: underline;
		text-underline-offset: 3px;
		color: var(--hs-encre);
	}
</style>
