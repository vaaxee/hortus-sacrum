<script lang="ts">
	import PageProfil from '#lib/profil/PageProfil.svelte';
	import Rubrique from '#lib/profil/Rubrique.svelte';
</script>

<PageProfil
	titre="Mes défunts"
	note="Les noms restent sur cet appareil, et dans votre compte si vous en avez un. Les rappels ne les disent pas."
	retour={['/profil/moi', 'Moi']}
>
	<Rubrique cle="defunt" />
</PageProfil>
