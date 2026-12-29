<script lang="ts">
	/**
	 * HORTUS SACRUM — ornements au trait fin, une seule couleur (currentColor).
	 * Bandes (grecque, laurier, perles, mosaique) : se répètent sur toute la largeur.
	 * Habits de fête (lib/habits.ts) : « parement » est la bande du haut de l'écran, propre à la fête ; le fleuron prend
	 * l'emblème de la fête, « embleme » le montre seul.
	 * Les motifs propres à la direction latine (laurier, perles, quart de rosace, lis, chérubin) ont leur pendant grec, de la même
	 * taille : quatre-feuilles, perles et losanges, palmette d'angle, palmette, palmette entre deux rinceaux.
	 * La direction française partage ceux de la latine (« da-latine da-francaise ») et n'a en propre que sa bande, son angle et, en
	 * sombre (« fr-nuit »), les quatre-feuilles.
	 * Une bande grecque ou française part de son milieu : elle est la même vue dans un miroir, et finit des deux côtés sur un motif entier.
	 */
	import { parure } from '../habits.ts';

	type Nom =
		| 'fleuron'
		| 'parement'
		| 'embleme'
		| 'grecque'
		| 'laurier'
		| 'perles'
		| 'mosaique'
		| 'palmette'
		| 'coin'
		| 'medaillon'
		| 'cherubin'
		| 'chrisme'
		| 'lis'
		| 'brin'
		| 'petales'
		| 'croix'
		| 'croix-pattee';

	let { nom, taille = 24, titre = '' }: { nom: Nom; taille?: number; titre?: string } = $props();
	const uid = $props.id();
	// le motif principal du parement est mis au milieu de l'écran
	let largeur = $state(0);
</script>

