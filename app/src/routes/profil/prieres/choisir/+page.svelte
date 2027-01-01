<script lang="ts">
	import ChoisirMesPrieres from '#lib/ChoisirMesPrieres.svelte';
	import PageProfil from '#lib/profil/PageProfil.svelte';
</script>

<PageProfil titre="Choisir mes prières" retour={['/profil/prieres', 'Mes prières']}>
	<ChoisirMesPrieres />
</PageProfil>
