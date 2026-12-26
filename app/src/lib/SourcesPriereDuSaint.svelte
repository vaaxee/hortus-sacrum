<script lang="ts">
	/** Les deux sources de la prière au saint du jour (priere-du-saint.ts) : sainte Gertrude, puis l'oraison de la messe. */
	import type { PriereComposee } from './priere-du-saint.ts';

	let { p }: { p: PriereComposee } = $props();
	/** « 235 » → « p. 235 » ; « p. 235-237 (PDF …) » tel quel. */
	const pages = (x: string) => (x.startsWith('p.') ? x : `p. ${x}`);
</script>

{#if p.gertrude}
	<p>
		{p.gertrude.source.ouvrage}{#if p.gertrude.source.page}, {pages(p.gertrude.source.page)}{/if}.
		<a href="/prieres/{encodeURIComponent(p.gertrude.id)}">Ouvrir la prière</a>
	</p>
{/if}
{#if p.hugueny}
	<p>
		{p.gertrude ? 'À la fin, l’oraison' : 'Oraison'} de la messe du saint (la même à Laudes) : traduction du P. Hugueny, O. P.,
		<em>{p.hugueny.ouvrage}</em>, {p.hugueny.edition}, {p.hugueny.volume},
		<a href={p.hugueny.url} target="_blank" rel="noreferrer">p. {p.hugueny.page}</a>{p.hugueny.nom
			? ', le nom du saint mis à sa place'
			: ''}.
	</p>
{:else if p.oraison === 'la'}
	<p>
		{p.gertrude ? 'À la fin, l’oraison' : 'Oraison'} de la messe du saint (la même à Laudes) : <em>Missale Romanum</em>, texte de Divinum
		Officium. Sa traduction ancienne n’est pas encore trouvée.
	</p>
{/if}
