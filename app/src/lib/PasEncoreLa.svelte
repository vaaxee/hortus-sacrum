<script lang="ts">
	import EtatHorsLigne from './EtatHorsLigne.svelte';

	/** Un fichier n'a pas pu être lu : ni sur l'appareil, ni par le réseau. `reessayer` : sans lui, la page se recharge. */
	let { quoi, reessayer = () => location.reload() }: { quoi: string; reessayer?: () => void } = $props();
</script>

<svelte:window ononline={reessayer} />

<div class="pas-encore" role="status">
	<p>{quoi} n’est pas encore sur cet appareil, et le réseau ne répond pas. Il s’affichera dès que le réseau reviendra.</p>
	<EtatHorsLigne />
	<p><button onclick={reessayer}>Réessayer</button></p>
</div>

<style>
	.pas-encore {
		max-width: var(--hs-mesure);
		margin: var(--hs-e5) auto;
		text-align: center;
	}
</style>
