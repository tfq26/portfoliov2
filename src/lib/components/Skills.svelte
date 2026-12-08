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
			title: 'Languages & Frontend',
			description: 'Programming languages, web frameworks, and interface tools',
			src: '/icons/generated/react.svg',
			tags: [
				'Java',
				'C#',
				'TypeScript',
				'Go',
				'Rust',
				'C++',
				'SQL',
				'JavaScript',
				'React',
				'React Router',
				'Vue.js',
				'Svelte',
				'Tailwind CSS',
				'MapLibre GL JS',
				'HTML',
				'CSS'
			],
			content:
				'<p>Programming across Java, C#, TypeScript, Go, Rust, C++, SQL, and JavaScript.</p><p>Building web interfaces with React, React Router, Vue.js, Svelte, Tailwind CSS, and MapLibre GL JS.</p>'
		},
		{
			badge: '02',
			title: 'Backend & Data',
			description: 'Services, APIs, and database systems',
			src: '/icons/generated/nodejs.svg',
			tags: [
				'.NET',
				'EF Core',
				'Hono',
				'Node.js',
				'Bun',
				'REST APIs',
				'WebSockets',
				'Server-Sent Events (SSE)',
				'Drizzle ORM',
				'PostgreSQL',
				'MongoDB',
				'SQLite',
				'MySQL',
				'DuckDB',
				'SurrealDB',
				'BigQuery',
				'Cloudflare D1',
				'Cloudflare R2',
				'Azure Cosmos DB'
			],
			content:
				'<p>Developing APIs and services with .NET, EF Core, Hono, Node.js, Bun, WebSockets, and server-sent events.</p><p>Working with relational, document, and analytical databases including PostgreSQL, MongoDB, SQLite, DuckDB, and BigQuery.</p>'
		},
		{
			badge: '03',
			title: 'Cloud & Infrastructure',
			description: 'Cloud platforms, provisioning, and delivery tools',
			src: '/icons/generated/azure.svg',
			tags: [
				'AWS',
				'Azure',
				'AWS Lambda',
				'Amazon S3',
				'Amazon EC2',
				'Docker',
				'Terraform',
				'Linux',
				'Git',
				'GitHub',
				'Infrastructure as Code',
				'Cloud infrastructure provisioning',
				'Cloud deployment',
				'Git worktrees'
			],
			content:
				'<p>Provisioning and deploying cloud infrastructure across AWS, Azure, and Cloudflare.</p><p>Using Terraform, Docker, Linux, and Git-based workflows to manage infrastructure and application delivery.</p>'
		},
		{
			badge: '04',
			title: 'AI & Operations',
			description: 'Agent systems, reliability, and team delivery',
			src: '/icons/generated/openai.svg',
			tags: [
				'Amazon Bedrock',
				'Cloudflare Workers AI',
				'Claude Code',
				'AI agent development',
				'Multi-provider AI routing and failover',
				'Telemetry and monitoring dashboards',
				'Real-time monitoring',
				'Scrum',
				'QA testing'
			],
			content:
				'<p>Developing AI agents and multi-provider routing with failover across model endpoints.</p><p>Applying telemetry, real-time monitoring, Scrum, and QA testing to operational software and cloud systems.</p>'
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
