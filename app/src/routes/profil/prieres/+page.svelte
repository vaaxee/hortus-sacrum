<script lang="ts">
	import { couronnesDeLaBase } from '#lib/couronnes.ts';
	import { db } from '#lib/db.ts';
	import { jourCourant } from '#lib/jour.svelte.ts';
	import PageProfil from '#lib/profil/PageProfil.svelte';
	import Rangs from '#lib/profil/Rangs.svelte';
	import { anneeDuJour } from '#lib/annee-priere.ts';

	let recues = $state(0);
	let jours = $state(0);
	$effect(() => {
		const date = jourCourant.date;
		const { debut, fin } = anneeDuJour(date);
		couronnesDeLaBase(date).then((c) => (recues = c.length));
		Promise.all([db.coches.toArray(), db.faits.toArray()]).then(
			([c, f]) => (jours = new Set([...c, ...f].map((x) => x.date).filter((d) => d >= debut && d <= fin)).size)
		);
	});
	const s = (n: number) => (n > 1 ? 's' : '');
</script>

<PageProfil titre="Mes prières" retour={['/profil', 'Profil']}>
	<Rangs
		nom="Mes prières"
		rangs={[
			{ href: '/profil/moi/reponses?temps', titre: 'Mon temps de chaque jour', note: 'l’essentiel, ou tout' },
			{ href: '/programme', titre: 'Choisir et ordonner mes prières', note: 'les garder, leurs jours, leurs heures' },
			{ href: '/recollection', titre: 'Récollection du mois', note: 'un ou deux jours, si vous le souhaitez' },
			{
				href: '/historique',
				titre: 'Mon année de prière',
				note: jours ? `${jours} jour${s(jours)} depuis l’Avent` : 'elle se remplit d’elle-même'
			},
			{
				href: '/profil/prieres/couronnes',
				titre: 'Mes couronnes',
				note: recues ? `${recues} reçue${s(recues)}` : 'les séries menées jusqu’au bout'
			},
			{ href: '/imprimer', titre: 'Imprimer', note: 'livret, fiche du jour, calendrier' }
		]}
	/>
</PageProfil>
