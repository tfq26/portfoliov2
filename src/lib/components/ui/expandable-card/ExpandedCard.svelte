<script lang="ts">
	import { untrack } from 'svelte';
	import { fade, type TransitionConfig } from 'svelte/transition';
	import { crossfade } from 'svelte/transition';
	import CloseIcon from './CloseIcon.svelte';
	import { cn } from '$lib/utils';
	import { useOutsideClick } from './useOutsideClick';
	import type { ExpandableCard } from './types';

	type CrossfadeFn = ReturnType<typeof crossfade>[number];

	let {
		card,
		uid,
		reduceMotion,
		onclose,
		send,
		receive
	}: {
		card: ExpandableCard;
		uid: string;
		reduceMotion: boolean;
		onclose: () => void;
		send: CrossfadeFn;
		receive: CrossfadeFn;
	} = $props();

	// Keep the card that opened this dialog stable while the outro transition runs.
	const activeCard = untrack(() => card);
	const cardKey = (title: string) => `${uid}-${title}`;
	const hold = (_node: Element): TransitionConfig => ({
		duration: reduceMotion ? 0 : 450
	});
</script>

<div class="fixed inset-0 z-50 grid place-items-center p-4 sm:p-6" out:hold>
	<div
		class="relative flex max-h-[88svh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)] shadow-2xl"
		role="dialog"
		aria-modal="true"
		aria-labelledby={`${uid}-title`}
		use:useOutsideClick={onclose}
		in:receive|local={{ key: cardKey(activeCard.title) }}
		out:send|local={{ key: cardKey(activeCard.title) }}
	>
		<div class="flex items-start justify-between gap-4 border-b border-[var(--border)] p-5 sm:p-6">
			<div class="flex items-start gap-3.5">
				<div class="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-2">
					<img
						width="48"
						height="48"
						src={activeCard.src}
						alt={activeCard.title}
						class={cn('h-full w-full object-contain', activeCard.src.includes('openai') && 'dark:invert')}
					/>
				</div>
				<div>
					{#if activeCard.badge}
						<p class="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
							{activeCard.badge}
						</p>
					{/if}
					<h3 id={`${uid}-title`} class="text-lg font-semibold tracking-tight text-[var(--fg)] sm:text-xl">
						{activeCard.title}
					</h3>
					<p class="mt-0.5 text-sm text-[var(--fg-secondary)]">
						{activeCard.description}
					</p>
				</div>
			</div>

			<button
				type="button"
				aria-label="Close"
				class="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-black transition-colors hover:bg-[var(--bg-hover)] dark:text-white"
				in:fade={{ duration: reduceMotion ? 0 : 150 }}
				out:fade={{ duration: reduceMotion ? 0 : 50 }}
				onclick={onclose}
			>
				<CloseIcon {reduceMotion} />
			</button>
		</div>

		<div
			class="overflow-y-auto overscroll-contain p-5 sm:p-6"
			in:fade={{
				delay: reduceMotion ? 0 : 120,
				duration: reduceMotion ? 0 : 200
			}}
		>
			<div class="space-y-3 text-sm leading-relaxed text-[var(--fg-secondary)]">
				{@html activeCard.content}
			</div>

			{#if activeCard.tags?.length}
				<div class="mt-5 border-t border-[var(--border)] pt-4">
					<ul class="grid grid-cols-2 gap-x-6 gap-y-2">
						{#each activeCard.tags as tag, idx}
							<li class="flex items-center gap-2.5 border-b border-[var(--border)]/60 pb-2 text-sm text-[var(--fg)]">
								<span class="font-mono text-[11px] text-[var(--fg-muted)]">
									{String(idx + 1).padStart(2, '0')}
								</span>
								<span>{tag}</span>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		</div>

		{#if activeCard.ctaLink && activeCard.ctaText}
			<div class="flex justify-end border-t border-[var(--border)] px-5 py-3.5 sm:px-6">
				<a
					href={activeCard.ctaLink}
					target={activeCard.ctaLink.startsWith('http') ? '_blank' : undefined}
					rel={activeCard.ctaLink.startsWith('http') ? 'noreferrer' : undefined}
					class="primary-button h-9 px-4 py-0 text-xs"
				>
					{activeCard.ctaText}
				</a>
			</div>
		{/if}
	</div>
</div>
