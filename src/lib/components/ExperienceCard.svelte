<script lang="ts">
	import { onMount } from 'svelte';
	import { EncryptedText } from '$lib/components/ui/encrypted-text';
	import { theme } from '$lib/theme.svelte';

	type ExperienceItem = {
		id: string;
		label: string;
		role: string;
		company: string;
		location: string;
		description: string;
		highlights?: string[];
		technologies: string[];
	};

	let { item }: { item: ExperienceItem } = $props();

	let canvasRef = $state<HTMLCanvasElement | null>(null);
	let activeHighlight = $state(0);
	let reduceMotion = $state(false);
	let pointerX = $state(50);
	let pointerY = $state(50);
	let isHovered = $state(false);

	const modeLabel = $derived(
		item.id === 'argo-intern'
			? 'Early Detection · Geospatial & Alerts'
			: 'Base Software · Metrics & Process Routing'
	);

	function handlePointerMove(event: PointerEvent) {
		const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
		pointerX = ((event.clientX - rect.left) / rect.width) * 100;
		pointerY = ((event.clientY - rect.top) / rect.height) * 100;
	}

	onMount(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		reduceMotion = media.matches;
		const onMedia = (e: MediaQueryListEvent) => (reduceMotion = e.matches);
		media.addEventListener('change', onMedia);
		return () => media.removeEventListener('change', onMedia);
	});

	$effect(() => {
		const canvas = canvasRef;
		if (!canvas) return;

		const roleId = item.id;
		const focusIdx = activeHighlight;
		const isDark = theme.current === 'dark';
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		let frame = 0;
		let t = 0;
		const dpr = Math.min(window.devicePixelRatio || 1, 2);

		const resize = () => {
			const rect = canvas.getBoundingClientRect();
			if (!rect.width || !rect.height) return;
			canvas.width = Math.round(rect.width * dpr);
			canvas.height = Math.round(rect.height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		};

		resize();
		const ro = new ResizeObserver(resize);
		ro.observe(canvas);

		const fg = isDark ? '250, 250, 250' : '9, 9, 11';
		const bgFill = isDark ? '#111113' : '#fafafa';

		// Deterministic pseudo-random nodes for geospatial map
		const mapNodes = Array.from({ length: 34 }, (_, i) => {
			const sx = Math.sin(i * 12.9898) * 43758.5453;
			const sy = Math.sin(i * 78.233 + 1.7) * 43758.5453;
			return {
				x: 0.08 + (sx - Math.floor(sx)) * 0.84,
				y: 0.16 + (sy - Math.floor(sy)) * 0.62,
				size: 1.5 + (i % 3) * 0.7
			};
		});

		const draw = () => {
			const w = canvas.width / dpr;
			const h = canvas.height / dpr;
			if (!w || !h) return;

			ctx.fillStyle = bgFill;
			ctx.fillRect(0, 0, w, h);

			if (roleId === 'argo-intern') {
				// Geospatial monitoring map + sweeping radar & alert oscilloscope
				// Subtle lat/lon grid
				ctx.strokeStyle = `rgba(${fg}, 0.07)`;
				ctx.lineWidth = 1;
				for (let x = 28; x < w; x += 42) {
					ctx.beginPath();
					ctx.moveTo(x, 0);
					ctx.lineTo(x, h);
					ctx.stroke();
				}
				for (let y = 24; y < h; y += 28) {
					ctx.beginPath();
					ctx.moveTo(0, y);
					ctx.lineTo(w, y);
					ctx.stroke();
				}

				const sweepX = ((t * 58) % (w + 80)) - 40;

				// Sweep beam
				if (!reduceMotion) {
					const grad = ctx.createLinearGradient(sweepX - 50, 0, sweepX + 10, 0);
					grad.addColorStop(0, `rgba(${fg}, 0)`);
					grad.addColorStop(1, `rgba(${fg}, 0.12)`);
					ctx.fillStyle = grad;
					ctx.fillRect(sweepX - 50, 0, 60, h);
				}

				// Office location nodes
				mapNodes.forEach((node, idx) => {
					const nx = node.x * w;
					const ny = node.y * h;
					const dist = Math.abs(nx - sweepX);
					const ping = !reduceMotion && dist < 36 ? 1 - dist / 36 : 0;
					const highlightBoost = focusIdx === 0 ? 0.25 : 0;

					if (ping > 0.1) {
						ctx.beginPath();
						ctx.arc(nx, ny, node.size + ping * 6, 0, Math.PI * 2);
						ctx.strokeStyle = `rgba(${fg}, ${(ping * 0.45).toFixed(3)})`;
						ctx.lineWidth = 0.9;
						ctx.stroke();
					}

					ctx.beginPath();
					ctx.arc(nx, ny, node.size + ping * 1.1, 0, Math.PI * 2);
					ctx.fillStyle = `rgba(${fg}, ${(0.28 + highlightBoost + ping * 0.65).toFixed(3)})`;
					ctx.fill();

					// Connect nearby nodes subtly
					if (idx > 0 && idx % 4 === 0) {
						const prev = mapNodes[idx - 1];
						ctx.beginPath();
						ctx.moveTo(nx, ny);
						ctx.lineTo(prev.x * w, prev.y * h);
						ctx.strokeStyle = `rgba(${fg}, 0.09)`;
						ctx.lineWidth = 0.75;
						ctx.stroke();
					}
				});

				// Bottom alert telemetry waveform
				ctx.beginPath();
				const baseY = h * 0.84;
				const steps = 64;
				for (let i = 0; i <= steps; i++) {
					const nx = i / steps;
					const x = nx * w;
					const spike =
						Math.sin(nx * 14 - t * 2.4) * 5 +
						Math.cos(nx * 31 + t * 1.6) * (focusIdx === 1 ? 5.5 : 2.5);
					const y = baseY + spike;
					if (i === 0) ctx.moveTo(x, y);
					else ctx.lineTo(x, y);
				}
				ctx.strokeStyle = `rgba(${fg}, ${focusIdx === 1 ? 0.75 : 0.35})`;
				ctx.lineWidth = focusIdx === 1 ? 1.5 : 1;
				ctx.stroke();
			} else {
				// Highcharts-inspired streaming spline + Process Routing Panel channels
				// Horizontal baseline grid
				ctx.strokeStyle = `rgba(${fg}, 0.08)`;
				ctx.lineWidth = 1;
				for (let i = 1; i <= 4; i++) {
					const y = (h / 5) * i;
					ctx.beginPath();
					ctx.moveTo(0, y);
					ctx.lineTo(w, y);
					ctx.stroke();
				}

				// Multi-series smooth telemetry curves
				const drawSeries = (phase: number, amp: number, alpha: number, width: number, fill: boolean) => {
					const pts = 56;
					ctx.beginPath();
					for (let i = 0; i <= pts; i++) {
						const nx = i / pts;
						const x = nx * w;
						const y =
							h * 0.56 -
							Math.sin(nx * 5.2 + t * 1.3 + phase) * amp -
							Math.cos(nx * 11 - t * 0.8 + phase) * (amp * 0.35);
						if (i === 0) ctx.moveTo(x, y);
						else ctx.lineTo(x, y);
					}
					ctx.strokeStyle = `rgba(${fg}, ${alpha})`;
					ctx.lineWidth = width;
					ctx.stroke();

					if (fill) {
						ctx.lineTo(w, h);
						ctx.lineTo(0, h);
						ctx.closePath();
						const g = ctx.createLinearGradient(0, h * 0.25, 0, h);
						g.addColorStop(0, `rgba(${fg}, 0.11)`);
						g.addColorStop(1, `rgba(${fg}, 0)`);
						ctx.fillStyle = g;
						ctx.fill();
					}
				};

				drawSeries(0, h * 0.22, focusIdx === 0 ? 0.85 : 0.55, focusIdx === 0 ? 1.6 : 1.2, true);
				drawSeries(2.1, h * 0.14, 0.25, 1, false);

				// Process routing nodes along right-side bus
				const busY = [h * 0.26, h * 0.5, h * 0.74];
				const hubX = w * 0.16;
				const endX = w * 0.84;

				busY.forEach((y, idx) => {
					const active = idx === focusIdx % 3;
					ctx.beginPath();
					ctx.moveTo(hubX, h * 0.5);
					ctx.bezierCurveTo(w * 0.42, h * 0.5, w * 0.56, y, endX, y);
					ctx.strokeStyle = `rgba(${fg}, ${active ? 0.45 : 0.12})`;
					ctx.lineWidth = active ? 1.2 : 0.8;
					ctx.stroke();

					// Node endpoints
					ctx.beginPath();
					ctx.arc(endX, y, active ? 3.5 : 2.2, 0, Math.PI * 2);
					ctx.fillStyle = `rgba(${fg}, ${active ? 0.9 : 0.35})`;
					ctx.fill();
				});

				ctx.beginPath();
				ctx.arc(hubX, h * 0.5, 4, 0, Math.PI * 2);
				ctx.fillStyle = `rgba(${fg}, 0.85)`;
				ctx.fill();
			}

			if (!reduceMotion) {
				t += 0.018;
				frame = requestAnimationFrame(draw);
			}
		};

		draw();

		return () => {
			cancelAnimationFrame(frame);
			ro.disconnect();
		};
	});
</script>

<article
	class="reveal group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] transition-colors duration-200 hover:border-[var(--border-strong)]"
	onpointermove={handlePointerMove}
	onpointerenter={() => (isHovered = true)}
	onpointerleave={() => (isHovered = false)}
>
	<div
		class="pointer-events-none absolute inset-0 transition-opacity duration-300"
		style:opacity={isHovered ? 1 : 0}
		style:background="radial-gradient(420px circle at {pointerX}% {pointerY}%, color-mix(in srgb, var(--fg) 5%, transparent), transparent 65%)"
		aria-hidden="true"
	></div>

	<div class="relative border-b border-[var(--border)] bg-[var(--bg-subtle)]">
		<div class="flex items-center justify-between border-b border-[var(--border)] px-5 py-2.5">
			<span class="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
				{item.company} · {modeLabel}
			</span>
			<span class="hidden font-mono text-[11px] text-[var(--fg-muted)] sm:inline">
				{item.location}
			</span>
		</div>
		<div class="h-28 w-full sm:h-32">
			<canvas bind:this={canvasRef} class="block h-full w-full"></canvas>
		</div>
	</div>

	<div class="relative p-5 sm:p-7">
		<h3 class="text-lg font-semibold tracking-[-0.02em] text-[var(--fg)] sm:text-2xl">
			<EncryptedText
				text={item.role}
				encryptedClassName="text-neutral-500"
				revealedClassName="dark:text-white text-black"
				revealDelayMs={40}
			/>
		</h3>

		<p class="mt-3 text-[15px] leading-relaxed text-[var(--fg-secondary)] sm:text-base">
			{item.description}
		</p>

		{#if item.highlights?.length}
			<div class="mt-5 space-y-1.5">
				{#each item.highlights as highlight, idx}
					<button
						type="button"
						onclick={() => (activeHighlight = idx)}
						onmouseenter={() => (activeHighlight = idx)}
						class="flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm leading-relaxed transition-colors duration-150 {activeHighlight === idx
							? 'border-[var(--border-strong)] bg-[var(--bg-hover)] text-[var(--fg)]'
							: 'border-transparent bg-transparent text-[var(--fg-secondary)] hover:bg-[var(--bg-subtle)]'}"
					>
						<span
							class="mt-0.5 shrink-0 font-mono text-[11px] {activeHighlight === idx
								? 'text-[var(--fg)]'
								: 'text-[var(--fg-muted)]'}"
						>
							0{idx + 1}
						</span>
						<span>{highlight}</span>
					</button>
				{/each}
			</div>
		{/if}

		<div class="mt-6 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-5">
			{#each item.technologies as tech}
				<span class="tech-chip">{tech}</span>
			{/each}
		</div>
	</div>
</article>
