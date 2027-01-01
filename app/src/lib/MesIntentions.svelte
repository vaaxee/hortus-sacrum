<script lang="ts">
	/** La liste unique des intentions (intentions.ts) : à la prière du matin et sur la carte de communion. */
	import { ajouterIntentions, anciennes, lireIntentions, retirerIntention } from './intentions.ts';
	import { db } from './db.ts';
	import { estPleine } from './place.ts';
	import type { NoteJour } from './types.ts';
	import { vivantSelon } from './vivant.svelte.ts';

	/** Ce qui est tapé et pas encore ajouté attend ici, si le téléphone ferme l'app. */
	const ATTENTE = 'intention-attente';
	const liste = vivantSelon(() => lireIntentions, [] as string[]);
	const notes = vivantSelon(() => () => db.notes.toArray(), [] as NoteJour[]);
	const avant = $derived(anciennes(notes.v, liste.v));

	const lue = () => {
		try {
			return localStorage.getItem(ATTENTE) ?? '';
		} catch {
			return '';
		}
	};
	let nouvelle = $state(lue());
	let erreur = $state('');
	function attendre() {
		try {
			if (nouvelle) localStorage.setItem(ATTENTE, nouvelle);
			else localStorage.removeItem(ATTENTE);
		} catch {
			/* stockage indisponible : le champ seul */
		}
	}
	async function faire(geste: () => Promise<void>): Promise<boolean> {
		try {
			await geste();
			erreur = '';
			return true;
		} catch (e) {
			console.error('intentions', e);
			erreur = estPleine(e)
				? 'La mémoire de cet appareil est pleine : rien n’a été changé. Libérez de la place, puis recommencez.'
				: 'La liste n’a pas pu être gardée. Rechargez la page, puis recommencez.';
			return false;
		}
	}
	async function ajouter(ev: SubmitEvent) {
		ev.preventDefault();
		const t = nouvelle;
		if (!t.trim()) return;
		// le champ ne se vide qu'une fois l'intention gardée
		if ((await faire(() => ajouterIntentions(t))) && nouvelle === t) {
			nouvelle = '';
			attendre();
		}
	}
	const enClair = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
</script>

{#if liste.v.length}
	<ul class="miennes">
		{#each liste.v as t (t)}
			<li>
				<span>{t}</span>
				<button class="icone" aria-label="Retirer : {t}" onclick={() => faire(() => retirerIntention(t))}>×</button>
			</li>
		{/each}
	</ul>
{:else}
	<p class="aide">Ceux et ce que vous voulez porter dans la prière. La liste reste d’un jour à l’autre, le matin et à la communion.</p>
{/if}
<form onsubmit={ajouter}>
	<input type="text" bind:value={nouvelle} oninput={attendre} aria-label="Nouvelle intention" placeholder="Pour…" maxlength="200" />
	<button type="submit" disabled={!nouvelle.trim()}>Ajouter</button>
</form>
{#if erreur}<p class="erreur" role="alert">{erreur}</p>{/if}
{#if avant.length}
	<details class="avant">
		<summary>Écrites les autres jours ({avant.length})</summary>
		<p class="aide">Ces notes restent où vous les avez écrites. Touchez une ligne pour la mettre aussi dans la liste.</p>
		{#each avant as a (a.id)}
			<p class="quand">{enClair(a.date)} · {a.lieu === 'matin' ? 'prière du matin' : 'note du jour'}</p>
			<ul>
				{#each a.lignes as l (l)}
					<li>
						<button class="brut" aria-label="Mettre dans la liste : {l}" onclick={() => faire(() => ajouterIntentions(l))}>{l}</button>
					</li>
				{/each}
			</ul>
		{/each}
	</details>
{/if}

<style>
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.miennes li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--hs-e2);
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.miennes span {
		overflow-wrap: anywhere;
	}
	.miennes button {
		flex: none;
		font-size: 1.5rem;
	}
	form {
		display: flex;
		gap: var(--hs-e2);
		margin: var(--hs-e2) 0 var(--hs-e3);
	}
	form input {
		flex: 1;
		min-width: 0;
		min-height: 44px;
	}
	.avant {
		margin-bottom: var(--hs-e4);
	}
	.avant summary {
		display: flex;
		align-items: center;
		min-height: 44px;
		color: var(--hs-encre-douce);
	}
	.quand {
		margin: var(--hs-e2) 0 0;
		font-size: 0.9375rem;
		font-style: italic;
		color: var(--hs-encre-douce);
	}
	.avant li button {
		width: 100%;
		min-height: 44px;
		padding: 4px 0;
		background: none;
		border: 0;
		color: var(--hs-encre);
		font: inherit;
		text-align: left;
		overflow-wrap: anywhere;
	}
</style>
