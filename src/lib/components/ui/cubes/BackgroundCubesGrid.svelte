<script lang="ts">
	import IsometricCubes from './IsometricCubes.svelte';
	import PerspectiveCubes from './PerspectiveCubes.svelte';
	import type { BackgroundCubesGridProps } from './types';

	let props: BackgroundCubesGridProps = $props();
</script>

{#if props.variant === 'perspective'}
	<PerspectiveCubes {...props} />
{:else}
	<IsometricCubes {...props} />
{/if}