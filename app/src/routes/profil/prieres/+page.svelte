<script lang="ts">
	import { couronnesDeLaBase, objetsDe } from '#lib/couronnes.ts';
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
		couronnesDeLaBase(date).then((c) => (recues = objetsDe(c).length));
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
			{ href: '/profil/prieres/choisir', titre: 'Choisir mes prières', note: 'le temps de chaque jour, et quoi prier' },
			{ href: '/programme', titre: 'Régler le programme', note: 'l’ordre, les jours, les heures' },
			{ href: '/recollection', titre: 'Récollection du mois', note: 'un ou deux jours, si vous le souhaitez' },
			{ href: '/treve', titre: 'Malade ou en voyage', note: 'quelques jours à l’essentiel' },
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
