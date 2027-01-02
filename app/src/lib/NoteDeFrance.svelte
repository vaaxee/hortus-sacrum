<script lang="ts">
	/** Sous le titre : ce que le propre de France dit de ce jour (patronage, mention), et le texte qui manque encore. */
	import type { Jour } from '#lib/calendrier.ts';
	import { officeTranscrit } from '#lib/office/breviaire.ts';
	import { noteDeRemise } from '#lib/propre-de-france.ts';

	let { jour }: { jour: Jour } = $props();
	const propre = $derived(jour.titre_propre ?? (jour.universel && jour.fete_propre ? 'Propre de France' : null));
	const remise = $derived(noteDeRemise(jour));
	const incomplet = $derived(!!jour.fete_propre && !jour.fichier_divinum_officium);
	let transcrit = $state<boolean | undefined>();
	$effect(() => {
		const j = jour;
		transcrit = undefined;
		if (incomplet) officeTranscrit(j).then((oui) => j === jour && (transcrit = oui));
	});
</script>

{#if propre}<p class="france pc">{propre}</p>{/if}
{#if remise}<p class="france">{remise}</p>{/if}
{#if incomplet && transcrit !== undefined}
	<p class="france">
		{transcrit ? 'La messe de cette fête n’est pas encore' : 'La messe et l’office de cette fête ne sont pas encore'} dans l’app.
	</p>
{/if}
{#each jour.mentions ?? [] as m (m.fete)}<p class="france">{m.texte}.</p>{/each}

<style>
	.france {
		margin: 0;
		font-size: 1rem;
		line-height: 1.4;
		text-wrap: balance;
	}
</style>
