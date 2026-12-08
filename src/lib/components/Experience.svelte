<script lang="ts">
	import Timeline from './Timeline.svelte';
	import { EncryptedText } from '$lib/components/ui/encrypted-text';
	import experience from '$lib/content/experience.json';
</script>

{#snippet renderItem(item: (typeof experience)[number])}
	<article class="reveal border-t border-[var(--border)] pt-6 md:pt-7">
		<div class="flex flex-col gap-1">
			<p class="font-mono text-xs text-[var(--fg-muted)]">
				{item.company} · {item.location}
			</p>
			<h3 class="text-lg font-semibold tracking-[-0.02em] text-[var(--fg)] sm:text-2xl">
				<EncryptedText
					text={item.role}
					encryptedClassName="text-neutral-500"
					revealedClassName="dark:text-white text-black"
					revealDelayMs={40}
				/>
			</h3>
		</div>

		<p class="mt-3.5 text-[15px] leading-relaxed text-[var(--fg-secondary)] sm:mt-4 sm:text-base">
			{item.description}
		</p>

		{#if item.highlights?.length}
			<ul class="mt-4 space-y-2.5">
				{#each item.highlights as highlight}
					<li class="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--fg-secondary)]">
						<span class="mt-2 size-1 shrink-0 rounded-full bg-[var(--fg-muted)]" aria-hidden="true"></span>
						<span>{highlight}</span>
					</li>
				{/each}
			</ul>
		{/if}

		{#if item.technologies?.length}
			<p class="mt-5 font-mono text-xs text-[var(--fg-muted)]">
				{item.technologies.join(' · ')}
			</p>
		{/if}
	</article>
{/snippet}

<section id="experience" class="w-full border-t border-[var(--border)] py-14 sm:py-28">
	<Timeline
		title="Experience"
		description="From supporting critical banking infrastructure to architecting modern features for enterprise platforms."
		items={experience}
		{renderItem}
	/>
</section>
