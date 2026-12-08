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
		link?: string;
		demo?: string;
		screenshots?: string[];
	};

	const projects: Project[] = [
		{
			id: 'lyra-gram',
			title: 'Lyra and Gram',
			category: 'AI Agents · Developer Tools',
			status: 'Completed · Nov 2026',
			description:
				'A local-first coding workspace paired with a cloud gateway and agent harness for reliable multi-provider AI coding workflows.',
			detail:
				'Gram is a local-first coding workspace built with TypeScript, React, and Tauri/Rust. Lyra is an authenticated TypeScript and Bun cloud gateway and agent harness using the AWS Strands Agents SDK. Together, they use multi-provider failover and isolated task execution to improve availability and prevent unsafe concurrent code edits. Developers can inspect diffs and revert changes, while credential redaction and zero-data-retention policies protect code.',
			image:
				'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=85',
			tags: ['TypeScript', 'React', 'Tauri', 'Rust', 'Bun', 'AWS Strands Agents SDK'],
			highlights: [
				'Built an intelligent multi-provider router that shifts traffic away from degraded or rate-limited LLM endpoints.',
				'Isolated agent tasks to prevent unsafe concurrent code edits and support automated codebase verification.',
				'Added diff review, revert controls, credential redaction, and zero-data-retention protections.'
			]
		},
		{
			id: 'olympus',
			title: 'Olympus',
			category: 'Cloud · Infrastructure Automation',
			status: 'Completed · Aug 2026',
			description:
				'An AI-driven cloud provisioning tool that turns natural-language requests into repeatable Terraform workflows.',
			detail:
				'Olympus provides self-service provisioning across core compute and storage services. Its orchestration layer connects natural-language agent requests to standardized Terraform configurations, enabling repeatable infrastructure changes and reducing reliance on manual console workflows.',
			image:
				'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=85',
			tags: ['Terraform', 'AWS', 'Cloud Provisioning', 'AI Agents', 'Infrastructure as Code'],
			highlights: [
				'Enabled self-service provisioning for core compute and storage services.',
				'Translated natural-language agent requests into standardized Terraform configurations.',
				'Improved consistency and reduced DevOps bottlenecks with repeatable workflows.'
			]
		},
		{
			id: 'pegasus',
			title: 'Pegasus',
			category: 'AI · Data Workspace',
			status: 'Public Repository',
			description:
				'An AI-native data workspace combining natural-language database queries, spreadsheet analysis, and collaborative dashboards.',
			detail:
				'Pegasus connects SQL and SurrealQL databases to a spreadsheet-style analysis workflow. Its AI can generate queries, formulas, and visualizations, while shared workspaces provide live presence, saved sessions, role-based access, and subscription support.',
			image: '/images/pegasus1.webp',
			tags: ['Vue 3', 'Bun', 'SurrealDB', 'Pinia', 'Tailwind CSS', 'Playwright'],
			highlights: [
				'Query data in plain English and generate SQL or SurrealQL with charts and dashboards.',
				'Built a spreadsheet engine with AI formulas and database-result integration.',
				'Added shared workspaces with live presence, auto-save, and role-based access.'
			],
			link: 'https://github.com/tfq26/Pegasus',
			screenshots: ['/images/pegasus1.webp', '/images/pegasus2.webp', '/images/pegasus3.webp']
		},
		{
			id: 'draco',
			title: 'Draco',
			category: 'Cloud · Governance · GitOps',
			status: 'Public Repository',
			description:
				'A cloud governance and observability platform that detects infrastructure changes and prepares Terraform remediations for review.',
			detail:
				'Draco combines a .NET 9 API and CLI with a React governance portal. It discovers cloud resources, uses Google Gemini to explain infrastructure changes, and can generate Terraform fixes and pull requests for human review. The portal brings inventory, costs, workflows, and AI insights together.',
			image:
				'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1600&q=85',
			tags: ['.NET 9', 'React', 'Google Gemini', 'Terraform', 'PostgreSQL', 'GitOps'],
			highlights: [
				'Discovered and tracked cloud resources across providers.',
				'Analyzed infrastructure changes and generated Terraform pull requests for review.',
				'Built a governance portal for resource inventory, costs, workflows, and AI insights.'
			],
			link: 'https://github.com/tfq26/Draco'
		},
		{
			id: 'ahamkara',
			title: 'Ahamkara Engine',
			category: 'C++20 · Rendering · Networking',
			status: 'Public Repository',
			description:
				'A custom C++20 game engine and multiplayer tech demo with an authoritative server and a growing real-time renderer.',
			detail:
				'The network prototype sends player input over UDP at about 60 Hz and returns authoritative server snapshots. The engine is organized into core, networking, platform, rendering, and runtime libraries, with recent work on image-based lighting, reflection probes, SSAO, color grading, and level-of-detail batching.',
			image:
				'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1600&q=85',
			tags: ['C++20', 'CMake', 'UDP', 'GLFW', 'Rendering', 'Ninja'],
			highlights: [
				'Built a dedicated authoritative server and client networking skeleton over UDP.',
				'Designed modular engine libraries for core, networking, platform, rendering, and runtime.',
				'Added IBL and reflection probes, SSAO and anti-aliasing, color grading, and LOD batching.'
			],
			link: 'https://github.com/tfq26/Project-Ahamkara'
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
								{#if project.link}
									<a
										href={project.link}
										target="_blank"
										rel="noreferrer"
										class="inline-flex min-h-11 items-center transition-colors hover:text-[var(--fg)] sm:min-h-0"
									>
										GitHub
									</a>
								{/if}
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
				{#if selectedProject.link}
					<a
						href={selectedProject.link}
						target="_blank"
						rel="noreferrer"
						class="secondary-button min-h-11 flex-1 text-xs sm:min-h-0 sm:flex-none"
					>
						Source code
					</a>
				{/if}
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
