<script lang="ts">
	import { direction, type Direction } from '#lib/apparence.ts';
	import { db } from '#lib/db.ts';
	import { vivant } from '#lib/live.ts';
	import PageProfil from '#lib/profil/PageProfil.svelte';
	import Rangs from '#lib/profil/Rangs.svelte';
	import { lireReglages, type ReglagesRappels } from '#lib/rappels.ts';
	import { franceActive } from '#lib/propre-de-france.ts';
	import { etatSync } from '#lib/sync.ts';

	const NOMS: Record<Direction, string> = { latine: 'latine', grecque: 'grecque', francaise: 'française' };
	let rappels = $state<ReglagesRappels | undefined>();
	lireReglages().then((r) => (rappels = r));
	const heure = (h: string) => `${Number(h.slice(0, 2))} h${h.slice(3) === '00' ? '' : ` ${h.slice(3)}`}`;
	const noteRappels = $derived.by(() => {
		if (!rappels?.actif) return 'le matin, le soir, la veille des fêtes';
		const quand = [rappels.matin && `matin ${heure(rappels.matin)}`, rappels.soir && `soir ${heure(rappels.soir)}`].filter(Boolean);
		return quand.length ? quand.join(', ') : 'allumés';
	});
	const jetees = vivant(async () => (await db.textes.toArray()).filter((t) => t.supprimeLe).length, 0);
</script>

<PageProfil titre="L’application" retour={['/profil', 'Profil']}>
	<Rangs
		nom="L’application"
		rangs={[
			{
				href: '/profil/application/compte',
				titre: 'Compte et sauvegarde',
				note: $etatSync.genre === 'deconnecte' ? 'sur cet appareil seulement' : 'gardé dans votre compte'
			},
			{ href: '/profil/application/rappels', titre: 'Rappels', note: noteRappels },
			{ href: '/profil/application/apparence', titre: 'Apparence', note: `${NOMS[$direction]}, clair et sombre, habit des fêtes` },
			{
				href: '/profil/application/calendrier',
				titre: 'Calendrier',
				note: $franceActive ? 'avec les fêtes de la France' : 'romain universel'
			},
			{ href: '/profil/application/sans-reseau', titre: 'Sans réseau', note: 'ce qui est déjà sur l’appareil' },
			{
				href: '/profil/application/corbeille',
				titre: 'Corbeille',
				note: $jetees ? `${$jetees} prière${$jetees > 1 ? 's' : ''}` : 'vide'
			}
		]}
	/>
</PageProfil>
