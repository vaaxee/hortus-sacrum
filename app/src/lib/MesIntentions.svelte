<script lang="ts">
	/** La liste unique des intentions (intentions.ts) : à la prière du matin et sur la carte de communion. */
	import { intentionEnAttente, poserIntentionEnAttente } from './brouillons.ts';
	import {
		ajouterIntentions,
		anciennes,
		ecarterLigne,
		lireEcartees,
		lireIntentions,
		remettreLigne,
		retirerIntention
	} from './intentions.ts';
	import { db } from './db.ts';
	import { estPleine } from './place.ts';
	import type { NoteJour } from './types.ts';
	import { vivantSelon } from './vivant.svelte.ts';

	const liste = vivantSelon(() => lireIntentions, [] as string[]);
	const ecartees = vivantSelon(() => lireEcartees, [] as string[]);
	const notes = vivantSelon(() => () => db.notes.toArray(), [] as NoteJour[]);
	const avant = $derived(anciennes(notes.v, liste.v, ecartees.v));

	let erreur = $state('');
	/** Ce qui vient d'être fait : dit à l'écran et au lecteur d'écran. */
	let fait = $state('');
	let ecartee = $state('');
	let tout: HTMLDivElement;
	let champ: HTMLInputElement;
	async function faire(geste: () => Promise<void>, dit: string): Promise<boolean> {
		ecartee = '';
		try {
			await geste();
			erreur = '';
			fait = dit;
			return true;
		} catch (e) {
			console.error('intentions', e);
			fait = '';
			erreur = estPleine(e)
				? 'La mémoire de cet appareil est pleine : rien n’a été changé. Libérez de la place, puis recommencez.'
				: 'La liste n’a pas pu être gardée. Rechargez la page, puis recommencez.';
			return false;
		}
	}
	/** La ligne touchée s'en va : le foyer passe à la même place sur la suivante, sinon la précédente, sinon le bloc. */
	async function surLigne(ev: MouseEvent, t: string, geste: () => Promise<void>, dit: string): Promise<boolean> {
		const bouton = ev.currentTarget as HTMLButtonElement;
		const memes = [...tout.querySelectorAll<HTMLButtonElement>(`button[data-geste="${bouton.dataset.geste}"]`)];
		const ici = memes.indexOf(bouton);
		const reste = (b: HTMLButtonElement) => b.dataset.ligne !== t;
		const voisin = memes.slice(ici + 1).find(reste) ?? memes.slice(0, ici).reverse().find(reste);
		if (!(await faire(geste, dit))) return false;
		(voisin ?? tout).focus();
		return true;
	}
	async function ecarter(ev: MouseEvent, t: string) {
		if (await surLigne(ev, t, () => ecarterLigne(t), `Écartée : ${t}`)) ecartee = t;
	}
	async function remettre() {
		const t = ecartee;
		if (await faire(() => remettreLigne(t), `Remise : ${t}`)) tout.focus();
	}
	async function ajouter(ev: SubmitEvent) {
		ev.preventDefault();
		const t = $intentionEnAttente;
		if (!t.trim()) return;
		if (!(await faire(() => ajouterIntentions(t), `Ajoutée à la liste : ${t.trim()}`))) return;
		// le champ ne se vide qu'une fois l'intention gardée
		if ($intentionEnAttente === t) poserIntentionEnAttente('');
		champ.focus();
	}
	const enClair = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
</script>

<div class="tout" bind:this={tout} tabindex="-1" role="group" aria-label="Mes intentions">
	{#if liste.v.length}
		<ul class="miennes">
			{#each liste.v as t (t)}
				<li>
					<span>{t}</span>
					<button
						class="icone"
						data-geste="retirer"
						data-ligne={t}
						aria-label="Retirer : {t}"
						onclick={(ev) => surLigne(ev, t, () => retirerIntention(t), `Retirée de la liste : ${t}`)}>×</button
					>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="aide">Ceux et ce que vous voulez porter dans la prière. La liste reste d’un jour à l’autre, le matin et à la communion.</p>
	{/if}
	<form onsubmit={ajouter}>
		<input
			type="text"
			bind:this={champ}
			value={$intentionEnAttente}
			oninput={(ev) => poserIntentionEnAttente(ev.currentTarget.value)}
			aria-label="Nouvelle intention"
			placeholder="Pour…"
			maxlength="200"
		/>
		<button type="submit" disabled={!$intentionEnAttente.trim()}>Ajouter</button>
	</form>
	<div class="nouvelle">
		<p class="aide" role="status">{fait}</p>
		{#if ecartee}<button class="brut" onclick={remettre}>Annuler</button>{/if}
	</div>
	{#if erreur}<p class="erreur" role="alert">{erreur}</p>{/if}
	{#if avant.length}
		<details class="avant">
			<summary>Écrites dans vos notes ({avant.length})</summary>
			<p class="aide">Touchez une ligne pour la mettre dans la liste, × pour ne plus la voir ici. Vos notes ne changent pas.</p>
			{#each avant as a (a.id)}
				<p class="quand">{enClair(a.date)} · {a.lieu === 'matin' ? 'prière du matin' : 'note du jour'}</p>
				<ul>
					{#each a.lignes as l (l)}
						<li>
							<button
								class="brut"
								data-geste="mettre"
								data-ligne={l}
								aria-label="Mettre dans la liste : {l}"
								onclick={(ev) => surLigne(ev, l, () => ajouterIntentions(l), `Ajoutée à la liste : ${l}`)}>{l}</button
							>
							<button class="icone" data-geste="ecarter" data-ligne={l} aria-label="Écarter : {l}" onclick={(ev) => ecarter(ev, l)}
								>×</button
							>
						</li>
					{/each}
				</ul>
			{/each}
		</details>
	{/if}
</div>

<style>
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.tout:focus {
		outline: none;
	}
	li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--hs-e2);
	}
	.miennes li {
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
	}
	.miennes span {
		overflow-wrap: anywhere;
	}
	.nouvelle {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--hs-e2);
	}
	.nouvelle p {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.nouvelle button {
		flex: none;
		min-height: 44px;
	}
	li .icone {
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
	.avant li .brut {
		flex: 1;
		min-width: 0;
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
