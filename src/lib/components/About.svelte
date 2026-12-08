<script lang="ts">
	import { EncryptedText } from '$lib/components/ui/encrypted-text';

	const interests = [
		{
			title: 'Cooking',
			detail:
				'Discipline, patience, and attention to detail — habits that carry directly into how I build software.'
		},
		{
			title: 'Pickleball',
			detail:
				'Competitive focus away from the screen, reinforcing that steady improvement comes from deliberate practice.'
		},
		{
			title: 'Video games',
			detail:
				'Well-designed worlds shaped how I think about systems, feedback loops, and interaction design.'
		}
	];
</script>

<section id="about" class="w-full border-t border-[var(--border)] py-14 sm:py-28">
	<div class="section-shell">
		<div class="w-full">
			<div class="reveal max-w-3xl">
				<p class="section-label mb-3 sm:mb-4">About</p>
				<h2 class="text-2xl font-semibold tracking-[-0.03em] text-[var(--fg)] sm:text-4xl">
					<EncryptedText
						text="Engineering systems that hold up at scale."
						encryptedClassName="text-neutral-500"
						revealedClassName="dark:text-white text-black"
						revealDelayMs={35}
					/>
				</h2>
			</div>
			<div
				class="reveal mt-5 max-w-3xl space-y-4 text-[15px] leading-relaxed text-[var(--fg-secondary)] sm:mt-6 sm:text-base"
				style="--reveal-delay: 60ms"
			>
				<p>
					I'm a Computer Science student at the University of Texas at Dallas, graduating in December
					2026, and a Software Development Engineer at ARGO Data. I live in Richardson, Texas and
					build cloud infrastructure, AI agent systems, and full-stack applications.
				</p>
				<p>
					My recent projects include Lyra and Gram, a multi-provider AI gateway and local-first coding
					workspace, and Olympus, an AI-driven cloud provisioning tool that turns requests into
					repeatable Terraform workflows.
				</p>
			</div>

			<div
				class="reveal mt-8 flex items-center justify-between gap-4 border-t border-[var(--border)] pt-6"
				style="--reveal-delay: 120ms"
			>
				<div>
					<p class="font-mono text-xs text-[var(--fg-muted)]">Education</p>
					<p class="mt-1 text-sm font-medium text-[var(--fg)]">B.S. Computer Science · UT Dallas · Expected Dec 2026</p>
				</div>
				<img
					src="https://upload.wikimedia.org/wikipedia/commons/7/7c/UT_Dallas_2_Color_Emblem_-_SVG_Brand_Identity_File.svg"
					alt="University of Texas at Dallas emblem"
					width="44"
					height="44"
					class="size-10 shrink-0 object-contain sm:size-11"
					loading="lazy"
				/>
			</div>

			<div
				class="reveal mt-8 border-t border-[var(--border)] pt-6"
				style="--reveal-delay: 160ms"
			>
				<p class="section-label mb-4">Outside of work</p>
				<dl class="divide-y divide-[var(--border)]">
					{#each interests as interest, index}
						<div
							class="reveal grid gap-1 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-[120px_1fr] sm:gap-4"
							style="--reveal-delay: {200 + index * 50}ms"
						>
							<dt class="text-sm font-medium text-[var(--fg)]">{interest.title}</dt>
							<dd class="text-sm leading-relaxed text-[var(--fg-secondary)]">{interest.detail}</dd>
						</div>
					{/each}
				</dl>
			</div>
		</div>
	</div>
</section>
