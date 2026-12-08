<script lang="ts">
	import { onMount } from 'svelte';
	import { cn } from '$lib/utils';

	let {
		words,
		duration = 3000,
		className
	}: {
		words: string[];
		duration?: number;
		className?: string;
	} = $props();

	let currentIndex = $state(0);
	let exitingWord = $state<string | null>(null);
	let reduceMotion = $state(false);
	let currentWord = $derived(words[currentIndex] ?? '');

	onMount(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		reduceMotion = media.matches;
		const onMediaChange = (event: MediaQueryListEvent) => {
			reduceMotion = event.matches;
		};
		media.addEventListener('change', onMediaChange);
		return () => media.removeEventListener('change', onMediaChange);
	});

	$effect(() => {
		if (words.length <= 1 || reduceMotion) return;

		let exitTimeout: number | undefined;
		const timer = window.setTimeout(() => {
			exitingWord = currentWord;
			currentIndex = (currentIndex + 1) % words.length;
			exitTimeout = window.setTimeout(() => {
				exitingWord = null;
			}, 450);
		}, duration);

		return () => {
			window.clearTimeout(timer);
			if (exitTimeout) window.clearTimeout(exitTimeout);
		};
	});
</script>

<span class="relative inline-block">
	{#if exitingWord && !reduceMotion}
		<span
			aria-hidden="true"
			class={cn(
				'flip-word-exit pointer-events-none absolute left-0 top-0 z-10 inline-block whitespace-nowrap px-2 text-left text-neutral-900 dark:text-neutral-100',
				className
			)}
		>
			{exitingWord}
		</span>
	{/if}

	{#key currentWord}
		<span
			class={cn(
				'relative z-10 inline-block px-2 text-left text-neutral-900 dark:text-neutral-100',
				!reduceMotion && 'flip-word-enter',
				className
			)}
		>
			{#each currentWord.split(' ') as word, wordIndex}
				<span
					class={cn(
						'inline-block whitespace-nowrap',
						!reduceMotion && 'flip-token-enter'
					)}
					style:--delay="{wordIndex * 300}ms"
				>
					{#each word.split('') as letter, letterIndex}
						<span
							class={cn('inline-block', !reduceMotion && 'flip-letter-enter')}
							style:--delay="{wordIndex * 300 + letterIndex * 50}ms"
						>
							{letter}
						</span>
					{/each}
					{#if wordIndex < currentWord.split(' ').length - 1}
						<span class="inline-block">&nbsp;</span>
					{/if}
				</span>
			{/each}
		</span>
	{/key}
</span>

<style>
	.flip-word-enter {
		animation: flip-container-in 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.flip-word-exit {
		animation: flip-container-out 380ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.flip-token-enter {
		animation: flip-blur-in 300ms ease both;
		animation-delay: var(--delay, 0ms);
	}

	.flip-letter-enter {
		animation: flip-blur-in 200ms ease both;
		animation-delay: var(--delay, 0ms);
	}

	@keyframes flip-container-in {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes flip-container-out {
		from {
			opacity: 1;
			transform: translate3d(0, 0, 0) scale(1);
			filter: blur(0px);
		}
		to {
			opacity: 0;
			transform: translate3d(40px, -40px, 0) scale(2);
			filter: blur(8px);
		}
	}

	@keyframes flip-blur-in {
		from {
			opacity: 0;
			transform: translateY(10px);
			filter: blur(8px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
			filter: blur(0px);
		}
	}
</style>