{#snippet fleurs()}
	<!-- grecque : bande de quatre-feuilles et de losanges, entre deux traits (évangéliaires de Constantinople, v. 1100) -->
	<svg class="bande fleurs da-grecque" height="12" width="100%" aria-hidden="true">
		<defs>
			<pattern id="{uid}-f" x="50%" width="44" height="12" patternUnits="userSpaceOnUse" patternTransform="translate(-5.5 0)">
				<path class="lisere" d="M0 .5h44M0 11.500h44" />
				{#each [5.5, 27.5] as x, i (x)}
					<g class={i ? 'vert' : 'bleu'} transform="translate({x} 6)">
						{#each [45, 135, 225, 315] as a (a)}<path
								transform="rotate({a})"
								d="M0 0C1.800-1.800 1.800-3.900 0-5.200C-1.800-3.900-1.800-1.800 0 0Z"
							/>{/each}
					</g>
					<path class="losange" d="M{x + 11} 2.300l3.700 3.700l-3.700 3.700l-3.700-3.700z" />
					<circle class="rouge" cx={x + 11} cy="6" r="1.300" />
				{/each}
			</pattern>
		</defs>
		<rect width="100%" height="12" fill="url(#{uid}-f)" />
	</svg>
{/snippet}

{#snippet lisiere()}
	<!-- française : réglure noire à losanges rouges (clair), losanges de verre au trait d'or (sombre) ; dessins dans francais/ -->
	<span class="bande lisiere da-francaise" aria-hidden="true"></span>
{/snippet}

{#snippet palmette()}
	<path d="M12 20V7" />
	<path d="M12 7c-1.4-1.6-1.4-3.4 0-5c1.4 1.6 1.4 3.4 0 5z" />
	<path d="M12 12c-2.6-.6-4.4-2.4-5-5.2c2.8.4 4.6 2.2 5 5.2z" />
	<path d="M12 12c2.6-.6 4.4-2.4 5-5.2c-2.8.4-4.6 2.2-5 5.2z" />
	<path d="M12 17c-3.2.2-5.8-1.2-7.6-4c3.4-.6 6 .8 7.6 4z" />
	<path d="M12 17c3.2.2 5.8-1.2 7.6-4c-3.4-.6-6 .8-7.6 4z" />
	<path d="M7.5 21.5h9" />
{/snippet}

{#if nom === 'fleuron'}
	<!-- filet d'or avec fleuron centré -->
	<div class="trait-fleuron" role="presentation">
		<span></span>
		{#if $parure}
			<!-- un jour de fête à habit, son emblème, dans toutes les directions -->
			<svg class="embleme" viewBox="0 0 60 22" width="60" height="22" aria-hidden="true">{@html $parure.fleuron}</svg>
		{:else}
			<!-- latine : fleur de lys entre deux croisettes -->
			<svg class="da-latine da-francaise" viewBox="0 0 40 16" width="40" height="16" aria-hidden="true">
				<g fill="none" stroke="currentColor" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round">
					<path d="M20 1.5c1.7 1.8 1.7 4.4 0 6.6c-1.7-2.2-1.7-4.8 0-6.6z" />
					<path d="M20 9.2c-1.1-2.5-3.4-3.3-5.2-1.9c1 .2 1.9.9 2.1 2" />
					<path d="M20 9.2c1.1-2.5 3.4-3.3 5.2-1.9c-1 .2-1.9.9-2.1 2" />
					<path d="M16.8 9.6h6.4M20 9.6v3.4M18.4 14.2c.6-.7 1-1 1.6-1s1 .3 1.6 1" />
					<path d="M6 8.5h3M7.5 7v3M31 8.5h3M32.5 7v3" />
				</g>
			</svg>
			<svg class="da-grecque" viewBox="0 0 40 16" width="40" height="16" aria-hidden="true">
				<g fill="none" stroke="currentColor" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round">
					<path d="M20 2.5c2.2 2 2.2 4.2 0 5.5c-2.2-1.3-2.2-3.5 0-5.5z" />
					<path d="M20 8v5.5" />
					<path d="M20 11c-2.6-.2-4.6-1.4-5.6-3.6c2.6-.3 4.6.9 5.6 3.6z" />
					<path d="M20 11c2.6-.2 4.6-1.4 5.6-3.6c-2.6-.3-4.6.9-5.6 3.6z" />
					<path d="M11.5 8.5c-2 .9-4 .9-6 0M28.5 8.5c2 .9 4 .9 6 0" />
					<circle cx="3" cy="8.5" r=".7" /><circle cx="37" cy="8.5" r=".7" />
				</g>
			</svg>
		{/if}
		<span></span>
	</div>
{:else if nom === 'grecque'}
	<!-- latine : rinceau de vigne (tige ondulée, feuilles, grains de raisin en rubis) -->
	<svg class="bande da-latine" height="12" width="100%" aria-hidden="true">
		<defs>
			<pattern id="{uid}-r" width="32" height="12" patternUnits="userSpaceOnUse">
				<g fill="none" stroke="currentColor" stroke-width="0.8" stroke-linecap="round">
					<path d="M0 6c4-5 12-5 16 0s12 5 16 0" />
					<path d="M8 2.3c1.8-1.6 4-1.4 5 .2c-1.8 1.2-3.6 1.2-5-.2z" />
					<path d="M24 9.7c-1.8 1.6-4 1.4-5-.2c1.8-1.2 3.6-1.2 5 .2z" />
				</g>
				<g fill="var(--hs-rubrique)">
					<circle cx="4.2" cy="9" r=".9" /><circle cx="2.6" cy="10.3" r=".9" /><circle cx="4.6" cy="11" r=".8" />
					<circle cx="27.8" cy="3" r=".9" /><circle cx="29.4" cy="1.7" r=".9" /><circle cx="27.4" cy="1" r=".8" />
				</g>
			</pattern>
		</defs>
		<rect width="100%" height="12" fill="url(#{uid}-r)" />
	</svg>
	{@render fleurs()}
	{@render lisiere()}
{:else if nom === 'parement'}
	<!-- le parement de la fête : la bande du haut, comme le devant d'autel, change avec la fête -->
	{#if $parure}
		{@const p = $parure.parement}
		<svg class="bande parement" height="22" width="100%" aria-hidden="true" bind:clientWidth={largeur}>
			<defs>
				<pattern id="{uid}-h" x={largeur / 2 - p.axe} width={p.l} height="22" patternUnits="userSpaceOnUse">{@html p.svg}</pattern>
			</defs>
			<rect width="100%" height="22" fill="url(#{uid}-h)" />
		</svg>
	{/if}
{:else if nom === 'embleme'}
	{#if $parure}
		<svg class="embleme" viewBox="-11 -11 22 22" width={taille} height={taille} aria-hidden="true">{@html $parure.embleme}</svg>
	{/if}
{:else if nom === 'laurier'}
	<!-- grecque : quatre-feuilles au trait, reliés par un losange -->
	<svg class="bande chaine da-grecque da-francaise fr-nuit" height="12" width="100%" aria-hidden="true">
		<defs>
			<pattern id="{uid}-lg" x="50%" width="24" height="12" patternUnits="userSpaceOnUse" patternTransform="translate(-12 0)">
				<g fill="none" stroke="currentColor" stroke-width="0.75" stroke-linejoin="round">
					{#each [45, 135, 225, 315] as a (a)}<path
							transform="translate(12 6) rotate({a})"
							d="M0 0C1.700-1.600 1.700-3.500 0-4.800C-1.700-3.500-1.700-1.600 0 0Z"
						/>{/each}
					<path d="M0 4.300l1.700 1.700l-1.700 1.700M24 4.300l-1.700 1.700l1.700 1.700M1.700 6h5.300M17 6h5.300" />
				</g>
			</pattern>
		</defs>
		<rect width="100%" height="12" fill="url(#{uid}-lg)" />
	</svg>
	<svg class="bande da-latine da-francaise fr-jour" height="12" width="100%" aria-hidden="true">
		<defs>
			<pattern id="{uid}-l" width="18" height="12" patternUnits="userSpaceOnUse">
				<g fill="none" stroke="currentColor" stroke-width="0.75" stroke-linecap="round">
					<path d="M0 6h18" />
					<path d="M3 6c1.5-3.2 4-4.2 7-3.6c-1.2 2.8-3.6 4-7 3.6z" />
					<path d="M3 6c1.5 3.2 4 4.2 7 3.6c-1.2-2.8-3.6-4-7-3.6z" />
					<circle cx="14.5" cy="6" r="1" />
				</g>
			</pattern>
		</defs>
		<rect width="100%" height="12" fill="url(#{uid}-l)" />
	</svg>
{:else if nom === 'perles'}
	<!-- grecque : perles et losanges -->
	<svg class="bande grains da-grecque" height="6" width="100%" aria-hidden="true">
		<defs>
			<pattern id="{uid}-pg" x="50%" width="14" height="6" patternUnits="userSpaceOnUse" patternTransform="translate(-7 0)">
				<g fill="none" stroke="currentColor" stroke-width="0.75" stroke-linejoin="round">
					<circle cx="7" cy="3" r="2" /><path d="M0 1.200l1.800 1.800l-1.800 1.800M14 1.200l-1.800 1.800l1.800 1.800" />
				</g>
			</pattern>
		</defs>
		<rect width="100%" height="6" fill="url(#{uid}-pg)" />
	</svg>
	<svg class="bande da-latine da-francaise" height="6" width="100%" aria-hidden="true">
		<defs>
			<pattern id="{uid}-p" width="14" height="6" patternUnits="userSpaceOnUse">
				<g fill="none" stroke="currentColor" stroke-width="0.75">
					<circle cx="3" cy="3" r="2" /><path d="M7.5 1.2v3.6M10 1.2v3.6" />
				</g>
			</pattern>
		</defs>
		<rect width="100%" height="6" fill="url(#{uid}-p)" />
	</svg>
{:else if nom === 'mosaique'}
	<!-- tesselles byzantines : petits carrés et losanges, or, lapis, vert, rubis -->
	<svg class="bande mosaique da-latine" height="14" width="100%" aria-hidden="true">
		<defs>
			<pattern id="{uid}-m" width="28" height="14" patternUnits="userSpaceOnUse">
				<rect x=".5" y=".5" width="13" height="13" fill="none" stroke="var(--hs-or)" stroke-width="0.75" />
				<path d="M7 2.2L11.8 7L7 11.8L2.2 7z" fill="var(--hs-lapis-brut)" />
				<rect x="5.6" y="5.6" width="2.8" height="2.8" fill="var(--hs-or)" />
				<rect x="14.5" y=".5" width="13" height="13" fill="none" stroke="var(--hs-or)" stroke-width="0.75" />
				<rect x="16.6" y="2.6" width="3.6" height="3.6" fill="var(--hs-rubis-brut)" />
				<rect x="21.8" y="2.6" width="3.6" height="3.6" fill="var(--hs-vert-brut)" />
				<rect x="16.6" y="7.8" width="3.6" height="3.6" fill="var(--hs-vert-brut)" />
				<rect x="21.8" y="7.8" width="3.6" height="3.6" fill="var(--hs-rubis-brut)" />
				<rect x="20.1" y="6.1" width="1.8" height="1.8" fill="var(--hs-or)" />
			</pattern>
		</defs>
		<rect width="100%" height="14" fill="url(#{uid}-m)" />
	</svg>
	{@render fleurs()}
	{@render lisiere()}
{:else}
	<svg
		class="motif"
		width={nom === 'cherubin' ? taille * 2.14 : taille}
		height={taille}
		viewBox={nom === 'cherubin' ? '-13.5 -8.2 27 12.6' : '0 0 24 24'}
		role={titre ? 'img' : undefined}
		aria-label={titre || undefined}
		aria-hidden={titre ? undefined : 'true'}
	>
		{#if nom === 'palmette'}
			<g fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
				{@render palmette()}
			</g>
		{:else if nom === 'coin'}
			<!-- quart de rosace pour les angles des cadres importants -->
			<g class="da-latine" fill="none" stroke="currentColor" stroke-width="0.9" stroke-linecap="round">
				<path d="M1 23V1h22" />
				<path d="M4.5 16A11.5 11.5 0 0 1 16 4.5" />
				<path d="M4.5 4.5l6.2 6.2M4.5 10c1.6-.4 3-.2 4.3.7M10 4.5c-.4 1.6-.2 3 .7 4.3" />
				<circle cx="4.5" cy="4.5" r="1.4" />
			</g>
			<!-- française : la réglure double, un fleuron à trois feuilles dans l'angle -->
			<g class="da-francaise" fill="none" stroke="currentColor" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round">
				<path d="M1 23V1h22M4 23V4h19" />
				<g fill="currentColor" transform="translate(7.5 7.5) rotate(135)">
					<path d="M0 0C2.200-3.200 2.200-7 0-11C-2.200-7-2.200-3.200 0 0Z" />
					<path transform="rotate(48)" d="M0 0C1.700-2.200 1.700-5 0-7.500C-1.700-5-1.700-2.200 0 0Z" />
					<path transform="rotate(-48)" d="M0 0C1.700-2.200 1.700-5 0-7.500C-1.700-5-1.700-2.200 0 0Z" />
				</g>
			</g>
			<!-- grecque : une palmette naît de l'angle -->
			<g class="da-grecque" fill="none" stroke="currentColor" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round">
				<path d="M1 23V1h22" />
				<g transform="translate(4 4) rotate(135)">
					<path d="M0 0C3-5 3-11 0-15.500C-3-11-3-5 0 0Z" />
					<path transform="rotate(34)" d="M0 0C2.400-3.800 2.400-8.200 0-11.500C-2.400-8.200-2.400-3.800 0 0Z" />
					<path transform="rotate(-34)" d="M0 0C2.400-3.800 2.400-8.200 0-11.500C-2.400-8.200-2.400-3.800 0 0Z" />
					<path transform="rotate(66)" d="M0 0C1.700-2.400 1.700-5.200 0-7.500C-1.700-5.200-1.700-2.400 0 0Z" />
					<path transform="rotate(-66)" d="M0 0C1.700-2.400 1.700-5.200 0-7.500C-1.700-5.200-1.700-2.400 0 0Z" />
				</g>
			</g>
		{:else if nom === 'medaillon'}
			<g fill="none" stroke="currentColor">
				<circle cx="12" cy="12" r="11" stroke-width="1" />
				<circle cx="12" cy="12" r="9" stroke-width="0.5" />
			</g>
		{:else if nom === 'chrisme'}
			<g fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">
				<path d="M12 21.5V3h2.6a3.3 3.3 0 0 1 0 6.6H12" />
				<path d="M5.5 6.5l13 13M18.5 6.5l-13 13" />
			</g>
		{:else if nom === 'lis'}
			<g class="da-latine da-francaise" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
				<path d="M12 2.5c2.4 3 2.4 7 0 11.5c-2.4-4.5-2.4-8.500 0-11.5z" />
				<path d="M10.600 13.500C8 12 5.500 9.500 3.500 9c-.6 3.200 1.400 6 5.500 6.500" />
				<path d="M13.400 13.500C16 12 18.500 9.500 20.500 9c.6 3.200-1.400 6-5.500 6.500" />
				<path d="M7.500 15.500h9M12 15.500V22M9.500 19h5" />
			</g>
			<!-- grecque : la palmette tient la place du lis -->
			<g class="da-grecque" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
				{@render palmette()}
			</g>
		{:else if nom === 'brin'}
			<!-- le brin qui se dessine dans la case cochée -->
			<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
				<path class="trace" pathLength="1" d="M12 20V6" />
				<path class="trace" pathLength="1" d="M12 14c-3.4-.4-5.400-2.400-6-5.600c3.400.2 5.400 2.200 6 5.600z" />
				<path class="trace" pathLength="1" d="M12 10.500c3-.4 4.800-2.200 5.400-5c-3 .2-4.800 2-5.400 5z" />
			</g>
		{:else if nom === 'petales'}
			<!-- grecque : la fleur qui s'ouvre dans la case cochée, pétale après pétale -->
			<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">
				{#each [45, 135, 225, 315] as a (a)}<path
						class="trace"
						pathLength="1"
						transform="translate(12 12) rotate({a})"
						d="M0 0C4.500-3.500 4.500-8 0-11C-4.500-8-4.500-3.500 0 0Z"
					/>{/each}
			</g>
		{:else if nom === 'croix-pattee'}
			<!-- croix pattée : bras évasés, au trait -->
			<path
				fill="none"
				stroke="currentColor"
				stroke-width="1"
				stroke-linejoin="miter"
				d="M10 2.5h4l-.9 7.6l7.6-.9v4l-7.6-.9l.9 7.6h-4l.9-7.6l-7.6.9v-4l7.6.9z"
			/>
		{:else if nom === 'croix'}
			<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
				<path d="M12 3v18M6.500 8.500h11" />
			</g>
		{:else if nom === 'cherubin'}
			<!-- chérubin du calendrier papier (docs/calendrier/source/cherub.tex), retranscrit trait pour trait -->
			<g
				class="da-latine da-francaise"
				transform="scale(1,-1)"
				fill="none"
				stroke="currentColor"
				stroke-width="0.19"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				{#each [1, -1] as s (s)}
					<g transform="scale({s},1)">
						<path
							d="M2.9 1.4C4.5 4.8 8.5 7.2 12.6 7.4C12.2 6.4 11.8 5.9 11.1 5.4C12 4.9 12 4.1 11.3 3.6C10 3.6 9.4 3.3 9.4 2.4C8.6 2.6 7.3 2.1 7.2 1C6.2 1.1 5.1.5 5-.6C4.3-.6 3.6-.9 3.2-1.4"
						/>
						<path d="M4.4 2.6C6.6 4.6 8.6 5.6 11.1 5.4" />
						<path d="M5 1.6C6.6 2.8 8.6 3.4 11.3 3.6" />
						<path d="M4.6.4C5.6 1.2 6.6 1.5 7.2 1" />
					</g>
				{/each}
				<circle cx="0" cy="0.2" r="3.3" fill="var(--hs-fond)" />
				{#each [[-1.8, 3], [0, 3.5], [1.8, 3]] as [x, y] (x)}
					<path d="M{x - 0.6} {y}A.6.6 0 1 0 {x} {y - 0.6}" />
				{/each}
				<path d="M-1.6.6A.6.6 0 0 1-.472.6" />
				<path d="M.5.6A.6.6 0 0 1 1.628.6" />
				<path d="M-.5-1.3C-.2-1.65.2-1.65.5-1.3" />
			</g>
			<!-- grecque : une palmette entre deux rinceaux, dessinée pour l'app -->
			<g
				class="da-grecque"
				transform="translate(0 -1.9)"
				fill="none"
				stroke="currentColor"
				stroke-width="0.4"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="M0 5.300C2.100 2.600 2.100-2.200 0-5.600C-2.100-2.200-2.100 2.600 0 5.300Z" />
				{#each [1, -1] as s (s)}
					<g transform="scale({s},1)">
						<path transform="rotate(40 0 5.300)" d="M0 5.300C1.800 3 1.800-.6 0-3.300C-1.800-.6-1.800 3 0 5.300Z" />
						<path transform="rotate(76 0 5.300)" d="M0 5.300C1.400 3.700 1.400 1.200 0-.7C-1.400 1.200-1.400 3.700 0 5.300Z" />
						<path d="M1.600 5.300H6.200C9 5.300 10.800 3.700 10.800 1.900C10.800.5 9.700-.3 8.700.1C7.900.4 7.800 1.500 8.600 1.800" />
						<circle cx="12.300" cy="5.300" r=".45" />
					</g>
				{/each}
				<path d="M-1.600 5.300h3.200" />
			</g>
		{/if}
	</svg>
{/if}

<style>
	.trait-fleuron {
		display: flex;
		align-items: center;
		gap: 12px;
		color: var(--hs-or);
		width: 100%;
	}
	.trait-fleuron span {
		flex: 1;
		border-top: var(--hs-cheveu) solid var(--hs-or-trait);
	}
	.trait-fleuron svg {
		flex: none;
	}
	.bande {
		display: block;
		color: var(--hs-or);
	}
	/* grecque : un nombre entier de motifs, à partir du milieu ; la bande s'arrête après une fleur, des deux côtés */
	.bande.da-grecque {
		margin-inline: auto;
	}
	@supports (width: round(down, 100%, 1px)) {
		.fleurs {
			box-sizing: content-box;
			width: calc(round(down, 100% - 12.5px, 44px) + 11px);
			border-inline: 0.75px solid var(--grec-lisere);
		}
		.chaine {
			width: calc(round(down, 100% - 9px, 48px) + 9px);
		}
		.grains {
			width: calc(round(down, 100% - 7px, 28px) + 7px);
		}
	}
	.fleurs .lisere {
		fill: none;
		stroke: var(--grec-lisere);
		stroke-width: 0.75;
	}
	.fleurs .losange {
		fill: none;
		stroke: var(--hs-or-texte);
		stroke-width: 0.9;
	}
	.fleurs .bleu {
		fill: var(--grec-bleu);
	}
	.fleurs .vert {
		fill: var(--grec-vert);
	}
	.fleurs .rouge {
		fill: var(--grec-rouge);
	}
	/* française : un nombre entier de losanges, à partir du milieu */
	.lisiere {
		height: 12px;
		margin-inline: auto;
		background: var(--fr-bande) 50% 0 / auto 12px repeat-x;
	}
	@supports (width: round(down, 100%, 1px)) {
		.lisiere {
			width: calc(round(down, 100% - var(--fr-reste), var(--fr-maille)) + var(--fr-reste));
		}
	}
	.motif {
		display: inline-block;
		flex: none;
	}
</style>
