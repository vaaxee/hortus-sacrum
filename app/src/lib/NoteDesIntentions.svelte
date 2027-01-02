<script lang="ts">
	/**
	 * « Aux intentions du Souverain Pontife », le siège vacant : l'usage demeure, et l'on prie pour les fins que les papes ont
	 * nommées. Source : E. J. Mahoney, « Questions and Answers », II, « Precepts », Londres, Burns Oates (imprimatur 1949),
	 * q. 485, p. 178-179, qui cite Benoît XIV, « Inter præteritos », § 83. Rien ne paraît quand le réglage est éteint.
	 */
	import { siegeVacant } from './siege-vacant.ts';
</script>

{#if $siegeVacant}
	<p class="note-du-siege">
		Siège vacant&nbsp;: l’usage demeure. On prie aux fins nommées par Benoît XIV&nbsp;: «&nbsp;<span lang="la"
			>pro Sanctæ Ecclesiæ exaltatione, hæresum extirpatione, Catholicorum Principum concordia, et Christiani populi salute, ac
			tranquillitate</span
		>&nbsp;» (<cite>Inter præteritos</cite>, §&nbsp;83, cité par E.&nbsp;J. Mahoney, 1949, q.&nbsp;485).
	</p>
{/if}

<style>
	.note-du-siege {
		margin-top: 0.9rem;
		font-size: 0.92em;
		opacity: 0.85;
	}
</style>
