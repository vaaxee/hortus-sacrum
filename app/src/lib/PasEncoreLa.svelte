<script lang="ts">
	import { onMount } from 'svelte';
	import EtatHorsLigne from './EtatHorsLigne.svelte';

	/** Un fichier n'a pas pu être lu : ni sur l'appareil, ni par le réseau. `reessayer` : sans lui, la page se recharge. */
	let { quoi, reessayer }: { quoi: string; reessayer?: () => void } = $props();
	const encore = () => (reessayer ? reessayer() : location.reload());
	// l'appareil annonce souvent le réseau un peu avant qu'il réponde : tant que le message est là, on redemande sans bruit
	// (jamais en rechargeant la page de soi-même)
	onMount(() => {
		const minuterie = setInterval(() => navigator.onLine && reessayer?.(), 5000);
		return () => clearInterval(minuterie);
	});
</script>

<svelte:window ononline={encore} />

<div class="pas-encore" role="status">
	<p>{quoi} n’est pas encore sur cet appareil, et le réseau ne répond pas. Il s’affichera dès que le réseau reviendra.</p>
	<EtatHorsLigne />
	<p><button onclick={encore}>Réessayer</button></p>
</div>

<style>
	.pas-encore {
		max-width: var(--hs-mesure);
		margin: var(--hs-e5) auto;
		text-align: center;
	}
</style>
