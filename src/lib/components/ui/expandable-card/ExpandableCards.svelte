<script lang="ts">
	import { onMount } from 'svelte';
	import { crossfade, fade } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';
	import { cn } from '$lib/utils';
	import ExpandedCard from './ExpandedCard.svelte';
	import type { ExpandableCard } from './types';

	let {
		cards,
		className
	}: {
		cards: ExpandableCard[];
		className?: string;
	} = $props();

	let active = $state<ExpandableCard | null>(null);
	let rowHeights = $state<Record<string, number>>({});
	let reduceMotion = $state(false);
	const uid = $props.id();

	const [send, receive] = crossfade({
		duration: () => (reduceMotion ? 0 : 450),
		easing: quintOut,
		fallback: (node) =>
			fade(node, {
				duration: reduceMotion ? 0 : 200,
				easing: quintOut
			})
	});

	const cardKey = (title: string) => `${uid}-${title}`;

	function openCard(card: ExpandableCard, event: Event) {
		const element = event.currentTarget as HTMLElement;
		rowHeights = { ...rowHeights, [card.title]: element.getBoundingClientRect().height };
		active = card;
	}

	function closeCard() {
		active = null;
	}

	function onKeyDown(event: KeyboardEvent) {
		if (active && event.key === 'Escape') closeCard();
	}

	onMount(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		reduceMotion = media.matches;
		const handleChange = (event: MediaQueryListEvent) => {
			reduceMotion = event.matches;
		};
		media.addEventListener('change', handleChange);
		return () => media.removeEventListener('change', handleChange);
	});

	$effect(() => {
		if (!active) return;

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		return () => {
			document.body.style.overflow = previousOverflow;
		};
	});
</script>

<svelte:window onkeydown={onKeyDown} />

{#if active}
	<div
		class="fixed inset-0 z-40 h-full w-full bg-black/55 backdrop-blur-xs"
		transition:fade={{ duration: reduceMotion ? 0 : 200 }}
	></div>
	<ExpandedCard card={active} {uid} {reduceMotion} onclose={closeCard} {send} {receive} />
{/if}

<div class={cn('grid w-full gap-3 sm:grid-cols-2 sm:gap-4', className)}>
	{#each cards as card (card.title)}
		{#if active?.title === card.title}
			<div style:height={`${rowHeights[card.title] ?? 120}px`} aria-hidden="true"></div>
		{:else}
			<div
				class="group flex cursor-pointer flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg)]/90 p-5 backdrop-blur-xs transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] focus-visible:outline-2 focus-visible:outline-[var(--fg)]"
				role="button"
				tabindex="0"
				aria-haspopup="dialog"
				onclick={(event) => openCard(card, event)}
				onkeydown={(event) => {
					if (event.key === 'Enter' || event.key === ' ') {
						event.preventDefault();
						openCard(card, event);
					}
				}}
				in:receive|local={{ key: cardKey(card.title) }}
				out:send|local={{ key: cardKey(card.title) }}
			>
				<div class="flex items-start justify-between gap-4">
					<div class="flex items-start gap-3.5">
						<div class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2">
							<img
								width="44"
								height="44"
								src={card.src}
								alt={card.title}
								class="h-full w-full object-contain"
							/>
						</div>
						<div class="min-w-0">
							<div class="flex items-center gap-2">
								<h3 class="font-semibold tracking-tight text-[var(--fg)]">
									{card.title}
								</h3>
								{#if card.badge}
									<span class="font-mono text-[11px] text-[var(--fg-muted)]">
										{card.badge}
									</span>
								{/if}
							</div>
							<p class="mt-0.5 text-sm text-[var(--fg-secondary)]">
								{card.description}
							</p>
						</div>
					</div>

					<span class="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-[var(--border)] text-[var(--fg-secondary)] transition-colors group-hover:border-[var(--border-strong)] group-hover:bg-[var(--bg)] group-hover:text-[var(--fg)]">
						<svg class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
							<path stroke-linecap="round" stroke-linejoin="round" d="M7 17 17 7M7 7h10v10" />
						</svg>
					</span>
				</div>

				{#if card.tags?.length}
					<div class="flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-3.5">
						{#each card.tags.slice(0, 5) as tag}
							<span class="tech-chip">{tag}</span>
						{/each}
						{#if card.tags.length > 5}
							<span class="tech-chip">+{card.tags.length - 5}</span>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	{/each}
</div>
