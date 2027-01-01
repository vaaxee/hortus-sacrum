<script lang="ts">
	import { SACREMENTS } from '#lib/dates-profil.ts';
	import { db } from '#lib/db.ts';
	import { lireTemperament, NOMS, NOTE_TEMPERAMENT } from '#lib/examen/temperaments.ts';
	import { vivant } from '#lib/live.ts';
	import PageProfil from '#lib/profil/PageProfil.svelte';
	import Rangs from '#lib/profil/Rangs.svelte';
	import { duProfil, fetesVivantes } from '#lib/profil/fetes-profil.ts';
	import type { NoteJour } from '#lib/types.ts';

	const fetes = fetesVivantes();
	const note = vivant(() => db.notes.get(NOTE_TEMPERAMENT), undefined as NoteJour | undefined);
	const dominante = $derived(lireTemperament($note).dominante);
	const sacrements = $derived(SACREMENTS.filter(([cle]) => duProfil($fetes, cle).length).length);
	const consecrations = $derived(duProfil($fetes, 'consecration').length);
	const defunts = $derived(duProfil($fetes, 'defunt').length);
	const nombre = (n: number, un: string, des: string, rien: string) => (n ? `${n} ${n > 1 ? des : un}` : rien);
</script>

<PageProfil titre="Moi" retour={['/profil', 'Profil']}>
	<Rangs
		nom="Moi"
		rangs={[
			{
				href: '/profil/moi/sacrements',
				titre: 'Mes sacrements',
				note: nombre(sacrements, 'date donnée', 'dates données', 'baptême, confirmation, mariage…')
			},
			{ href: '/profil/moi/saints', titre: 'Mes saints et mes fêtes', note: 'saint patron, saints aimés, anniversaires' },
			{
				href: '/profil/moi/consecrations',
				titre: 'Mes consécrations',
				note: nombre(consecrations, 'consécration', 'consécrations', 'à Jésus par Marie, cordon, scapulaire…')
			},
			{ href: '/profil/moi/graces', titre: 'Carnet de grâces', note: 'ce que vous avez reçu, sur cet appareil seulement' },
			{
				href: '/profil/moi/defunts',
				titre: 'Mes défunts',
				note: nombre(defunts, 'nom', 'noms', 'une prière au jour de leur mort')
			},
			{ href: '/jardin', titre: 'Mon jardin', note: 'la consécration de Montfort, d’année en année' },
			{ href: '/profil/moi/reponses', titre: 'Vos réponses', note: 'ce que vous portez, ce que vous voulez' },
			{ href: '/profil/moi/temperament', titre: 'Mon tempérament', note: dominante ? NOMS[dominante].toLowerCase() : 'non indiqué' }
		]}
	/>
</PageProfil>
