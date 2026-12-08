<script lang="ts">
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { theme } from '$lib/theme.svelte';

	const navLinks = [
		{ href: '#about', label: 'About', id: 'about' },
		{ href: '#skills', label: 'Skills', id: 'skills' },
		{ href: '#experience', label: 'Experience', id: 'experience' },
		{ href: '#projects', label: 'Projects', id: 'projects' }
	];

	let activeSection = $state('');
	let menuOpen = $state(false);
	let scrolled = $state(false);

	function closeMenu() {
		menuOpen = false;
		document.body.style.overflow = '';
	}

	function toggleMenu() {
		menuOpen = !menuOpen;
		document.body.style.overflow = menuOpen ? 'hidden' : '';
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && menuOpen) closeMenu();
	}

	onMount(() => {
		const handleScroll = () => {
			scrolled = window.scrollY > 8;
		};
		handleScroll();

		const sectionObserver = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) activeSection = entry.target.id;
				}
			},
			{ rootMargin: '-25% 0px -60% 0px' }
		);

		for (const link of navLinks) {
			const section = document.getElementById(link.id);
			if (section) sectionObserver.observe(section);
		}

		const desktopQuery = window.matchMedia('(min-width: 768px)');
		const handleViewportChange = (event: MediaQueryListEvent) => {
			if (event.matches && menuOpen) closeMenu();
		};

		window.addEventListener('scroll', handleScroll, { passive: true });
		desktopQuery.addEventListener('change', handleViewportChange);

		return () => {
			window.removeEventListener('scroll', handleScroll);
			desktopQuery.removeEventListener('change', handleViewportChange);
			sectionObserver.disconnect();
			document.body.style.overflow = '';
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<header
	class="sticky top-0 z-50 w-full border-b transition-colors duration-150 {scrolled || menuOpen
		? 'border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md'
		: 'border-transparent bg-[var(--bg)]/80 backdrop-blur-sm'}"
>
	<nav
		class="section-shell flex h-16 items-center justify-between gap-4"
		aria-label="Primary navigation"
	>
		<a
			href="#home"
			class="text-sm font-semibold tracking-tight text-[var(--fg)] transition-opacity hover:opacity-75"
			onclick={closeMenu}
		>
			Taufeeq Ali
		</a>

		<div class="hidden items-center gap-1 md:flex">
			{#each navLinks as link}
				<a
					href={link.href}
					class="rounded-md px-3 py-1.5 text-sm transition-colors duration-150 {activeSection === link.id
						? 'bg-[var(--bg-hover)] font-medium text-[var(--fg)]'
						: 'text-[var(--fg-secondary)] hover:text-[var(--fg)]'}"
					aria-current={activeSection === link.id ? 'location' : undefined}
				>
					{link.label}
				</a>
			{/each}
		</div>

		<div class="flex items-center gap-2">
			<button
				type="button"
				onclick={() => theme.toggle()}
				class="inline-flex size-11 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-secondary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg)] sm:size-9"
				aria-label={theme.current === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
				title={theme.current === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
			>
				{#if theme.current === 'dark'}
					<svg class="size-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
						<circle cx="12" cy="12" r="4" />
						<path stroke-linecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
					</svg>
				{:else}
					<svg class="size-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
						<path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
					</svg>
				{/if}
			</button>

			<a
				href="mailto:taufeeq2608@gmail.com"
				class="primary-button hidden h-9 px-3.5 py-0 text-xs sm:inline-flex"
			>
				Contact
			</a>

			<button
				type="button"
				class="inline-flex size-11 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] transition-colors hover:bg-[var(--bg-hover)] md:hidden"
				aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
				aria-expanded={menuOpen}
				aria-controls="mobile-navigation"
				onclick={toggleMenu}
			>
				{#if menuOpen}
					<svg class="size-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
						<path stroke-linecap="round" stroke-linejoin="round" d="M6 6l12 12M18 6L6 18" />
					</svg>
				{:else}
					<svg class="size-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
						<path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M4 12h16M4 17h16" />
					</svg>
				{/if}
			</button>
		</div>
	</nav>
</header>

{#if menuOpen}
	<div
		class="fixed inset-0 top-16 z-40 overflow-y-auto overscroll-contain border-t border-[var(--border)] bg-[var(--bg)] md:hidden"
		id="mobile-navigation"
		role="dialog"
		aria-modal="true"
		aria-label="Navigation menu"
		transition:fade={{ duration: 150 }}
	>
		<div class="section-shell flex min-h-full flex-col py-6 pb-[max(2rem,env(safe-area-inset-bottom))]">
			<div class="flex flex-col divide-y divide-[var(--border)]">
				{#each navLinks as link}
					<a
						href={link.href}
						class="flex min-h-14 items-center justify-between py-3 text-lg font-medium transition-colors {activeSection === link.id
							? 'text-[var(--fg)]'
							: 'text-[var(--fg-secondary)] hover:text-[var(--fg)]'}"
						onclick={closeMenu}
					>
						<span>{link.label}</span>
						{#if activeSection === link.id}
							<span class="size-1.5 rounded-full bg-[var(--fg)]" aria-hidden="true"></span>
						{/if}
					</a>
				{/each}
			</div>

			<div class="mt-auto flex flex-col gap-3 pt-8">
				<a
					href="mailto:taufeeq2608@gmail.com"
					class="primary-button min-h-12 w-full"
					onclick={closeMenu}
				>
					Contact
				</a>
				<a
					href="/Software Development Resume 2026.pdf"
					target="_blank"
					rel="noreferrer"
					class="secondary-button min-h-12 w-full"
					onclick={closeMenu}
				>
					Resume
				</a>
			</div>
		</div>
	</div>
{/if}
