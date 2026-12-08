<script lang="ts">
	import FlipWords from './FlipWords.svelte';

	const words = ['better', 'cute', 'beautiful', 'modern'];
</script>

<div class="flex h-[40rem] items-center justify-center px-4">
	<div class="mx-auto text-4xl font-normal text-neutral-600 dark:text-neutral-400">
		Build
		<FlipWords {words} /> <br />
		websites with Aceternity UI
	</div>
</div>
