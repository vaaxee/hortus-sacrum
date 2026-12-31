<script lang="ts">
	/**
	 * Une note écrite librement. Elle s'enregistre en quittant le champ, et aussi quand l'app passe derrière ou se ferme : un
	 * téléphone peut l'arrêter là. Tant qu'on écrit, une version reçue d'un autre appareil ne remplace pas ce qui est tapé ; les
	 * deux se réunissent à l'enregistrement (notes-libres.ts).
	 */
	import { onDestroy, untrack } from 'svelte';
	import { creer, db, enregistrer } from './db.ts';
	import { vivant } from './live.ts';
	import { fondre } from './notes-libres.ts';
	import { estPleine } from './place.ts';
	import type { NoteJour } from './types.ts';

	interface Props {
		/** Clé de la note ; le composant se refait quand elle change ({#key}). */
		id: string;
		date: string;
		nom: string;
		placeholder?: string;
		debut?: () => void;
		fin?: () => void;
	}
	let { id, date, nom, placeholder, debut, fin }: Props = $props();
	// la note de cette clé-ci, même si la page passe à un autre jour pendant l'enregistrement
	const cle = untrack(() => id);
	const jour = untrack(() => date);
	const gardee = vivant(async () => (await db.notes.get(cle))?.corps ?? '', '');

	let ecrit = $state(false);
	/** Le champ est ouvert, là, maintenant. */
	let actif = false;
	let texte = $state('');
	let erreur = $state('');
	/** Le texte d'où l'on est parti. */
	let base = '';
	$effect(() => {
		const corps = $gardee;
		if (!untrack(() => ecrit)) texte = base = corps;
	});

	let suite: Promise<unknown> = Promise.resolve();
	/** `quitte` : le champ est quitté ; l'écran suit de nouveau la base une fois la note gardée. */
	function garder(quitte = false) {
		if (texte === base) return;
		const [depuis, ici] = [base, texte];
		base = ici;
		suite = suite.then(async () => {
			try {
				await db.transaction('rw', db.notes, db.versions, async () => {
					const existante = await db.notes.get(cle);
					const la = existante?.corps ?? '';
					const corps = la === depuis ? ici : fondre(la, ici, depuis);
					if (existante) await enregistrer('notes', { ...existante, corps });
					else if (corps.trim()) await creer<NoteJour>('notes', { id: cle, origine: 'personnel', date: jour, corps });
				});
				erreur = '';
				// rien d'autre n'a été tapé entre-temps
				if (quitte && !actif && texte === ici) {
					ecrit = false;
					texte = base = (await db.notes.get(cle))?.corps ?? '';
				}
			} catch (e) {
				console.error('note', e);
				// rien n'est gardé : le texte reste à l'écran, et repartira au prochain essai
				base = depuis;
				erreur = estPleine(e)
					? 'La mémoire de cet appareil est pleine : votre note n’est pas gardée. Libérez de la place, puis touchez de nouveau le texte.'
					: 'Votre note n’a pas pu être gardée. Copiez-la, puis rechargez la page.';
			}
		});
	}
	onDestroy(() => garder());
</script>

<svelte:window onpagehide={() => garder()} />
<svelte:document onvisibilitychange={() => document.visibilityState === 'hidden' && garder()} />

<textarea
	rows="3"
	aria-label={nom}
	{placeholder}
	bind:value={texte}
	onfocus={() => {
		ecrit = actif = true;
		debut?.();
	}}
	onblur={() => {
		actif = false;
		if (texte !== base) garder(true);
		// rien de changé ici : ce qu'un autre appareil a envoyé pendant ce temps s'affiche, une fois l'écriture en cours finie
		else
			suite = suite.then(async () => {
				const la = (await db.notes.get(cle))?.corps ?? '';
				if (actif || texte !== base) return;
				ecrit = false;
				texte = base = la;
			});
		fin?.();
	}}
></textarea>
{#if erreur}<p class="erreur" role="alert">{erreur}</p>{/if}
