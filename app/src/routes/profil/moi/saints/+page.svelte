<script lang="ts">
	import PageProfil from '#lib/profil/PageProfil.svelte';
	import Rangs from '#lib/profil/Rangs.svelte';
	import Rubrique from '#lib/profil/Rubrique.svelte';
</script>

<PageProfil
	titre="Mes saints et mes fêtes"
	note="Les protecteurs choisis ; leurs fêtes reviennent dans la journée et dans les rappels."
	retour={['/profil/moi', 'Moi']}
>
	<Rubrique cle="patron" titre="Saint patron et fête patronale" />
	<Rubrique cle="saint" titre="Saints aimés" />
	<div class="toutes">
		<Rangs
			nom="Toutes les fêtes"
			rangs={[{ href: '/fetes', titre: 'Fêtes et anniversaires', note: 'toutes vos dates, à corriger ou à compléter' }]}
		/>
	</div>
</PageProfil>

<style>
	.toutes {
		margin-top: var(--hs-e6);
	}
</style>
