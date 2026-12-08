<script lang="ts">
	import { onMount } from 'svelte';
	import { cn } from '$lib/utils';

	export type CardStackItem = {
		id: string | number;
		name?: string;
		designation?: string;
		src?: string;
		srcset?: string;
		alt?: string;
		content?: string;
	};

	let {
		items,
		offset = 10,
		scaleFactor = 0.06,
		borderless = false,
		className
	}: {
		items: CardStackItem[];
		offset?: number;
		scaleFactor?: number;
		borderless?: boolean;
		className?: string;
	} = $props();

	let cards = $state<CardStackItem[]>([]);
	let reduceMotion = $state(false);

	$effect(() => {
		cards = [...items];
	});

	onMount(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		reduceMotion = media.matches;
		const onChange = (event: MediaQueryListEvent) => {
			reduceMotion = event.matches;
		};
		media.addEventListener('change', onChange);
		return () => media.removeEventListener('change', onChange);
	});

	function nextCard() {
		if (cards.length <= 1) return;
		cards = [...cards.slice(1), cards[0]];
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			nextCard();
		}
	}
</script>

<div class={cn('relative h-80 w-64 select-none sm:h-96 sm:w-80', className)}>
	<button
		type="button"
		onclick={nextCard}
		onkeydown={handleKeydown}
		class="relative block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4"
		aria-label="Cycle to next card in stack"
	>
		{#each cards as card, index (card.id)}
			<div
				class={cn(
					'absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-xl shadow-black/[0.1] dark:bg-black dark:shadow-white/[0.05]',
					!borderless && 'border border-neutral-200 dark:border-white/[0.1]'
				)}
				style:transform-origin="top center"
				style:top="{index * -offset}px"
				style:transform="scale({1 - index * scaleFactor})"
				style:z-index={cards.length - index}
				style:opacity={index > 3 ? 0 : 1}
				style:transition={reduceMotion
					? 'none'
					: 'top 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease'}
			>
				{#if card.src}
					<div class="relative h-full w-full overflow-hidden">
						<img
							src={card.src}
							srcset={card.srcset}
							sizes="(min-width: 1024px) 380px, (min-width: 640px) 350px, 290px"
							alt={card.alt ?? card.name ?? ''}
							class="h-full w-full object-cover"
							loading={index === 0 ? 'eager' : 'lazy'}
							decoding="async"
						/>
						{#if card.name || card.designation}
							<div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-4 pt-10 text-white">
								{#if card.name}
									<p class="text-sm font-medium">{card.name}</p>
								{/if}
								{#if card.designation}
									<p class="font-mono text-[11px] text-white/75">{card.designation}</p>
								{/if}
							</div>
						{/if}
					</div>
				{:else}
					<div class="flex h-full flex-col justify-between p-4">
						{#if card.content}
							<div class="font-normal text-neutral-700 dark:text-neutral-200">
								{card.content}
							</div>
						{/if}
						<div>
							{#if card.name}
								<p class="font-medium text-neutral-500 dark:text-white">
									{card.name}
								</p>
							{/if}
							{#if card.designation}
								<p class="font-normal text-neutral-400 dark:text-neutral-200">
									{card.designation}
								</p>
							{/if}
						</div>
					</div>
				{/if}
			</div>
		{/each}
	</button>
</div>
