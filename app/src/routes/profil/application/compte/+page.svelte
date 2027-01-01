<script lang="ts">
	import { page } from '$app/state';
	import MonCompte, { type Etape } from '#lib/MonCompte.svelte';
	import PageProfil from '#lib/profil/PageProfil.svelte';
	import Reglages from '#lib/Reglages.svelte';

	// « Retrouver mes données », sur l'écran d'accueil d'une app neuve, mène droit à la connexion
	const voulue = page.url.searchParams.get('compte');
	let etape = $state<Etape>(voulue === 'connexion' || voulue === 'creer' ? voulue : 'repos');
</script>

<PageProfil titre="Compte et sauvegarde" retour={['/profil/application', 'L’application']}>
	<MonCompte bind:etape />
	<Reglages partie="sauvegarde" />
</PageProfil>
