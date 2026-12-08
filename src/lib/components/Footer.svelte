<script lang="ts">
	import { EncryptedText } from '$lib/components/ui/encrypted-text';

	const contactLinks = [
		{ label: 'Email', href: 'mailto:taufeeq2608@gmail.com' },
		{ label: 'GitHub', href: 'https://github.com/tfq26' },
		{ label: 'LinkedIn', href: 'https://linkedin.com/in/taufeeq-ali' },
		{ label: 'Resume', href: '/Software Development Resume 2026.pdf' }
	];

	const year = new Date().getFullYear();
</script>

<footer class="w-full border-t border-[var(--border)] bg-[var(--bg)] pb-[env(safe-area-inset-bottom)]">
	<div class="section-shell py-12 sm:py-20">
		<div class="reveal flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end sm:gap-8">
			<div class="max-w-xl">
				<p class="section-label mb-3">Contact</p>
				<h2 class="text-2xl font-semibold tracking-[-0.025em] text-[var(--fg)] sm:text-3xl">
					<EncryptedText
						text="Open to engineering roles and collaborations."
						encryptedClassName="text-neutral-500"
						revealedClassName="dark:text-white text-black"
						revealDelayMs={35}
					/>
				</h2>
				<p class="mt-3 text-[15px] leading-relaxed text-[var(--fg-secondary)] sm:text-base">
					If you're working on thoughtful software, infrastructure, or applied AI, feel free to
					reach out.
				</p>
			</div>

			<a href="mailto:taufeeq2608@gmail.com" class="primary-button min-h-11 w-full shrink-0 sm:min-h-0 sm:w-auto">
				Get in touch
				<svg class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
					<path stroke-linecap="round" stroke-linejoin="round" d="M7 17 17 7M7 7h10v10" />
				</svg>
			</a>
		</div>

		<div
			class="reveal mt-10 flex flex-col gap-4 border-t border-[var(--border)] pt-7 sm:mt-12 sm:flex-row sm:items-center sm:justify-between sm:pt-8"
			style="--reveal-delay: 90ms"
		>
			<p class="font-mono text-xs text-[var(--fg-muted)]">
				© {year} Taufeeq Ali · Richardson, TX
			</p>

			<nav class="flex flex-wrap gap-x-5 gap-y-1 sm:gap-x-6 sm:gap-y-2" aria-label="Footer navigation">
				{#each contactLinks as link}
					<a
						href={link.href}
						target={link.href.startsWith('http') ? '_blank' : undefined}
						rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
						class="inline-flex min-h-10 items-center text-xs font-medium text-[var(--fg-secondary)] transition-colors hover:text-[var(--fg)] sm:min-h-0"
					>
						{link.label}
					</a>
				{/each}
			</nav>
		</div>
	</div>
</footer>
