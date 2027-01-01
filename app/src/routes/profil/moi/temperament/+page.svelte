<script lang="ts">
	import { creer, db, enregistrer } from '#lib/db.ts';
	import { ecrireTemperament, lireTemperament, NOMS, NOTE_TEMPERAMENT, type Temperament } from '#lib/examen/temperaments.ts';
	import { vivant } from '#lib/live.ts';
	import PageProfil from '#lib/profil/PageProfil.svelte';
	import type { NoteJour } from '#lib/types.ts';

	// choisi à la main (sans test) : sert seulement à proposer d'abord certains examens particuliers
	const note = vivant(() => db.notes.get(NOTE_TEMPERAMENT), undefined as NoteJour | undefined);
	const temperament = $derived(lireTemperament($note));
	// deux choix rapprochés s'écrivent l'un après l'autre, chacun relu en base : ils ne s'écrasent pas
	let file = Promise.resolve();
	function choisir(champ: 'dominante' | 'composante', valeur: string) {
		const t = valeur ? (valeur as Temperament) : undefined;
		file = file.then(async () => {
			const n = await db.notes.get(NOTE_TEMPERAMENT);
			const corps = ecrireTemperament({ ...lireTemperament(n), [champ]: t });
			if (n) await enregistrer('notes', { ...n, corps });
			else await creer<NoteJour>('notes', { id: NOTE_TEMPERAMENT, origine: 'personnel', date: '', corps });
		});
		return file;
	}
</script>

<PageProfil titre="Mon tempérament" retour={['/profil/moi', 'Moi']}>
	<p class="aide">
		Choisi à la main, sans test. Il sert seulement à proposer d’abord, dans <a href="/examen">l’examen particulier</a>, les examens qui
		répondent aux pentes de ce tempérament ; aucune faute n’en est déduite, et le choix reste libre.
	</p>
	<label
		><span>Dominante</span><select value={temperament.dominante ?? ''} onchange={(ev) => choisir('dominante', ev.currentTarget.value)}>
			<option value="">Non indiqué</option>
			{#each Object.entries(NOMS) as [k, nom] (k)}<option value={k}>{nom}</option>{/each}
		</select></label
	>
	{#if temperament.dominante}
		<label
			><span>Composante</span><select value={temperament.composante ?? ''} onchange={(ev) => choisir('composante', ev.currentTarget.value)}>
				<option value="">Aucune</option>
				{#each Object.entries(NOMS).filter(([k]) => k !== temperament.dominante) as [k, nom] (k)}<option value={k}>{nom}</option>{/each}
			</select></label
		>
	{/if}
</PageProfil>

<style>
	label {
		margin-top: var(--hs-e4);
	}
</style>
