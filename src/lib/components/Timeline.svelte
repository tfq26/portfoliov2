<script lang="ts">
	import type { Snippet } from 'svelte';
	import { EncryptedText } from '$lib/components/ui/encrypted-text';

	type TimelineItem = {
		id: string;
		label: string;
		location?: string;
	};

	let {
		items = [],
		title = '',
		description = '',
		renderItem
	}: {
		items: TimelineItem[];
		title?: string;
		description?: string;
		renderItem?: Snippet<[any]>;
	} = $props();
</script>

<div class="section-shell">
	<div class="reveal max-w-2xl">
		<p class="section-label mb-3 sm:mb-4">Work history</p>
		<h2 class="text-2xl font-semibold tracking-[-0.03em] text-[var(--fg)] sm:text-4xl">
			<EncryptedText
				text={title}
				encryptedClassName="text-neutral-500"
				revealedClassName="dark:text-white text-black"
				revealDelayMs={50}
			/>
		</h2>
		{#if description}
			<p class="mt-3 text-[15px] leading-relaxed text-[var(--fg-secondary)] sm:mt-4 sm:text-base">
				{description}
			</p>
		{/if}
	</div>

	<ol class="mt-8 space-y-7 sm:mt-12 md:space-y-10">
		{#each items as item, index}
			<li class="grid gap-2.5 md:grid-cols-[200px_1fr] md:gap-10">
				<div class="reveal md:pt-6" style="--reveal-delay: {index * 70}ms">
					<div class="flex items-center justify-between gap-2 md:sticky md:top-24 md:block">
						<p class="font-mono text-xs font-medium text-[var(--fg)]">
							{item.label}
						</p>
						{#if item.location}
							<p class="font-mono text-xs text-[var(--fg-muted)] md:mt-1">
								{item.location}
							</p>
						{/if}
					</div>
				</div>

				<div class="reveal min-w-0" style="--reveal-delay: {index * 70 + 50}ms">
					{#if renderItem}
						{@render renderItem(item)}
					{/if}
				</div>
			</li>
		{/each}
	</ol>
</div>
