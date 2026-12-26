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
{#if p.francais}
	<p>
		{p.gertrude ? 'À la fin, l’oraison' : 'Oraison'} de la messe du saint (la même à Laudes) : traduction
		{#if p.francais.traducteur}du {p.francais.traducteur},{:else}ancienne (traducteur non nommé),{/if}
		<em>{p.francais.ouvrage}</em>, {p.francais.edition}, {p.francais.volume},
		<a href={p.francais.url} target="_blank" rel="noreferrer">p. {p.francais.page}</a>{p.francais.nom
			? ', le nom du saint mis à sa place'
			: ''}{p.francais.accord ? `, ${p.francais.accord}` : ''}.
	</p>
{:else if p.oraison === 'la'}
	<p>
		{p.gertrude ? 'À la fin, l’oraison' : 'Oraison'} de la messe du saint (la même à Laudes) : <em>Missale Romanum</em>, texte de Divinum
		Officium. Sa traduction ancienne n’est pas encore trouvée.
	</p>
{/if}
