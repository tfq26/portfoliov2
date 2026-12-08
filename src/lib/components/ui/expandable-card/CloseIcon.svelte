<script lang="ts">
	import { fade } from 'svelte/transition';

	let { reduceMotion = false }: { reduceMotion?: boolean } = $props();
</script>

<svg
	in:fade={{ duration: reduceMotion ? 0 : 200 }}
	out:fade={{ duration: reduceMotion ? 0 : 50 }}
	xmlns="http://www.w3.org/2000/svg"
	width="24"
	height="24"
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	class="h-4 w-4 text-black dark:text-white"
	aria-hidden="true"
>
	<path stroke="none" d="M0 0h24v24H0z" fill="none" />
	<path d="M18 6l-12 12" />
	<path d="M6 6l12 12" />
</svg>