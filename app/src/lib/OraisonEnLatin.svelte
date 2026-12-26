<script lang="ts">
	/** L'oraison latine de la messe du saint, à déplier sous la prière au saint du jour (priere-du-saint.ts). */
	import { rendre } from './markup.ts';

	let { latin }: { latin: string } = $props();
</script>

<details class="latin">
	<summary>L’oraison en latin</summary>
	<div class="lecture" lang="la">{@html rendre(latin)}</div>
</details>

<style>
	.latin {
		margin-bottom: var(--hs-e3);
	}
	summary {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 44px;
		font-size: 0.9375rem;
		color: var(--hs-encre-douce);
	}
	summary::after {
		content: '';
		width: 6px;
		height: 6px;
		border-right: 1.5px solid;
		border-bottom: 1.5px solid;
		transform: translateY(-2px) rotate(45deg);
	}
	.latin[open] summary::after {
		transform: translateY(2px) rotate(225deg);
	}
	.lecture :global(p) {
		margin-top: 0;
		font-size: 1.0625rem;
	}
</style>
