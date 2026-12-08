<script lang="ts">
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { EncryptedText } from '$lib/components/ui/encrypted-text';

	type Project = {
		id: string;
		title: string;
		category: string;
		status: string;
		description: string;
		detail: string;
		image: string;
		tags: string[];
		highlights: string[];
		link: string;
		demo?: string;
		screenshots?: string[];
	};

	const projects: Project[] = [
		{
			id: 'pegasus',
			title: 'Pegasus Intelligence',
			category: 'Data Workspace · AI',
			status: 'Beta',
			description:
				'A data workspace that merges database management with natural-language querying and AI-assisted dashboards.',
			detail:
				'Pegasus transforms raw data into a dynamic visual workspace. Ask questions in plain English, generate SQL and tables on the fly, build shareable dashboards, and bring your own model inside a spreadsheet-inspired interface.',
			image:
				'https://images.unsplash.com/photo-1756965812897-3f4c2a6c242c?auto=format&fit=crop&w=1600&q=85',
			tags: ['Vue.js', 'PostgreSQL', 'AI Querying', 'Vercel'],
			highlights: [
				'Natural-language querying that returns SQL, tables, and visualizations.',
				'Real-time collaborative dashboards with a spreadsheet-familiar workflow.',
				'Bring-your-own-model architecture for flexible AI infrastructure.'
			],
			link: 'https://github.com/tfq26/pegasus',
			demo: 'https://pegasus-ui-chi.vercel.app',
			screenshots: ['/images/pegasus1.webp', '/images/pegasus2.webp', '/images/pegasus3.webp']
		},
		{
			id: 'libra',
			title: 'Libra Assistant',
			category: 'Azure AI · Q&A',
			status: 'Live',
			description:
				'A technical troubleshooting and Q&A engine built on Azure AI for grounded, context-aware guidance in distributed systems.',
			detail:
				'Libra pairs a focused Vue.js interface with Azure AI Foundry and cloud storage to process technical questions and return precise, grounded answers.',
			image:
				'https://images.unsplash.com/photo-1755441172753-ac9b90dcd930?auto=format&fit=crop&w=1400&q=85',
			tags: ['Vue.js', 'Azure AI Foundry', 'Cosmos DB', 'Firebase'],
			highlights: [
				'Azure AI grounding for precise troubleshooting responses.',
				'Secure query processing with Firebase authentication and Cosmos DB.',
				'Clean, distraction-free interface for complex technical questions.'
			],
			link: 'https://github.com/tfq26/libra',
			demo: 'https://libra-swart.vercel.app/',
			screenshots: ['/images/libra1.webp', '/images/libra2.webp', '/images/libra3.webp']
		},
		{
			id: 'toros',
			title: 'Toros',
			category: 'Full Stack · Events',
			status: 'In Development',
			description:
				'A pickleball tournament platform for organizing live events, managing brackets, and keeping players in sync.',
			detail:
				'Toros combines live event management, bracket updates, and a full-stack architecture built with React, Node.js, Express, and MongoDB.',
			image:
				'https://images.unsplash.com/photo-1778180883807-19962eda4d99?auto=format&fit=crop&w=1400&q=85',
			tags: ['React', 'Node.js', 'MongoDB', 'Express'],
			highlights: [
				'Live tournament organization with a responsive event workflow.',
				'Full-stack React and Node.js architecture backed by MongoDB.',
				'Built for real-time clarity during active match play.'
			],
			link: 'https://github.com/tfq26/toros',
			screenshots: ['/images/Toros.webp']
		},
		{
			id: 'janus',
			title: 'Janus Vault',
			category: 'Security · Infrastructure',
			status: 'Case Study',
			description:
				'A credential management system and infrastructure vault designed for handling sensitive enterprise secrets.',
			detail:
				'Janus Vault focuses on clear access controls, credential lifecycle workflows, and infrastructure-friendly automation for secret rotation.',
			image:
				'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=85',
			tags: ['Security', 'Secrets', 'Infrastructure'],
			highlights: [
				'Credential lifecycle design with clear access boundaries.',
				'Infrastructure-friendly workflows for secret rotation and access.',
				'Security model tailored for practical day-to-day engineering.'
			],
			link: 'https://github.com/tfq26'
		},
		{
			id: 'tempo',
			title: 'Tempo Browser',
			category: 'Rust · Systems',
			status: 'Case Study',
			description:
				'A minimalist, performance-focused browser built with Rust and Lit featuring deterministic startup and resource visibility.',
			detail:
				'Tempo explores browser restraint: a lean interaction shell, deterministic startup path, and transparent visibility into session resource consumption.',
			image:
				'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=85',
			tags: ['Rust', 'Lit', 'Performance', 'Systems'],
			highlights: [
				'Deterministic startup path engineered for consistency.',
				'Minimal interaction shell that keeps page content in focus.',
				'Runtime resource awareness for everyday browsing.'
			],
			link: 'https://github.com/tfq26'
		}
	];

	let trackRef = $state<HTMLDivElement | null>(null);
	let activeIndex = $state(0);
	let canScrollPrev = $state(false);
	let canScrollNext = $state(true);

	let selectedProject = $state<Project | null>(null);
	let activeScreenshot = $state(0);

	function updateScrollState() {
		if (!trackRef) return;
		const { scrollLeft, scrollWidth, clientWidth } = trackRef;
		canScrollPrev = scrollLeft > 8;
		canScrollNext = scrollLeft + clientWidth < scrollWidth - 8;

		const cards = trackRef.querySelectorAll<HTMLElement>('[data-carousel-card]');
		if (!cards.length) return;

		let closestIndex = 0;
		let minDistance = Infinity;
		const trackLeft = trackRef.getBoundingClientRect().left;

		cards.forEach((card, index) => {
			const distance = Math.abs(card.getBoundingClientRect().left - trackLeft);
			if (distance < minDistance) {
				minDistance = distance;
				closestIndex = index;
			}
		});

		activeIndex = closestIndex;
	}

	function scrollToIndex(index: number) {
		if (!trackRef) return;
		const clamped = Math.max(0, Math.min(projects.length - 1, index));
		const cards = trackRef.querySelectorAll<HTMLElement>('[data-carousel-card]');
		const target = cards[clamped];
		if (!target) return;

		const offsetLeft = target.offsetLeft - trackRef.offsetLeft;
		trackRef.scrollTo({
			left: offsetLeft,
			behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
		});
		activeIndex = clamped;
	}

	function prevSlide() {
		scrollToIndex(activeIndex - 1);
	}

	function nextSlide() {
		scrollToIndex(activeIndex + 1);
	}

	function openProject(project: Project) {
		selectedProject = project;
		activeScreenshot = 0;
	}

	function closeProject() {
		selectedProject = null;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && selectedProject) {
			closeProject();
		}
	}

	onMount(() => {
		updateScrollState();
		window.addEventListener('resize', updateScrollState);
		return () => window.removeEventListener('resize', updateScrollState);
	});

	$effect(() => {
		if (!selectedProject) return;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = previousOverflow;
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<section id="projects" class="w-full border-t border-[var(--border)] py-14 sm:py-28">
	<div class="section-shell">
		<div class="reveal flex flex-col justify-between gap-5 sm:flex-row sm:items-end sm:gap-6">
			<div class="max-w-xl">
				<p class="section-label mb-3 sm:mb-4">Projects</p>
				<h2 class="text-2xl font-semibold tracking-[-0.03em] text-[var(--fg)] sm:text-4xl">
					<EncryptedText
						text="Selected work"
						encryptedClassName="text-neutral-500"
						revealedClassName="dark:text-white text-black"
						revealDelayMs={50}
					/>
				</h2>
				<p class="mt-3 text-[15px] leading-relaxed text-[var(--fg-secondary)] sm:mt-4 sm:text-base">
					Applications, tools, and systems built across web, cloud, and AI. Swipe the cards or
					open any project for architecture notes and screenshots.
				</p>
			</div>

			<div class="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-start sm:self-end">
				<span class="font-mono text-xs tabular-nums text-[var(--fg-muted)]">
					{String(activeIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
				</span>
				<div class="flex items-center gap-2 sm:gap-1.5">
					<button
						type="button"
						onclick={prevSlide}
						disabled={!canScrollPrev}
						class="inline-flex size-11 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] disabled:cursor-not-allowed disabled:opacity-35 sm:size-10"
						aria-label="Previous project"
					>
						<svg class="size-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
							<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
						</svg>
					</button>
					<button
						type="button"
						onclick={nextSlide}
						disabled={!canScrollNext}
						class="inline-flex size-11 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] disabled:cursor-not-allowed disabled:opacity-35 sm:size-10"
						aria-label="Next project"
					>
						<svg class="size-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
							<path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
						</svg>
					</button>
				</div>
			</div>
		</div>
	</div>

	<div class="section-shell mt-8 sm:mt-12">
		<div
			bind:this={trackRef}
			onscroll={updateScrollState}
			class="carousel-track -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 sm:mx-0 sm:gap-6 sm:px-0 sm:pb-4"
			role="region"
			aria-roledescription="carousel"
			aria-label="Selected projects"
		>
			{#each projects as project, index}
				<article
					data-carousel-card
					class="reveal surface-card group flex w-[84vw] max-w-[700px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl sm:w-[580px] lg:w-[680px]"
					style="--reveal-delay: {index * 60}ms"
				>
					<button
						type="button"
						onclick={() => openProject(project)}
						class="relative block w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg-subtle)] text-left"
						aria-label={`View details for ${project.title}`}
					>
						<div class="aspect-[16/10] w-full overflow-hidden">
							<img
								src={project.image}
								alt={project.title}
								class="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
								loading={index === 0 ? 'eager' : 'lazy'}
							/>
						</div>
					</button>

					<div class="flex flex-1 flex-col p-5 sm:p-7">
						<h3 class="text-xl font-semibold tracking-[-0.025em] text-[var(--fg)] sm:text-2xl">
							<button
								type="button"
								onclick={() => openProject(project)}
								class="text-left hover:underline"
							>
								<EncryptedText
									text={project.title}
									encryptedClassName="text-neutral-500"
									revealedClassName="dark:text-white text-black"
									revealDelayMs={40}
								/>
							</button>
						</h3>

						<p class="mt-2 text-sm leading-relaxed text-[var(--fg-secondary)] sm:text-base">
							{project.description}
						</p>

						<div class="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5 sm:gap-4 sm:pt-6">
							<button
								type="button"
								onclick={() => openProject(project)}
								class="primary-button min-h-11 px-4 py-0 text-xs sm:h-9 sm:min-h-0"
							>
								View details
								<svg class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
									<path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
								</svg>
							</button>

							<div class="flex items-center gap-4 text-xs font-medium text-[var(--fg-secondary)]">
								<a
									href={project.link}
									target="_blank"
									rel="noreferrer"
									class="inline-flex min-h-11 items-center transition-colors hover:text-[var(--fg)] sm:min-h-0"
								>
									GitHub
								</a>
								{#if project.demo}
									<a
										href={project.demo}
										target="_blank"
										rel="noreferrer"
										class="inline-flex min-h-11 items-center gap-1 text-[var(--fg)] transition-opacity hover:opacity-70 sm:min-h-0"
									>
										Live demo
										<svg class="size-3" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
											<path stroke-linecap="round" stroke-linejoin="round" d="M7 17 17 7M7 7h10v10" />
										</svg>
									</a>
								{/if}
							</div>
						</div>
					</div>
				</article>
			{/each}
		</div>

		<div
			class="reveal mt-3 flex items-center gap-1 sm:mt-5 sm:gap-2"
			style="--reveal-delay: 140ms"
			role="tablist"
			aria-label="Choose project slide"
		>
			{#each projects as project, index}
				<button
					type="button"
					role="tab"
					aria-selected={activeIndex === index}
					aria-label={`Show ${project.title}`}
					onclick={() => scrollToIndex(index)}
					class="flex items-center py-3 sm:py-1"
				>
					<span
						class="block h-1.5 rounded-full transition-all duration-200 {activeIndex === index
							? 'w-8 bg-[var(--fg)]'
							: 'w-2 bg-[var(--border-strong)] hover:bg-[var(--fg-muted)]'}"
					></span>
				</button>
			{/each}
		</div>
	</div>
</section>

{#if selectedProject}
	{@const images = selectedProject.screenshots?.length
		? selectedProject.screenshots
		: [selectedProject.image]}
	<div
		class="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6"
		transition:fade={{ duration: 150 }}
	>
		<button
			type="button"
			class="fixed inset-0 bg-black/60 backdrop-blur-xs"
			aria-label="Close project details"
			onclick={closeProject}
		></button>

		<div
			role="dialog"
			aria-modal="true"
			aria-labelledby="project-modal-title"
			class="relative z-10 flex max-h-[92svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-b-0 border-[var(--border)] bg-[var(--bg)] shadow-2xl sm:max-h-[90svh] sm:rounded-xl sm:border-b"
		>
			<div class="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
				<span class="h-1 w-10 rounded-full bg-[var(--border-strong)]"></span>
			</div>

			<div class="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5 sm:px-6 sm:py-4">
				<div class="min-w-0 pr-3">
					<p class="truncate font-mono text-xs text-[var(--fg-muted)]">
						{selectedProject.category} · {selectedProject.status}
					</p>
					<h3 id="project-modal-title" class="mt-0.5 text-lg font-semibold text-[var(--fg)]">
						{selectedProject.title}
					</h3>
				</div>
				<button
					type="button"
					onclick={closeProject}
					class="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-[var(--border)] text-[var(--fg-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--fg)] sm:size-8"
					aria-label="Close modal"
				>
					<svg class="size-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
						<path stroke-linecap="round" stroke-linejoin="round" d="M6 6l12 12M18 6L6 18" />
					</svg>
				</button>
			</div>

			<div class="overflow-y-auto overscroll-contain p-5 sm:p-6">
				<div class="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)]">
					<img
						src={images[activeScreenshot]}
						alt={`${selectedProject.title} screenshot ${activeScreenshot + 1}`}
						class="aspect-[16/10] w-full object-cover object-top"
					/>
				</div>

				{#if images.length > 1}
					<div class="mt-3 flex gap-2 overflow-x-auto pb-1">
						{#each images as img, i}
							<button
								type="button"
								onclick={() => (activeScreenshot = i)}
								class="shrink-0 overflow-hidden rounded-md border transition-colors {activeScreenshot === i
									? 'border-[var(--fg)]'
									: 'border-[var(--border)] opacity-60 hover:opacity-100'}"
								aria-label={`View screenshot ${i + 1}`}
							>
								<img src={img} alt="" class="h-12 w-20 object-cover object-top" />
							</button>
						{/each}
					</div>
				{/if}

				<p class="mt-5 text-[15px] leading-relaxed text-[var(--fg-secondary)] sm:mt-6 sm:text-base">
					{selectedProject.detail}
				</p>

				<div class="mt-5 sm:mt-6">
					<p class="section-label mb-3">Highlights</p>
					<ul class="space-y-2">
						{#each selectedProject.highlights as highlight}
							<li class="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--fg-secondary)]">
								<span class="mt-2 size-1 shrink-0 rounded-full bg-[var(--fg-muted)]" aria-hidden="true"></span>
								<span>{highlight}</span>
							</li>
						{/each}
					</ul>
				</div>

				<div class="mt-5 flex flex-wrap gap-1.5 sm:mt-6">
					{#each selectedProject.tags as tag}
						<span class="tech-chip">{tag}</span>
					{/each}
				</div>
			</div>

			<div class="flex items-center justify-end gap-2.5 border-t border-[var(--border)] px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
				<a
					href={selectedProject.link}
					target="_blank"
					rel="noreferrer"
					class="secondary-button min-h-11 flex-1 text-xs sm:min-h-0 sm:flex-none"
				>
					Source code
				</a>
				{#if selectedProject.demo}
					<a
						href={selectedProject.demo}
						target="_blank"
						rel="noreferrer"
						class="primary-button min-h-11 flex-1 text-xs sm:min-h-0 sm:flex-none"
					>
						Visit live site
						<svg class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
							<path stroke-linecap="round" stroke-linejoin="round" d="M7 17 17 7M7 7h10v10" />
						</svg>
					</a>
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.carousel-track {
		scrollbar-width: none;
		-ms-overflow-style: none;
	}

	.carousel-track::-webkit-scrollbar {
		display: none;
	}
</style>
