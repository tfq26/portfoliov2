<script lang="ts">
	import { onMount } from 'svelte';
	import { EncryptedText } from '$lib/components/ui/encrypted-text';
	import { ExpandableCards, type ExpandableCard } from '$lib/components/ui/expandable-card';
	import { theme } from '$lib/theme.svelte';

	type CubesComponent = typeof import('$lib/components/ui/cubes/BackgroundCubesGrid.svelte').default;

	let CubeBackground = $state<CubesComponent | null>(null);

	const cubePalette = $derived(
		theme.current === 'dark'
			? {
					baseColor: '#18181b',
					waveColor: '#52525b',
					backgroundColor: '#09090b'
				}
			: {
					baseColor: '#e4e4e7',
					waveColor: '#71717a',
					backgroundColor: '#ffffff'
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

	const skillCards: ExpandableCard[] = [
		{
			badge: '01',
			title: 'Frontend',
			description: 'Interfaces and component architecture',
			src: '/icons/generated/react.svg',
			tags: [
				'React',
				'Svelte',
				'Vue.js',
				'Next.js',
				'TypeScript',
				'Tailwind CSS',
				'Vite',
				'Accessibility'
			],
			content:
				'<p>Building responsive, accessible interfaces with strong type safety and clean component boundaries.</p><p>Experienced in migrating legacy frontends to modern frameworks (Svelte 5, Vue.js, React) while keeping bundle sizes lean and interactions crisp.</p>'
		},
		{
			badge: '02',
			title: 'Backend',
			description: 'APIs, services, and data storage',
			src: '/icons/generated/nodejs.svg',
			tags: [
				'Node.js',
				'Express',
				'Java',
				'.NET 8',
				'REST APIs',
				'GraphQL',
				'PostgreSQL',
				'MongoDB'
			],
			content:
				'<p>Designing resilient backend services, clear API contracts, and relational or document data models built for scale.</p><p>Production experience across .NET 8, Node.js, PostgreSQL, and Cosmos DB supporting high-throughput enterprise workflows.</p>'
		},
		{
			badge: '03',
			title: 'Cloud & Infrastructure',
			description: 'Deployment, containers, and reliability',
			src: '/icons/generated/azure.svg',
			tags: [
				'Azure',
				'AWS',
				'Docker',
				'Kubernetes',
				'CI/CD',
				'Serverless',
				'Firebase',
				'Observability'
			],
			content:
				'<p>Shipping containerized services and edge-deployed web apps with automated CI/CD pipelines and production observability.</p><p>Focused on Azure cloud-native architectures, Docker workflows, and Cloudflare edge infrastructure.</p>'
		},
		{
			badge: '04',
			title: 'AI & Data',
			description: 'Applied models and retrieval pipelines',
			src: '/icons/generated/openai.svg',
			tags: [
				'OpenAI',
				'Gemini',
				'Azure AI Foundry',
				'LangChain',
				'RAG',
				'Embeddings',
				'Vector Search',
				'Evaluation'
			],
			content:
				'<p>Integrating foundation models into products with grounded retrieval (RAG), structured outputs, and natural-language data querying.</p><p>Focused on measurable reliability, bring-your-own-model flexibility, and practical user workflows.</p>'
		}
	];
</script>

<section id="skills" class="relative w-full overflow-hidden border-t border-[var(--border)] py-14 sm:py-28">
	{#if CubeBackground}
		<CubeBackground
			variant="perspective"
			className="opacity-45 dark:opacity-50"
			gridSize={34}
			baseColor={cubePalette.baseColor}
			waveColor={cubePalette.waveColor}
			backgroundColor={cubePalette.backgroundColor}
			glow={0.3}
			amplitude={0.45}
			tilt={0.65}
		/>
	{/if}
	<div
		class="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[var(--bg)] via-[var(--bg)]/60 to-[var(--bg)]"
		aria-hidden="true"
	></div>

	<div class="section-shell relative z-10">
		<div class="reveal max-w-2xl">
			<p class="section-label mb-3 sm:mb-4">Skills</p>
			<h2 class="text-2xl font-semibold tracking-[-0.03em] text-[var(--fg)] sm:text-4xl">
				<EncryptedText
					text="Technical stack"
					encryptedClassName="text-neutral-500"
					revealedClassName="dark:text-white text-black"
					revealDelayMs={50}
				/>
			</h2>
			<p class="mt-3 text-[15px] leading-relaxed text-[var(--fg-secondary)] sm:mt-4 sm:text-base">
				The languages, frameworks, and infrastructure tools I use to build and ship production
				software. Select any category to expand.
			</p>
		</div>

		<div class="reveal mt-8 sm:mt-12" style="--reveal-delay: 80ms">
			<ExpandableCards cards={skillCards} />
		</div>
	</div>
</section>
