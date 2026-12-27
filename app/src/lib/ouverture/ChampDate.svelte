<script lang="ts">
	/**
	 * Une date en trois champs courts, au clavier numérique : reculer de quarante ans dans la roue de date d'un téléphone
	 * est long. L'année est facultative : seul l'anniversaire compte. La date est gardée dès qu'elle est lisible.
	 */
	import { untrack } from 'svelte';
	import { dateValide, type DateDuProfil } from '../dates-profil.ts';

	let {
		nom,
		valeur,
		changer
	}: {
		nom: string;
		/** Date déjà connue (Profil, compte retrouvé). */
		valeur?: DateDuProfil;
		/** `null` : les trois champs ont été vidés. */
		changer: (d: DateDuProfil | null) => void;
	} = $props();
	const ici = $props.id();
	let jour = $state('');
	let mois = $state('');
	let annee = $state('');
	let faute = $state('');
	// une date connue remplit les champs, tant qu'on n'y a rien écrit
	let touche = false;
	$effect(() => {
		const v = valeur;
		untrack(() => {
			if (touche || !v) return;
			jour = String(v.jour);
			mois = String(v.mois);
			annee = v.annee ? String(v.annee) : '';
		});
	});
	const chiffres = (s: string) => s.replace(/\D/g, '');
	function relire(fini = false) {
		touche = true;
		[jour, mois, annee] = [chiffres(jour), chiffres(mois), chiffres(annee)];
		faute = '';
		if (!jour && !mois && !annee) return valeur && changer(null);
		if (!jour || !mois || (annee && annee.length < 4)) {
			if (fini && (jour || mois)) faute = annee && annee.length < 4 ? 'L’année s’écrit en quatre chiffres, ou se laisse vide.' : '';
			return;
		}
		const d: DateDuProfil = { jour: +jour, mois: +mois, ...(annee && { annee: +annee }) };
		if (!dateValide(d)) return (faute = 'Cette date n’existe pas, ou n’est pas encore venue.');
		if (d.jour !== valeur?.jour || d.mois !== valeur?.mois || d.annee !== valeur?.annee) changer(d);
	}
</script>

<fieldset class="champ-date" aria-describedby={faute ? `${ici}-faute` : undefined}>
	<legend>{nom}</legend>
	<div class="champs">
		<label
			><span>Jour</span><input
				type="text"
				inputmode="numeric"
				autocomplete="off"
				maxlength="2"
				size="2"
				bind:value={jour}
				oninput={() => relire()}
				onblur={() => relire(true)}
			/></label
		>
		<label
			><span>Mois</span><input
				type="text"
				inputmode="numeric"
				autocomplete="off"
				maxlength="2"
				size="2"
				bind:value={mois}
				oninput={() => relire()}
				onblur={() => relire(true)}
			/></label
		>
		<label class="annee"
			><span>Année <small>(facultative)</small></span><input
				type="text"
				inputmode="numeric"
				autocomplete="off"
				maxlength="4"
				size="4"
				bind:value={annee}
				oninput={() => relire()}
				onblur={() => relire(true)}
			/></label
		>
	</div>
	{#if faute}<p class="erreur" id="{ici}-faute" role="alert">{faute}</p>{/if}
</fieldset>

<style>
	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	.champ-date legend {
		padding: 0;
		margin-bottom: var(--hs-e2);
		font-size: 1.125rem;
		font-variant-caps: normal;
		letter-spacing: 0;
		line-height: 1.3;
		color: var(--hs-encre);
	}
	.champs {
		display: flex;
		gap: var(--hs-e3);
		align-items: flex-end;
	}
	.champs label {
		display: grid;
		gap: var(--hs-e1);
		margin: 0;
	}
	.champs label > span {
		margin: 0;
	}
	small {
		font-variant-caps: normal;
		letter-spacing: 0;
	}
	/* 16 px au moins : en dessous, Safari agrandit la page quand le clavier s'ouvre */
	input {
		width: 4.25rem;
		font-size: max(1rem, 16px);
		text-align: center;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.annee input {
		width: 6rem;
	}
	.erreur {
		margin: var(--hs-e2) 0 0;
	}
</style>
