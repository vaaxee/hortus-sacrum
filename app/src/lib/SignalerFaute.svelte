<script lang="ts">
	import { PASSAGE_MAX, REMARQUE_MAX, signalerFaute } from './fautes.ts';

	/** Une faute dans un texte livré : le passage (repris de la sélection, s'il y en a une), une remarque, et « Envoyer la remarque ». */
	let { id, titre }: { id: string; titre: string } = $props();
	let ouvert = $state(false);
	let passage = $state('');
	let remarque = $state('');
	let etat = $state<'' | 'envoi' | 'envoyee' | 'echec'>('');

	// toucher le bouton efface la sélection sur certains téléphones : on la retient au passage
	let choisie = '';
	$effect(() => {
		const suivre = () => {
			const s = getSelection();
			const t = s?.toString().trim();
			if (t && s?.anchorNode?.parentElement?.closest('article.texte')) choisie = t.slice(0, PASSAGE_MAX);
		};
		document.addEventListener('selectionchange', suivre);
		return () => document.removeEventListener('selectionchange', suivre);
	});
	function ouvrir() {
		ouvert = !ouvert;
		etat = '';
		if (ouvert && !passage) passage = choisie;
	}
	async function envoyer(e: SubmitEvent) {
		e.preventDefault();
		if (!passage.trim() || etat === 'envoi') return;
		etat = 'envoi';
		try {
			await signalerFaute({ texteId: id, passage, remarque });
			etat = 'envoyee';
			passage = remarque = choisie = '';
		} catch {
			etat = 'echec';
		}
	}
</script>

<div class="signaler">
	<button class="brut lien" aria-expanded={ouvert} onclick={ouvrir}>Signaler une faute</button>
	{#if ouvert}
		{#if etat === 'envoyee'}
			<p role="status">Merci. La faute est signalée.</p>
		{:else}
			<form onsubmit={envoyer}>
				<label>Le passage <textarea rows="3" maxlength={PASSAGE_MAX} required bind:value={passage}></textarea></label>
				<label>Votre remarque (facultatif) <textarea rows="2" maxlength={REMARQUE_MAX} bind:value={remarque}></textarea></label>
				<p class="petit">
					Seront envoyés par internet&nbsp;: le nom de cette prière («&nbsp;{titre}&nbsp;»), le passage et votre remarque. Ni votre nom, ni
					votre courriel n’y sont joints. N’écrivez rien de personnel.
				</p>
				<button class="principal" disabled={!passage.trim() || etat === 'envoi'}>Envoyer la remarque</button>
				{#if etat === 'echec'}
					<p role="alert">L’envoi n’a pas marché. Votre texte reste ici&nbsp;: réessayez avec du réseau.</p>
				{/if}
			</form>
		{/if}
	{/if}
</div>

<style>
	.signaler {
		margin-top: var(--hs-e4);
		text-align: center;
		font-size: var(--hs-t0);
	}
	.lien {
		min-height: 44px;
		color: var(--hs-encre-douce);
		background: none;
		border: 0;
		font: inherit;
		text-decoration: underline;
	}
	form {
		display: grid;
		gap: var(--hs-e3);
		margin: var(--hs-e3) 0 0;
		text-align: left;
	}
	label {
		display: grid;
		gap: 4px;
	}
	form p {
		margin: 0;
	}
	form button {
		justify-self: center;
	}
</style>
