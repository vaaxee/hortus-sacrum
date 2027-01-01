<script lang="ts">
	/** Les pages d'une porte du Profil, l'une sous l'autre : un nom, et ce qu'on y trouve. */
	let { rangs, nom }: { rangs: { href: string; titre: string; note: string }[]; nom: string } = $props();
</script>

<nav class="rangs" aria-label={nom}>
	{#each rangs as r (r.titre)}
		<a href={r.href}><b>{r.titre}</b><em>{r.note}</em><i aria-hidden="true"></i></a>
	{/each}
</nav>

<style>
	.rangs {
		border-top: var(--hs-cheveu) solid var(--hs-filet);
	}
	a {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 14px;
		gap: 2px 12px;
		align-items: center;
		align-content: center;
		min-height: 64px;
		padding: 11px 0;
		border-bottom: var(--hs-cheveu) solid var(--hs-filet);
		color: var(--hs-encre);
		text-decoration: none;
		-webkit-tap-highlight-color: transparent;
	}
	a:focus-visible {
		outline: 2px solid var(--hs-or-texte);
		outline-offset: 3px;
	}
	b {
		font-weight: 400;
		font-size: 1.1875rem;
		line-height: 1.3;
	}
	em {
		grid-column: 1;
		font-size: 1rem;
		line-height: 1.3;
		color: var(--hs-encre-douce);
	}
	i {
		grid-column: 2;
		grid-row: 1 / span 2;
		width: 8px;
		height: 8px;
		border: solid var(--hs-or-texte);
		border-width: 1px 1px 0 0;
		transform: rotate(45deg);
	}
</style>
