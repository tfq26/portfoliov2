<script lang="ts">
	import { onMount } from 'svelte';
	import { theme } from '$lib/theme.svelte';
	import { CardStack, type CardStackItem } from '$lib/components/ui/card-stack';

	type CubesComponent = typeof import('$lib/components/ui/cubes/BackgroundCubesGrid.svelte').default;

	let CubeBackground = $state<CubesComponent | null>(null);

	const portraits: CardStackItem[] = [
		{
			id: 1,
			src: '/images/hero/taufeeq-1-960.webp',
			srcset:
				'/images/hero/taufeeq-1-640.webp 640w, /images/hero/taufeeq-1-960.webp 960w, /images/hero/taufeeq-1-1280.webp 1280w',
			alt: 'Portrait of Taufeeq Ali'
		},
		{
			id: 2,
			src: '/images/hero/taufeeq-2-960.webp',
			srcset:
				'/images/hero/taufeeq-2-640.webp 640w, /images/hero/taufeeq-2-960.webp 960w, /images/hero/taufeeq-2-1280.webp 1280w',
			alt: 'Taufeeq Ali outdoors'
		},
		{
			id: 3,
			src: '/images/hero/taufeeq-3-960.webp',
			srcset:
				'/images/hero/taufeeq-3-640.webp 640w, /images/hero/taufeeq-3-960.webp 960w, /images/hero/taufeeq-3-1280.webp 1280w',
			alt: 'Taufeeq Ali smiling'
		}
	];

	const cubePalette = $derived(
		theme.current === 'dark'
			? {
					topColor: '#0e0e11',
					leftColor: '#09090b',
					rightColor: '#16161a',
					glowColor: '#71717a'
				}
			: {
					topColor: '#fafafa',
					leftColor: '#f4f4f5',
					rightColor: '#e4e4e7',
					glowColor: '#a1a1aa'
				}
	);

	onMount(() => {
		let active = true;
		import('$lib/components/ui/cubes/BackgroundCubesGrid.svelte').then((module) => {
			if (active) CubeBackground = module.default;
		});
		return () => {
			active = false;
		};
	});
</script>

<section id="home" class="relative w-full overflow-hidden pb-16 pt-10 sm:pb-28 sm:pt-20 md:pt-24">
	{#if CubeBackground}
		<CubeBackground
			className="opacity-55 dark:opacity-50"
			topColor={cubePalette.topColor}
			leftColor={cubePalette.leftColor}
			rightColor={cubePalette.rightColor}
			glowColor={cubePalette.glowColor}
			glow={0.35}
		/>
	{/if}
	<div
		class="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[var(--bg)]/55 via-[var(--bg)]/20 to-[var(--bg)]"
		aria-hidden="true"
	></div>

	<div class="section-shell relative z-10">
		<div class="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
			<div class="max-w-2xl">
				<p class="reveal section-label mb-4 sm:mb-5">Software Development Engineer · Richardson, TX</p>

				<h1
					class="reveal text-[2.15rem] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--fg)] sm:text-5xl md:text-[3.25rem]"
					style="--reveal-delay: 60ms"
				>
					Building reliable systems across cloud, data, and AI.
				</h1>

				<p
					class="reveal mt-5 max-w-xl text-[15px] leading-relaxed text-[var(--fg-secondary)] sm:mt-6 sm:text-lg"
					style="--reveal-delay: 120ms"
				>
					I'm <span class="font-medium text-[var(--fg)]">Taufeeq Ali</span>, a Computer Science student
					at the University of Texas at Dallas graduating in December 2026. I build cloud and AI
					software, including agent tooling and infrastructure automation.
				</p>

				<div
					class="reveal mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center"
					style="--reveal-delay: 180ms"
				>
					<div class="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
						<a href="#projects" class="primary-button min-h-11 sm:min-h-0">
							View projects
							<svg class="size-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
								<path stroke-linecap="round" stroke-linejoin="round" d="M12 5v14m0 0 5-5m-5 5-5-5" />
							</svg>
						</a>
						<a
							href="/Software Development Resume 2026.pdf"
							target="_blank"
							rel="noreferrer"
							class="secondary-button min-h-11 bg-[var(--bg)]/80 backdrop-blur-xs sm:min-h-0"
						>
							View resume
							<svg class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
								<path stroke-linecap="round" stroke-linejoin="round" d="M7 17 17 7M7 7h10v10" />
							</svg>
						</a>
					</div>

					<div class="flex items-center gap-2 sm:ml-1 sm:gap-1.5" aria-label="Social links">
						<a
							href="https://github.com/tfq26"
							target="_blank"
							rel="noreferrer"
							class="inline-flex size-11 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--fg-secondary)] backdrop-blur-xs transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg)] sm:size-10"
							aria-label="GitHub"
							title="GitHub"
						>
							<svg class="size-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
								<path
									fill-rule="evenodd"
									clip-rule="evenodd"
									d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
								/>
							</svg>
						</a>
						<a
							href="https://linkedin.com/in/taufeeq-ali"
							target="_blank"
							rel="noreferrer"
							class="inline-flex size-11 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--fg-secondary)] backdrop-blur-xs transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg)] sm:size-10"
							aria-label="LinkedIn"
							title="LinkedIn"
						>
							<svg class="size-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
								<path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
							</svg>
						</a>
						<a
							href="mailto:taufeeq2608@gmail.com"
							class="inline-flex size-11 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--fg-secondary)] backdrop-blur-xs transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg)] sm:size-10"
							aria-label="Email"
							title="Email"
						>
							<svg class="size-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
								<rect width="20" height="16" x="2" y="4" rx="2" />
								<path stroke-linecap="round" stroke-linejoin="round" d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
							</svg>
						</a>
					</div>
				</div>
			</div>

			<div
				class="reveal flex flex-col items-center pt-4 lg:items-end lg:pt-6"
				style="--reveal-delay: 220ms"
			>
				<CardStack
					items={portraits}
					offset={12}
					scaleFactor={0.06}
					borderless={true}
					className="h-[370px] w-[290px] sm:h-[440px] sm:w-[350px] lg:h-[480px] lg:w-[380px]"
				/>
			</div>
		</div>
	</div>
</section>
